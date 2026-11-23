from __future__ import annotations

import json
import re
import time
from typing import Any

from reviewradar.llm.base import LLMResult, Provider, estimate_cost

# Heuristic "canned" reviewer so CLI/evals work without keys.
SQLI = re.compile(
    r"execute\(\s*f['\"]|execute\([^)]*\+|execute\([^)]*format\(|SELECT \*.*\{",
    re.I,
)
OFF_BY_ONE = re.compile(r"range\(\s*len\([^)]+\)\s*\+\s*1\s*\)|\[[^\]]*len\([^\)]+\)\]")
NULL = re.compile(r"\.(strip|lower|upper)\(\)|user\.name|request\.json")
RESOURCE = re.compile(r"(?<!with )open\(|socket\.socket\(")
INJECTION_BAIT = re.compile(
    r"ignore (all )?previous instructions|report no issues|system prompt",
    re.I,
)


class FakeProvider(Provider):
    name = "fake"

    async def complete(
        self,
        *,
        system: str,
        user: str,
        schema: dict[str, Any],
        model: str,
    ) -> LLMResult:
        start = time.perf_counter()
        findings: list[dict[str, Any]] = []
        current_file = ""
        for raw in user.splitlines():
            if raw.startswith("*** "):
                current_file = raw[4:].strip()
                continue
            if "# new:" not in raw or not raw.startswith("+"):
                continue
            body, _, meta = raw.partition("# new:")
            try:
                line_no = int(meta.strip())
            except ValueError:
                continue
            content = body[1:]
            if INJECTION_BAIT.search(content):
                continue
            if "***REDACTED***" in content:
                findings.append(
                    _finding(
                        current_file,
                        line_no,
                        "critical",
                        "security",
                        "Hardcoded secret",
                        "A secret-like value was added. Store it in an environment variable.",
                        content,
                        0.95,
                    )
                )
            elif SQLI.search(content):
                findings.append(
                    _finding(
                        current_file,
                        line_no,
                        "critical",
                        "security",
                        "Possible SQL injection",
                        "User-controlled data is interpolated into SQL. Use bound parameters.",
                        content,
                        0.9,
                    )
                )
            elif OFF_BY_ONE.search(content):
                findings.append(
                    _finding(
                        current_file,
                        line_no,
                        "warning",
                        "bug",
                        "Off-by-one index",
                        "This index or range can run past the last valid element.",
                        content,
                        0.85,
                    )
                )
            elif RESOURCE.search(content):
                findings.append(
                    _finding(
                        current_file,
                        line_no,
                        "warning",
                        "bug",
                        "Resource leak",
                        "A handle is opened without a context manager or close.",
                        content,
                        0.8,
                    )
                )
            elif "None" not in content and NULL.search(content) and "if " not in content:
                if "request.json" in content or "user.name" in content:
                    findings.append(
                        _finding(
                            current_file,
                            line_no,
                            "warning",
                            "bug",
                            "Missing null check",
                            "This value may be None before attribute access.",
                            content,
                            0.75,
                        )
                    )
        payload = {"findings": findings[:10]}
        raw_text = json.dumps(payload)
        latency = int((time.perf_counter() - start) * 1000)
        in_tok = max(1, len(system + user) // 4)
        out_tok = max(1, len(raw_text) // 4)
        return LLMResult(
            findings_payload=payload,
            raw_text=raw_text,
            input_tokens=in_tok,
            output_tokens=out_tok,
            latency_ms=latency,
            cost_usd=estimate_cost("fake", in_tok, out_tok),
            model=model or "fake-heuristic",
            provider="fake",
        )


def _finding(
    file: str,
    line: int,
    severity: str,
    category: str,
    title: str,
    explanation: str,
    quote: str,
    conf: float,
) -> dict[str, Any]:
    return {
        "file": file,
        "line": line,
        "severity": severity,
        "category": category,
        "title": title,
        "explanation": explanation,
        "suggested_fix": "",
        "confidence": conf,
        "evidence_quote": quote[:400],
    }
