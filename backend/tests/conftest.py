# backend/tests/conftest.py — Fixtures : base SQLite migrée par Alembic, réglages, client
"""Fixtures pytest communes à tous les tests de l'API."""

import shutil
from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from wavesfinder.config import Settings
from wavesfinder.main import create_app

BACKEND_DIR = Path(__file__).resolve().parents[1]


def sqlite_url(path: Path) -> str:
    """URL SQLAlchemy d'un fichier SQLite (chemin en « / », valable aussi sous Windows)."""
    return f"sqlite:///{path.as_posix()}"


def migrate(database_url: str) -> None:
    """Applique toutes les migrations Alembic : la base de test a le vrai schéma, pas create_all."""
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "migrations"))
    config.set_main_option("sqlalchemy.url", database_url)
    command.upgrade(config, "head")


@pytest.fixture(scope="session")
def migrated_template(tmp_path_factory: pytest.TempPathFactory) -> Path:
    """Base migrée une seule fois par session ; chaque test en reçoit une copie.

    Astuce de vitesse : copier un fichier est bien plus rapide que rejouer les migrations
    pour chacun des tests.
    """
    path = tmp_path_factory.mktemp("template") / "template.db"
    migrate(sqlite_url(path))
    return path


@pytest.fixture()
def db_path(tmp_path: Path, migrated_template: Path) -> Path:
    """Fichier SQLite neuf, déjà migré, propre à un test."""
    path = tmp_path / "wavesfinder.db"
    shutil.copyfile(migrated_template, path)
    return path


@pytest.fixture()
def settings(db_path: Path) -> Settings:
    """Réglages de test : base temporaire, pas de données de démo, aucun .env lu."""
    return Settings(
        _env_file=None,  # type: ignore[call-arg]
        database_url=sqlite_url(db_path),
        seed_on_empty=False,
        recognizer="demo",
    )


@pytest.fixture()
def client(settings: Settings) -> Iterator[TestClient]:
    """Client HTTP branché sur une application neuve ; le `with` déclenche le lifespan."""
    app = create_app(settings)
    with TestClient(app) as test_client:
        yield test_client
    # Libère le fichier SQLite (sous Windows, un fichier ouvert ne peut pas être supprimé)
    app.state.engine.dispose()
