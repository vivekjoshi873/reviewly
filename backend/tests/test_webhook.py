from __future__ import annotations

import hashlib
import hmac
import json

from fastapi.testclient import TestClient

from reviewradar.api.main import app, set_enqueue
from reviewradar.config import get_settings
from reviewradar.diff.parser import parse_unified_diff
from reviewradar.github.comments import build_review_comments
from reviewradar.review.pipeline import run_review
from reviewradar.review.schema import Finding
from reviewradar.review.postprocess import postprocess
from reviewradar.review.schema import ReviewOutput

SECRET = "test-webhook-secret"


def _sig(body: bytes) -> str:
    digest = hmac.new(SECRET.encode(), body, hashlib.sha256).hexdigest()
    return "sha256=" + digest


def test_rejects_bad_signature():
    client = TestClient(app)
    body = b'{"action":"opened"}'
    r = client.post(
        "/webhook",
        content=body,
        headers={
            "X-Hub-Signature-256": "sha256=deadbeef",
            "X-GitHub-Event": "pull_request",
            "X-GitHub-Delivery": "d1",
        },
    )
    assert r.status_code == 400


def test_rejects_oversized():
    client = TestClient(app)
    body = b"x" * (get_settings().webhook_max_bytes + 1)
    r = client.post(
        "/webhook",
        content=body,
        headers={
            "X-Hub-Signature-256": _sig(body),
            "X-GitHub-Event": "pull_request",
            "X-GitHub-Delivery": "d-big",
        },
    )
    assert r.status_code == 413


def test_replayed_delivery_is_idempotent():
    jobs: list[dict] = []

    async def capture(**kw):
        jobs.append(kw)

    set_enqueue(capture)
    client = TestClient(app)
    payload = {
        "action": "opened",
        "installation": {"id": 1},
        "repository": {"full_name": "acme/app"},
        "pull_request": {"number": 7, "head": {"sha": "abc"}},
    }
    body = json.dumps(payload).encode()
    headers = {
        "X-Hub-Signature-256": _sig(body),
        "X-GitHub-Event": "pull_request",
        "X-GitHub-Delivery": "delivery-unique-1",
    }
    a = client.post("/webhook", content=body, headers=headers)
    b = client.post("/webhook", content=body, headers=headers)
    assert a.status_code == 200
    assert b.status_code == 200
    assert b.json().get("duplicate") is True
    assert len(jobs) == 1
    set_enqueue(None)


def test_inline_comments_only_on_added_lines():
    diff = """--- a/app.py
+++ b/app.py
@@ -1,1 +1,2 @@
 keep
+cursor.execute(f"SELECT * FROM u WHERE id={uid}")
"""
    files = parse_unified_diff(diff)
    raw = ReviewOutput(
        findings=[
            Finding(
                file="app.py",
                line=2,
                severity="critical",
                category="security",
                title="SQL injection",
                explanation="bad https://evil.test @admin",
                suggested_fix="cursor.execute('SELECT * FROM u WHERE id=%s', (uid,))",
                confidence=0.9,
                evidence_quote='cursor.execute(f"SELECT * FROM u WHERE id={uid}")',
            ),
            Finding(
                file="app.py",
                line=1,
                severity="warning",
                category="bug",
                title="ghost",
                explanation="not added",
                suggested_fix="",
                confidence=0.9,
                evidence_quote="keep",
            ),
        ]
    )
    kept, _ = postprocess(raw, files, threshold=0.1, cap=10)
    from reviewradar.review.pipeline import PipelineResult

    result = PipelineResult(findings=kept, files=files)
    comments = build_review_comments(result, files)
    assert len(comments) == 1
    assert comments[0]["line"] == 2
    assert "https://" not in comments[0]["body"]
    assert "@admin" not in comments[0]["body"]
    assert "```suggestion" in comments[0]["body"]
