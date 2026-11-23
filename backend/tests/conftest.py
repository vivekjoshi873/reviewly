from __future__ import annotations

import os

os.environ.setdefault("LLM_PROVIDER", "fake")
os.environ.setdefault("LLM_MODEL", "fake-heuristic")
os.environ.setdefault("LLM_VERIFY_PROVIDER", "fake")
os.environ.setdefault("LLM_VERIFY_MODEL", "fake-heuristic")

from reviewradar.config import get_settings

get_settings.cache_clear()
