"""init

Revision ID: 001
Revises:
Create Date: 2026-11-23
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("github_id", sa.Integer(), unique=True),
        sa.Column("login", sa.String(80)),
    )
    op.create_table(
        "installations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("account_login", sa.String(80)),
        sa.Column("suspended", sa.Boolean(), default=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now()),
    )
    op.create_table(
        "user_installations",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id"), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), primary_key=True),
    )
    op.create_table(
        "repositories",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), index=True),
        sa.Column("github_id", sa.Integer()),
        sa.Column("full_name", sa.String(200)),
        sa.Column("enabled", sa.Boolean(), default=True),
        sa.UniqueConstraint("installation_id", "github_id"),
    )
    op.create_table(
        "repo_config",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), index=True),
        sa.Column("repository_id", sa.Integer(), sa.ForeignKey("repositories.id")),
        sa.Column("ignore_paths", sa.Text(), default=""),
        sa.Column("severity_threshold", sa.String(20), default="suggestion"),
        sa.Column("categories", sa.String(200)),
        sa.Column("team_rules", sa.Text(), default=""),
    )
    op.create_table(
        "pull_requests",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), index=True),
        sa.Column("repository_id", sa.Integer(), sa.ForeignKey("repositories.id")),
        sa.Column("number", sa.Integer()),
        sa.Column("title", sa.String(300)),
        sa.Column("head_sha", sa.String(64)),
        sa.Column("state", sa.String(20)),
    )
    op.create_table(
        "reviews",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), index=True),
        sa.Column("pull_request_id", sa.Integer(), sa.ForeignKey("pull_requests.id")),
        sa.Column("repository_id", sa.Integer(), sa.ForeignKey("repositories.id")),
        sa.Column("status", sa.String(20)),
        sa.Column("head_sha", sa.String(64)),
        sa.Column("model", sa.String(80)),
        sa.Column("provider", sa.String(40)),
        sa.Column("tokens_in", sa.Integer()),
        sa.Column("tokens_out", sa.Integer()),
        sa.Column("cost_usd", sa.Float()),
        sa.Column("latency_ms", sa.Integer()),
        sa.Column("summary", sa.Text()),
        sa.Column("started_at", sa.DateTime(), nullable=True),
        sa.Column("ended_at", sa.DateTime(), nullable=True),
    )
    op.create_table(
        "findings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), sa.ForeignKey("installations.id"), index=True),
        sa.Column("review_id", sa.Integer(), sa.ForeignKey("reviews.id")),
        sa.Column("file", sa.String(400)),
        sa.Column("line", sa.Integer()),
        sa.Column("severity", sa.String(20)),
        sa.Column("category", sa.String(40)),
        sa.Column("title", sa.String(120)),
        sa.Column("explanation", sa.Text()),
        sa.Column("suggested_fix", sa.Text()),
        sa.Column("confidence", sa.Float()),
        sa.Column("evidence_quote", sa.Text()),
        sa.Column("feedback", sa.String(10), nullable=True),
        sa.Column("resolved", sa.Boolean(), default=False),
    )
    op.create_table(
        "webhook_deliveries",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("installation_id", sa.Integer(), index=True),
        sa.Column("delivery_id", sa.String(64), unique=True),
        sa.Column("event", sa.String(40)),
        sa.Column("received_at", sa.DateTime(), server_default=sa.func.now()),
    )


def downgrade() -> None:
    for t in [
        "webhook_deliveries",
        "findings",
        "reviews",
        "pull_requests",
        "repo_config",
        "repositories",
        "user_installations",
        "installations",
        "users",
    ]:
        op.drop_table(t)
