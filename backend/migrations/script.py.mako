# backend/migrations/script.py.mako — Gabarit de génération des scripts de migration Alembic
"""${message}

Revision ID: ${up_revision}
Revises: ${down_revision | comma,n}
Create Date: ${create_date}
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
${imports if imports else ""}

# Identifiants de révision gérés par Alembic
revision: str = ${repr(up_revision)}
down_revision: str | Sequence[str] | None = ${repr(down_revision)}
branch_labels: str | Sequence[str] | None = ${repr(branch_labels)}
depends_on: str | Sequence[str] | None = ${repr(depends_on)}


def upgrade() -> None:
    """Applique la migration vers cette révision."""
    ${upgrades if upgrades else "pass"}


def downgrade() -> None:
    """Annule la migration depuis cette révision."""
    ${downgrades if downgrades else "pass"}
