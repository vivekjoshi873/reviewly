from __future__ import annotations

from reviewradar.diff.parser import parse_unified_diff


def extra_context_for_files(diff_text: str) -> str:
    """Best-effort enclosing function/class names for Python and JS/TS."""
    try:
        from tree_sitter import Language, Parser
        import tree_sitter_python as tspython
        import tree_sitter_javascript as tsjs
    except Exception:
        return ""
    py_lang = Language(tspython.language())
    js_lang = Language(tsjs.language())
    out: list[str] = []
    for f in parse_unified_diff(diff_text):
        if not f.path or f.is_binary:
            continue
        src_lines: dict[int, str] = {}
        for h in f.hunks:
            for ln in h.lines:
                if ln.new_lineno is not None:
                    src_lines[ln.new_lineno] = ln.content
        if not src_lines:
            continue
        max_ln = max(src_lines)
        src = "\n".join(src_lines.get(i, "") for i in range(1, max_ln + 1))
        lang = py_lang if f.path.endswith(".py") else js_lang if f.path.endswith((".js", ".ts", ".tsx", ".jsx")) else None
        if lang is None:
            continue
        parser = Parser(lang)
        tree = parser.parse(src.encode("utf-8"))
        added = [ln.new_lineno for h in f.hunks for ln in h.lines if ln.kind == "add" and ln.new_lineno]
        for line in added[:20]:
            node = tree.root_node
            # walk to smallest named node covering the line
            target_byte = _line_to_byte(src, line)
            hit = _cover(node, target_byte)
            if hit:
                out.append(f"{f.path}:{line} in {hit.type} {hit.text[:80]!r}")
    return "\n".join(out[:40])


def _line_to_byte(src: str, line: int) -> int:
    lines = src.split("\n")
    return sum(len(row) + 1 for row in lines[: max(0, line - 1)])


def _cover(node, byte_pos):
    hit = node
    for child in node.children:
        if child.start_byte <= byte_pos <= child.end_byte:
            inner = _cover(child, byte_pos)
            if inner:
                return inner
    return hit
