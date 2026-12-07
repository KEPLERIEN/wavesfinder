# backend/migrations/versions/0002_tags.py — Tables tags et find_tags (relation N-N)
"""Ajout des tags : une table `tags` (nom unique) et une table de liaison `find_tags`.

Revision ID: 0002_tags
Revises: 0001_initial
Create Date: 2026-12-07
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_tags"
down_revision: str | Sequence[str] | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Crée tags puis find_tags (clé primaire composée, suppressions en cascade)."""
    op.create_table(
        "tags",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=32), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )
    op.create_table(
        "find_tags",
        sa.Column("find_id", sa.Integer(), nullable=False),
        sa.Column("tag_id", sa.Integer(), nullable=False),
        # Supprimer une trouvaille ou un tag efface ses liaisons, jamais l'autre côté
        sa.ForeignKeyConstraint(["find_id"], ["finds.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["tag_id"], ["tags.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("find_id", "tag_id"),
    )
    # Index sur tag_id : le filtre `?tag=` et le comptage de /api/tags partent du tag
    op.create_index("ix_find_tags_tag_id", "find_tags", ["tag_id"], unique=False)


def downgrade() -> None:
    """Supprime find_tags puis tags."""
    op.drop_index("ix_find_tags_tag_id", table_name="find_tags")
    op.drop_table("find_tags")
    op.drop_table("tags")
