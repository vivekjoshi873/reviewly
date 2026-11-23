from __future__ import annotations

from datetime import date

from redis.asyncio import Redis

from reviewradar.config import get_settings

_local_spend: dict[str, float] = {}


async def allow_spend(amount: float, *, installation_id: int, redis: Redis | None = None) -> bool:
    settings = get_settings()
    if settings.kill_switch:
        return False
    day = date.today().isoformat()
    daily_key = f"budget:daily:{installation_id}:{day}"
    global_key = "budget:global"
    if redis is None:
        daily = _local_spend.get(daily_key, 0.0) + amount
        glob = _local_spend.get(global_key, 0.0) + amount
        if daily > settings.daily_budget_usd or glob > settings.global_budget_usd:
            return False
        _local_spend[daily_key] = daily
        _local_spend[global_key] = glob
        return True
    daily = float(await redis.incrbyfloat(daily_key, amount))
    await redis.expire(daily_key, 86400)
    glob = float(await redis.incrbyfloat(global_key, amount))
    if daily > settings.daily_budget_usd or glob > settings.global_budget_usd:
        return False
    return True


async def queue_depth_ok(redis: Redis | None, max_depth: int = 100) -> bool:
    if redis is None:
        return True
    n = await redis.llen("arq:queue")
    return int(n) < max_depth
