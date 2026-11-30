# backend/tests/test_openapi_stub.py — Vérification du contrat OpenAPI et des routes stub
"""Teste que toutes les routes du contrat existent dans OpenAPI et répondent proprement."""

import json
from pathlib import Path

from fastapi.testclient import TestClient

from wavesfinder.config import Settings
from wavesfinder.main import create_app


def test_openapi_contains_all_contract_paths() -> None:
    """Vérifie la présence de toutes les routes du contrat dans le schéma OpenAPI."""
    app = create_app(Settings(database_url="sqlite:///:memory:"))
    schema = app.openapi()
    expected_paths = {
        "/api/health",
        "/api/finds",
        "/api/finds/{id}",
        "/api/tags",
        "/api/analyses",
        "/api/analyses/upload",
        "/api/analyses/{id}",
        "/api/analyses/{id}/events",
        "/api/results/{id}",
        "/api/recent",
        "/api/stats",
    }
    assert expected_paths.issubset(schema["paths"].keys())


def test_openapi_json_file_is_up_to_date() -> None:
    """Garantit que backend/openapi.json correspond exactement au schéma généré."""
    openapi_path = Path(__file__).resolve().parents[1] / "openapi.json"
    assert openapi_path.exists(), "backend/openapi.json doit exister"
    app = create_app(Settings(database_url="sqlite:///:memory:"))
    on_disk = json.loads(openapi_path.read_text(encoding="utf-8"))
    assert on_disk == app.openapi()


def test_stub_routes_smoke() -> None:
    """Vérifie que les routes stub répondent avec les statuts attendus."""
    app = create_app(Settings(database_url="sqlite:///:memory:"))
    with TestClient(app) as client:
        assert client.get("/api/finds").status_code == 200
        assert client.get("/api/tags").status_code == 200
        assert client.get("/api/stats").status_code == 200
        assert client.get("/api/recent").status_code == 200
        res = client.post(
            "/api/analyses",
            json={"url": "https://vm.tiktok.com/example/", "pass": 0},
        )
        assert res.status_code == 202
        assert client.get("/api/analyses/a1b2").status_code == 200
        assert client.get("/api/results/q8Zr2xLk").status_code == 200
