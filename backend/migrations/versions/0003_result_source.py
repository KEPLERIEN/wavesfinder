# backend/migrations/versions/0003_result_source.py — Source des résultats, result_id unique
"""Ajoute platform et source_url aux résultats, et rend finds.result_id unique.

Pourquoi : enregistrer un résultat dans la bibliothèque recopie la plateforme et le lien de
la vidéo analysée ; ils doivent donc être gardés avec le résultat. L'index unique sur
finds.result_id garantit le `409 already_saved` même si deux requêtes arrivent en même temps
(plusieurs NULL restent permis, en SQLite comme en PostgreSQL).

Revision ID: 0003_result_source
Revises: 0002_tags
Create Date: 2026-12-07
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003_result_source"
down_revision: str | Sequence[str] | None = "0002_tags"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Ajoute les colonnes de source et l'index unique."""
    # batch_alter_table : SQLite ne sait pas tout faire en ALTER TABLE, Alembic recrée la table
    with op.batch_alter_table("analysis_results") as batch_op:
        batch_op.add_column(sa.Column("platform", sa.String(length=16), nullable=True))
        batch_op.add_column(sa.Column("source_url", sa.Text(), nullable=True))
    op.create_index("ux_finds_result_id", "finds", ["result_id"], unique=True)


def downgrade() -> None:
    """Retire l'index unique et les colonnes de source."""
    op.drop_index("ux_finds_result_id", table_name="finds")
    with op.batch_alter_table("analysis_results") as batch_op:
        batch_op.drop_column("source_url")
        batch_op.drop_column("platform")
