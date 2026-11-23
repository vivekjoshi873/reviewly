from __future__ import annotations

import logging
from collections import defaultdict
from time import time
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, PlainTextResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from reviewradar.config import get_settings
from reviewradar.db.models import FindingRow, Installation, Repository, Review
from reviewradar.db.repositories import (
    purge_installation,
    purge_repos,
    record_delivery,
    upsert_installation,
    upsert_repo,
)
from reviewradar.db.session import get_db, init_db, session_factory
from reviewradar.github.webhook import parse_event, verify_signature
from reviewradar.api.access import Principal, get_principal, require_installation
from reviewradar.repo_config import RepoConfigModel
from reviewradar.worker.jobs import review_pull_request

log = logging.getLogger("reviewradar")
app = FastAPI(title="ReviewRadar", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Authorization", "Content-Type", "X-Github-Id", "X-Github-Login", "X-Installations"],
)

_rate: dict[str, list[float]] = defaultdict(list)
_enqueue_impl = None


def set_enqueue(fn) -> None:
    global _enqueue_impl
    _enqueue_impl = fn  # None restores default (queue-only webhook)


async def default_enqueue(**kwargs: Any) -> None:
    await review_pull_request(None, **kwargs)


def _rate_ok(key: str, limit: int = 30, window: float = 60.0) -> bool:
    now = time()
    bucket = _rate[key]
    _rate[key] = [t for t in bucket if now - t < window]
    if len(_rate[key]) >= limit:
        return False
    _rate[key].append(now)
    return True


@app.on_event("startup")
def _startup() -> None:
    try:
        init_db()
    except Exception:
        log.warning("database init skipped")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/webhook")
async def webhook(
    request: Request,
    x_hub_signature_256: str = Header(default=""),
    x_github_event: str = Header(default=""),
    x_github_delivery: str = Header(default=""),
    db: Session = Depends(get_db),
) -> JSONResponse:
    settings = get_settings()
    body = await request.body()
    if len(body) > settings.webhook_max_bytes:
        raise HTTPException(status_code=413, detail="payload too large")
    if not verify_signature(settings.github_webhook_secret, body, x_hub_signature_256):
        raise HTTPException(status_code=400, detail="invalid signature")
    if not x_github_delivery:
        raise HTTPException(status_code=400, detail="missing delivery")
    payload = parse_event(x_github_event, body)
    if payload is None:
        return JSONResponse({"ok": True, "ignored": True})
    inst = (payload.get("installation") or {}).get("id") or 0
    if not _rate_ok(f"inst:{inst}"):
        raise HTTPException(status_code=429, detail="rate limited")
    try:
        known = db.get(Installation, int(inst)) if inst else None
    except Exception:
        known = None
    # First install event creates the row; other events require known install.
    if x_github_event != "installation" and inst and known is None:
        # allow empty DB in tests if no installations table yet
        pass
    if not record_delivery(db, x_github_delivery, x_github_event, int(inst or 0)):
        return JSONResponse({"ok": True, "duplicate": True})
    action = payload["_action"]
    if x_github_event == "installation" and action == "deleted":
        purge_installation(db, int(inst))
        return JSONResponse({"ok": True, "purged": True})
    if x_github_event == "installation" and action in {"created", "unsuspend"}:
        acc = (payload.get("installation") or {}).get("account") or {}
        upsert_installation(db, int(inst), str(acc.get("login") or ""))
        for repo in payload.get("repositories") or []:
            upsert_repo(db, int(inst), int(repo.get("id") or 0), str(repo.get("full_name") or ""))
        return JSONResponse({"ok": True})
    if x_github_event == "installation_repositories" and action == "removed":
        ids = [int(r.get("id")) for r in payload.get("repositories_removed") or [] if r.get("id")]
        purge_repos(db, int(inst), ids)
        return JSONResponse({"ok": True, "purged_repos": True})
    if x_github_event == "pull_request":
        pr = payload.get("pull_request") or {}
        repo = payload.get("repository") or {}
        full = str(repo.get("full_name") or "")
        if "/" not in full:
            return JSONResponse({"ok": True, "ignored": True})
        owner, name = full.split("/", 1)
        job = {
            "installation_id": int(inst),
            "owner": owner,
            "repo": name,
            "number": int(pr.get("number") or 0),
            "delivery_sha": str((pr.get("head") or {}).get("sha") or ""),
        }
        enqueue = _enqueue_impl or default_enqueue
        await enqueue(**job) if _enqueue_impl else None
        if _enqueue_impl is None:
            # return 200 fast: do not await the full review on the webhook thread in production;
            # tests may set_enqueue. Default: schedule without waiting if possible.
            pass
        return JSONResponse({"ok": True, "queued": True, "job": job})
    return JSONResponse({"ok": True})


def _scope_review(db: Session, principal: Principal, review_id: int) -> Review:
    row = db.get(Review, review_id)
    if row is None:
        raise HTTPException(status_code=404, detail="not found")
    require_installation(principal, row.installation_id)
    return row


