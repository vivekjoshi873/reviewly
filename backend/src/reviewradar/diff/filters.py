from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import PurePosixPath

from reviewradar.diff.parser import DiffFile

LOCKFILES = {
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "poetry.lock",
    "Cargo.lock",
    "Gemfile.lock",
    "go.sum",
    "composer.lock",
    "Pipfile.lock",
    "uv.lock",
}
MINIFIED_SUFFIXES = (".min.js", ".min.css", ".min.mjs", ".map")
BINARY_EXT = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".eot",
    ".pdf",
    ".zip",
    ".gz",
    ".tar",
    ".pyc",
    ".exe",
    ".dll",
    ".so",
    ".bin",
}
VENDORED_PARTS = {
    "vendor",
    "node_modules",
    "third_party",
    ".venv",
    "venv",
    "dist",
    "build",
    "__pycache__",
}
GENERATED_HINTS = (".generated.", "generated/", "autogen/")
MAX_FILE_BYTES = 80_000


@dataclass
class Skip:
    path: str
    reason: str


@dataclass
class FilterResult:
    kept: list[DiffFile] = field(default_factory=list)
    skipped: list[Skip] = field(default_factory=list)


def _reason(f: DiffFile, max_diff_bytes: int) -> str | None:
    path = f.path
    name = PurePosixPath(path).name
    parts = set(PurePosixPath(path).parts)
    if f.is_binary:
        return "binary"
    if f.is_deleted:
        return "deleted"
    if name in LOCKFILES:
        return "lockfile"
    lower = path.lower()
    if any(lower.endswith(s) for s in MINIFIED_SUFFIXES):
        return "minified"
    if PurePosixPath(path).suffix.lower() in BINARY_EXT:
        return "media-or-binary-ext"
    if parts & VENDORED_PARTS:
        return "vendored"
    if any(h in lower for h in GENERATED_HINTS):
        return "generated"
    if f.raw_bytes > MAX_FILE_BYTES:
        return "file-too-large"
    if f.raw_bytes > max_diff_bytes:
        return "over-max-diff-bytes"
    return None


def filter_files(files: list[DiffFile], max_diff_bytes: int = 200_000) -> FilterResult:
    result = FilterResult()
    kept_bytes = 0
    for f in files:
        why = _reason(f, max_diff_bytes)
        if why:
            result.skipped.append(Skip(path=f.path or "(unknown)", reason=why))
            continue
        if kept_bytes + f.raw_bytes > max_diff_bytes:
            result.skipped.append(Skip(path=f.path or "(unknown)", reason="over-max-diff-bytes"))
            continue
        kept_bytes += f.raw_bytes
        result.kept.append(f)
    return result
