from __future__ import annotations

import re
from dataclasses import dataclass

from reviewradar.diff.parser import DiffFile, DiffLine

PLACEHOLDER = "***REDACTED***"

# Bounded patterns only (fixed quantifiers).
PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("aws-access-key", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("github-token", re.compile(r"gh[pousr]_[A-Za-z0-9_]{10,40}")),
    ("stripe-key", re.compile(r"sk_(?:live|test)_[A-Za-z0-9]{10,40}")),
    ("google-api-key", re.compile(r"AIza[0-9A-Za-z_-]{20,40}")),
    ("jwt", re.compile(r"eyJ[A-Za-z0-9_-]{10,40}\.[A-Za-z0-9_-]{10,80}\.[A-Za-z0-9_-]{10,80}")),
    (
        "private-key",
        re.compile(
            r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\sA-Za-z0-9+/=]{20,400}-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"
        ),
    ),
    (
        "high-entropy-assignment",
        re.compile(
            r"""(?:api[_-]?key|secret|token|password|passwd|auth)\s*[=:]\s*['\"][A-Za-z0-9/+_\-=]{20,80}['\"]""",
            re.IGNORECASE,
        ),
    ),
]


@dataclass
class SecretHit:
    file: str
    line: int
    kind: str
    redacted_line: str


def _redact_text(text: str) -> tuple[str, list[str]]:
    kinds: list[str] = []
    out = text
    for kind, pat in PATTERNS:
        if pat.search(out):
            kinds.append(kind)
            out = pat.sub(PLACEHOLDER, out)
    return out, kinds


def redact_added_lines(files: list[DiffFile]) -> tuple[list[DiffFile], list[SecretHit]]:
    hits: list[SecretHit] = []
    for f in files:
        for h in f.hunks:
            new_lines: list[DiffLine] = []
            for ln in h.lines:
                if ln.kind != "add" or ln.new_lineno is None:
                    new_lines.append(ln)
                    continue
                redacted, kinds = _redact_text(ln.content)
                if kinds:
                    hits.append(
                        SecretHit(
                            file=f.path,
                            line=ln.new_lineno,
                            kind=kinds[0],
                            redacted_line=redacted,
                        )
                    )
                    ln = DiffLine(ln.kind, ln.old_lineno, ln.new_lineno, redacted, "+" + redacted)
                new_lines.append(ln)
            h.lines = new_lines
    return files, hits
