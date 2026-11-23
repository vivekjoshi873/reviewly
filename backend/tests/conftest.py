from __future__ import annotations

import os

os.environ.setdefault("LLM_PROVIDER", "fake")
os.environ.setdefault("LLM_MODEL", "fake-heuristic")
os.environ.setdefault("LLM_VERIFY_PROVIDER", "fake")
os.environ.setdefault("LLM_VERIFY_MODEL", "fake-heuristic")
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ.setdefault("GITHUB_WEBHOOK_SECRET", "test-webhook-secret")
os.environ.setdefault("GITHUB_API_BASE", "https://api.github.com")

from reviewradar.config import get_settings
from reviewradar.db.session import init_db, reset_engine

get_settings.cache_clear()
reset_engine()
init_db()
