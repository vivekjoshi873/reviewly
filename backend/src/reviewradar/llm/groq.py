from __future__ import annotations

import time
from typing import Any

import httpx

from reviewradar.config import get_settings
from reviewradar.llm.base import (
    LLMResult,
    Provider,
    estimate_cost,
    parse_json_payload,
    require_key,
)

GROQ_HOST = "https://api.groq.com"


class GroqProvider(Provider):
    name = "groq"

    async def complete(
        self,
        *,
        system: str,
        user: str,
        schema: dict[str, Any],
        model: str,
    ) -> LLMResult:
        settings = get_settings()
        key = require_key("GROQ_API_KEY", settings.groq_api_key)
        model = model or settings.llm_model
        url = f"{GROQ_HOST}/openai/v1/chat/completions"
        body = {
            "model": model,
            "temperature": 0.1,
            "max_tokens": int(settings.llm_max_tokens),
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": "review", "schema": schema, "strict": True},
            },
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        headers = {"Authorization": f"Bearer {key}"}
        start = time.perf_counter()
        last_err: Exception | None = None
        text = ""
        usage: dict[str, Any] = {}
        payload = None
        for _ in range(2):
            try:
                async with httpx.AsyncClient(timeout=settings.llm_timeout_s) as client:
                    resp = await client.post(url, json=body, headers=headers)
                    resp.raise_for_status()
                    data = resp.json()
                usage = data.get("usage") or {}
                text = data["choices"][0]["message"]["content"]
                payload = parse_json_payload(text)
                break
            except Exception as exc:  # noqa: BLE001
                last_err = exc
        if payload is None:
            raise RuntimeError("Groq completion failed") from last_err
        in_tok = int(usage.get("prompt_tokens") or 0)
        out_tok = int(usage.get("completion_tokens") or 0)
        latency = int((time.perf_counter() - start) * 1000)
        return LLMResult(
            findings_payload=payload,
            raw_text=text,
            input_tokens=in_tok,
            output_tokens=out_tok,
            latency_ms=latency,
            cost_usd=estimate_cost("groq", in_tok, out_tok),
            model=model,
            provider="groq",
        )
