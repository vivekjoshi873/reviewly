from __future__ import annotations

import re

URL_RE = re.compile(r"https?://[^\s)>\]]+", re.IGNORECASE)
IMG_RE = re.compile(r"!\[[^\]]*]\([^)]*\)")
HTML_RE = re.compile(r"</?[a-zA-Z][^>]{0,200}>")
MENTION_RE = re.compile(r"@[A-Za-z0-9_-]{1,39}")
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
MAX_LEN = 800


def sanitize_model_text(text: str | None) -> str:
    if not text:
        return ""
    out = URL_RE.sub("", text)
    out = IMG_RE.sub("", out)
    out = HTML_RE.sub("", out)
    out = MENTION_RE.sub("", out)
    out = CTRL_RE.sub("", out)
    out = out.replace("```suggestion", "```text")
    return out.strip()[:MAX_LEN]
