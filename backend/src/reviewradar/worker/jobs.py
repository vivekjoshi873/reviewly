from __future__ import annotations

import logging
from typing import Any

from arq.connections import RedisSettings
from sqlalchemy.orm import Session

from reviewradar.config import get_settings
from reviewradar.db.repositories import save_review, upsert_installation, upsert_repo

from reviewradar.github.client import GitHubClient, PullSnapshot
from reviewradar.github.comments import build_review_comments, format_summary
from reviewradar.repo_config import load_repo_config
from reviewradar.review.pipeline import run_review
from reviewradar.sandbox.runner import run_static_analysis
from reviewradar.context.treesitter import extra_context_for_files
from reviewradar.worker.budget import allow_spend
from reviewradar.worker.locks import pr_lock

log = logging.getLogger("reviewradar")

SKIP_LABEL = "skip-review"


def should_skip(snap: PullSnapshot) -> str | None:
    settings = get_settings()
    if snap.draft:
        return "draft"
    if snap.state != "open":
        return "closed"
    if snap.user_type.lower() == "bot" or snap.user_login.endswith("[bot]"):
        return "bot"
    if SKIP_LABEL in {x.lower() for x in snap.labels}:
        return "skip-review"
    if snap.is_fork and not settings.review_forks:
        return "fork"
    return None


async def review_pull_request(
    ctx: dict[str, Any] | None,
    *,
    installation_id: int,
    owner: str,
    repo: str,
    number: int,
    delivery_sha: str,
    client: GitHubClient | None = None,
    db: Session | None = None,
    static: bool = False,
    verify: bool = False,
) -> dict[str, Any]:
    settings = get_settings()
    if settings.kill_switch:
        log.warning("kill switch on review_id=none")
        return {"status": "skipped", "reason": "kill_switch"}
    if client is None:
        if settings.github_app_id:
            client = GitHubClient(installation_id=installation_id)
        else:
            from reviewradar.github.local import LocalDiffClient

            client = LocalDiffClient(installation_id=installation_id, head_sha=delivery_sha)
    post_github = bool(settings.github_app_id)
    lock_key = f"{installation_id}:{owner}/{repo}:{number}"
    redis = None
    async with pr_lock(lock_key, redis) as got:
        if not got:
            return {"status": "skipped", "reason": "locked"}
        snap = await client.fetch_pull(owner, repo, number)
        reason = should_skip(snap)
        if reason:
            return {"status": "skipped", "reason": reason}
        if snap.head_sha != delivery_sha and delivery_sha:
            # synchronize job should use latest; skip stale
            if delivery_sha != snap.head_sha:
                head, state = await client.get_pull_head(owner, repo, number)
                if head != snap.head_sha or state != "open":
                    return {"status": "skipped", "reason": "stale"}
        cfg = await load_repo_config(client, owner, repo, snap.base_ref)
        extra = extra_context_for_files(snap.diff_text)
        static_text = run_static_analysis(snap.diff_text) if static else ""
        result = await run_review(
            snap.diff_text,
            title=snap.title,
            body=snap.body,
            team_rules=cfg.team_rules,
            extra_context=extra,
            static_findings=static_text,
            verify=verify,
        )
        if not await allow_spend(result.meta.cost_usd, installation_id=installation_id):
            log.warning("budget exceeded review skipped")
            return {"status": "skipped", "reason": "budget"}
        head, state = await client.get_pull_head(owner, repo, number)
        if state != "open" or (head and head != snap.head_sha):
            return {"status": "skipped", "reason": "stale"}
        extra_notes = []
        if snap.omitted_patch:
            result.meta.omitted_patch = True
            extra_notes.append("GitHub omitted one or more file patches.")
        if snap.file_cap_hit:
            result.meta.file_cap_hit = True
        comments = build_review_comments(result, result.files)
        body = format_summary(
            result,
            title=snap.title,
            extra=extra_notes,
            owner=owner,
            repo=repo,
            sha=snap.head_sha,
        )
        posted = True
        if not result.findings and not settings.post_on_clean:
            posted = False
            log.info("clean PR; skipping GitHub review post")
        elif not post_github:
            posted = False
            log.info("local replay; skipping GitHub review post")
        else:
            await client.create_review(
                owner, repo, number, body=body, comments=comments, commit_id=snap.head_sha
            )
        if db is not None:
            try:
                upsert_installation(db, installation_id, owner)
                repo_row = upsert_repo(db, installation_id, 0, snap.repo_full_name)
                save_review(
                    db,
                    installation_id=installation_id,
                    repo=repo_row,
                    number=number,
                    title=snap.title,
                    head_sha=snap.head_sha,
                    status="completed",
                    findings=result.findings,
                    summary=body,
                    model=result.meta.model,
                    provider=result.meta.provider,
                    tokens_in=result.meta.input_tokens,
                    tokens_out=result.meta.output_tokens,
                    cost=result.meta.cost_usd,
                    latency=result.meta.latency_ms,
                )
                db.commit()
            except Exception:
                log.exception("persist review failed after GitHub post")
                db.rollback()
        return {"status": "completed", "comments": len(comments), "posted": posted}


class WorkerSettings:
    functions = [review_pull_request]
    redis_settings = RedisSettings.from_dsn("redis://localhost:6379/0")
    max_tries = 3
    job_timeout = 180
    max_jobs = 2
