# backend/tests/test_finds_api.py — Cycle CRUD complet de /api/finds et /api/tags, règles du contrat
"""Création, lecture, filtres, tri, pagination, modification, suppression, tags et erreurs."""

from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy import select

from wavesfinder.config import Settings
from wavesfinder.db import create_db_engine, create_session_factory
from wavesfinder.models import AnalysisResult, Tag, Track


def _create(client: TestClient, **fields: Any) -> dict[str, Any]:
    """Crée une trouvaille à la main et renvoie le JSON (échoue si ce n'est pas un 201)."""
    response = client.post("/api/finds", json={"title": "Titre", "artist": "Artiste", **fields})
    assert response.status_code == 201, response.text
    return response.json()


def _fields(response: Any) -> dict[str, str]:
    """Champs en erreur d'une réponse 422, après vérification du format commun."""
    assert response.status_code == 422, response.text
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    return error["fields"]


def _tag_names(settings: Settings) -> list[str]:
    """Noms de la table `tags`, lus directement en base (pour vérifier les orphelins)."""
    engine = create_db_engine(settings.database_url)
    try:
        with create_session_factory(engine)() as session:
            return sorted(session.scalars(select(Tag.name)))
    finally:
        engine.dispose()


# --- Création ---


def test_create_manual_returns_contract_shape(client: TestClient) -> None:
    response = client.post(
        "/api/finds",
        json={
            "title": "  Poker Face ",
            "artist": "Lady Gaga",
            "source_url": "https://www.tiktok.com/@x/video/123",
            "edit_speed": 0.84,
            "method": "tempo",
            "passage_start": 69.7,
            "passage_end": 81.7,
            "note": "le son de l'edit",
            "tags": ["Pop", "slowed", "pop"],
            "favorite": True,
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert response.headers["Location"] == f"/api/finds/{body['id']}"
    assert body["title"] == "Poker Face"  # espaces autour retirés
    assert body["platform"] == "tiktok"  # déduite du lien
    assert body["kind"] == "slowed"  # recalculé depuis edit_speed
    assert body["tags"] == ["pop", "slowed"]  # minuscules, sans doublon, triés
    assert body["cover_url"] is None  # jamais saisie à la main
    assert body["result_id"] is None
    assert body["spotify_search_url"] == (
        "https://open.spotify.com/search/Poker%20Face%20Lady%20Gaga"
    )
    assert body["created_at"].endswith("Z") or body["created_at"].endswith("+00:00")


def test_create_minimal_defaults(client: TestClient) -> None:
    body = _create(client)
    assert body["kind"] == "unknown"
    assert body["platform"] == "other"
    assert body["tags"] == []
    assert body["favorite"] is False


def test_kind_follows_speed(client: TestClient) -> None:
    assert _create(client, edit_speed=1.25)["kind"] == "sped_up"
    assert _create(client, edit_speed=0.8)["kind"] == "slowed"
    # Sous 1,5 % d'écart à x1.00 : vitesse d'origine
    assert _create(client, edit_speed=1.01)["kind"] == "original"


def test_create_validation_errors(client: TestClient) -> None:
    fields = _fields(client.post("/api/finds", json={"title": "   ", "artist": ""}))
    assert set(fields) == {"title", "artist"}

    fields = _fields(client.post("/api/finds", json={"artist": "A"}))
    assert set(fields) == {"title"}

    long_note = "x" * 1001
    payload = {
        "title": "T",
        "artist": "A",
        "note": long_note,
        "edit_speed": 2.5,
        "tags": ["a b"],
        "passage_start": 10,
        "passage_end": 5,
    }
    fields = _fields(client.post("/api/finds", json=payload))
    assert set(fields) == {"note", "edit_speed", "tags", "passage_end"}
    assert "après" in fields["passage_end"]

    nine_tags = [f"t{i}" for i in range(9)]
    assert "tags" in _fields(client.post("/api/finds", json={**payload, "tags": nine_tags}))


def test_create_rejects_unaccepted_source(client: TestClient) -> None:
    for url in ("https://evil.example/video", "ftp://www.tiktok.com/x", "javascript:alert(1)"):
        fields = _fields(
            client.post("/api/finds", json={"title": "T", "artist": "A", "source_url": url})
        )
        assert set(fields) == {"source_url"}
    # Chaîne vide = pas de lien
    assert _create(client, source_url="")["source_url"] is None


# --- Création depuis un résultat d'analyse ---


def _insert_result(settings: Settings, result_id: str = "q8Zr2xLk", status: str = "found") -> None:
    """Insère un résultat d'analyse comme le fera le moteur (le moteur n'existe pas encore)."""
    engine = create_db_engine(settings.database_url)
    try:
        with create_session_factory(engine)() as session:
            track = Track(title="Poker Face", artist="Lady Gaga", cover_url="https://img/x.jpg")
            session.add(
                AnalysisResult(
                    id=result_id,
                    status=status,
                    track=track if status == "found" else None,
                    edit_speed=0.84,
                    kind="slowed",
                    method="tempo",
                    factor=1.19,
                    passage_start=69.7,
                    passage_end=81.7,
                    duration=31.4,
                    attempts=9,
                    segments=1,
                    elapsed=14.2,
                    recognizer="demo",
                    platform="tiktok",
                    source_url="https://www.tiktok.com/@x/video/123",
                )
            )
            session.commit()
    finally:
        engine.dispose()


def test_create_from_result_copies_and_rejects_duplicate(
    client: TestClient, settings: Settings
) -> None:
    _insert_result(settings)
    response = client.post("/api/finds", json={"result_id": "q8Zr2xLk"})
    assert response.status_code == 201, response.text
    body = response.json()
    assert (body["title"], body["artist"], body["kind"]) == ("Poker Face", "Lady Gaga", "slowed")
    assert body["cover_url"] == "https://img/x.jpg"
    assert body["platform"] == "tiktok"
    assert body["source_url"] == "https://www.tiktok.com/@x/video/123"
    assert (body["passage_start"], body["passage_end"]) == (69.7, 81.7)
    assert body["result_id"] == "q8Zr2xLk"

    again = client.post("/api/finds", json={"result_id": "q8Zr2xLk"})
    assert again.status_code == 409
    assert again.json()["error"] == {
        "code": "already_saved",
        "message": again.json()["error"]["message"],
        "id": body["id"],
    }


def test_create_from_unknown_or_not_found_result(client: TestClient, settings: Settings) -> None:
    response = client.post("/api/finds", json={"result_id": "nope"})
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "result_not_found"

    _insert_result(settings, result_id="miss1", status="not_found")
    response = client.post("/api/finds", json={"result_id": "miss1"})
    assert response.json()["error"]["code"] == "result_not_found"


# --- Lecture : détail, liste, filtres, tri, pagination ---


def test_get_and_404(client: TestClient) -> None:
    created = _create(client, title="Hello")
    assert client.get(f"/api/finds/{created['id']}").json() == created
    response = client.get("/api/finds/999")
    assert response.status_code == 404
    assert response.json() == {
        "error": {"code": "find_not_found", "message": "Cette trouvaille n'existe pas (ou plus)."}
    }


def test_list_filters(client: TestClient) -> None:
    _create(client, title="Poker Face", artist="Lady Gaga", edit_speed=0.84, tags=["pop"])
    _create(client, title="Spit", artist="ThxSoMch", edit_speed=1.11, favorite=True, tags=["rap"])
    _create(client, title="Autre", artist="X", note="trouvé sur un edit GAGA", tags=["pop"])

    def titles(query: str) -> list[str]:
        response = client.get(f"/api/finds?{query}")
        assert response.status_code == 200, response.text
        return sorted(item["title"] for item in response.json()["items"])

    assert titles("q=gaga") == ["Autre", "Poker Face"]  # titre, artiste ou note, sans casse
    assert titles("q=50%25") == []  # le % est cherché tel quel, pas comme joker
    assert titles("kind=sped_up") == ["Spit"]
    assert titles("favorite=true") == ["Spit"]
    assert titles("favorite=false") == ["Autre", "Poker Face"]
    assert titles("tag=pop") == ["Autre", "Poker Face"]
    assert titles("tag=POP") == ["Autre", "Poker Face"]
    assert titles("platform=other") == ["Autre", "Poker Face", "Spit"]
    assert titles("platform=tiktok") == []


def test_list_sort_and_pagination(client: TestClient) -> None:
    _create(client, title="B", edit_speed=1.2)
    _create(client, title="A", edit_speed=0.8)
    _create(client, title="C")  # vitesse inconnue

    def order(sort: str) -> list[str]:
        return [item["title"] for item in client.get(f"/api/finds?sort={sort}").json()["items"]]

    assert order("-created_at") == ["C", "A", "B"]
    assert order("created_at") == ["B", "A", "C"]
    assert order("title") == ["A", "B", "C"]
    assert order("edit_speed") == ["A", "B", "C"]  # inconnue en dernier
    assert order("-edit_speed") == ["B", "A", "C"]  # inconnue en dernier aussi

    page = client.get("/api/finds?sort=title&limit=2&offset=1").json()
    assert (page["total"], page["limit"], page["offset"]) == (3, 2, 1)
    assert [item["title"] for item in page["items"]] == ["B", "C"]


def test_list_rejects_bad_query(client: TestClient) -> None:
    assert "limit" in _fields(client.get("/api/finds?limit=101"))
    assert "sort" in _fields(client.get("/api/finds?sort=random"))
    assert "kind" in _fields(client.get("/api/finds?kind=fast"))


# --- Modification ---


def test_patch_changes_only_sent_fields(client: TestClient) -> None:
    created = _create(client, note="avant", edit_speed=1.25, source_url="https://youtu.be/abc")
    response = client.patch(f"/api/finds/{created['id']}", json={"title": "Nouveau"})
    assert response.status_code == 200
    body = response.json()
    assert body["title"] == "Nouveau"
    assert (body["note"], body["edit_speed"], body["platform"]) == ("avant", 1.25, "youtube")
    assert body["spotify_search_url"].endswith("Nouveau%20Artiste")  # suit la correction


def test_patch_recomputes_kind_and_clears_nullable(client: TestClient) -> None:
    created = _create(client, edit_speed=1.25, note="x", source_url="https://youtu.be/abc")
    find_url = f"/api/finds/{created['id']}"
    assert client.patch(find_url, json={"edit_speed": 0.9}).json()["kind"] == "slowed"
    body = client.patch(find_url, json={"edit_speed": None, "note": None, "source_url": None})
    assert body.json()["kind"] == "unknown"
    assert body.json()["note"] is None
    assert body.json()["platform"] == "other"


def test_patch_validation(client: TestClient) -> None:
    created = _create(client, passage_start=10, passage_end=20)
    find_url = f"/api/finds/{created['id']}"
    # null refusé sur les champs obligatoires (sinon : erreur 500 de la base)
    assert set(_fields(client.patch(find_url, json={"title": None, "favorite": None}))) == {
        "title",
        "favorite",
    }
    # passage_end comparé au passage_start déjà en base
    assert "passage_end" in _fields(client.patch(find_url, json={"passage_end": 5}))
    assert "source_url" in _fields(client.patch(find_url, json={"source_url": "https://x.io"}))
    # rien n'a changé après ces refus
    assert client.get(find_url).json()["passage_end"] == 20
    assert client.patch("/api/finds/999", json={"title": "X"}).status_code == 404


# --- Tags ---


def test_tags_replace_and_orphans_removed(client: TestClient, settings: Settings) -> None:
    first = _create(client, tags=["phonk", "slowed"])
    _create(client, tags=["phonk"])
    assert client.get("/api/tags").json() == [
        {"name": "phonk", "count": 2},
        {"name": "slowed", "count": 1},
    ]

    response = client.patch(f"/api/finds/{first['id']}", json={"tags": ["drill"]})
    assert response.json()["tags"] == ["drill"]
    # « slowed » n'est plus utilisé : supprimé de la table, plus proposé en autocomplétion
    assert _tag_names(settings) == ["drill", "phonk"]

    client.patch(f"/api/finds/{first['id']}", json={"tags": []})
    assert _tag_names(settings) == ["phonk"]


# --- Suppression ---


def test_delete_cascades_tags(client: TestClient, settings: Settings) -> None:
    created = _create(client, tags=["unique-tag"])
    response = client.delete(f"/api/finds/{created['id']}")
    assert response.status_code == 204
    assert response.content == b""
    assert client.get(f"/api/finds/{created['id']}").status_code == 404
    assert _tag_names(settings) == []  # liaison effacée en cascade, tag orphelin supprimé
    assert client.delete(f"/api/finds/{created['id']}").status_code == 404


# --- Statistiques ---


def test_stats(client: TestClient) -> None:
    assert client.get("/api/stats").json() == {
        "finds": 0,
        "tracks": 0,
        "analyses": 0,
        "avg_sped_up": None,
        "avg_slowed": None,
    }
    _create(client, edit_speed=1.2)
    _create(client, edit_speed=1.3)
    _create(client, edit_speed=0.8)
    stats = client.get("/api/stats").json()
    assert (stats["finds"], stats["avg_sped_up"], stats["avg_slowed"]) == (3, 1.25, 0.8)
