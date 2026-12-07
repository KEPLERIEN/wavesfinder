# backend/src/wavesfinder/seed.py — Données de démo : 8 trouvailles si la bibliothèque est vide
"""Peuple la bibliothèque pour que le formateur voie tout de suite quelque chose (C11).

Chargées automatiquement au démarrage si `finds` est vide et WAVESFINDER_SEED_ON_EMPTY=true,
ou à la main avec `wavesfinder seed`. Elles passent par le même service que l'API : mêmes
validations, mêmes tags normalisés. Pas de pochette (elle ne vient que de Shazam) ni de faux
lien vidéo : seuls les deux premiers exemples sont de vrais résultats mesurés sur Yexound.
"""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from wavesfinder.models import Find
from wavesfinder.schemas import FindCreate
from wavesfinder.services.finds import create_manual

DEMO_FINDS: list[dict[str, object]] = [
    {
        "title": "Poker Face",
        "artist": "Lady Gaga",
        "edit_speed": 0.84,
        "method": "tempo",
        "passage_start": 69.7,
        "passage_end": 81.7,
        "tags": ["pop", "slowed"],
        "favorite": True,
        "note": "Résultat réel mesuré sur Yexound : « Poker Face - Slowed + Reverb ».",
    },
    {
        "title": "SPIT IN MY FACE!",
        "artist": "ThxSoMch",
        "edit_speed": 1.11,
        "tags": ["sped-up"],
        "note": "Résultat réel mesuré sur Yexound : « SPIT IN MY FACE! (Sped Up) ».",
    },
    {
        "title": "Cool for the Summer",
        "artist": "Demi Lovato",
        "tags": ["remix"],
        "note": "Version Hardstyle : un remix n'est pas qu'un changement de vitesse.",
    },
    {
        "title": "Blinding Lights",
        "artist": "The Weeknd",
        "edit_speed": 1.25,
        "method": "resample",
        "tags": ["pop", "nightcore"],
        "favorite": True,
        "note": "Donnée de démo.",
    },
    {
        "title": "Another Love",
        "artist": "Tom Odell",
        "edit_speed": 0.8,
        "method": "tempo",
        "tags": ["slowed"],
        "note": "Donnée de démo.",
    },
    {
        "title": "Murder In My Mind",
        "artist": "Kordhell",
        "edit_speed": 1.2,
        "method": "tempo",
        "tags": ["phonk", "sped-up"],
        "note": "Donnée de démo.",
    },
    {
        "title": "Die For You",
        "artist": "The Weeknd",
        "edit_speed": 1.15,
        "method": "resample",
        "tags": ["pop", "nightcore"],
        "note": "Donnée de démo.",
    },
    {
        "title": "Montero (Call Me By Your Name)",
        "artist": "Lil Nas X",
        "edit_speed": 0.9,
        "method": "tempo",
        "tags": ["rap", "slowed"],
        "note": "Donnée de démo.",
    },
]


def seed_demo_finds(session: Session, enabled_platforms: list[str]) -> int:
    """Insère les trouvailles de démo si la bibliothèque est vide ; renvoie le nombre ajouté."""
    if session.scalar(select(func.count(Find.id))):
        return 0  # déjà des données : on ne touche à rien
    # Ordre inverse : la première de la liste est la plus récente, donc en tête par défaut
    for data in reversed(DEMO_FINDS):
        create_manual(session, FindCreate.model_validate(data), enabled_platforms)
    return len(DEMO_FINDS)
