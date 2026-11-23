from __future__ import annotations

import time
from pathlib import Path

import jwt

from reviewradar.config import get_settings

MAX_JWT_S = 9 * 60  # under 10 minutes


def load_private_key() -> str:
    settings = get_settings()
    path = settings.github_app_private_key_path
    if not path:
        raise RuntimeError("Missing required environment variable GITHUB_APP_PRIVATE_KEY_PATH")
    key_path = Path(path)
    if not key_path.is_file() or key_path.is_symlink():
        raise RuntimeError("GITHUB_APP_PRIVATE_KEY_PATH is not a regular file")
    return key_path.read_text(encoding="utf-8")


def app_jwt() -> str:
    settings = get_settings()
    if not settings.github_app_id:
        raise RuntimeError("Missing required environment variable GITHUB_APP_ID")
    now = int(time.time())
    payload = {"iat": now - 30, "exp": now + MAX_JWT_S, "iss": settings.github_app_id}
    return jwt.encode(payload, load_private_key(), algorithm="RS256")
