from __future__ import annotations

import json
import os
import subprocess
import tempfile
from pathlib import Path

from reviewradar.diff.parser import parse_unified_diff

# Our configs only — never the PR's.
RULES_DIR = Path(__file__).resolve().parent / "rules"
TIMEOUT_S = 20


def _write_files_from_diff(diff_text: str, root: Path) -> list[Path]:
    written: list[Path] = []
    files = parse_unified_diff(diff_text)
    for f in files:
        if f.is_deleted or f.is_binary or not f.path:
            continue
        rel = Path(f.path)
        if rel.is_absolute() or ".." in rel.parts:
            continue
        dest = (root / rel).resolve()
        if not str(dest).startswith(str(root.resolve())):
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        lines: dict[int, str] = {}
        for h in f.hunks:
            for ln in h.lines:
                if ln.new_lineno is not None:
                    lines[ln.new_lineno] = ln.content
        if not lines:
            continue
        max_ln = max(lines)
        body = "\n".join(lines.get(i, "") for i in range(1, max_ln + 1))
        dest.write_text(body, encoding="utf-8")
        written.append(dest)
    return written


def run_static_analysis(diff_text: str) -> str:
    """Run Bandit/Semgrep in a constrained subprocess. Output is untrusted."""
    root = Path(tempfile.mkdtemp(prefix="rr-sandbox-"))
    try:
        files = _write_files_from_diff(diff_text, root)
        if not files:
            return ""
        py_files = [str(p) for p in files if p.suffix == ".py"]
        chunks: list[str] = []
        env = {"PATH": os.environ.get("PATH", ""), "PYTHONSAFEPATH": "1"}
        if py_files:
            try:
                proc = subprocess.run(
                    ["bandit", "-f", "json", "-q", *py_files],
                    capture_output=True,
                    text=True,
                    timeout=TIMEOUT_S,
                    shell=False,
                    cwd=str(root),
                    env=env,
                    check=False,
                )
                chunks.append(proc.stdout[:4000])
            except (FileNotFoundError, subprocess.TimeoutExpired):
                chunks.append("bandit unavailable or timed out")
        semgrep_cfg = RULES_DIR / "semgrep.yml"
        if semgrep_cfg.is_file():
            try:
                proc = subprocess.run(
                    [
                        "semgrep",
                        "--config",
                        str(semgrep_cfg),
                        "--json",
                        "--quiet",
                        str(root),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=TIMEOUT_S,
                    shell=False,
                    cwd=str(root),
                    env=env,
                    check=False,
                )
                chunks.append(proc.stdout[:4000])
            except (FileNotFoundError, subprocess.TimeoutExpired):
                chunks.append("semgrep unavailable or timed out")
        # Never include raw secrets; caller already redacts before LLM.
        return json.dumps({"tool_output": "\n".join(chunks)[:6000]})
    finally:
        # best-effort cleanup
        for p in sorted(root.rglob("*"), reverse=True):
            try:
                if p.is_file() and not p.is_symlink():
                    p.unlink()
                elif p.is_dir():
                    p.rmdir()
            except OSError:
                pass
        try:
            root.rmdir()
        except OSError:
            pass
