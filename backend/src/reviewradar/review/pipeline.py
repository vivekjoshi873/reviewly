from __future__ import annotations

from dataclasses import dataclass, field

from pydantic import ValidationError

from reviewradar.config import get_settings
from reviewradar.diff.filters import FilterResult, filter_files
from reviewradar.diff.parser import DiffFile, parse_unified_diff
from reviewradar.llm.base import LLMResult, get_provider
from reviewradar.review.prompts import (
    PROMPT_VERSION,
    SYSTEM_PROMPT,
    build_user_prompt,
    render_redacted_diff,
)
from reviewradar.review.postprocess import postprocess
from reviewradar.review.schema import Finding, JSON_SCHEMA, ReviewOutput
from reviewradar.review.verify import verify_findings
from reviewradar.security.redact import SecretHit, redact_added_lines


@dataclass
class PipelineMeta:
    input_tokens: int = 0
    output_tokens: int = 0
    latency_ms: int = 0
    cost_usd: float = 0.0
    model: str = ""
    provider: str = ""
    prompt_version: str = PROMPT_VERSION
    omitted_patch: bool = False
    file_cap_hit: bool = False


@dataclass
class PipelineResult:
    findings: list[Finding] = field(default_factory=list)
    summary_notes: list[str] = field(default_factory=list)
    skipped: list[tuple[str, str]] = field(default_factory=list)
    files: list[DiffFile] = field(default_factory=list)
    meta: PipelineMeta = field(default_factory=PipelineMeta)
    secret_hits: int = 0


def _secret_finding(hit: SecretHit) -> Finding:
    return Finding(
        file=hit.file,
        line=hit.line,
        severity="critical",
        category="security",
        title="Hardcoded secret",
        explanation="A secret-like credential was added. Move it to environment configuration. The value was redacted and never sent to the model.",
        suggested_fix="Load the secret from an environment variable.",
        confidence=1.0,
        evidence_quote=hit.redacted_line[:400],
    )


async def run_review(
    diff_text: str,
    *,
    title: str = "",
    body: str = "",
    team_rules: str = "",
    extra_context: str = "",
    static_findings: str = "",
    verify: bool = False,
    max_files: int = 50,
) -> PipelineResult:
    settings = get_settings()
    result = PipelineResult()
    if settings.kill_switch:
        result.summary_notes.append("kill switch enabled; skipped review")
        return result
    if len(diff_text.encode("utf-8")) > settings.max_diff_bytes:
        result.summary_notes.append("diff exceeded MAX_DIFF_BYTES; skipped")
        result.meta.omitted_patch = True
        return result

    parsed = parse_unified_diff(diff_text)
    filtered: FilterResult = filter_files(parsed, max_diff_bytes=settings.max_diff_bytes)
    result.skipped = [(s.path, s.reason) for s in filtered.skipped]
    kept = filtered.kept
    if len(kept) > max_files:
        result.meta.file_cap_hit = True
        for f in kept[max_files:]:
            result.skipped.append((f.path, "file-count-cap"))
        kept = kept[:max_files]
    result.files = kept
    if not kept:
        result.summary_notes.append("no reviewable files")
        return result

    kept, hits = redact_added_lines(kept)
    result.secret_hits = len(hits)
    secret_findings = [_secret_finding(h) for h in hits]

    redacted_diff = render_redacted_diff(kept)
    if "***REDACTED***" not in redacted_diff and hits:
        result.summary_notes.append("redaction inconsistency")
        return result

    user = build_user_prompt(
        redacted_diff=redacted_diff,
        title=title,
        body=body,
        team_rules=team_rules,
        extra_context=extra_context,
        static_findings=static_findings,
    )
    provider = get_provider()
    llm: LLMResult | None = None
    parsed_out: ReviewOutput | None = None
    last_err: Exception | None = None
    for _ in range(2):
        try:
            llm = await provider.complete(
                system=SYSTEM_PROMPT,
                user=user,
                schema=JSON_SCHEMA,
                model=settings.llm_model,
            )
            parsed_out = ReviewOutput.model_validate(llm.findings_payload)
            break
        except (ValidationError, Exception) as exc:
            last_err = exc
            parsed_out = None
    if llm:
        result.meta = PipelineMeta(
            input_tokens=llm.input_tokens,
            output_tokens=llm.output_tokens,
            latency_ms=llm.latency_ms,
            cost_usd=llm.cost_usd,
            model=llm.model,
            provider=llm.provider,
            omitted_patch=result.meta.omitted_patch,
            file_cap_hit=result.meta.file_cap_hit,
        )
    if parsed_out is None:
        result.summary_notes.append("model output invalid; review skipped")
        if last_err:
            result.summary_notes.append("model call failed")
        result.findings = secret_findings[: settings.max_comments]
        return result

    findings, notes = postprocess(parsed_out, kept)
    # Prefer secret findings; they never include the secret value.
    merged = _dedupe(secret_findings + findings)[: settings.max_comments]
    if verify:
        merged = await verify_findings(merged, kept, enabled=True)
        merged = _dedupe(secret_findings + merged)[: settings.max_comments]
    result.findings = merged
    result.summary_notes.extend(notes)
    return result


def _dedupe(items: list[Finding]) -> list[Finding]:
    seen: set[tuple[str, int, str]] = set()
    out: list[Finding] = []
    for f in items:
        k = (f.file, f.line, f.title.lower())
        if k in seen:
            continue
        seen.add(k)
        out.append(f)
    return out
