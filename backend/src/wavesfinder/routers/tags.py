# backend/src/wavesfinder/routers/tags.py — Route d'autocomplétion des tags (GET /api/tags)
"""Endpoint GET /api/tags listant les tags existants avec leur nombre de trouvailles."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from wavesfinder.db import get_db
from wavesfinder.schemas import TagCount
from wavesfinder.services import finds as service

router = APIRouter(tags=["tags"])


@router.get("/tags", response_model=list[TagCount])
def list_tags(db: Session = Depends(get_db)) -> list[TagCount]:
    """Tags triés du plus utilisé au moins utilisé (pour l'autocomplétion du formulaire)."""
    return service.list_tags(db)
