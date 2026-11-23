from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Literal

HUNK_RE = re.compile(
    r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@",
)
GIT_DIFF_RE = re.compile(r"^diff --git (?:a/)?(.+) (?:b/)?(.+)$")
NO_NEWLINE = "\\ No newline at end of file"


@dataclass
class DiffLine:
    kind: Literal["add", "del", "ctx"]
    old_lineno: int | None
    new_lineno: int | None
    content: str
    raw: str


@dataclass
class Hunk:
    old_start: int
    old_count: int
    new_start: int
    new_count: int
    header: str
    lines: list[DiffLine] = field(default_factory=list)


@dataclass
class DiffFile:
    old_path: str | None
    new_path: str | None
    is_binary: bool = False
    is_new: bool = False
    is_deleted: bool = False
    is_renamed: bool = False
    hunks: list[Hunk] = field(default_factory=list)
    raw_bytes: int = 0

    @property
    def path(self) -> str:
        return self.new_path or self.old_path or ""


def _strip_ab(path: str) -> str:
    path = path.strip().strip('"')
    if path.startswith("a/") or path.startswith("b/"):
        return path[2:]
    return path


def _split_git_paths(line: str) -> tuple[str, str] | None:
    if not line.startswith("diff --git "):
        return None
    rest = line[len("diff --git ") :]
    # quoted paths: "a/foo bar" "b/foo bar"
    if rest.startswith('"'):
        parts = re.findall(r'"([^"]*)"', rest)
        if len(parts) >= 2:
            return _strip_ab(parts[0]), _strip_ab(parts[1])
    bits = rest.split(" ")
    if len(bits) >= 2:
        return _strip_ab(bits[0]), _strip_ab(bits[-1])
    return None


def parse_unified_diff(text: str) -> list[DiffFile]:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = text.split("\n")
    files: list[DiffFile] = []
    current: DiffFile | None = None
    hunk: Hunk | None = None
    old_i = 0
    new_i = 0
    old_left = 0
    new_left = 0
    i = 0
    file_start = 0

    def close_file(end: int) -> None:
        nonlocal current, hunk
        if current is not None:
            chunk = "\n".join(lines[file_start:end])
            current.raw_bytes = len(chunk.encode("utf-8"))
            files.append(current)
        current = None
        hunk = None

    while i < len(lines):
        line = lines[i]
        git_paths = _split_git_paths(line)
        if git_paths:
            close_file(i)
            file_start = i
            old_p, new_p = git_paths
            current = DiffFile(old_path=old_p, new_path=new_p)
            hunk = None
            i += 1
            continue

        if current is None and (line.startswith("--- ") or line.startswith("+++ ")):
            # plain unified diff without git header
            close_file(i)
            file_start = i
            current = DiffFile(old_path=None, new_path=None)

        if current is None:
            i += 1
            continue

        if line.startswith("Binary files ") or line.startswith("GIT binary patch"):
            current.is_binary = True
            hunk = None
            i += 1
            continue
        if line == "new file mode" or line.startswith("new file mode "):
            current.is_new = True
            i += 1
            continue
        if line.startswith("deleted file mode "):
            current.is_deleted = True
            i += 1
            continue
        if line.startswith("rename from "):
            current.is_renamed = True
            current.old_path = line[len("rename from ") :]
            i += 1
            continue
        if line.startswith("rename to "):
            current.is_renamed = True
            current.new_path = line[len("rename to ") :]
            i += 1
            continue

        if hunk is None:
            if line.startswith("--- "):
                p = line[4:].strip()
                if p == "/dev/null":
                    current.is_new = True
                    current.old_path = None
                else:
                    current.old_path = _strip_ab(p.split("\t")[0])
                i += 1
                continue
            if line.startswith("+++ "):
                p = line[4:].strip()
                if p == "/dev/null":
                    current.is_deleted = True
                    current.new_path = None
                else:
                    current.new_path = _strip_ab(p.split("\t")[0])
                i += 1
                continue

        m = HUNK_RE.match(line)
        if m and (hunk is None or (old_left <= 0 and new_left <= 0)):
            old_start = int(m.group(1))
            old_count = int(m.group(2)) if m.group(2) is not None else 1
            new_start = int(m.group(3))
            new_count = int(m.group(4)) if m.group(4) is not None else 1
            hunk = Hunk(
                old_start=old_start,
                old_count=old_count,
                new_start=new_start,
                new_count=new_count,
                header=line,
            )
            current.hunks.append(hunk)
            old_i = old_start
            new_i = new_start
            old_left = old_count
            new_left = new_count
            i += 1
            continue

        if hunk is not None and (old_left > 0 or new_left > 0):
            if line.startswith(NO_NEWLINE) or line.startswith("\\ "):
                i += 1
                continue
            if line.startswith("+"):
                hunk.lines.append(
                    DiffLine("add", None, new_i, line[1:], line)
                )
                new_i += 1
                new_left = max(0, new_left - 1)
            elif line.startswith("-"):
                hunk.lines.append(
                    DiffLine("del", old_i, None, line[1:], line)
                )
                old_i += 1
                old_left = max(0, old_left - 1)
            else:
                content = line[1:] if line.startswith(" ") else line
                hunk.lines.append(
                    DiffLine("ctx", old_i, new_i, content, line)
                )
                old_i += 1
                new_i += 1
                old_left = max(0, old_left - 1)
                new_left = max(0, new_left - 1)
            i += 1
            continue

        i += 1

    close_file(len(lines))
    return files


def added_line_map(files: list[DiffFile]) -> dict[tuple[str, int], str]:
    out: dict[tuple[str, int], str] = {}
    for f in files:
        if f.is_deleted or f.is_binary:
            continue
        for h in f.hunks:
            for ln in h.lines:
                if ln.kind == "add" and ln.new_lineno is not None:
                    out[(f.path, ln.new_lineno)] = ln.content
    return out
