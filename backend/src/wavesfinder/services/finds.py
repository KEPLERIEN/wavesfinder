# backend/src/wavesfinder/services/finds.py — Logique CRUD de la bibliothèque (trouvailles et tags)
"""Créer, lire, modifier et supprimer des trouvailles ; gérer leurs tags.

Les routeurs (routers/finds.py, routers/tags.py) ne font que traduire HTTP <-> ces fonctions :
toute règle métier du contrat est ici, au même endroit, testée par tests/test_finds_api.py.
Toutes les requêtes passent par SQLAlchemy, donc sont paramétrées (jamais de SQL concaténé).
"""

from typing import Any
from urllib.parse import quote

from fastapi import status
from sqlalchemy import Select, delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from wavesfinder.db import ensure_utc
from wavesfinder.engine.links import detect_platform
from wavesfinder.engine.speed import kind_of
from wavesfinder.errors import ApiError
from wavesfinder.models import AnalysisResult, Find, Tag, find_tags
from wavesfinder.schemas import (
    FindCreate,
    FindListResponse,
    FindOut,
    FindUpdate,
    Kind,
    Platform,
    SortOrder,
    TagCount,
)

# Colonnes triables (le « - » devant le nom, dans `sort`, veut dire décroissant)
_SORT_COLUMNS = {
    "created_at": Find.created_at,
    "title": Find.title,
    "artist": Find.artist,
    "edit_speed": Find.edit_speed,
}


def spotify_search_url(title: str, artist: str) -> str:
    """Lien de recherche Spotify (pas d'API : elle exige un compte Premium, contraire au gratuit).

    Calculé à chaque lecture plutôt que stocké : il suit automatiquement une correction du
    titre ou de l'artiste.
    """
    return "https://open.spotify.com/search/" + quote(f"{title} {artist}", safe="")


def to_out(find: Find) -> FindOut:
    """Convertit une ligne `finds` (et ses tags) au format `Find` du contrat."""
    return FindOut(
        id=find.id,
        title=find.title,
        artist=find.artist,
        cover_url=find.cover_url,
        source_url=find.source_url,
        platform=find.platform,  # type: ignore[arg-type]
        edit_speed=find.edit_speed,
        kind=find.kind,  # type: ignore[arg-type]
        method=find.method,  # type: ignore[arg-type]
        passage_start=find.passage_start,
        passage_end=find.passage_end,
        note=find.note,
        tags=[tag.name for tag in find.tags],
        favorite=find.favorite,
        result_id=find.result_id,
        spotify_search_url=spotify_search_url(find.title, find.artist),
        # SQLite rend des dates sans fuseau : on les remet explicitement en UTC
        created_at=ensure_utc(find.created_at),  # type: ignore[arg-type]
        updated_at=ensure_utc(find.updated_at),  # type: ignore[arg-type]
    )


def _not_found() -> ApiError:
    return ApiError(
        "find_not_found",
        "Cette trouvaille n'existe pas (ou plus).",
        status_code=status.HTTP_404_NOT_FOUND,
    )


def _invalid(field: str, message: str) -> ApiError:
    """Erreur de validation détectée après Pydantic, au même format que les autres."""
    return ApiError(
        "validation_error",
        "Certains champs sont invalides.",
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        fields={field: message},
    )


def _platform_of(source_url: str | None, enabled: list[str]) -> str:
    """Plateforme déduite du lien ; un lien d'une source non acceptée est refusé."""
    if source_url is None:
        return "other"
    platform = detect_platform(source_url, enabled)
    if platform is None:
        raise _invalid("source_url", "Ce lien ne vient pas d'une source acceptée.")
    return platform


def _set_tags(db: Session, find: Find, names: list[str]) -> None:
    """Remplace les tags d'une trouvaille, en créant ceux qui n'existent pas encore."""
    existing = {tag.name: tag for tag in db.scalars(select(Tag).where(Tag.name.in_(names)))}
    find.tags = [existing.get(name) or Tag(name=name) for name in names]


def _delete_orphan_tags(db: Session) -> None:
    """Supprime les tags que plus aucune trouvaille n'utilise (l'autocomplétion reste propre)."""
    db.flush()  # écrit d'abord les liaisons modifiées, sinon le NOT IN verrait l'ancien état
    db.execute(delete(Tag).where(Tag.id.not_in(select(find_tags.c.tag_id))))


def get_find(db: Session, find_id: int) -> Find:
    """Renvoie une trouvaille ou lève `find_not_found` (404)."""
    find = db.get(Find, find_id)
    if find is None:
        raise _not_found()
    return find


