# backend/src/wavesfinder/schemas.py — Schémas Pydantic du contrat d'API et des events SSE
"""Modèles d'entrée, de sortie et d'événements SSE partagés avec le frontend via OpenAPI."""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

Kind = Literal["original", "sped_up", "slowed", "unknown"]
Method = Literal["resample", "tempo"]
Platform = Literal["tiktok", "youtube", "instagram", "upload", "other"]
SortOrder = Literal[
    "-created_at",
    "created_at",
    "title",
    "artist",
    "edit_speed",
    "-edit_speed",
]
RecognizerName = Literal["shazam", "demo"]
AnalysisStatus = Literal["found", "not_found", "unavailable"]


# --- Bibliothèque (CRUD) ---


class FindOut(BaseModel):
    """Représentation complète d'une trouvaille dans la bibliothèque."""

    id: int
    title: str
    artist: str
    cover_url: str | None = None
    source_url: str | None = None
    platform: Platform
    edit_speed: float | None = None
    kind: Kind
    method: Method | None = None
    passage_start: float | None = None
    passage_end: float | None = None
    note: str | None = None
    tags: list[str] = Field(default_factory=list)
    favorite: bool = False
    result_id: str | None = None
    spotify_search_url: str
    created_at: datetime
    updated_at: datetime


class FindListResponse(BaseModel):
    """Réponse paginée de la liste des trouvailles."""

    items: list[FindOut]
    total: int
    limit: int
    offset: int


class FindFromResultCreate(BaseModel):
    """Enregistrement d'une trouvaille à partir d'un résultat d'analyse existant."""

    result_id: str = Field(..., min_length=1, max_length=16)


class FindCreate(BaseModel):
    """Création manuelle d'une trouvaille dans la bibliothèque."""

    title: str = Field(..., min_length=1, max_length=200)
    artist: str = Field(..., min_length=1, max_length=200)
    source_url: str | None = None
    edit_speed: float | None = Field(default=None, ge=0.50, le=2.00)
    method: Method | None = None
    passage_start: float | None = Field(default=None, ge=0.0)
    passage_end: float | None = Field(default=None, gt=0.0)
    note: str | None = Field(default=None, max_length=1000)
    tags: list[str] = Field(default_factory=list, max_length=8)
    favorite: bool = False


class FindUpdate(BaseModel):
    """Mise à jour partielle d'une trouvaille (PATCH)."""

    title: str | None = Field(default=None, min_length=1, max_length=200)
    artist: str | None = Field(default=None, min_length=1, max_length=200)
    source_url: str | None = None
    edit_speed: float | None = Field(default=None, ge=0.50, le=2.00)
    method: Method | None = None
    passage_start: float | None = Field(default=None, ge=0.0)
    passage_end: float | None = Field(default=None, gt=0.0)
    note: str | None = Field(default=None, max_length=1000)
    tags: list[str] | None = Field(default=None, max_length=8)
    favorite: bool | None = None


class TagCount(BaseModel):
    """Tag utilisé dans la bibliothèque avec son nombre d'occurrences."""

    name: str
    count: int


# --- Résultats & statistiques ---


class TrackOut(BaseModel):
    """Métadonnées d'un morceau original reconnu."""

    title: str
    artist: str
    album: str | None = None
    year: str | None = None
    cover_url: str | None = None
    shazam_url: str | None = None
    isrc: str | None = None
    spotify_search_url: str


class SpeedOut(BaseModel):
    """Informations sur la vitesse détectée de l'edit."""

    factor: float
    method: Method | None = None
    kind: Kind
    edit_speed: float
    label: str


class PassageOut(BaseModel):
    """Intervalle temporel (en secondes) du passage reconnu dans le morceau original."""

    start: float
    end: float


class SoundHintOut(BaseModel):
    """Indice textuel extrait du son source (ex. titre du son TikTok)."""

    title: str
    author: str | None = None


class AnalysisResultOut(BaseModel):
    """Résultat complet d'une analyse, utilisé aussi pour les pages de partage."""

    id: str
    status: AnalysisStatus
    duration: float
    track: TrackOut | None = None
    speed: SpeedOut | None = None
    passage: PassageOut | None = None
    time_skew: float | None = None
    attempts: int
    segments: int
    elapsed: float
    recognizer: RecognizerName
    cached: bool
    sound: SoundHintOut | None = None


