from __future__ import annotations

import argparse
import asyncio
from pathlib import Path

from reviewradar.review.pipeline import run_review


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="reviewradar")
    sub = parser.add_subparsers(dest="cmd", required=True)
    rev = sub.add_parser("review", help="Review a unified diff file")
    rev.add_argument("diff", type=Path)
    rev.add_argument("--title", default="")
    rev.add_argument("--body", default="")
    rev.add_argument("--verify", action="store_true")
    args = parser.parse_args(argv)
    if args.cmd == "review":
        return asyncio.run(_review(args.diff, args.title, args.body, args.verify))
    return 1


async def _review(path: Path, title: str, body: str, verify: bool) -> int:
    text = path.read_text(encoding="utf-8")
    result = await run_review(text, title=title, body=body, verify=verify)
    print(f"files kept: {len(result.files)}")
    if result.skipped:
        print("skipped:")
        for p, reason in result.skipped:
            print(f"  {p}: {reason}")
    grouped: dict[str, list] = {}
    for f in result.findings:
        grouped.setdefault(f.file, []).append(f)
    if not result.findings:
        print("No findings.")
    for file, items in grouped.items():
        print(f"\n{file}")
        for f in items:
            print(f"  [{f.severity}/{f.category}] L{f.line} {f.title} (conf={f.confidence:.2f})")
            print(f"    {f.explanation}")
            print(f"    quote: {f.evidence_quote}")
    m = result.meta
    print(
        f"\ntokens in={m.input_tokens} out={m.output_tokens} "
        f"latency_ms={m.latency_ms} cost_usd={m.cost_usd:.6f} "
        f"provider={m.provider} model={m.model}"
    )
    if result.summary_notes:
        print("notes:")
        for n in result.summary_notes:
            print(f"  {n}")
    return 0
