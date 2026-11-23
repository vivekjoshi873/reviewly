from __future__ import annotations

from datetime import datetime, timedelta

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from reviewradar.db.models import (
    FindingRow,
    Installation,
    PullRequest,
    Repository,
    Review,
    User,
    UserInstallation,
    WebhookDelivery,
)
from reviewradar.review.schema import Finding


def record_delivery(db: Session, delivery_id: str, event: str, installation_id: int) -> bool:
    row = WebhookDelivery(
        delivery_id=delivery_id, event=event, installation_id=installation_id
    )
    db.add(row)
    try:
        db.flush()
        return True
    except IntegrityError:
        db.rollback()
        return False


def upsert_installation(db: Session, installation_id: int, login: str) -> Installation:
    inst = db.get(Installation, installation_id)
    if inst is None:
        inst = Installation(id=installation_id, account_login=login)
        db.add(inst)
        db.flush()
    else:
        inst.account_login = login
        inst.suspended = False
    return inst


def purge_installation(db: Session, installation_id: int) -> None:
    db.query(FindingRow).filter(FindingRow.installation_id == installation_id).delete()
    db.query(Review).filter(Review.installation_id == installation_id).delete()
    db.query(PullRequest).filter(PullRequest.installation_id == installation_id).delete()
    db.query(Repository).filter(Repository.installation_id == installation_id).delete()
    db.query(UserInstallation).filter(UserInstallation.installation_id == installation_id).delete()
    db.query(Installation).filter(Installation.id == installation_id).delete()


def purge_repos(db: Session, installation_id: int, github_ids: list[int]) -> None:
    repos = (
        db.execute(
            select(Repository).where(
                Repository.installation_id == installation_id,
                Repository.github_id.in_(github_ids),
            )
        )
        .scalars()
        .all()
    )
    ids = [r.id for r in repos]
    if not ids:
        return
    db.query(FindingRow).filter(
        FindingRow.installation_id == installation_id,
        FindingRow.review_id.in_(select(Review.id).where(Review.repository_id.in_(ids))),
    ).delete(synchronize_session=False)
    db.query(Review).filter(
        Review.installation_id == installation_id, Review.repository_id.in_(ids)
    ).delete(synchronize_session=False)
    db.query(PullRequest).filter(
        PullRequest.installation_id == installation_id, PullRequest.repository_id.in_(ids)
    ).delete(synchronize_session=False)
    db.query(Repository).filter(
        Repository.installation_id == installation_id, Repository.id.in_(ids)
    ).delete(synchronize_session=False)


def upsert_repo(db: Session, installation_id: int, github_id: int, full_name: str) -> Repository:
    row = db.execute(
        select(Repository).where(
            Repository.installation_id == installation_id, Repository.github_id == github_id
        )
    ).scalar_one_or_none()
    if row is None:
        row = Repository(
            installation_id=installation_id, github_id=github_id, full_name=full_name
        )
        db.add(row)
        db.flush()
    else:
        row.full_name = full_name
    return row


def save_review(
    db: Session,
    *,
    installation_id: int,
    repo: Repository,
    number: int,
    title: str,
    head_sha: str,
    status: str,
    findings: list[Finding],
    summary: str,
    model: str,
    provider: str,
    tokens_in: int,
    tokens_out: int,
    cost: float,
    latency: int,
) -> Review:
    pr = db.execute(
        select(PullRequest).where(
            PullRequest.installation_id == installation_id,
            PullRequest.repository_id == repo.id,
            PullRequest.number == number,
        )
    ).scalar_one_or_none()
    if pr is None:
        pr = PullRequest(
            installation_id=installation_id,
            repository_id=repo.id,
            number=number,
            title=title[:300],
            head_sha=head_sha,
        )
        db.add(pr)
        db.flush()
    else:
        pr.head_sha = head_sha
        pr.title = title[:300]
    review = Review(
        installation_id=installation_id,
        pull_request_id=pr.id,
        repository_id=repo.id,
        status=status,
        head_sha=head_sha,
        model=model,
        provider=provider,
        tokens_in=tokens_in,
        tokens_out=tokens_out,
        cost_usd=cost,
        latency_ms=latency,
        summary=summary,
        started_at=datetime.utcnow(),
        ended_at=datetime.utcnow(),
    )
    db.add(review)
    db.flush()
    for f in findings:
        db.add(
            FindingRow(
                installation_id=installation_id,
                review_id=review.id,
                file=f.file,
                line=f.line,
                severity=f.severity,
                category=f.category,
                title=f.title,
                explanation=f.explanation,
                suggested_fix=f.suggested_fix,
                confidence=f.confidence,
                evidence_quote=f.evidence_quote,
            )
        )
    return review


def user_has_installation(db: Session, user_id: int, installation_id: int) -> bool:
    row = db.get(UserInstallation, (user_id, installation_id))
    return row is not None


def ensure_user(db: Session, github_id: int, login: str) -> User:
    user = db.execute(select(User).where(User.github_id == github_id)).scalar_one_or_none()
    if user is None:
        user = User(github_id=github_id, login=login)
        db.add(user)
        db.flush()
    return user


def retention_cutoff_days() -> int:
    return 90


def purge_old_reviews(db: Session) -> int:
    cutoff = datetime.utcnow() - timedelta(days=retention_cutoff_days())
    old = db.execute(select(Review.id).where(Review.ended_at < cutoff)).scalars().all()
    if not old:
        return 0
    db.query(FindingRow).filter(FindingRow.review_id.in_(old)).delete(synchronize_session=False)
    db.query(Review).filter(Review.id.in_(old)).delete(synchronize_session=False)
    return len(old)
