# backend/src/wavesfinder/routers/stats.py — Statistiques globales calculées en base
"""Endpoint GET /api/stats exposant les compteurs de la bibliothèque et des analyses."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from wavesfinder.db import get_db
from wavesfinder.models import AnalysisResult, Find, Track
from wavesfinder.schemas import StatsOut

router = APIRouter(tags=["stats"])


def _round(value: float | None) -> float | None:
    return None if value is None else round(value, 2)


@router.get("/stats", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)) -> StatsOut:
    """Compteurs et vitesses moyennes, calculés par la base (COUNT, AVG) et non en Python."""
    return StatsOut(
        finds=db.scalar(select(func.count(Find.id))) or 0,
        tracks=db.scalar(select(func.count(Track.id))) or 0,
        analyses=db.scalar(select(func.count(AnalysisResult.id))) or 0,
        avg_sped_up=_round(
            db.scalar(select(func.avg(Find.edit_speed)).where(Find.kind == "sped_up"))
        ),
        avg_slowed=_round(
            db.scalar(select(func.avg(Find.edit_speed)).where(Find.kind == "slowed"))
        ),
    )
