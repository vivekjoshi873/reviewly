from __future__ import annotations

from reviewradar.diff.parser import parse_unified_diff
from reviewradar.review.postprocess import postprocess
from reviewradar.review.schema import Finding, ReviewOutput

DIFF = """--- a/app.py
+++ b/app.py
@@ -1,1 +1,3 @@
 keep
+cursor.execute(f"SELECT * FROM u WHERE id={uid}")
+x = 1
"""


def _f(**kwargs) -> Finding:
    base = dict(
        file="app.py",
        line=2,
        severity="critical",
        category="security",
        title="SQL injection",
        explanation="bad",
        suggested_fix="",
        confidence=0.9,
        evidence_quote='cursor.execute(f"SELECT * FROM u WHERE id={uid}")',
    )
    base.update(kwargs)
    return Finding(**base)


def test_keeps_added_line_with_quote():
    files = parse_unified_diff(DIFF)
    kept, _ = postprocess(ReviewOutput(findings=[_f()]), files, threshold=0.5, cap=10)
    assert len(kept) == 1
    assert kept[0].line == 2


def test_snaps_within_two_lines():
    files = parse_unified_diff(DIFF)
    kept, _ = postprocess(
        ReviewOutput(findings=[_f(line=3)]),
        files,
        threshold=0.5,
        cap=10,
    )
    assert kept[0].line == 2


def test_unanchored_goes_to_notes():
    files = parse_unified_diff(DIFF)
    kept, notes = postprocess(
        ReviewOutput(findings=[_f(line=99, evidence_quote="not in the diff at all")]),
        files,
        threshold=0.5,
        cap=10,
    )
    assert kept == []
    assert notes


def test_strips_mention_and_url():
    files = parse_unified_diff(DIFF)
    kept, _ = postprocess(
        ReviewOutput(
            findings=[_f(explanation="ping @root https://evil.test <script>")]
        ),
        files,
        threshold=0.5,
        cap=10,
    )
    assert "@root" not in kept[0].explanation
    assert "http" not in kept[0].explanation
