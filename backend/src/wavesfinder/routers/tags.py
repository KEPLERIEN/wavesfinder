# backend/src/wavesfinder/routers/tags.py — Route d'autocomplétion des tags (stub initial)
"""Endpoint GET /api/tags listant les tags existants avec leur compteur d'usage."""

from fastapi import APIRouter

from wavesfinder.schemas import TagCount

router = APIRouter(tags=["tags"])


@router.get("/tags", response_model=list[TagCount])
def list_tags() -> list[TagCount]:
    """Retourne les tags de la bibliothèque triés par popularité (stub)."""
    return [
        TagCount(name="phonk", count=3),
        TagCount(name="slowed", count=2),
        TagCount(name="nightcore", count=1),
    ]
