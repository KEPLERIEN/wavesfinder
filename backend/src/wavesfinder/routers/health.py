# backend/src/wavesfinder/routers/health.py — Route de santé et capacités exposées au frontend
"""Endpoint GET /api/health indiquant l'état du service et les sources activées."""

from typing import Literal

from fastapi import APIRouter, Request
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from wavesfinder import __version__
from wavesfinder.config import Settings

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    """Réponse de santé et capacités actives du backend."""

    status: Literal["ok", "degraded"]
    db: Literal["ok", "error"]
    recognizer: Literal["shazam", "demo"]
    platforms: list[str]
    upload: bool
    max_upload_mb: int
    version: str
    commit: str


def _check_database(session_factory: sessionmaker[Session]) -> Literal["ok", "error"]:
    """Vérifie la joignabilité de la base via une requête légère."""
    try:
        with session_factory() as session:
            session.execute(text("SELECT 1"))
        return "ok"
    except SQLAlchemyError:
        return "error"


@router.get("/health", response_model=HealthResponse)
def health_check(request: Request) -> HealthResponse:
    """Retourne l'état du serveur, de la base et la liste des sources activées."""
    settings: Settings = request.app.state.settings
    db_status = _check_database(request.app.state.session_factory)
    return HealthResponse(
        status="ok" if db_status == "ok" else "degraded",
        db=db_status,
        recognizer=settings.recognizer,
        platforms=settings.platforms,
        upload=settings.upload_enabled,
        max_upload_mb=settings.max_upload_mb,
        version=__version__,
        commit=settings.commit,
    )
