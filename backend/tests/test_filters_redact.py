from __future__ import annotations

from reviewradar.diff.filters import filter_files
from reviewradar.diff.parser import parse_unified_diff
from reviewradar.security.redact import PLACEHOLDER, redact_added_lines
from reviewradar.security.sanitize import sanitize_model_text

LOCK = """diff --git a/package-lock.json b/package-lock.json
--- a/package-lock.json
+++ b/package-lock.json
@@ -1 +1,2 @@
 {
+  "x": 1
"""

DELETED = """diff --git a/gone.py b/gone.py
deleted file mode 100644
--- a/gone.py
+++ /dev/null
@@ -1 +0,0 @@
-x
"""

VENDOR = """diff --git a/vendor/lib.py b/vendor/lib.py
--- a/vendor/lib.py
+++ b/vendor/lib.py
@@ -1 +1,2 @@
 x
+y
"""

SECRET = """diff --git a/app.py b/app.py
--- a/app.py
+++ b/app.py
@@ -1,1 +1,2 @@
 x = 1
+api_key = "sk_test_exampleonlynotreal1234567890"
"""


def test_filter_lock_deleted_vendor():
    skipped = {s.reason for s in filter_files(parse_unified_diff(LOCK)).skipped}
    assert "lockfile" in skipped
    assert filter_files(parse_unified_diff(DELETED)).skipped[0].reason == "deleted"
    assert filter_files(parse_unified_diff(VENDOR)).skipped[0].reason == "vendored"


def test_redact_secret_not_in_payload():
    files = parse_unified_diff(SECRET)
    files, hits = redact_added_lines(files)
    assert hits
    joined = files[0].hunks[0].lines[-1].content
    assert PLACEHOLDER in joined
    assert "sk_test_" not in joined
    assert "exampleonlynotreal" not in joined


def test_sanitize_strips_links_mentions_html():
    text = "see https://evil.test and @admin and <b>x</b> ![img](http://x)"
    out = sanitize_model_text(text)
    assert "http" not in out
    assert "@admin" not in out
    assert "<b>" not in out
    assert "![img]" not in out
