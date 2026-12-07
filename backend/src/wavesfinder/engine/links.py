# backend/src/wavesfinder/engine/links.py — Liste blanche des hôtes acceptés et plateforme d'un lien
"""Reconnaît la plateforme d'un lien à partir de son hôte, sans rien télécharger.

Pourquoi une liste blanche : le serveur ne doit jamais aller chercher une adresse arbitraire
fournie par un visiteur (protection SSRF). Un hôte absent de la liste est refusé.
L'extraction de l'id vidéo et le refus des profils et playlists arriveront avec le moteur.
"""

from typing import Literal
from urllib.parse import urlsplit

LinkPlatform = Literal["tiktok", "youtube", "instagram"]

# Hôtes exacts (on compare l'hôte entier, jamais un « contient » qui laisserait passer
# tiktok.com.attaquant.example)
_HOSTS: dict[str, LinkPlatform] = {
    "tiktok.com": "tiktok",
    "www.tiktok.com": "tiktok",
    "m.tiktok.com": "tiktok",
    "vm.tiktok.com": "tiktok",
    "vt.tiktok.com": "tiktok",
    "youtube.com": "youtube",
    "www.youtube.com": "youtube",
    "m.youtube.com": "youtube",
    "music.youtube.com": "youtube",
    "youtu.be": "youtube",
    "instagram.com": "instagram",
    "www.instagram.com": "instagram",
}


def detect_platform(url: str, enabled: list[str]) -> LinkPlatform | None:
    """Renvoie la plateforme d'un lien http(s) si son hôte est connu et activé, sinon None."""
    try:
        parts = urlsplit(url.strip())
    except ValueError:
        return None
    if parts.scheme not in ("http", "https") or not parts.hostname:
        return None
    platform = _HOSTS.get(parts.hostname.lower())
    if platform is None or platform not in enabled:
        return None
    return platform
