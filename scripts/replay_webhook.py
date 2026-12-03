#!/usr/bin/env python3
"""POST a saved GitHub webhook payload to the local API (HMAC-signed).

  set GITHUB_WEBHOOK_SECRET=...   # same value as the backend
  py -3.11 scripts/replay_webhook.py
"""
from __future__ import annotations

import hashlib
import hmac
import os
import sys
import urllib.request
import urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAYLOAD = ROOT / "backend" / "samples" / "webhook_pull_request.json"
DEFAULT_URL = os.environ.get("REVIEW_WEBHOOK_URL", "http://127.0.0.1:8000/webhook")


def main() -> int:
    secret = os.environ.get("GITHUB_WEBHOOK_SECRET", "")
    if not secret:
        print("Missing required environment variable GITHUB_WEBHOOK_SECRET", file=sys.stderr)
        return 2
    body = PAYLOAD.read_bytes()
    digest = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    req = urllib.request.Request(
        DEFAULT_URL,
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-Hub-Signature-256": "sha256=" + digest,
            "X-GitHub-Event": "pull_request",
            "X-GitHub-Delivery": os.environ.get("X_GITHUB_DELIVERY", "local-replay-1"),
            "User-Agent": "reviewradar-replay",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode("utf-8")
            print(resp.status, raw)
    except urllib.error.HTTPError as exc:
        print(exc.code, exc.read().decode("utf-8", errors="replace"), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
