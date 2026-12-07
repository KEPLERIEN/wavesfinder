# backend/src/wavesfinder/routers/finds.py — Routes CRUD /api/finds (logique : services/)
"""Endpoints /api/finds pour lister, consulter, créer, modifier et supprimer des trouvailles.

Routes en `def` (et non `async def`) : SQLAlchemy est synchrone, FastAPI les exécute alors
dans son threadpool sans bloquer la boucle d'événements (qui sert aussi les flux SSE).
"""

from typing import Annotated

from fastapi import APIRouter, Body, Depends, Query, Request, Response, status
from sqlalchemy.orm import Session

from wavesfinder.db import get_db
from wavesfinder.errors import ErrorResponse
from wavesfinder.schemas import (
    FindCreateBody,
    FindFromResultCreate,
    FindListResponse,
    FindOut,
    FindUpdate,
    Kind,
    Platform,
    SortOrder,
)
from wavesfinder.services import finds as service

router = APIRouter(tags=["finds"])


def _enabled_platforms(request: Request) -> list[str]:
    """Sources de liens activées (WAVESFINDER_PLATFORMS), pour valider `source_url`."""
    return request.app.state.settings.platforms


@router.get("/finds", response_model=FindListResponse)
def list_finds(
    q: str | None = Query(default=None, max_length=200),
    kind: Kind | None = None,
    platform: Platform | None = None,
    favorite: bool | None = None,
    tag: str | None = Query(default=None, max_length=32),
    sort: SortOrder = "-created_at",
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> FindListResponse:
    """Liste paginée, filtrée (texte, type, plateforme, favori, tag) et triée."""
    return service.list_finds(
        db,
        q=q,
        kind=kind,
        platform=platform,
        favorite=favorite,
        tag=tag,
        sort=sort,
        limit=limit,
        offset=offset,
    )


@router.get("/finds/{id}", response_model=FindOut, responses={404: {"model": ErrorResponse}})
def get_find(id: int, db: Session = Depends(get_db)) -> FindOut:
    """Détail d'une trouvaille."""
    return service.to_out(service.get_find(db, id))


@router.post(
    "/finds",
    response_model=FindOut,
    status_code=status.HTTP_201_CREATED,
    responses={
        404: {"model": ErrorResponse},
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def create_find(
    payload: Annotated[FindCreateBody, Body()],
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> FindOut:
    """Ajoute une trouvaille : `{"result_id": ...}` depuis un résultat, ou saisie manuelle."""
    if isinstance(payload, FindFromResultCreate):
        find = service.create_from_result(db, payload.result_id)
    else:
        find = service.create_manual(db, payload, _enabled_platforms(request))
    response.headers["Location"] = f"/api/finds/{find.id}"
    return service.to_out(find)


@router.patch(
    "/finds/{id}",
    response_model=FindOut,
    responses={404: {"model": ErrorResponse}, 422: {"model": ErrorResponse}},
)
def update_find(
    id: int, payload: FindUpdate, request: Request, db: Session = Depends(get_db)
) -> FindOut:
    """Modification partielle : seuls les champs envoyés changent."""
    return service.to_out(service.update_find(db, id, payload, _enabled_platforms(request)))


@router.delete(
    "/finds/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"model": ErrorResponse}},
)
def delete_find(id: int, db: Session = Depends(get_db)) -> None:
    """Suppression définitive. L'annulation côté interface refait un POST avec les données."""
    service.delete_find(db, id)
