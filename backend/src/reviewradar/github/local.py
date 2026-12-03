from __future__ import annotations

from pathlib import Path
from typing import Any

from reviewradar.config import get_settings
from reviewradar.github.client import PullSnapshot


class LocalDiffClient:
    """Review a saved unified diff when GITHUB_APP_ID is unset (local replay / e2e)."""

    def __init__(self, *, installation_id: int, head_sha: str = "localsha") -> None:
        self.installation_id = installation_id
        self._sha = head_sha or "localsha"

    def _diff(self) -> str:
        settings = get_settings()
        raw = settings.local_diff_path.strip()
        path = Path(raw) if raw else Path(__file__).resolve().parents[3] / "samples" / "sql_injection.diff"
        return path.read_text(encoding="utf-8")[: settings.max_diff_bytes]

    async def fetch_pull(self, owner: str, repo: str, number: int, *, max_files: int = 50) -> PullSnapshot:
        diff = self._diff()
        return PullSnapshot(
            number=number,
            title=f"local replay {owner}/{repo}#{number}",
            body="",
            head_sha=self._sha,
            base_sha="base",
            base_ref="main",
            draft=False,
            state="open",
            user_login="local",
            user_type="User",
            labels=[],
            is_fork=False,
            diff_text=diff,
            files=[],
            omitted_patch=False,
            file_cap_hit=False,
            html_url="",
            repo_full_name=f"{owner}/{repo}",
        )

    async def create_review(
        self,
        owner: str,
        repo: str,
        number: int,
        *,
        body: str,
        comments: list[dict[str, Any]],
        commit_id: str,
    ) -> dict[str, Any]:
        return {"id": 0, "html_url": "", "local": True}

    async def get_pull_head(self, owner: str, repo: str, number: int) -> tuple[str, str]:
        return self._sha, "open"

    async def fetch_file(self, owner: str, repo: str, path: str, ref: str) -> str:
        return ""
