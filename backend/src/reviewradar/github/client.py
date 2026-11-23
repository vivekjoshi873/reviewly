from __future__ import annotations

from dataclasses import dataclass
from typing import Any
from urllib.parse import urlparse

import httpx

from reviewradar.config import get_settings
from reviewradar.github.auth import app_jwt

ALLOWED_HOSTS = {"api.github.com"}


@dataclass
class PullSnapshot:
    number: int
    title: str
    body: str
    head_sha: str
    base_sha: str
    base_ref: str
    draft: bool
    state: str
    user_login: str
    user_type: str
    labels: list[str]
    is_fork: bool
    diff_text: str
    files: list[dict[str, Any]]
    omitted_patch: bool
    file_cap_hit: bool
    html_url: str
    repo_full_name: str


def _check_url(url: str) -> None:
    host = urlparse(url).hostname or ""
    if host not in ALLOWED_HOSTS:
        raise RuntimeError("Refusing non-allowlisted GitHub host")


class GitHubClient:
    def __init__(self, *, installation_id: int, token: str | None = None) -> None:
        self.installation_id = installation_id
        self._token = token
        self.base = get_settings().github_api_base

    async def installation_token(self) -> str:
        if self._token:
            return self._token
        url = f"{self.base}/app/installations/{self.installation_id}/access_tokens"
        _check_url(url)
        headers = {
            "Authorization": f"Bearer {app_jwt()}",
            "Accept": "application/vnd.github+json",
        }
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, headers=headers)
            resp.raise_for_status()
            token = resp.json()["token"]
        self._token = token
        return token

    async def _get(self, url: str, accept: str = "application/vnd.github+json") -> httpx.Response:
        _check_url(url)
        token = await self.installation_token()
        headers = {"Authorization": f"Bearer {token}", "Accept": accept}
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(url, headers=headers)
            resp.raise_for_status()
            return resp

    async def fetch_pull(self, owner: str, repo: str, number: int, *, max_files: int = 50) -> PullSnapshot:
        pr = (await self._get(f"{self.base}/repos/{owner}/{repo}/pulls/{number}")).json()
        files_resp = await self._get(f"{self.base}/repos/{owner}/{repo}/pulls/{number}/files?per_page=100")
        files = files_resp.json()
        file_cap = len(files) > max_files
        files = files[:max_files]
        omitted = any(f.get("patch") is None and f.get("status") != "removed" for f in files)
        diff = await self._get(
            f"{self.base}/repos/{owner}/{repo}/pulls/{number}",
            accept="application/vnd.github.diff",
        )
        labels = [str(x.get("name")) for x in pr.get("labels") or []]
        head = pr.get("head") or {}
        base = pr.get("base") or {}
        return PullSnapshot(
            number=int(pr["number"]),
            title=str(pr.get("title") or ""),
            body=str(pr.get("body") or ""),
            head_sha=str(head.get("sha") or ""),
            base_sha=str(base.get("sha") or ""),
            base_ref=str(base.get("ref") or ""),
            draft=bool(pr.get("draft")),
            state=str(pr.get("state") or ""),
            user_login=str((pr.get("user") or {}).get("login") or ""),
            user_type=str((pr.get("user") or {}).get("type") or ""),
            labels=labels,
            is_fork=bool(head.get("repo") and head["repo"].get("full_name") != f"{owner}/{repo}"),
            diff_text=diff.text[: get_settings().max_diff_bytes],
            files=files,
            omitted_patch=omitted,
            file_cap_hit=file_cap,
            html_url=str(pr.get("html_url") or ""),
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
        url = f"{self.base}/repos/{owner}/{repo}/pulls/{number}/reviews"
        _check_url(url)
        token = await self.installation_token()
        payload = {"commit_id": commit_id, "body": body, "event": "COMMENT", "comments": comments}
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                url,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github+json",
                },
                json=payload,
            )
            resp.raise_for_status()
            return resp.json()

    async def get_pull_head(self, owner: str, repo: str, number: int) -> tuple[str, str]:
        pr = (await self._get(f"{self.base}/repos/{owner}/{repo}/pulls/{number}")).json()
        return str((pr.get("head") or {}).get("sha") or ""), str(pr.get("state") or "")

    async def fetch_file(self, owner: str, repo: str, path: str, ref: str) -> str:
        # config from BASE branch only
        if ".." in path or path.startswith("/"):
            raise RuntimeError("invalid path")
        url = f"{self.base}/repos/{owner}/{repo}/contents/{path}?ref={ref}"
        resp = await self._get(url)
        data = resp.json()
        import base64

        if data.get("encoding") == "base64":
            raw = base64.b64decode(data["content"])
            if len(raw) > 16_384:
                raise RuntimeError("config too large")
            return raw.decode("utf-8")
        return ""

    async def user_installations(self, user_token: str) -> list[int]:
        url = f"{self.base}/user/installations"
        _check_url(url)
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.get(
                url,
                headers={
                    "Authorization": f"Bearer {user_token}",
                    "Accept": "application/vnd.github+json",
                },
            )
            resp.raise_for_status()
            return [int(i["id"]) for i in resp.json().get("installations") or []]
