from __future__ import annotations

from dataclasses import replace

from reviewradar.github.client import PullSnapshot
from reviewradar.worker.jobs import should_skip

SNAP = PullSnapshot(
    number=1,
    title="t",
    body="",
    head_sha="a",
    base_sha="b",
    base_ref="main",
    draft=False,
    state="open",
    user_login="alice",
    user_type="User",
    labels=[],
    is_fork=False,
    diff_text="",
    files=[],
    omitted_patch=False,
    file_cap_hit=False,
    html_url="",
    repo_full_name="acme/app",
)


def test_skip_draft_bot_closed_label_fork():
    assert should_skip(SNAP) is None
    assert should_skip(replace(SNAP, draft=True)) == "draft"
    assert should_skip(replace(SNAP, state="closed")) == "closed"
    assert should_skip(replace(SNAP, user_type="Bot")) == "bot"
    assert should_skip(replace(SNAP, labels=["skip-review"])) == "skip-review"
    assert should_skip(replace(SNAP, is_fork=True)) == "fork"
