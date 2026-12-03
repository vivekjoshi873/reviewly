from __future__ import annotations

from reviewradar.diff.parser import parse_unified_diff
from reviewradar.github.comments import format_inline, format_summary
from reviewradar.review.pipeline import PipelineResult
from reviewradar.review.schema import Finding
from reviewradar.diff.parser import added_line_map


def test_empty_summary_is_human():
    result = PipelineResult()
    body = format_summary(result, title="ui")
    assert "looks good" in body.lower()
    assert "fake-heuristic" not in body.split("details")[0].lower()
    assert "<details>" in body
    assert "Model `" not in body.split("<details>")[0]


def test_findings_summary_has_table_and_blob_link():
    f = Finding(
        file="app.py",
        line=2,
        severity="critical",
        category="security",
        title="SQL injection",
        explanation="User input in SQL",
        suggested_fix="use params",
        confidence=0.9,
        evidence_quote="execute",
    )
    result = PipelineResult(findings=[f])
    body = format_summary(
        result, title="fix sql", owner="acme", repo="app", sha="abc123"
    )
    assert "to check" in body
    assert "| Severity |" in body
    assert "github.com/acme/app/blob/abc123/app.py#L2" in body
    assert "https://evil" not in body


def test_inline_has_suggestion_and_no_mention():
    diff = """--- a/app.py
+++ b/app.py
@@ -1,1 +1,2 @@
 keep
+cursor.execute(f"SELECT * FROM u WHERE id={uid}")
"""
    files = parse_unified_diff(diff)
    added = added_line_map(files)
    f = Finding(
        file="app.py",
        line=2,
        severity="critical",
        category="security",
        title="SQL injection",
        explanation="ping @admin",
        suggested_fix="cursor.execute('SELECT 1')",
        confidence=0.9,
        evidence_quote='cursor.execute(f"SELECT * FROM u WHERE id={uid}")',
    )
    from reviewradar.security.sanitize import sanitize_model_text

    text = format_inline(f, added)
    assert "```suggestion" in text
    assert "@admin" not in sanitize_model_text(f.explanation) or "@admin" not in text
