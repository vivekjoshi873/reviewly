from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from redis.asyncio import Redis

from reviewradar.config import get_settings

_local_locks: dict[str, asyncio.Lock] = {}


@asynccontextmanager
async def pr_lock(key: str, redis: Redis | None = None) -> AsyncIterator[bool]:
    if redis is None:
        lock = _local_locks.setdefault(key, asyncio.Lock())
        async with lock:
            yield True
        return
    token = await redis.set(f"lock:{key}", "1", nx=True, ex=120)
    if not token:
        yield False
        return
    try:
        yield True
    finally:
        await redis.delete(f"lock:{key}")


async def debounce_key(redis: Redis | None, key: str, seconds: int = 8) -> bool:
    """Return True if this is the latest debounce ticket."""
    if redis is None:
        return True
    await redis.set(f"debounce:{key}", "1", ex=seconds)
    await asyncio.sleep(seconds)
    return bool(await redis.exists(f"debounce:{key}"))


def redis_from_settings() -> Redis | None:
    url = get_settings().redis_url
    if not url:
        return None
    try:
        return Redis.from_url(url, decode_responses=True)
    except Exception:
        return None
