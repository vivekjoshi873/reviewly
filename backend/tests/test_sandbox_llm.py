from __future__ import annotations

import pytest

from reviewradar.llm.base import require_key
from reviewradar.sandbox.runner import _write_files_from_diff, run_static_analysis


def test_require_key_names_variable_not_value():
    with pytest.raises(RuntimeError) as exc:
        require_key("GEMINI_API_KEY", "")
    assert "GEMINI_API_KEY" in str(exc.value)
    assert "secret" not in str(exc.value).lower()


def test_sandbox_rejects_traversal(tmp_path, monkeypatch):
    diff = """--- a/../../etc/passwd
+++ b/../../etc/passwd
@@ -0,0 +1,1 @@
+pwn
"""
    written = _write_files_from_diff(diff, tmp_path)
    assert written == []


def test_static_analysis_returns_untrusted_json():
    diff = """--- a/app.py
+++ b/app.py
@@ -1 +1,2 @@
 x=1
+cursor.execute(f"SELECT * FROM t WHERE id={uid}")
"""
    out = run_static_analysis(diff)
    assert isinstance(out, str)
