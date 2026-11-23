from __future__ import annotations

from reviewradar.config import get_settings
from reviewradar.diff.parser import DiffFile, added_line_map
from reviewradar.review.schema import SEVERITY_RANK, Finding, ReviewOutput
from reviewradar.security.sanitize import sanitize_model_text


def _quote_matches(quote: str, line: str) -> bool:
    q = quote.strip()
    if not q:
        return False
    return q in line or line.strip() in q or q.strip() == line.strip()


def postprocess(
    raw: ReviewOutput,
    files: list[DiffFile],
    *,
    threshold: float | None = None,
    cap: int | None = None,
) -> tuple[list[Finding], list[str]]:
    settings = get_settings()
    threshold = settings.confidence_threshold if threshold is None else threshold
    cap = settings.max_comments if cap is None else cap
    added = added_line_map(files)
    notes: list[str] = []
    kept: list[Finding] = []
    seen: set[tuple[str, int, str]] = set()

    for finding in raw.findings:
        finding.title = sanitize_model_text(finding.title)
        finding.explanation = sanitize_model_text(finding.explanation)
        finding.suggested_fix = sanitize_model_text(finding.suggested_fix)
        finding.evidence_quote = sanitize_model_text(finding.evidence_quote)
        if finding.confidence < threshold:
            notes.append(f"dropped low confidence {finding.file}:{finding.line}")
            continue
        key = (finding.file, finding.line, finding.title.lower())
        if key in seen:
            continue
        line_txt = added.get((finding.file, finding.line))
        if line_txt is not None and _quote_matches(finding.evidence_quote, line_txt):
            seen.add(key)
            kept.append(finding)
            continue
        snapped = None
        for (path, lineno), content in added.items():
            if path != finding.file:
                continue
            if abs(lineno - finding.line) <= 2 and _quote_matches(finding.evidence_quote, content):
                snapped = finding.model_copy(update={"line": lineno, "evidence_quote": content.strip()[:400]})
                break
        if snapped:
            skey = (snapped.file, snapped.line, snapped.title.lower())
            if skey not in seen:
                seen.add(skey)
                kept.append(snapped)
            continue
        notes.append(
            f"unanchored {finding.file}:{finding.line} {finding.title}"
        )

    kept.sort(key=lambda f: (SEVERITY_RANK.get(f.severity, 9), -f.confidence, f.file, f.line))
    if len(kept) > cap:
        extra = kept[cap:]
        kept = kept[:cap]
        notes.extend(f"capped {f.file}:{f.line}" for f in extra)
    return kept, notes
