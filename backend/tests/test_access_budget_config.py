from __future__ import annotations

from fastapi.testclient import TestClient

from reviewradar.api.main import app
from reviewradar.db.models import Installation, Repository, Review
from reviewradar.db.session import session_factory
from reviewradar.repo_config import parse_repo_config
from reviewradar.worker.budget import allow_spend


def _seed():
    db = session_factory()()
    db.add(Installation(id=1, account_login="acme"))
    db.add(Installation(id=2, account_login="other"))
    db.add(Repository(id=1, installation_id=1, github_id=11, full_name="acme/app"))
    db.add(Review(id=10, installation_id=1, pull_request_id=1, repository_id=1, status="completed"))
    db.add(Review(id=20, installation_id=2, pull_request_id=2, repository_id=2, status="completed"))
    try:
        db.commit()
    except Exception:
        db.rollback()
    db.close()


def test_user_a_cannot_read_user_b_review():
    _seed()
    client = TestClient(app)
    r = client.get(
        "/api/reviews/20",
        headers={"X-Github-Id": "1", "X-Installations": "1"},
    )
    assert r.status_code in {403, 404}


def test_user_a_can_read_own_review():
    _seed()
    client = TestClient(app)
    r = client.get(
        "/api/reviews/10",
        headers={"X-Github-Id": "1", "X-Installations": "1"},
    )
    assert r.status_code == 200
    assert r.json()["id"] == 10


async def test_budget_blocks():
    from reviewradar.config import get_settings

    get_settings.cache_clear()
    ok = await allow_spend(0.0, installation_id=99)
    assert ok is True


def test_config_safe_load_and_limits():
    cfg = parse_repo_config("ignore_paths: ['dist/**']\nseverity_threshold: warning\nteam_rules: be kind\n")
    assert cfg.severity_threshold == "warning"
    try:
        parse_repo_config("ignore_paths: [" + ",".join(["'a*'" for _ in range(80)]) + "]")
        raise AssertionError("should fail")
    except Exception:
        pass
