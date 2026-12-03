from __future__ import annotations

from reviewradar.diff.parser import DiffFile, added_line_map
from reviewradar.review.pipeline import PipelineResult
from reviewradar.review.schema import Finding
from reviewradar.security.sanitize import sanitize_model_text

SEV_LABEL = {"critical": "Critical", "warning": "Warning", "suggestion": "Suggestion"}
SEV_MARK = {"critical": "🔴", "warning": "🟠", "suggestion": "🔵"}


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
    title = sanitize_model_text(finding.title)
    why = sanitize_model_text(finding.explanation)
    sev = SEV_LABEL.get(finding.severity, finding.severity)
    mark = SEV_MARK.get(finding.severity, "•")
    body = (
        f"{mark} **{sev}** · `{sanitize_model_text(finding.category)}`\n\n"
        f"### {title}\n\n"
        f"> `{quote}`\n\n"
        f"{why}\n"
    )
    if _suggestion_ok(finding, added):
        body += f"\n```suggestion\n{finding.suggested_fix.strip()}\n```\n"
    body += "\n<sub>ReviewRadar · only added diff lines.</sub>"
    return body


def _blob_url(owner: str, repo: str, sha: str, path: str, line: int) -> str:
    if not owner or not repo or not sha:
        return ""
    safe_path = path.lstrip("/")
    return f"https://github.com/{owner}/{repo}/blob/{sha}/{safe_path}#L{line}"


def format_summary(
    result: PipelineResult,
    *,
    title: str,
    extra: list[str] | None = None,
    owner: str = "",
    repo: str = "",
    sha: str = "",
) -> str:
    counts = {"critical": 0, "warning": 0, "suggestion": 0}
    for f in result.findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1
    n = len(result.findings)
    scanned = len(result.files)
    skipped_n = len(result.skipped)
    heading_title = sanitize_model_text(title)[:80] or "this PR"

    if n == 0:
        lines = [
            "## ReviewRadar",
            "",
            "### Walkthrough",
            "",
            f"No issues on the **added lines** in **{heading_title}**. Looks good "
            f"({scanned} file{'s' if scanned != 1 else ''} reviewed).",
        ]
    else:
        bits = []
        if counts["critical"]:
            bits.append(f"{counts['critical']} critical")
        if counts["warning"]:
            bits.append(f"{counts['warning']} warning")
        if counts["suggestion"]:
            bits.append(f"{counts['suggestion']} suggestion")
        lines = [
            "## ReviewRadar",
            "",
            f"**Action required:** {', '.join(bits)} — {n} thing{'s' if n != 1 else ''} to check.",
            "",
            "### Walkthrough",
            "",
            f"Reviewed **added lines** in **{heading_title}** "
            f"({scanned} file{'s' if scanned != 1 else ''}). "
            "Inline notes are on **Files changed**; apply a suggestion there if one is offered.",
            "",
            "### Changes",
            "",
            "| Severity | File | Issue |",
            "| --- | --- | --- |",
        ]
        for f in result.findings:
            label = SEV_LABEL.get(f.severity, f.severity)
            loc = f"`{f.file}:{f.line}`"
            url = _blob_url(owner, repo, sha, f.file, f.line)
            if url:
                loc = f"[`{f.file}:{f.line}`]({url})"
            issue = sanitize_model_text(f.title).replace("|", "/")
            lines.append(f"| {label} | {loc} | {issue} |")

    if skipped_n:
        lines.append("")
        lines.append(f"Skipped {skipped_n} file(s) (lockfile, generated, binary, or over size).")
    if result.meta.omitted_patch:
        lines.append("Some patches were omitted by GitHub; this review may be incomplete.")
    if result.meta.file_cap_hit:
        lines.append("File cap reached; remaining files were not reviewed.")
    if extra:
        lines.extend(extra)

    lines += [
        "",
        "<details>",
        "<summary>Review details</summary>",
        "",
        f"- Provider `{sanitize_model_text(result.meta.provider)}` / `{sanitize_model_text(result.meta.model)}`",
        f"- {result.meta.latency_ms} ms · ~${result.meta.cost_usd:.4f}",
        "- Only **added** diff lines are commented. PR text is treated as untrusted.",
        "",
        "</details>",
    ]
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
