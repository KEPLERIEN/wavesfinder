# backend/src/wavesfinder/config.py — Configuration chargée via les variables WAVESFINDER_*
"""Paramètres de configuration du backend WavesFinder."""

from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration centralisée lue depuis l'environnement ou un fichier .env."""

    model_config = SettingsConfigDict(
        env_prefix="WAVESFINDER_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "sqlite:///./data/wavesfinder.db"
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"])

    recognizer: Literal["shazam", "demo"] = "shazam"
    demo_match: str = "0.80:resample"
    demo_rate_limit_after: int = 0
    demo_pause_s: float = 12.0

    # Sources de liens activées (C6 : TikTok et YouTube uniquement, plus upload de fichiers)
    platforms: list[str] = Field(default_factory=lambda: ["tiktok", "youtube"])
    upload_enabled: bool = True

    # Limites et concurrence (C12)
    max_concurrent_analyses: int = 2
    shazam_concurrency: int = 3
    rate_limit_per_10_min: int = 15
    max_upload_mb: int = 50
    max_duration_min: int = 10

    seed_on_empty: bool = True
    proxies: dict[str, str] = Field(default_factory=dict)
    commit: str = "dev"


@lru_cache
def get_settings() -> Settings:
    """Retourne l'instance de configuration mise en cache."""
    return Settings()
