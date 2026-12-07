# backend/tests/test_persistence.py — Les données survivent à un redémarrage complet de l'API
"""Objectif 2 du module : on arrête tout, on relance, les données sont là.

Ici sans Docker : la base est un fichier SQLite. On crée une trouvaille, on détruit l'app et
son engine (comme un arrêt du processus), on en reconstruit une neuve sur le même fichier.
La preuve avec Docker (volume nommé PostgreSQL) est faite par scripts/check-persistence.sh.
"""

from fastapi.testclient import TestClient

from wavesfinder.config import Settings
from wavesfinder.main import create_app
from wavesfinder.seed import DEMO_FINDS


def test_find_survives_restart(settings: Settings) -> None:
    first_app = create_app(settings)
    with TestClient(first_app) as client:
        created = client.post(
            "/api/finds",
            json={"title": "Survivant", "artist": "Persistance", "tags": ["preuve"]},
        ).json()
    first_app.state.engine.dispose()  # plus aucune connexion ouverte : « arrêt » de l'API

    second_app = create_app(settings)
    with TestClient(second_app) as client:
        response = client.get(f"/api/finds/{created['id']}")
        tags = client.get("/api/tags").json()
    second_app.state.engine.dispose()

    assert response.status_code == 200
    assert response.json() == created
    assert tags == [{"name": "preuve", "count": 1}]


def test_demo_seed_only_when_empty(settings: Settings) -> None:
    """Avec WAVESFINDER_SEED_ON_EMPTY, une base vide reçoit les démos, une seule fois."""
    seeded = settings.model_copy(update={"seed_on_empty": True})
    for _ in range(2):  # deux démarrages : le second ne doit rien rajouter
        app = create_app(seeded)
        with TestClient(app) as client:
            body = client.get("/api/finds?limit=100").json()
        app.state.engine.dispose()
        assert body["total"] == len(DEMO_FINDS)
    titles = [item["title"] for item in body["items"]]
    assert titles[:2] == ["Poker Face", "SPIT IN MY FACE!"]
    assert all(item["cover_url"] is None for item in body["items"])
