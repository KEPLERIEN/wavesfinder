# backend/src/wavesfinder/routers/results.py — Consultation des résultats et récents (stub initial)
"""Endpoints /api/results/{id} et /api/recent pour partager et afficher les trouvailles récentes."""

from fastapi import APIRouter, Query, status

from wavesfinder.errors import ApiError, ErrorResponse
from wavesfinder.routers.analyses import _STUB_RESULT
from wavesfinder.schemas import AnalysisResultOut, RecentResultOut

router = APIRouter(tags=["results"])


@router.get(
    "/results/{id}",
    response_model=AnalysisResultOut,
    responses={404: {"model": ErrorResponse}},
)
def get_result(id: str) -> AnalysisResultOut:
    """Retourne un résultat d'analyse sauvegardé (page de partage, stub)."""
    if id != _STUB_RESULT.id:
        raise ApiError(
            "result_not_found",
            "Ce résultat est introuvable ou expiré.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return _STUB_RESULT


@router.get("/recent", response_model=list[RecentResultOut])
def list_recent(limit: int = Query(default=6, ge=1, le=50)) -> list[RecentResultOut]:
    """Retourne les morceaux récemment identifiés, dédoublonnés par titre (stub)."""
    _ = limit
    return [
        RecentResultOut(
            result_id="q8Zr2xLk",
            title="Poker Face",
            artist="Lady Gaga",
            cover_url="https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/example.jpg",
            edit_speed=0.84,
            kind="slowed",
        )
    ]