def list_finds(
    db: Session,
    *,
    q: str | None,
    kind: Kind | None,
    platform: Platform | None,
    favorite: bool | None,
    tag: str | None,
    sort: SortOrder,
    limit: int,
    offset: int,
) -> FindListResponse:
    """Liste filtrée, triée et paginée de la bibliothèque."""
    stmt: Select[Any] = select(Find)
    if q and q.strip():
        term = q.strip()
        # icontains = LOWER(col) LIKE LOWER(%term%), identique en SQLite et PostgreSQL ;
        # autoescape : un « % » ou un « _ » tapé par le visiteur est cherché tel quel
        stmt = stmt.where(
            Find.title.icontains(term, autoescape=True)
            | Find.artist.icontains(term, autoescape=True)
            | Find.note.icontains(term, autoescape=True)
        )
    if kind is not None:
        stmt = stmt.where(Find.kind == kind)
    if platform is not None:
        stmt = stmt.where(Find.platform == platform)
    if favorite is not None:
        stmt = stmt.where(Find.favorite == favorite)
    if tag:
        stmt = stmt.where(Find.tags.any(Tag.name == tag.strip().lower()))

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    column = _SORT_COLUMNS[sort.lstrip("-")]
    descending = sort.startswith("-")
    # nulls_last : les vitesses inconnues finissent en bas, dans les deux sens et sur les
    # deux bases ; l'id en second critère rend la pagination stable à valeurs égales
    order = (column.desc() if descending else column.asc()).nulls_last()
    tie = Find.id.desc() if descending else Find.id.asc()
    rows = db.scalars(
        stmt.options(selectinload(Find.tags)).order_by(order, tie).offset(offset).limit(limit)
    ).all()
    return FindListResponse(
        items=[to_out(find) for find in rows], total=total, limit=limit, offset=offset
    )


def create_manual(db: Session, data: FindCreate, enabled: list[str]) -> Find:
    """Ajout à la main (quand l'analyse n'a rien trouvé) : titre et artiste obligatoires."""
    find = Find(
        title=data.title,
        artist=data.artist,
        cover_url=None,  # la pochette vient seulement de Shazam, jamais d'une saisie
        source_url=data.source_url,
        platform=_platform_of(data.source_url, enabled),
        edit_speed=data.edit_speed,
        kind=kind_of(data.edit_speed),
        method=data.method,
        passage_start=data.passage_start,
        passage_end=data.passage_end,
        note=data.note,
        favorite=data.favorite,
    )
    _set_tags(db, find, data.tags)
    db.add(find)
    db.commit()
    return find


def _already_saved(find_id: int) -> ApiError:
    return ApiError(
        "already_saved",
        "Ce résultat est déjà dans ta bibliothèque.",
        status_code=status.HTTP_409_CONFLICT,
        existing_id=find_id,
    )


def create_from_result(db: Session, result_id: str) -> Find:
    """Enregistre un résultat d'analyse : on recopie morceau, vitesse, passage et source."""
    result = db.get(AnalysisResult, result_id)
    if result is None or result.status != "found" or result.track is None:
        raise ApiError(
            "result_not_found",
            "Ce résultat est introuvable ou expiré.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    existing_id = db.scalar(select(Find.id).where(Find.result_id == result_id))
    if existing_id is not None:
        raise _already_saved(existing_id)

    track = result.track
    find = Find(
        # tracks accepte 300 caractères, finds 200 (règle du contrat) : on coupe
        title=track.title[:200],
        artist=track.artist[:200],
        cover_url=track.cover_url,
        source_url=result.source_url,
        platform=result.platform or "other",
        edit_speed=result.edit_speed,
        kind=kind_of(result.edit_speed),
        method=result.method,
        passage_start=result.passage_start,
        passage_end=result.passage_end,
        track_id=track.id,
        result_id=result.id,
    )
    db.add(find)
    try:
        db.commit()
    except IntegrityError:
        # Deux clics simultanés : l'index unique sur finds.result_id a refusé le second
        db.rollback()
        existing_id = db.scalar(select(Find.id).where(Find.result_id == result_id))
        if existing_id is None:
            raise
        raise _already_saved(existing_id) from None
    return find


def update_find(db: Session, find_id: int, data: FindUpdate, enabled: list[str]) -> Find:
    """PATCH partiel : seuls les champs envoyés changent (exclude_unset)."""
    find = get_find(db, find_id)
    changes = data.model_dump(exclude_unset=True)

    tags = changes.pop("tags", None)
    if "source_url" in changes:
        find.platform = _platform_of(changes["source_url"], enabled)
    for field, value in changes.items():
        setattr(find, field, value)
    if "edit_speed" in changes:
        find.kind = kind_of(find.edit_speed)

    # Vérifié après fusion : on peut n'envoyer que passage_end, comparé au début déjà en base
    if (
        find.passage_start is not None
        and find.passage_end is not None
        and find.passage_end <= find.passage_start
    ):
        db.rollback()
        raise _invalid("passage_end", "La fin du passage doit être après son début.")

    if tags is not None:
        _set_tags(db, find, tags)
        _delete_orphan_tags(db)
    db.commit()
    return find


def delete_find(db: Session, find_id: int) -> None:
    """Suppression définitive (C8) ; les liaisons find_tags partent en cascade."""
    find = get_find(db, find_id)
    db.delete(find)
    _delete_orphan_tags(db)
    db.commit()


def list_tags(db: Session) -> list[TagCount]:
    """Tags utilisés avec leur nombre de trouvailles, les plus courants d'abord."""
    count = func.count(find_tags.c.find_id).label("count")
    rows = db.execute(
        select(Tag.name, count)
        .join(find_tags, find_tags.c.tag_id == Tag.id)
        .group_by(Tag.name)
        .order_by(count.desc(), Tag.name)
    ).all()
    return [TagCount(name=name, count=n) for name, n in rows]
