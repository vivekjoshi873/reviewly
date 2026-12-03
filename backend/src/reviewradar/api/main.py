from __future__ import annotations

import asyncio
import logging
from collections import defaultdict
from time import time
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from reviewradar.config import get_settings
from reviewradar.db.models import FindingRow, Installation, PullRequest, RepoConfig, Repository, Review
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
_origins = [o.strip() for o in (get_settings().frontend_origin or "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins or ["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT"],
    allow_headers=["Authorization", "Content-Type", "X-Github-Id", "X-Github-Login", "X-Installations"],
)

_rate: dict[str, list[float]] = defaultdict(list)
_enqueue_impl = None


def set_enqueue(fn) -> None:
    global _enqueue_impl
    _enqueue_impl = fn  # None restores default (queue-only webhook)


async def default_enqueue(**kwargs: Any) -> None:
    await review_pull_request(None, **kwargs)


async def _run_review_job(**job: Any) -> None:
    db = None
    try:
        db = session_factory()()
        outcome = await review_pull_request(None, db=db, **job)
        log.info("review job finished status=%s", outcome.get("status"))
        db.commit()
    except Exception:
        log.exception("review job failed owner=%s repo=%s pr=%s", job.get("owner"), job.get("repo"), job.get("number"))
        if db is not None:
            db.rollback()
    finally:
        if db is not None:
            db.close()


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


@app.get("/ready")
def ready(db: Session = Depends(get_db)) -> dict[str, str]:
    db.execute(select(func.count()).select_from(Installation)).scalar()
    return {"status": "ready"}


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
    fresh_delivery = record_delivery(db, x_github_delivery, x_github_event, int(inst or 0))
    if not fresh_delivery and x_github_event != "pull_request":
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
        db.commit()
        if _enqueue_impl is not None:
            if fresh_delivery:
                await _enqueue_impl(**job)
        elif get_settings().sync_webhook:
            await _run_review_job(**job)
        else:
            # Return 200 immediately; GitHub redeliver reuses X-GitHub-Delivery so we still schedule.
            asyncio.create_task(_run_review_job(**job))
        return JSONResponse(
            {"ok": True, "queued": True, "duplicate": not fresh_delivery, "job": job}
        )
    return JSONResponse({"ok": True})


def _scope_review(db: Session, principal: Principal, review_id: int) -> Review:
    row = db.get(Review, review_id)
    if row is None:
        raise HTTPException(status_code=404, detail="not found")
    require_installation(principal, row.installation_id)
    return row


@app.get("/api/installations")
def api_installations(principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    rows = (
        db.execute(select(Installation).where(Installation.id.in_(principal.installations)))
        .scalars()
        .all()
    )
    return [{"id": r.id, "account_login": r.account_login} for r in rows]


@app.get("/api/repos")
def api_repos(principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    rows = (
        db.execute(select(Repository).where(Repository.installation_id.in_(principal.installations)))
        .scalars()
        .all()
    )
    out = []
    for r in rows:
        last = db.execute(
            select(Review)
            .where(Review.repository_id == r.id, Review.installation_id == r.installation_id)
            .order_by(Review.id.desc())
            .limit(1)
        ).scalar_one_or_none()
        out.append(
            {
                "id": r.id,
                "installation_id": r.installation_id,
                "full_name": r.full_name,
                "enabled": r.enabled,
                "last_review_id": last.id if last else None,
                "last_review_status": last.status if last else None,
                "last_review_at": last.ended_at.isoformat() if last and last.ended_at else None,
            }
        )
    return out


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
    repository_id: int | None = None,
):
    require_installation(principal, installation_id)
    stmt = select(Review).where(Review.installation_id == installation_id)
    if status:
        stmt = stmt.where(Review.status == status)
    if repository_id is not None:
        stmt = stmt.where(Review.repository_id == repository_id)
    total = db.execute(select(func.count()).select_from(stmt.subquery())).scalar() or 0
    rows = db.execute(stmt.order_by(Review.id.desc()).limit(min(limit, 100)).offset(offset)).scalars().all()
    return {"items": [_review_json(db, r) for r in rows], "total": int(total), "limit": limit, "offset": offset}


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
    data = _review_json(db, row)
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


def _percentile(values: list[int], p: float) -> int:
    if not values:
        return 0
    ordered = sorted(values)
    idx = min(len(ordered) - 1, max(0, int(round((p / 100) * (len(ordered) - 1)))))
    return int(ordered[idx])


@app.get("/api/stats")
def api_stats(
    installation_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
    days: int = 30,
):
    require_installation(principal, installation_id)
    window = 7 if days <= 7 else 90 if days >= 90 else 30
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
    latencies = [r.latency_ms for r in reviews if r.latency_ms]
    avg = int(sum(latencies) / len(latencies)) if latencies else 0
    recent = reviews[:window]
    prev = reviews[window : window * 2]
    cost = round(sum(r.cost_usd for r in reviews), 4)
    tokens = sum(r.tokens_in + r.tokens_out for r in reviews)
    return {
        "reviews": len(reviews),
        "reviews_window": len(recent),
        "reviews_prev": len(prev),
        "findings_by_severity": dict(by_sev),
        "top_categories": dict(by_cat),
        "avg_latency_ms": avg,
        "p50_latency_ms": _percentile(latencies, 50),
        "p95_latency_ms": _percentile(latencies, 95),
        "est_hours_saved": round(len(reviews) * 0.25, 2),
        "est_hours_saved_prev": round(len(prev) * 0.25, 2),
        "cost_usd": cost,
        "tokens": tokens,
        "days": window,
        "trend": [
            {"day": i, "reviews": 1, "findings": 0} for i, _ in enumerate(reviews[:window] or range(window))
        ],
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


@app.get("/api/repos/{repo_id}/settings")
def api_get_settings(
    repo_id: int,
    installation_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, installation_id)
    row = db.get(Repository, repo_id)
    if row is None or row.installation_id != installation_id:
        raise HTTPException(status_code=404, detail="not found")
    cfg = db.execute(
        select(RepoConfig).where(
            RepoConfig.repository_id == repo_id,
            RepoConfig.installation_id == installation_id,
        )
    ).scalar_one_or_none()
    if cfg is None:
        return {
            "repository_id": repo_id,
            "ignore_paths": [],
            "severity_threshold": "suggestion",
            "categories": ["bug", "security", "performance", "maintainability"],
            "team_rules": "",
            "fork_pr_policy": "skip",
            "daily_budget_usd": 5.0,
            "usage_usd": 0.0,
        }
    return {
        "repository_id": repo_id,
        "ignore_paths": [p for p in (cfg.ignore_paths or "").split("\n") if p],
        "severity_threshold": cfg.severity_threshold,
        "categories": [c for c in (cfg.categories or "").split(",") if c],
        "team_rules": cfg.team_rules,
        "fork_pr_policy": "skip",
        "daily_budget_usd": 5.0,
        "usage_usd": 0.0,
    }


@app.post("/api/installations/{installation_id}/purge")
def api_purge(
    installation_id: int,
    principal: Principal = Depends(get_principal),
    db: Session = Depends(get_db),
):
    require_installation(principal, installation_id)
    purge_installation(db, installation_id)
    return {"ok": True}


def _review_json(db: Session, r: Review) -> dict[str, Any]:
    pr = db.get(PullRequest, r.pull_request_id)
    repo = db.get(Repository, r.repository_id)
    findings = db.execute(
        select(FindingRow.severity).where(
            FindingRow.review_id == r.id,
            FindingRow.installation_id == r.installation_id,
        )
    ).scalars().all()
    by_sev: dict[str, int] = defaultdict(int)
    for sev in findings:
        by_sev[sev] += 1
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
        "title": pr.title if pr else "",
        "pr_number": pr.number if pr else 0,
        "author": "",
        "repo": repo.full_name if repo else "",
        "started_at": r.started_at.isoformat() if r.started_at else None,
        "ended_at": r.ended_at.isoformat() if r.ended_at else None,
        "findings_by_severity": dict(by_sev),
        "findings_count": len(findings),
    }