class RecentResultOut(BaseModel):
    """Aperçu léger d'un morceau récemment identifié (sans lien vidéo source)."""

    result_id: str
    title: str
    artist: str
    cover_url: str | None = None
    edit_speed: float | None = None
    kind: Kind


class StatsOut(BaseModel):
    """Statistiques globales de la bibliothèque et des analyses."""

    finds: int
    tracks: int
    analyses: int
    avg_sped_up: float | None = None
    avg_slowed: float | None = None


# --- Analyses & événements SSE ---


class AnalysisCreateRequest(BaseModel):
    """Demande d'analyse à partir d'une URL (TikTok ou YouTube)."""

    model_config = ConfigDict(populate_by_name=True)

    url: str = Field(..., min_length=1, max_length=2048)
    pass_index: int = Field(default=0, alias="pass", ge=0, le=1)


class AnalysisAccepted(BaseModel):
    """Accusé de réception d'une analyse lancée ou rejointe."""

    id: str
    joined: bool
    cached: bool


class AttemptVariant(BaseModel):
    """Variante de vitesse testée pour une tentative."""

    factor: float
    method: Method | None = None
    kind: Kind
    edit_speed: float
    label: str


class AttemptSample(BaseModel):
    """Extrait audio découpé et filtré par ffmpeg pour la reconnaissance."""

    start: float
    seconds: float
    filter: str


class AttemptFingerprint(BaseModel):
    """Empreinte acoustique calculée localement avant envoi au moteur."""

    id: str
    seconds: float
    size: int


class QueueEvent(BaseModel):
    """Notification de position dans la file d'attente."""

    type: Literal["queue"] = "queue"
    position: int


class StageEvent(BaseModel):
    """Changement d'étape du pipeline d'analyse."""

    type: Literal["stage"] = "stage"
    stage: Literal["queue", "download", "extract", "search", "cache", "wait"]
    status: Literal["start", "done"]


class ProgressEvent(BaseModel):
    """Progression du téléchargement de la source."""

    type: Literal["progress"] = "progress"
    done: int
    total: int | None = None
    rate: float | None = None


class WaveformEvent(BaseModel):
    """Enveloppe temporelle normalisée (160 niveaux) de l'audio analysé."""

    type: Literal["waveform"] = "waveform"
    peaks: list[float]
    duration: float


class SegmentEvent(BaseModel):
    """Segment temporel de l'edit en cours d'exploration."""

    type: Literal["segment"] = "segment"
    index: int
    start: float
    end: float


class AttemptEvent(BaseModel):
    """État d'une tentative de reconnaissance sur une variante."""

    type: Literal["attempt"] = "attempt"
    segment: int
    variant: AttemptVariant
    status: Literal["trying", "sent", "queued", "miss", "match", "error"]
    sample: AttemptSample | None = None
    fingerprint: AttemptFingerprint | None = None
    ready: bool
    ms: int | None = None
    offset: float | None = None
    skew: float | None = None


class PrepareEvent(BaseModel):
    """Préparation anticipée d'un extrait pendant une fenêtre de pause."""

    type: Literal["prepare"] = "prepare"
    segment: int
    variant: AttemptVariant
    sample: AttemptSample
    fingerprint: AttemptFingerprint
    done: int
    total: int


class ResultEvent(BaseModel):
    """Événement final portant le résultat de l'analyse."""

    type: Literal["result"] = "result"
    result: AnalysisResultOut


class ErrorEvent(BaseModel):
    """Événement final portant une erreur d'analyse."""

    type: Literal["error"] = "error"
    code: str
    message: str


AnalysisEvent = Annotated[
    QueueEvent
    | StageEvent
    | ProgressEvent
    | WaveformEvent
    | SegmentEvent
    | AttemptEvent
    | PrepareEvent
    | ResultEvent
    | ErrorEvent,
    Field(discriminator="type"),
]


class AnalysisSnapshot(BaseModel):
    """Instantané des événements déjà émis pour reprendre après rechargement."""

    id: str
    done: bool
    events: list[AnalysisEvent]
