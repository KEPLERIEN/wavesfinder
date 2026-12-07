# backend/migrations/env.py — Environnement Alembic supportant SQLite (mode batch) et PostgreSQL
"""Exécution des migrations Alembic en ligne ou hors ligne."""

from logging.config import fileConfig

from alembic import context

# Importer le module suffit : chaque modèle s'enregistre dans Base.metadata
import wavesfinder.models  # noqa: F401
from wavesfinder.config import get_settings
from wavesfinder.db import Base, create_db_engine, normalize_database_url

config = context.config

if config.config_file_name is not None:
    # disable_existing_loggers=False : lancer les migrations depuis les tests ou l'app
    # ne doit pas couper les loggers déjà configurés
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = Base.metadata


def _get_url() -> str:
    """Résout l'URL de base de données depuis la config Alembic ou WAVESFINDER_DATABASE_URL."""
    configured = config.get_main_option("sqlalchemy.url")
    if configured:
        return normalize_database_url(configured)
    return normalize_database_url(get_settings().database_url)


def run_migrations_offline() -> None:
    """Exécute les migrations en mode hors ligne (génération SQL)."""
    url = _get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Exécute les migrations directement contre la base cible."""
    connectable = create_db_engine(_get_url())

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=True,
        )

        with context.begin_transaction():
            context.run_migrations()

    connectable.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
