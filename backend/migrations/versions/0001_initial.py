# backend/migrations/versions/0001_initial.py — Migration initiale des tables de base
"""Création des tables initiales : tracks, analysis_results, cache_keys et finds.

Revision ID: 0001_initial
Revises:
Create Date: 2026-11-30 16:28:00
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001_initial"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Crée les tables tracks, analysis_results, cache_keys et finds."""
    op.create_table(
        "tracks",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=300), nullable=False),
        sa.Column("artist", sa.String(length=300), nullable=False),
        sa.Column("album", sa.String(length=300), nullable=True),
        sa.Column("year", sa.String(length=10), nullable=True),
        sa.Column("cover_url", sa.Text(), nullable=True),
        sa.Column("shazam_url", sa.Text(), nullable=True),
        sa.Column("isrc", sa.String(length=20), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("isrc"),
    )

    op.create_table(
        "analysis_results",
        sa.Column("id", sa.String(length=16), nullable=False),
        sa.Column("status", sa.String(length=16), nullable=False),
        sa.Column("track_id", sa.Integer(), nullable=True),
        sa.Column("edit_speed", sa.Float(), nullable=True),
        sa.Column("kind", sa.String(length=16), nullable=True),
        sa.Column("method", sa.String(length=16), nullable=True),
        sa.Column("factor", sa.Float(), nullable=True),
        sa.Column("passage_start", sa.Float(), nullable=True),
        sa.Column("passage_end", sa.Float(), nullable=True),
        sa.Column("time_skew", sa.Float(), nullable=True),
        sa.Column("duration", sa.Float(), nullable=False),
        sa.Column("attempts", sa.Integer(), nullable=False),
        sa.Column("segments", sa.Integer(), nullable=False),
        sa.Column("elapsed", sa.Float(), nullable=False),
        sa.Column("recognizer", sa.String(length=16), nullable=False),
        sa.Column("peaks", sa.JSON(), nullable=True),
        sa.Column("sound_title", sa.String(length=300), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["track_id"], ["tracks.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "cache_keys",
        sa.Column("key", sa.String(length=120), nullable=False),
        sa.Column("result_id", sa.String(length=16), nullable=False),
        sa.ForeignKeyConstraint(["result_id"], ["analysis_results.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("key"),
    )

    op.create_table(
        "finds",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("artist", sa.String(length=200), nullable=False),
        sa.Column("cover_url", sa.Text(), nullable=True),
        sa.Column("source_url", sa.Text(), nullable=True),
        sa.Column("platform", sa.String(length=16), nullable=False),
        sa.Column("edit_speed", sa.Float(), nullable=True),
        sa.Column("kind", sa.String(length=16), nullable=False),
        sa.Column("method", sa.String(length=16), nullable=True),
        sa.Column("passage_start", sa.Float(), nullable=True),
        sa.Column("passage_end", sa.Float(), nullable=True),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("favorite", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("track_id", sa.Integer(), nullable=True),
        sa.Column("result_id", sa.String(length=16), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["result_id"], ["analysis_results.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["track_id"], ["tracks.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_finds_created_at", "finds", ["created_at"], unique=False)
    op.create_index("ix_finds_kind", "finds", ["kind"], unique=False)
    op.create_index("ix_finds_favorite", "finds", ["favorite"], unique=False)


def downgrade() -> None:
    """Supprime les tables initiales dans l'ordre inverse des dépendances."""
    op.drop_index("ix_finds_favorite", table_name="finds")
    op.drop_index("ix_finds_kind", table_name="finds")
    op.drop_index("ix_finds_created_at", table_name="finds")
    op.drop_table("finds")
    op.drop_table("cache_keys")
    op.drop_table("analysis_results")
    op.drop_table("tracks")
