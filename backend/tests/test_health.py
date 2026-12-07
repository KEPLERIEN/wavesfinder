# backend/tests/test_health.py — Tests du endpoint /api/health et du format d'erreur commun
"""Vérifie le squelette FastAPI, /api/health et les gestionnaires d'erreurs."""

from fastapi.testclient import TestClient

from wavesfinder.config import Settings
from wavesfinder.errors import ApiError
from wavesfinder.main import create_app


def test_health_returns_configured_capabilities() -> None:
    """Vérifie que /api/health reflète les sources et réglages actifs."""
    settings = Settings(
        database_url="sqlite:///:memory:",
        recognizer="demo",
        platforms=["tiktok", "youtube"],
        max_upload_mb=50,
        commit="abc1234",
    )
    app = create_app(settings)
    with TestClient(app) as client:
        response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "db": "ok",
        "recognizer": "demo",
        "platforms": ["tiktok", "youtube"],
        "upload": True,
        "max_upload_mb": 50,
        "version": "1.0.0",
        "commit": "abc1234",
    }


def test_api_error_uses_contract_format() -> None:
    """Vérifie que ApiError renvoie le format JSON contractuel."""
    app = create_app(Settings(database_url="sqlite:///:memory:"))

    @app.get("/api/_test-error")
    def _boom() -> None:
        raise ApiError("find_not_found", "Introuvable.", status_code=404)

    with TestClient(app) as client:
        response = client.get("/api/_test-error")

    assert response.status_code == 404
    assert response.json() == {"error": {"code": "find_not_found", "message": "Introuvable."}}
