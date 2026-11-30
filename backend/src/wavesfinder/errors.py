# backend/src/wavesfinder/errors.py — Exceptions métier et format d'erreur JSON unifié
"""Gestion centralisée des erreurs API au format WavesFinder."""

import logging
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel

logger = logging.getLogger(__name__)


class ErrorDetail(BaseModel):
    """Détail structuré d'une erreur renvoyée dans la clé `error`."""

    code: str
    message: str
    fields: dict[str, str] | None = None
    id: int | None = None


class ErrorResponse(BaseModel):
    """Enveloppe JSON unique pour toutes les erreurs de l'API."""

    error: ErrorDetail


class ApiError(Exception):
    """Exception métier traduite automatiquement en réponse JSON structurée."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        *,
        fields: dict[str, str] | None = None,
        existing_id: int | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.fields = fields
        self.existing_id = existing_id
        self.headers = headers


def _error_payload(
    code: str,
    message: str,
    *,
    fields: dict[str, str] | None = None,
    existing_id: int | None = None,
) -> dict[str, Any]:
    detail = ErrorDetail(code=code, message=message, fields=fields, id=existing_id)
    return ErrorResponse(error=detail).model_dump(exclude_none=True)


def register_exception_handlers(app: FastAPI) -> None:
    """Enregistre les gestionnaires d'exceptions sur l'application FastAPI."""

    @app.exception_handler(ApiError)
    async def handle_api_error(_request: Request, exc: ApiError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_payload(
                exc.code,
                exc.message,
                fields=exc.fields,
                existing_id=exc.existing_id,
            ),
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        # Conversion du format 422 natif de FastAPI vers le format contrat `validation_error`
        fields: dict[str, str] = {}
        for err in exc.errors():
            loc = [str(part) for part in err.get("loc", ()) if part != "body"]
            field_name = ".".join(loc) if loc else "body"
            if field_name not in fields:
                fields[field_name] = str(err.get("msg", "Valeur invalide."))
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content=_error_payload(
                "validation_error",
                "Certains champs sont invalides.",
                fields=fields,
            ),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(_request: Request, exc: Exception) -> JSONResponse:
        # Ne jamais exposer la trace de pile au client (sécurité)
        logger.exception("Erreur interne non gérée : %s", exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=_error_payload(
                "internal",
                "Une erreur interne est survenue.",
            ),
        )
