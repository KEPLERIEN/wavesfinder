# backend/src/wavesfinder/db.py — Moteur SQLAlchemy, fabrique de sessions et pragmas SQLite
"""Gestion de la connexion base de données (PostgreSQL 17 ou SQLite)."""

from collections.abc import Generator
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from fastapi import Request
from sqlalchemy import Engine, create_engine, event
from sqlalchemy.engine import make_url
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    """Classe de base commune à tous les modèles ORM SQLAlchemy."""


def utcnow() -> datetime:
    """Retourne l'horodatage courant en UTC avec fuseau horaire explicite."""
    return datetime.now(UTC)


def ensure_utc(dt: datetime | None) -> datetime | None:
    """Garantit qu'un datetime lu en base porte le fuseau UTC (SQLite renvoie naïf)."""
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC)


def normalize_database_url(database_url: str) -> str:
    """Force le pilote psycopg3 pour les URLs PostgreSQL standard."""
    if database_url.startswith("postgresql://"):
        return database_url.replace("postgresql://", "postgresql+psycopg://", 1)
    if database_url.startswith("postgres://"):
        return database_url.replace("postgres://", "postgresql+psycopg://", 1)
    return database_url


def _prepare_sqlite_path(database_url: str) -> None:
    """Crée le dossier parent d'un fichier SQLite local si nécessaire."""
    url = make_url(database_url)
    if url.get_backend_name() != "sqlite":
        return
    if url.database and url.database != ":memory:":
        Path(url.database).expanduser().resolve().parent.mkdir(parents=True, exist_ok=True)


def create_db_engine(database_url: str) -> Engine:
    """Crée l'engine SQLAlchemy configuré pour SQLite ou PostgreSQL."""
    normalized = normalize_database_url(database_url)
    _prepare_sqlite_path(normalized)

    is_sqlite = normalized.startswith("sqlite")
    connect_args: dict[str, Any] = {"check_same_thread": False} if is_sqlite else {}
    engine = create_engine(normalized, connect_args=connect_args, pool_pre_ping=True)

    if is_sqlite:

        @event.listens_for(engine, "connect")
        def _set_sqlite_pragmas(dbapi_connection: Any, _connection_record: Any) -> None:
            cursor = dbapi_connection.cursor()
            # Clés étrangères actives et mode WAL pour les accès concurrents du threadpool
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.execute("PRAGMA journal_mode=WAL")
            cursor.close()

    return engine


def create_session_factory(engine: Engine) -> sessionmaker[Session]:
    """Construit la fabrique de sessions SQLAlchemy synchrones."""
    return sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db(request: Request) -> Generator[Session, None, None]:
    """Dépendance FastAPI fournissant une session SQLAlchemy fermée après la requête."""
    session_factory: sessionmaker[Session] = request.app.state.session_factory
    with session_factory() as session:
        yield session
