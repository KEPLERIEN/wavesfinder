# backend/src/wavesfinder/engine/speed.py — Vitesse d'un edit : sped-up, slowed ou original
"""Outils de vitesse partagés par le CRUD et (plus tard) par le moteur d'analyse.

La grille de variantes et l'affinage par le skew arriveront avec le moteur ; ce module ne
contient pour l'instant que ce dont la bibliothèque a besoin pour recalculer `kind`.
"""

from typing import Literal

Kind = Literal["original", "sped_up", "slowed", "unknown"]

# Sous 1,5 % d'écart à x1.00, on parle de vitesse d'origine : c'est la précision réelle
# de la mesure (skew de Shazam) relevée sur Yexound, on ne prétend pas faire mieux.
ORIGINAL_TOLERANCE = 0.015


def kind_of(speed: float | None) -> Kind:
    """Classe une vitesse d'edit : >1 accéléré, <1 ralenti, ~1 d'origine, None inconnu."""
    if speed is None:
        return "unknown"
    if abs(speed - 1.0) < ORIGINAL_TOLERANCE:
        return "original"
    return "sped_up" if speed > 1.0 else "slowed"