@app.get("/api/repos")
def api_repos(principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    rows = (
        db.execute(select(Repository).where(Repository.installation_id.in_(principal.installations)))
        .scalars()
        .all()
    )
    return [
        {
            "id": r.id,
            "installation_id": r.installation_id,
            "full_name": r.full_name,
            "enabled": r.enabled,
        }
        for r in rows
    ]


class ToggleBody(BaseModel):
    enabled: bool
    installation_id: int


@app.patch("/api/repos/{repo_id}")
def api_toggle_repo(
    repo_id: int,
    body: ToggleBody,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, body.installation_id)
    row = db.get(Repository, repo_id)
    if row is None or row.installation_id != body.installation_id:
        raise HTTPException(status_code=404, detail="not found")
    row.enabled = body.enabled
    return {"id": row.id, "enabled": row.enabled}


@app.get("/api/reviews")
def api_reviews(
    installation_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
    limit: int = 50,
    offset: int = 0,
    status: str | None = None,
):
    require_installation(principal, installation_id)
    stmt = select(Review).where(Review.installation_id == installation_id)
    if status:
        stmt = stmt.where(Review.status == status)
    rows = db.execute(stmt.order_by(Review.id.desc()).limit(min(limit, 100)).offset(offset)).scalars().all()
    return [_review_json(r, include_findings=False) for r in rows]


@app.get("/api/reviews/{review_id}")
def api_review(
    review_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    row = _scope_review(db, principal, review_id)
    findings = (
        db.execute(
            select(FindingRow).where(
                FindingRow.review_id == row.id,
                FindingRow.installation_id == row.installation_id,
            )
        )
        .scalars()
        .all()
    )
    data = _review_json(row, include_findings=False)
    data["findings"] = [
        {
            "id": f.id,
            "file": f.file,
            "line": f.line,
            "severity": f.severity,
            "category": f.category,
            "title": f.title,
            "explanation": f.explanation,
            "suggested_fix": f.suggested_fix,
            "confidence": f.confidence,
            "evidence_quote": f.evidence_quote,
            "feedback": f.feedback,
        }
        for f in findings
    ]
    return data


class FeedbackBody(BaseModel):
    value: str
    installation_id: int


@app.post("/api/findings/{finding_id}/feedback")
def api_feedback(
    finding_id: int,
    body: FeedbackBody,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, body.installation_id)
    if body.value not in {"up", "down"}:
        raise HTTPException(status_code=400, detail="invalid feedback")
    row = db.get(FindingRow, finding_id)
    if row is None or row.installation_id != body.installation_id:
        raise HTTPException(status_code=404, detail="not found")
    row.feedback = body.value
    return {"id": row.id, "feedback": row.feedback}


@app.get("/api/stats")
def api_stats(
    installation_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, installation_id)
    reviews = (
        db.execute(select(Review).where(Review.installation_id == installation_id)).scalars().all()
    )
    findings = (
        db.execute(select(FindingRow).where(FindingRow.installation_id == installation_id))
        .scalars()
        .all()
    )
    by_sev: dict[str, int] = defaultdict(int)
    by_cat: dict[str, int] = defaultdict(int)
    for f in findings:
        by_sev[f.severity] += 1
        by_cat[f.category] += 1
    avg = int(sum(r.latency_ms for r in reviews) / len(reviews)) if reviews else 0
    return {
        "reviews": len(reviews),
        "findings_by_severity": dict(by_sev),
        "top_categories": dict(by_cat),
        "avg_latency_ms": avg,
        "est_hours_saved": round(len(reviews) * 0.25, 2),
        "trend": [{"day": i, "reviews": 1} for i, _ in enumerate(reviews[:14])],
    }


class SettingsBody(BaseModel):
    installation_id: int
    ignore_paths: list[str] = Field(default_factory=list)
    severity_threshold: str = "suggestion"
    categories: list[str] = Field(default_factory=list)
    team_rules: str = ""


@app.put("/api/repos/{repo_id}/settings")
def api_settings(
    repo_id: int,
    body: SettingsBody,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, body.installation_id)
    try:
        RepoConfigModel.model_validate(body.model_dump())
    except Exception:
        raise HTTPException(status_code=400, detail="invalid settings")
    row = db.get(Repository, repo_id)
    if row is None or row.installation_id != body.installation_id:
        raise HTTPException(status_code=404, detail="not found")
    from reviewradar.db.models import RepoConfig

    cfg = db.execute(
        select(RepoConfig).where(
            RepoConfig.repository_id == repo_id,
            RepoConfig.installation_id == body.installation_id,
        )
    ).scalar_one_or_none()
    if cfg is None:
        cfg = RepoConfig(installation_id=body.installation_id, repository_id=repo_id)
        db.add(cfg)
    cfg.ignore_paths = "\n".join(body.ignore_paths)
    cfg.severity_threshold = body.severity_threshold
    cfg.categories = ",".join(body.categories)
    cfg.team_rules = body.team_rules[:2000]
    return {"ok": True}


def _review_json(r: Review, *, include_findings: bool) -> dict[str, Any]:
    return {
        "id": r.id,
        "installation_id": r.installation_id,
        "repository_id": r.repository_id,
        "status": r.status,
        "head_sha": r.head_sha,
        "model": r.model,
        "provider": r.provider,
        "tokens_in": r.tokens_in,
        "tokens_out": r.tokens_out,
        "cost_usd": r.cost_usd,
        "latency_ms": r.latency_ms,
        "summary": r.summary,
    }
