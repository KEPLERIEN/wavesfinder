# backend/src/wavesfinder/routers/analyses.py — Routes d'analyse et flux SSE (stub initial)
"""Endpoints /api/analyses pour lancer une analyse (lien ou fichier) et suivre ses événements."""

from collections.abc import AsyncIterator

from fastapi import APIRouter, File, UploadFile, status
from fastapi.sse import EventSourceResponse, ServerSentEvent

from wavesfinder.errors import ErrorResponse
from wavesfinder.schemas import (
    AnalysisAccepted,
    AnalysisCreateRequest,
    AnalysisResultOut,
    AnalysisSnapshot,
    PassageOut,
    ResultEvent,
    SoundHintOut,
    SpeedOut,
    StageEvent,
    TrackOut,
    WaveformEvent,
)

router = APIRouter(tags=["analyses"])

_STUB_RESULT = AnalysisResultOut(
    id="q8Zr2xLk",
    status="found",
    duration=31.4,
    track=TrackOut(
        title="Poker Face",
        artist="Lady Gaga",
        album="The Fame",
        year="2008",
        cover_url="https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/example.jpg",
        shazam_url="https://www.shazam.com/track/123",
        isrc="USUM70824409",
        spotify_search_url="https://open.spotify.com/search/Poker%20Face%20Lady%20Gaga",
    ),
    speed=SpeedOut(
        factor=1.2,
        method="tempo",
        kind="slowed",
        edit_speed=0.84,
        label="x1.20 tempo",
    ),
    passage=PassageOut(start=69.7, end=81.7),
    time_skew=-0.0099,
    attempts=9,
    segments=1,
    elapsed=14.2,
    recognizer="demo",
    cached=False,
    sound=SoundHintOut(title="Poker Face - Slowed + Reverb", author=None),
)


@router.post(
    "/analyses",
    response_model=AnalysisAccepted,
    status_code=status.HTTP_202_ACCEPTED,
    responses={
        400: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
        429: {"model": ErrorResponse},
    },
)
def start_analysis(payload: AnalysisCreateRequest) -> AnalysisAccepted:
    """Lance ou rejoint une analyse à partir d'un lien vidéo (stub)."""
    _ = payload
    return AnalysisAccepted(id="a1b2", joined=False, cached=False)


@router.post(
    "/analyses/upload",
    response_model=AnalysisAccepted,
    status_code=status.HTTP_202_ACCEPTED,
    responses={
        400: {"model": ErrorResponse},
        422: {"model": ErrorResponse},
        429: {"model": ErrorResponse},
    },
)
async def upload_analysis(file: UploadFile = File(...)) -> AnalysisAccepted:
    """Lance une analyse à partir d'un fichier audio ou vidéo déposé (stub)."""
    await file.close()
    return AnalysisAccepted(id="a1b2", joined=False, cached=False)


@router.get(
    "/analyses/{id}",
    response_model=AnalysisSnapshot,
    responses={404: {"model": ErrorResponse}},
)
def get_analysis(id: str) -> AnalysisSnapshot:
    """Retourne l'historique d'événements d'une analyse pour reprise après rechargement (stub)."""
    return AnalysisSnapshot(
        id=id,
        done=True,
        events=[
            StageEvent(stage="download", status="start"),
            WaveformEvent(peaks=[0.2] * 160, duration=31.4),
            ResultEvent(result=_STUB_RESULT),
        ],
    )


@router.get(
    "/analyses/{id}/events",
    response_class=EventSourceResponse,
    responses={404: {"model": ErrorResponse}},
)
async def stream_analysis_events(id: str) -> AsyncIterator[ServerSentEvent]:
    """Diffuse en SSE les événements d'avancement puis le résultat final (stub)."""
    _ = id
    yield ServerSentEvent(
        id="0",
        event="stage",
        data=StageEvent(stage="download", status="start").model_dump(),
    )
    yield ServerSentEvent(
        id="1",
        event="waveform",
        data=WaveformEvent(peaks=[0.2] * 160, duration=31.4).model_dump(),
    )
    yield ServerSentEvent(
        id="2",
        event="result",
        data=ResultEvent(result=_STUB_RESULT).model_dump(),
    )
