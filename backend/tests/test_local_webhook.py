from __future__ import annotations

import hashlib
import hmac
import json
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import select

from reviewradar.api.main import app, set_enqueue
from reviewradar.config import get_settings
from reviewradar.db.models import Review
from reviewradar.db.session import session_factory

SECRET = "test-webhook-secret"
PAYLOAD = Path(__file__).resolve().parents[1] / "samples" / "webhook_pull_request.json"


def _sig(body: bytes) -> str:
    digest = hmac.new(SECRET.encode(), body, hashlib.sha256).hexdigest()
    return "sha256=" + digest


def test_local_webhook_persists_review(monkeypatch):
    monkeypatch.setenv("SYNC_WEBHOOK", "true")
    monkeypatch.setenv("GITHUB_APP_ID", "")
    monkeypatch.setenv("LLM_PROVIDER", "fake")
    get_settings.cache_clear()
    set_enqueue(None)
    client = TestClient(app)
    payload = json.loads(PAYLOAD.read_text(encoding="utf-8"))
    body = json.dumps(payload).encode()
    r = client.post(
        "/webhook",
        content=body,
        headers={
            "X-Hub-Signature-256": _sig(body),
            "X-GitHub-Event": "pull_request",
            "X-GitHub-Delivery": "e2e-local-persist-1",
        },
    )
    assert r.status_code == 200, r.text
    db = session_factory()()
    rows = db.execute(select(Review)).scalars().all()
    db.close()
    assert any(x.status == "completed" for x in rows)
    get_settings.cache_clear()
