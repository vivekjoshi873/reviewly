from __future__ import annotations

import hmac
import time
from dataclasses import dataclass

from fastapi import Header, HTTPException, Request

from reviewradar.config import get_settings

# github_id -> allowed installation ids (GitHub result cached at login; TTL 60s)
_cache: dict[int, tuple[float, set[int]]] = {}
TTL = 60.0


@dataclass
class Principal:
    github_id: int
    login: str
    installations: set[int]


def cache_access(github_id: int, installations: set[int]) -> None:
    _cache[github_id] = (time.time(), installations)


def cached_installations(github_id: int) -> set[int] | None:
    hit = _cache.get(github_id)
    if not hit:
        return None
    ts, ids = hit
    if time.time() - ts > TTL:
        return None
    return ids


def require_installation(principal: Principal, installation_id: int) -> None:
    if installation_id not in principal.installations:
        raise HTTPException(status_code=404, detail="not found")


async def get_principal(
    request: Request,
    x_github_id: int | None = Header(default=None, alias="X-Github-Id"),
    x_github_login: str = Header(default="dev", alias="X-Github-Login"),
    x_installations: str = Header(default="", alias="X-Installations"),
) -> Principal:
    # BFF (Next.js) sends identity after OAuth. Resource IDs in the URL are not enough.
    secret = get_settings().dashboard_api_secret
    if secret:
        auth = request.headers.get("authorization") or ""
        expected = "Bearer " + secret
        if len(auth) != len(expected) or not hmac.compare_digest(auth, expected):
            raise HTTPException(status_code=401, detail="unauthenticated")
    if x_github_id is None or x_github_id <= 0:
        raise HTTPException(status_code=401, detail="unauthenticated")
    parsed = {int(x) for x in x_installations.split(",") if x.strip().isdigit()}
    cached = cached_installations(x_github_id)
    allowed = parsed if parsed else (cached or set())
    if parsed:
        cache_access(x_github_id, parsed)
    return Principal(github_id=x_github_id, login=x_github_login[:80], installations=allowed)
