from __future__ import annotations

import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from cases import all_cases  # noqa: E402
from reviewradar.review.pipeline import run_review  # noqa: E402


async def run_one(case: dict, *, verify: bool) -> dict:
    result = await run_review(case["diff"], title=case["id"], verify=verify)
    cats = {f.category for f in result.findings}
    expect = set(case["expect"])
    tp = 1 if expect and (expect & cats) else 0
    fn = 1 if expect and not (expect & cats) else 0
    fp = len(result.findings) if case["kind"] == "clean" else 0
    return {
        "id": case["id"],
        "kind": case["kind"],
        "findings": len(result.findings),
        "tp": tp,
        "fn": fn,
        "fp": fp,
        "latency_ms": result.meta.latency_ms,
        "cost_usd": result.meta.cost_usd,
    }


async def main() -> None:
    cases = all_cases()
    rows = []
    for verify in (False, True):
        stats = {"verify": verify, "tp": 0, "fn": 0, "fp": 0, "n": len(cases), "clean_noise": 0}
        for case in cases:
            r = await run_one(case, verify=verify)
            stats["tp"] += r["tp"]
            stats["fn"] += r["fn"]
            stats["fp"] += r["fp"]
            if case["kind"] == "clean":
                stats["clean_noise"] += r["findings"]
        den = stats["tp"] + stats["fp"]
        stats["precision"] = round(stats["tp"] / den, 3) if den else 1.0
        rec_d = stats["tp"] + stats["fn"]
        stats["recall"] = round(stats["tp"] / rec_d, 3) if rec_d else 1.0
        rows.append(stats)
    print(json.dumps({"cases": len(cases), "runs": rows}, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
