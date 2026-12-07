# backend/src/wavesfinder/schemas.py — Schémas Pydantic du contrat d'API et des events SSE
"""Modèles d'entrée, de sortie et d'événements SSE partagés avec le frontend via OpenAPI."""

from datetime import datetime
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Discriminator,
    Field,
    StringConstraints,
    Tag,
    ValidationInfo,
    field_validator,
)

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


# Types réutilisés : les contraintes apparaissent dans openapi.json, le front peut s'en servir.
# strip_whitespace passe AVANT la mesure de longueur : « "   " » est bien refusé comme vide.
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Note = Annotated[str, StringConstraints(strip_whitespace=True, max_length=1000)]
SourceUrl = Annotated[str, StringConstraints(strip_whitespace=True, max_length=2048)]


def _normalize_tag(value: object) -> object:
    """Retire les espaces et passe en minuscules AVANT la vérification du format."""
    return value.strip().lower() if isinstance(value, str) else value


# Tag mis en minuscules puis vérifié : lettres, chiffres et tirets (ex. « hard-techno »).
# BeforeValidator et non to_lower : Pydantic vérifie `pattern` avant d'appliquer to_lower.
TagName = Annotated[
    str,
    BeforeValidator(_normalize_tag),
    StringConstraints(min_length=1, max_length=32, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"),
]
EditSpeed = Annotated[float, Field(ge=0.50, le=2.00)]
Seconds = Annotated[float, Field(ge=0.0)]
TagList = Annotated[list[TagName], Field(max_length=8)]


def _dedupe(tags: list[str]) -> list[str]:
    """Retire les doublons d'une liste de tags en gardant l'ordre d'origine."""
    return list(dict.fromkeys(tags))


class _FindFields(BaseModel):
    """Validations communes à la création manuelle et à la modification."""

    @field_validator("source_url", "note", check_fields=False)
    @classmethod
    def _empty_to_none(cls, value: str | None) -> str | None:
        # Une chaîne vide envoyée par un formulaire veut dire « pas de valeur »
        return value or None

    @field_validator("tags", check_fields=False)
    @classmethod
    def _unique_tags(cls, value: list[str] | None) -> list[str] | None:
        return None if value is None else _dedupe(value)

    @field_validator("passage_end", check_fields=False)
    @classmethod
    def _end_after_start(cls, value: float | None, info: ValidationInfo) -> float | None:
        # passage_start est déclaré avant passage_end : il est déjà validé dans info.data
        start = info.data.get("passage_start")
        if value is not None and start is not None and value <= start:
            raise ValueError("La fin du passage doit être après son début.")
        return value


class FindCreate(_FindFields):
    """Création manuelle d'une trouvaille (titre et artiste obligatoires)."""

    title: Title
    artist: Title
    source_url: SourceUrl | None = None
    edit_speed: EditSpeed | None = None
    method: Method | None = None
    passage_start: Seconds | None = None
    passage_end: Seconds | None = None
    note: Note | None = None
    tags: TagList = Field(default_factory=list)
    favorite: bool = False


class FindUpdate(_FindFields):
    """Mise à jour partielle (PATCH) : seuls les champs envoyés changent."""

    title: Title | None = None
    artist: Title | None = None
    source_url: SourceUrl | None = None
    edit_speed: EditSpeed | None = None
    method: Method | None = None
    passage_start: Seconds | None = None
    passage_end: Seconds | None = None
    note: Note | None = None
    tags: TagList | None = None
    favorite: bool | None = None

    @field_validator("title", "artist", "tags", "favorite")
    @classmethod
    def _not_null(cls, value: object) -> object:
        # Ces validateurs ne tournent que si le champ est envoyé : un `null` explicite sur une
        # colonne obligatoire est refusé ici, au lieu de finir en erreur 500 dans la base
        if value is None:
            raise ValueError("Ce champ ne peut pas être vide.")
        return value


def _create_body_kind(value: object) -> str:
    """Choisit la forme du corps de POST /api/finds : depuis un résultat ou à la main."""
    if isinstance(value, dict):
        return "from_result" if "result_id" in value else "manual"
    return "from_result" if isinstance(value, FindFromResultCreate) else "manual"


# Union « discriminée » par une fonction : Pydantic valide une seule des deux formes, donc les
# erreurs ne mélangent pas les champs de l'autre forme
FindCreateBody = Annotated[
    Annotated[FindFromResultCreate, Tag("from_result")] | Annotated[FindCreate, Tag("manual")],
    Discriminator(_create_body_kind),
]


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
