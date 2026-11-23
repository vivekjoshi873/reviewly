from __future__ import annotations

from reviewradar.diff.parser import parse_unified_diff, added_line_map

MULTI = """diff --git a/a.py b/a.py
index 111..222 100644
--- a/a.py
+++ b/a.py
@@ -1,3 +1,4 @@
 def a():
-    return 1
+    return 2
+    return 3
     pass
diff --git a/b.py b/b.py
--- a/b.py
+++ b/b.py
@@ -10,2 +10,3 @@ def b():
     x = 1
+    y = 2
     z = 3
"""

NO_COMMA = """--- a/x.py
+++ b/x.py
@@ -1 +1,2 @@
 old
+new
"""

INSIDE_PLUSPLUS = """--- a/x.py
+++ b/x.py
@@ -1,2 +1,3 @@
 keep
++++ still an added line
 --- also added-looking but this is deletion? wait
"""

# Inside hunk, a line starting with +++ is an added line whose content is "++ still..."
INSIDE = """--- a/x.py
+++ b/x.py
@@ -1,3 +1,4 @@
 keep
-gone
+++ added pluses
+--- added dashes
"""

EMPTY_CTX = """--- a/x.py
+++ b/x.py
@@ -1,2 +1,3 @@
 a
 
+b
"""

CRLF = "--- a/x.py\r\n+++ b/x.py\r\n@@ -1 +1,2 @@\r\n old\r\n+new\r\n"

NO_NL = """--- a/x.py
+++ b/x.py
@@ -1 +1,2 @@
 old
+new
\\ No newline at end of file
"""

NEW_FILE = """diff --git a/n.py b/n.py
new file mode 100644
--- /dev/null
+++ b/n.py
@@ -0,0 +1,2 @@
+hello
+world
"""

DELETED = """diff --git a/d.py b/d.py
deleted file mode 100644
--- a/d.py
+++ /dev/null
@@ -1,1 +0,0 @@
-bye
"""

RENAME = """diff --git a/old.py b/new.py
rename from old.py
rename to new.py
--- a/old.py
+++ b/new.py
@@ -1 +1,2 @@
 x
+y
"""

BINARY = """diff --git a/x.bin b/x.bin
index 1..2
Binary files a/x.bin and b/x.bin differ
"""

TWO_HUNKS = """--- a/x.py
+++ b/x.py
@@ -1,1 +1,2 @@
 a
+b
@@ -10,1 +11,2 @@
 c
+d
"""


def test_multiple_files_and_hunks():
    files = parse_unified_diff(MULTI)
    assert [f.path for f in files] == ["a.py", "b.py"]
    added = added_line_map(files)
    assert added[("a.py", 2)].strip() == "return 2"
    assert added[("a.py", 3)].strip() == "return 3"
    assert added[("b.py", 11)].strip() == "y = 2"


def test_hunk_header_without_commas():
    files = parse_unified_diff(NO_COMMA)
    added = added_line_map(files)
    assert added[("x.py", 2)].strip() == "new"


def test_plusplus_inside_hunk_not_file_header():
    files = parse_unified_diff(INSIDE)
    added = added_line_map(files)
    assert any("added pluses" in v for v in added.values())
    assert any("added dashes" in v for v in added.values())
    assert len(files) == 1


def test_empty_context_and_crlf_and_no_newline():
    files = parse_unified_diff(EMPTY_CTX)
    assert files[0].hunks[0].lines[1].kind == "ctx"
    files = parse_unified_diff(CRLF)
    assert added_line_map(files)[("x.py", 2)].strip() == "new"
    files = parse_unified_diff(NO_NL)
    assert added_line_map(files)[("x.py", 2)].strip() == "new"


def test_new_deleted_rename_binary():
    n = parse_unified_diff(NEW_FILE)[0]
    assert n.is_new and added_line_map([n])[("n.py", 1)] == "hello"
    d = parse_unified_diff(DELETED)[0]
    assert d.is_deleted and d.new_path is None
    r = parse_unified_diff(RENAME)[0]
    assert r.is_renamed and r.path == "new.py"
    b = parse_unified_diff(BINARY)[0]
    assert b.is_binary


def test_two_hunks_line_numbers():
    added = added_line_map(parse_unified_diff(TWO_HUNKS))
    assert added[("x.py", 2)].strip() == "b"
    assert added[("x.py", 12)].strip() == "d"
