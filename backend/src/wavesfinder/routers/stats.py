# backend/src/wavesfinder/routers/stats.py — Statistiques globales de l'instance (stub initial)
"""Endpoint GET /api/stats exposant les compteurs de la bibliothèque et des analyses."""

from fastapi import APIRouter

from wavesfinder.schemas import StatsOut

router = APIRouter(tags=["stats"])


@router.get("/stats", response_model=StatsOut)
def get_stats() -> StatsOut:
    """Retourne les statistiques agrégées (stub)."""
    return StatsOut(
        finds=42,
        tracks=31,
        analyses=120,
        avg_sped_up=1.21,
        avg_slowed=0.83,
    )
