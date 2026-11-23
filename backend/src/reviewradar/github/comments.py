from __future__ import annotations

from reviewradar.diff.parser import DiffFile, added_line_map
from reviewradar.review.pipeline import PipelineResult
from reviewradar.review.schema import Finding
from reviewradar.security.sanitize import sanitize_model_text


def _suggestion_ok(finding: Finding, added: dict[tuple[str, int], str]) -> bool:
    fix = (finding.suggested_fix or "").strip()
    if not fix or "\n" in fix.strip("\n"):
        return False
    if len(fix) > 200:
        return False
    line = added.get((finding.file, finding.line))
    return line is not None


def format_inline(finding: Finding, added: dict[tuple[str, int], str]) -> str:
    quote = sanitize_model_text(finding.evidence_quote)
    body = (
        f"**{finding.severity}** · {finding.category} · confidence {finding.confidence:.2f}\n\n"
        f"`{quote}`\n\n"
        f"{sanitize_model_text(finding.explanation)}\n"
    )
    if _suggestion_ok(finding, added):
        body += f"\n```suggestion\n{finding.suggested_fix.strip()}\n```\n"
    body += (
        f"\n<sub>{finding.category} · {finding.confidence:.2f} · "
        "thumbs on the dashboard if this helped</sub>"
    )
    return body


def format_summary(result: PipelineResult, *, title: str, extra: list[str] | None = None) -> str:
    counts = {"critical": 0, "warning": 0, "suggestion": 0}
    for f in result.findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    lines = [
        f"ReviewRadar looked at this PR ({sanitize_model_text(title)[:120] or 'untitled'}).",
        (
            f"Findings: {len(result.findings)} "
            f"(critical {counts['critical']}, warning {counts['warning']}, "
            f"suggestion {counts['suggestion']})."
        ),
    ]
    if not result.findings:
        lines.append("No issues to report.")
    if result.skipped:
        shown = ", ".join(f"{p} ({r})" for p, r in result.skipped[:15])
        lines.append(f"Skipped files: {shown}")
    if result.meta.omitted_patch:
        lines.append("Some GitHub file patches were omitted; review is incomplete.")
    if result.meta.file_cap_hit:
        lines.append("File count cap reached; remaining files were not reviewed.")
    if extra:
        lines.extend(extra)
    lines.append(
        f"\nModel `{result.meta.provider}/{result.meta.model}` · "
        f"{result.meta.latency_ms} ms · ~${result.meta.cost_usd:.4f}"
    )
    return "\n".join(lines)


def build_review_comments(result: PipelineResult, files: list[DiffFile]) -> list[dict]:
    added = added_line_map(files)
    comments: list[dict] = []
    for finding in result.findings:
        key = (finding.file, finding.line)
        if key not in added:
            continue
        if finding.evidence_quote.strip() not in added[key] and added[key].strip() not in finding.evidence_quote:
            continue
        comments.append(
            {
                "path": finding.file,
                "line": finding.line,
                "side": "RIGHT",
                "body": format_inline(finding, added),
            }
        )
    return comments[:10]
