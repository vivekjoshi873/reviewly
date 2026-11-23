from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator

Severity = Literal["critical", "warning", "suggestion"]
Category = Literal["bug", "security", "performance", "maintainability"]
SEVERITY_RANK = {"critical": 0, "warning": 1, "suggestion": 2}


class Finding(BaseModel):
    file: str
    line: int = Field(ge=1)
    severity: Severity
    category: Category
    title: str = Field(min_length=1, max_length=120)
    explanation: str = Field(min_length=1, max_length=800)
    suggested_fix: str = Field(default="", max_length=800)
    confidence: float = Field(ge=0.0, le=1.0)
    evidence_quote: str = Field(min_length=1, max_length=400)

    @field_validator("file", "title", "explanation", "suggested_fix", "evidence_quote")
    @classmethod
    def _no_null(cls, v: str) -> str:
        return v.replace("\x00", "").strip()


class ReviewOutput(BaseModel):
    findings: list[Finding] = Field(default_factory=list)


JSON_SCHEMA: dict = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "findings": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "file": {"type": "string"},
                    "line": {"type": "integer", "minimum": 1},
                    "severity": {"type": "string", "enum": ["critical", "warning", "suggestion"]},
                    "category": {
                        "type": "string",
                        "enum": ["bug", "security", "performance", "maintainability"],
                    },
                    "title": {"type": "string"},
                    "explanation": {"type": "string"},
                    "suggested_fix": {"type": "string"},
                    "confidence": {"type": "number", "minimum": 0, "maximum": 1},
                    "evidence_quote": {"type": "string"},
                },
                "required": [
                    "file",
                    "line",
                    "severity",
                    "category",
                    "title",
                    "explanation",
                    "suggested_fix",
                    "confidence",
                    "evidence_quote",
                ],
            },
        }
    },
    "required": ["findings"],
}
