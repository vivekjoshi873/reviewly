from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field, ValidationError, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).resolve().parents[2] / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    llm_provider: str = Field(default="fake", alias="LLM_PROVIDER")
    llm_model: str = Field(default="fake-heuristic", alias="LLM_MODEL")
    llm_verify_provider: str = Field(default="fake", alias="LLM_VERIFY_PROVIDER")
    llm_verify_model: str = Field(default="fake-heuristic", alias="LLM_VERIFY_MODEL")
    gemini_api_key: str = Field(default="", alias="GEMINI_API_KEY")
    groq_api_key: str = Field(default="", alias="GROQ_API_KEY")
    github_app_id: str = Field(default="", alias="GITHUB_APP_ID")
    github_app_private_key_path: str = Field(default="", alias="GITHUB_APP_PRIVATE_KEY_PATH")
    github_webhook_secret: str = Field(default="", alias="GITHUB_WEBHOOK_SECRET")
    github_api_base: str = Field(default="https://api.github.com", alias="GITHUB_API_BASE")
    database_url: str = Field(
        default="postgresql://reviewradar:CHANGE_ME@localhost:5432/reviewradar",
        alias="DATABASE_URL",
    )
    redis_url: str = Field(default="redis://localhost:6379/0", alias="REDIS_URL")
    daily_budget_usd: float = Field(default=1.0, alias="DAILY_BUDGET_USD")
    global_budget_usd: float = Field(default=10.0, alias="GLOBAL_BUDGET_USD")
    max_diff_bytes: int = Field(default=200_000, alias="MAX_DIFF_BYTES")
    kill_switch: bool = Field(default=False, alias="KILL_SWITCH")
    review_forks: bool = Field(default=False, alias="REVIEW_FORKS")
    sentry_dsn: str = Field(default="", alias="SENTRY_DSN")
    confidence_threshold: float = Field(default=0.6, alias="CONFIDENCE_THRESHOLD")
    max_comments: int = Field(default=10, alias="MAX_COMMENTS")
    llm_timeout_s: float = Field(default=30.0, alias="LLM_TIMEOUT_S")
    llm_max_tokens: int = Field(default=2048, alias="LLM_MAX_TOKENS")
    webhook_max_bytes: int = Field(default=1_000_000, alias="WEBHOOK_MAX_BYTES")
    post_on_clean: bool = Field(default=True, alias="POST_ON_CLEAN")
    dashboard_api_secret: str = Field(default="", alias="DASHBOARD_API_SECRET")
    frontend_origin: str = Field(default="http://localhost:3000", alias="FRONTEND_ORIGIN")
    local_diff_path: str = Field(default="", alias="LOCAL_DIFF_PATH")
    sync_webhook: bool = Field(default=False, alias="SYNC_WEBHOOK")

    @field_validator("llm_provider", "llm_verify_provider")
    @classmethod
    def _provider(cls, v: str) -> str:
        allowed = {"fake", "gemini", "groq"}
        v = (v or "").strip().lower()
        if v not in allowed:
            raise ValueError("LLM_PROVIDER must be one of: fake, gemini, groq")
        return v

    @field_validator("github_api_base")
    @classmethod
    def _host(cls, v: str) -> str:
        if v.rstrip("/") not in {"https://api.github.com"}:
            raise ValueError("GITHUB_API_BASE must be the allowlisted GitHub API host")
        return v.rstrip("/")


def format_settings_error(exc: ValidationError) -> str:
    parts: list[str] = []
    for err in exc.errors():
        loc = ".".join(str(x) for x in err.get("loc", ()))
        name = loc.upper() if loc else "SETTINGS"
        parts.append(f"Invalid configuration for {name}: {err.get('type', 'error')}")
    return "; ".join(parts) or "Invalid configuration"


@lru_cache
def get_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as exc:
        raise RuntimeError(format_settings_error(exc)) from None
