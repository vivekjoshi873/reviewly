from __future__ import annotations

from dataclasses import dataclass, field

import yaml
from pydantic import BaseModel, Field, ValidationError, field_validator

MAX_CONFIG_BYTES = 8192
MAX_GLOBS = 50
MAX_RULES_CHARS = 2000


class RepoConfigModel(BaseModel):
    ignore_paths: list[str] = Field(default_factory=list)
    severity_threshold: str = "suggestion"
    categories: list[str] = Field(
        default_factory=lambda: ["bug", "security", "performance", "maintainability"]
    )
    team_rules: str = ""

    @field_validator("ignore_paths")
    @classmethod
    def _globs(cls, v: list[str]) -> list[str]:
        if len(v) > MAX_GLOBS:
            raise ValueError("too many ignore_paths")
        out: list[str] = []
        for item in v:
            if len(item) > 80 or "\n" in item:
                continue
            # reject unbounded regex-like
            if item.count("*") > 4 or item.count("{") > 0:
                continue
            out.append(item)
        return out

    @field_validator("severity_threshold")
    @classmethod
    def _sev(cls, v: str) -> str:
        if v not in {"critical", "warning", "suggestion"}:
            raise ValueError("invalid severity_threshold")
        return v

    @field_validator("categories")
    @classmethod
    def _cat(cls, v: list[str]) -> list[str]:
        allowed = {"bug", "security", "performance", "maintainability"}
        return [c for c in v if c in allowed]

    @field_validator("team_rules")
    @classmethod
    def _rules(cls, v: str) -> str:
        return v[:MAX_RULES_CHARS]


@dataclass
class LoadedConfig:
    ignore_paths: list[str] = field(default_factory=list)
    severity_threshold: str = "suggestion"
    categories: list[str] = field(default_factory=list)
    team_rules: str = ""


def parse_repo_config(text: str) -> LoadedConfig:
    if len(text.encode("utf-8")) > MAX_CONFIG_BYTES:
        raise ValueError("config too large")
    data = yaml.safe_load(text) or {}
    if not isinstance(data, dict):
        raise ValueError("config must be a mapping")
    model = RepoConfigModel.model_validate(data)
    return LoadedConfig(
        ignore_paths=model.ignore_paths,
        severity_threshold=model.severity_threshold,
        categories=model.categories,
        team_rules=model.team_rules,
    )


async def load_repo_config(client, owner: str, repo: str, base_ref: str) -> LoadedConfig:
    try:
        text = await client.fetch_file(owner, repo, ".reviewradar.yml", base_ref)
        return parse_repo_config(text)
    except ValidationError:
        return LoadedConfig()
    except Exception:
        return LoadedConfig()
