# backend/src/wavesfinder/errors.py — Exceptions métier et format d'erreur JSON unifié
"""Gestion centralisée des erreurs API au format WavesFinder."""

import logging
from collections.abc import Sequence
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


# Morceaux de `loc` qui ne sont pas des noms de champ : l'emplacement (body, query, path)
# et les étiquettes de l'union de POST /api/finds (voir schemas.FindCreateBody)
_LOC_NOISE = {"body", "query", "path", "header", "from_result", "manual"}

# Messages français pour les erreurs Pydantic les plus courantes (le front peut les afficher)
_MESSAGES = {
    "missing": "Ce champ est obligatoire.",
    "string_too_short": "Ce champ ne peut pas être vide.",
    "string_too_long": "Ce texte est trop long ({max_length} caractères au plus).",
    "string_pattern_mismatch": "Format invalide : minuscules, chiffres et tirets seulement.",
    "too_long": "{max_length} éléments au plus.",
    "greater_than_equal": "La valeur doit être supérieure ou égale à {ge}.",
    "less_than_equal": "La valeur doit être inférieure ou égale à {le}.",
    "greater_than": "La valeur doit être supérieure à {gt}.",
    "literal_error": "Valeur non autorisée (attendu : {expected}).",
    "json_invalid": "Le corps de la requête n'est pas du JSON valide.",
}


def _field_message(err: dict[str, Any]) -> str:
    """Traduit une erreur Pydantic en message français court."""
    ctx = err.get("ctx") or {}
    if err.get("type") == "value_error" and "error" in ctx:
        # Nos propres ValueError : on garde notre message, sans le préfixe « Value error, »
        return str(ctx["error"])
    template = _MESSAGES.get(str(err.get("type")))
    if template is None:
        return "Valeur invalide."
    try:
        return template.format(**ctx)
    except (KeyError, IndexError):
        return "Valeur invalide."


def validation_fields(errors: Sequence[Any]) -> dict[str, str]:
    """Construit le dictionnaire `fields` (nom du champ -> premier message) du contrat."""
    fields: dict[str, str] = {}
    for err in errors:
        # Les index de liste sont retirés : une erreur sur tags[2] est rangée sous « tags »
        parts = [
            part for part in err.get("loc", ()) if isinstance(part, str) and part not in _LOC_NOISE
        ]
        name = ".".join(parts) or "body"
        fields.setdefault(name, _field_message(err))
    return fields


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
        # Le format 422 natif de FastAPI est converti au format du contrat :
        # {"error": {"code": "validation_error", "fields": {"title": "message"}}}
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content=_error_payload(
                "validation_error",
                "Certains champs sont invalides.",
                fields=validation_fields(exc.errors()),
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
