# backend/src/wavesfinder/models.py — Modèles ORM (tracks, analysis_results, cache_keys, finds)
"""Définition des tables relationnelles de WavesFinder."""

from datetime import datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from wavesfinder.db import Base, utcnow


class Track(Base):
    """Morceau original reconnu par Shazam, dédoublonné par ISRC ou couple titre/artiste."""

    __tablename__ = "tracks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    artist: Mapped[str] = mapped_column(String(300), nullable=False)
    album: Mapped[str | None] = mapped_column(String(300), nullable=True)
    year: Mapped[str | None] = mapped_column(String(10), nullable=True)
    cover_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    shazam_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    isrc: Mapped[str | None] = mapped_column(String(20), nullable=True, unique=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )

    analysis_results: Mapped[list["AnalysisResult"]] = relationship(back_populates="track")
    finds: Mapped[list["Find"]] = relationship(back_populates="track")


class AnalysisResult(Base):
    """Résultat d'analyse mis en cache et exposé comme page de partage."""

    __tablename__ = "analysis_results"

    id: Mapped[str] = mapped_column(String(16), primary_key=True)
    status: Mapped[str] = mapped_column(String(16), nullable=False)
    track_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("tracks.id", ondelete="SET NULL"), nullable=True
    )
    edit_speed: Mapped[float | None] = mapped_column(Float, nullable=True)
    kind: Mapped[str | None] = mapped_column(String(16), nullable=True)
    method: Mapped[str | None] = mapped_column(String(16), nullable=True)
    factor: Mapped[float | None] = mapped_column(Float, nullable=True)
    passage_start: Mapped[float | None] = mapped_column(Float, nullable=True)
    passage_end: Mapped[float | None] = mapped_column(Float, nullable=True)
    time_skew: Mapped[float | None] = mapped_column(Float, nullable=True)
    duration: Mapped[float] = mapped_column(Float, nullable=False)
    attempts: Mapped[int] = mapped_column(Integer, nullable=False)
    segments: Mapped[int] = mapped_column(Integer, nullable=False)
    elapsed: Mapped[float] = mapped_column(Float, nullable=False)
    recognizer: Mapped[str] = mapped_column(String(16), nullable=False)
    peaks: Mapped[list[float] | None] = mapped_column(JSON, nullable=True)
    sound_title: Mapped[str | None] = mapped_column(String(300), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    track: Mapped[Track | None] = relationship(back_populates="analysis_results")
    cache_keys: Mapped[list["CacheKey"]] = relationship(
        back_populates="result", cascade="all, delete-orphan"
    )
    finds: Mapped[list["Find"]] = relationship(back_populates="result")


class CacheKey(Base):
    """Clé d'indexation rapide (plateforme:id ou sha256) pointant vers un résultat."""

    __tablename__ = "cache_keys"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)
    result_id: Mapped[str] = mapped_column(
        String(16), ForeignKey("analysis_results.id", ondelete="CASCADE"), nullable=False
    )

    result: Mapped[AnalysisResult] = relationship(back_populates="cache_keys")


class Find(Base):
    """Trouvaille enregistrée dans la bibliothèque utilisateur (ressource CRUD centrale)."""

    __tablename__ = "finds"
    __table_args__ = (
        Index("ix_finds_created_at", "created_at"),
        Index("ix_finds_kind", "kind"),
        Index("ix_finds_favorite", "favorite"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Copie modifiable indépendante de `tracks` pour autoriser l'édition manuelle
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    artist: Mapped[str] = mapped_column(String(200), nullable=False)
    cover_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    platform: Mapped[str] = mapped_column(String(16), nullable=False)
    edit_speed: Mapped[float | None] = mapped_column(Float, nullable=True)
    kind: Mapped[str] = mapped_column(String(16), nullable=False)
    method: Mapped[str | None] = mapped_column(String(16), nullable=True)
    passage_start: Mapped[float | None] = mapped_column(Float, nullable=True)
    passage_end: Mapped[float | None] = mapped_column(Float, nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    favorite: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    track_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("tracks.id", ondelete="SET NULL"), nullable=True
    )
    result_id: Mapped[str | None] = mapped_column(
        String(16), ForeignKey("analysis_results.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    track: Mapped[Track | None] = relationship(back_populates="finds")
    result: Mapped[AnalysisResult | None] = relationship(back_populates="finds")

    def to_dict_extra(self) -> dict[str, Any]:
        """Aide interne pour le débogage."""
        return {"id": self.id, "title": self.title, "artist": self.artist}
