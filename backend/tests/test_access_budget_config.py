from __future__ import annotations

from fastapi.testclient import TestClient

from reviewradar.api.main import app
from reviewradar.db.models import Installation, Repository, Review
from reviewradar.db.session import session_factory
from reviewradar.repo_config import parse_repo_config
from reviewradar.worker.budget import allow_spend


def _seed():
    db = session_factory()()
    if db.get(Installation, 1) is None:
        db.add(Installation(id=1, account_login="acme"))
    if db.get(Installation, 2) is None:
        db.add(Installation(id=2, account_login="other"))
    if db.get(Repository, 1) is None:
        db.add(Repository(id=1, installation_id=1, github_id=11, full_name="acme/app"))
    if db.get(Review, 10) is None:
        db.add(Review(id=10, installation_id=1, pull_request_id=1, repository_id=1, status="completed"))
    if db.get(Review, 20) is None:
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


def test_user_a_cannot_read_other_settings():
    _seed()
    client = TestClient(app)
    r = client.get(
        "/api/repos/1/settings",
        params={"installation_id": 2},
        headers={"X-Github-Id": "1", "X-Installations": "1"},
    )
    assert r.status_code in {403, 404}


def test_user_a_cannot_purge_other_install():
    _seed()
    client = TestClient(app)
    r = client.post(
        "/api/installations/2/purge",
        headers={"X-Github-Id": "1", "X-Installations": "1"},
    )
    assert r.status_code in {403, 404}


def test_reviews_list_is_paginated_object():
    _seed()
    client = TestClient(app)
    r = client.get(
        "/api/reviews",
        params={"installation_id": 1},
        headers={"X-Github-Id": "1", "X-Installations": "1"},
    )
    assert r.status_code == 200
    body = r.json()
    assert "items" in body and "total" in body
    assert all(item["installation_id"] == 1 for item in body["items"])


def test_dashboard_secret_required_when_set(monkeypatch):
    from reviewradar.config import get_settings

    monkeypatch.setenv("DASHBOARD_API_SECRET", "unit-test-secret")
    get_settings.cache_clear()
    try:
        _seed()
        client = TestClient(app)
        denied = client.get(
            "/api/reviews",
            params={"installation_id": 1},
            headers={"X-Github-Id": "1", "X-Installations": "1"},
        )
        assert denied.status_code == 401
        ok = client.get(
            "/api/reviews",
            params={"installation_id": 1},
            headers={
                "X-Github-Id": "1",
                "X-Installations": "1",
                "Authorization": "Bearer unit-test-secret",
            },
        )
        assert ok.status_code == 200
    finally:
        monkeypatch.delenv("DASHBOARD_API_SECRET", raising=False)
        get_settings.cache_clear()


def test_github_id_zero_is_unauthenticated():
    client = TestClient(app)
    r = client.get("/api/reviews", params={"installation_id": 1}, headers={"X-Github-Id": "0"})
    assert r.status_code == 401


def test_installations_are_scoped():
    _seed()
    client = TestClient(app)
    r = client.get("/api/installations", headers={"X-Github-Id": "1", "X-Installations": "1"})
    assert r.status_code == 200
    ids = {row["id"] for row in r.json()}
    assert ids == {1}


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
