# backend/src/wavesfinder/routers/health.py — Route de santé et capacités exposées au frontend
"""Endpoint GET /api/health indiquant l'état du service et les sources activées."""

from typing import Literal

from fastapi import APIRouter, Request
from pydantic import BaseModel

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


@router.get("/health", response_model=HealthResponse)
def health_check(request: Request) -> HealthResponse:
    """Retourne l'état du serveur et la liste des sources activées."""
    settings: Settings = request.app.state.settings
    return HealthResponse(
        status="ok",
        db="ok",
        recognizer=settings.recognizer,
        platforms=settings.platforms,
        upload=settings.upload_enabled,
        max_upload_mb=settings.max_upload_mb,
        version=__version__,
        commit=settings.commit,
    )
