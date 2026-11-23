from __future__ import annotations

import json
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any

from reviewradar.config import get_settings


@dataclass
class LLMResult:
    findings_payload: dict[str, Any]
    raw_text: str
    input_tokens: int
    output_tokens: int
    latency_ms: int
    cost_usd: float
    model: str
    provider: str


class Provider(ABC):
    name: str

    @abstractmethod
    async def complete(
        self,
        *,
        system: str,
        user: str,
        schema: dict[str, Any],
        model: str,
    ) -> LLMResult:
        raise NotImplementedError


def parse_json_payload(text: str) -> dict[str, Any]:
    text = text.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.startswith("json"):
            text = text[4:]
    return json.loads(text)


def require_key(var_name: str, value: str) -> str:
    if not value:
        raise RuntimeError(f"Missing required environment variable {var_name}")
    return value


def estimate_cost(provider: str, input_tokens: int, output_tokens: int) -> float:
    # Approximate public list prices; used for accounting only.
    rates = {
        "gemini": (0.075 / 1_000_000, 0.30 / 1_000_000),
        "groq": (0.05 / 1_000_000, 0.08 / 1_000_000),
        "fake": (0.0, 0.0),
    }
    inn, out = rates.get(provider, (0.0, 0.0))
    return round(input_tokens * inn + output_tokens * out, 8)


def get_provider(name: str | None = None) -> Provider:
    from reviewradar.llm.fake import FakeProvider
    from reviewradar.llm.gemini import GeminiProvider
    from reviewradar.llm.groq import GroqProvider

    settings = get_settings()
    key = (name or settings.llm_provider).lower()
    if key == "fake":
        return FakeProvider()
    if key == "gemini":
        return GeminiProvider()
    if key == "groq":
        return GroqProvider()
    raise RuntimeError("LLM_PROVIDER must be one of: fake, gemini, groq")
