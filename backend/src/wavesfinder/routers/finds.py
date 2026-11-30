# backend/src/wavesfinder/routers/finds.py — Routes CRUD de la bibliothèque (stub initial)
"""Endpoints /api/finds pour lister, consulter, créer, modifier et supprimer des trouvailles."""

from datetime import UTC, datetime

from fastapi import APIRouter, Query, Response, status

from wavesfinder.errors import ApiError, ErrorResponse
from wavesfinder.schemas import (
    FindCreate,
    FindFromResultCreate,
    FindListResponse,
    FindOut,
    FindUpdate,
    Kind,
    Platform,
    SortOrder,
)

router = APIRouter(tags=["finds"])

_STUB_NOW = datetime(2026, 12, 1, 9, 12, tzinfo=UTC)
_STUB_FIND = FindOut(
    id=12,
    title="Poker Face",
    artist="Lady Gaga",
    cover_url="https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/example.jpg",
    source_url="https://www.tiktok.com/@x/video/123",
    platform="tiktok",
    edit_speed=0.84,
    kind="slowed",
    method="tempo",
    passage_start=69.7,
    passage_end=81.7,
    note="le son de l'edit Jett",
    tags=["pop", "slowed"],
    favorite=True,
    result_id="q8Zr2xLk",
    spotify_search_url="https://open.spotify.com/search/Poker%20Face%20Lady%20Gaga",
    created_at=_STUB_NOW,
    updated_at=_STUB_NOW,
)


@router.get("/finds", response_model=FindListResponse)
def list_finds(
    q: str | None = None,
    kind: Kind | None = None,
    platform: Platform | None = None,
    favorite: bool | None = None,
    tag: str | None = None,
    sort: SortOrder = "-created_at",
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> FindListResponse:
    """Liste paginée et filtrée des trouvailles (stub)."""
    _ = (q, kind, platform, favorite, tag, sort)
    return FindListResponse(items=[_STUB_FIND], total=1, limit=limit, offset=offset)


@router.get(
    "/finds/{id}",
    response_model=FindOut,
    responses={404: {"model": ErrorResponse}},
)
def get_find(id: int) -> FindOut:
    """Retourne le détail d'une trouvaille par identifiant (stub)."""
    if id != _STUB_FIND.id:
        raise ApiError(
            "find_not_found",
            "Cette trouvaille n'existe pas (ou plus).",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return _STUB_FIND


@router.post(
    "/finds",
    response_model=FindOut,
    status_code=status.HTTP_201_CREATED,
    responses={
        409: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def create_find(
    payload: FindFromResultCreate | FindCreate,
    response: Response,
) -> FindOut:
    """Ajoute une trouvaille depuis un résultat ou à la main (stub)."""
    response.headers["Location"] = f"/api/finds/{_STUB_FIND.id}"
    if isinstance(payload, FindFromResultCreate):
        return _STUB_FIND
    return _STUB_FIND.model_copy(
        update={
            "title": payload.title,
            "artist": payload.artist,
            "cover_url": None,
            "source_url": payload.source_url,
            "edit_speed": payload.edit_speed,
            "method": payload.method,
            "passage_start": payload.passage_start,
            "passage_end": payload.passage_end,
            "note": payload.note,
            "tags": payload.tags,
            "favorite": payload.favorite,
            "result_id": None,
        }
    )


@router.patch(
    "/finds/{id}",
    response_model=FindOut,
    responses={
        404: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
    },
)
def update_find(id: int, payload: FindUpdate) -> FindOut:
    """Met à jour partiellement une trouvaille existante (stub)."""
    if id != _STUB_FIND.id:
        raise ApiError(
            "find_not_found",
            "Cette trouvaille n'existe pas (ou plus).",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    updates = payload.model_dump(exclude_unset=True)
    return _STUB_FIND.model_copy(update=updates)


@router.delete(
    "/finds/{id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"model": ErrorResponse}},
)
def delete_find(id: int) -> None:
    """Supprime définitivement une trouvaille (stub)."""
    if id != _STUB_FIND.id:
        raise ApiError(
            "find_not_found",
            "Cette trouvaille n'existe pas (ou plus).",
            status_code=status.HTTP_404_NOT_FOUND,
        )
