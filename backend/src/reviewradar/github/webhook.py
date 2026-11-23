from __future__ import annotations

import hashlib
import hmac
import json
from typing import Any

ALLOWED_EVENTS = {
    "pull_request": {"opened", "reopened", "synchronize", "ready_for_review"},
    "installation": {"created", "deleted", "suspend", "unsuspend"},
    "installation_repositories": {"added", "removed"},
}


def verify_signature(secret: str, body: bytes, header: str) -> bool:
    if not secret:
        raise RuntimeError("Missing required environment variable GITHUB_WEBHOOK_SECRET")
    if not header or not header.startswith("sha256="):
        return False
    digest = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    expected = "sha256=" + digest
    return hmac.compare_digest(expected, header)


def parse_event(event: str, body: bytes) -> dict[str, Any] | None:
    if event not in ALLOWED_EVENTS:
        return None
    try:
        payload = json.loads(body.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    action = str(payload.get("action") or "")
    if action not in ALLOWED_EVENTS[event]:
        return None
    payload["_event"] = event
    payload["_action"] = action
    return payload
