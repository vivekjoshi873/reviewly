from __future__ import annotations

import time
from typing import Any

import httpx

from reviewradar.llm.base import (
    LLMResult,
    Provider,
    estimate_cost,
    parse_json_payload,
    require_key,
)
from reviewradar.config import get_settings

GEMINI_HOST = "https://generativelanguage.googleapis.com"


class GeminiProvider(Provider):
    name = "gemini"

    async def complete(
        self,
        *,
        system: str,
        user: str,
        schema: dict[str, Any],
        model: str,
    ) -> LLMResult:
        settings = get_settings()
        key = require_key("GEMINI_API_KEY", settings.gemini_api_key)
        model = model or settings.llm_model
        url = f"{GEMINI_HOST}/v1beta/models/{model}:generateContent"
        body = {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": user}]}],
            "generationConfig": {
                "temperature": 0.1,
                "maxOutputTokens": int(settings.llm_max_tokens),
                "responseMimeType": "application/json",
                "responseSchema": schema,
            },
        }
        start = time.perf_counter()
        last_err: Exception | None = None
        text = ""
        usage: dict[str, Any] = {}
        for _ in range(2):
            try:
                async with httpx.AsyncClient(timeout=settings.llm_timeout_s) as client:
                    resp = await client.post(url, params={"key": key}, json=body)
                    resp.raise_for_status()
                    data = resp.json()
                usage = data.get("usageMetadata") or {}
                text = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                )
                payload = parse_json_payload(text)
                break
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                payload = None
        else:
            raise RuntimeError("Gemini completion failed") from last_err
        in_tok = int(usage.get("promptTokenCount") or 0)
        out_tok = int(usage.get("candidatesTokenCount") or 0)
        latency = int((time.perf_counter() - start) * 1000)
        return LLMResult(
            findings_payload=payload,
            raw_text=text,
            input_tokens=in_tok,
            output_tokens=out_tok,
            latency_ms=latency,
            cost_usd=estimate_cost("gemini", in_tok, out_tok),
            model=model,
            provider="gemini",
        )
