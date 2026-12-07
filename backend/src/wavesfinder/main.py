# backend/src/wavesfinder/main.py — Usine FastAPI, cycle de vie, CORS, routeurs et erreurs
"""Point d'entrée ASGI de l'API WavesFinder (à lancer avec uvicorn --workers 1)."""

import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError, ProgrammingError

from wavesfinder import __version__
from wavesfinder.config import Settings, get_settings
from wavesfinder.db import create_db_engine, create_session_factory
from wavesfinder.errors import register_exception_handlers
from wavesfinder.routers import analyses, finds, health, results, stats, tags
from wavesfinder.seed import seed_demo_finds

logger = logging.getLogger(__name__)


def _seed_if_empty(app: FastAPI) -> None:
    """Charge les données de démo si la bibliothèque est vide (WAVESFINDER_SEED_ON_EMPTY)."""
    settings: Settings = app.state.settings
    try:
        with app.state.session_factory() as session:
            added = seed_demo_finds(session, settings.platforms)
    except (OperationalError, ProgrammingError):
        # Table absente : les migrations n'ont pas tourné. L'API démarre quand même (et
        # /api/health le signale), mais on dit clairement quoi faire.
        logger.warning("Base non migrée : lance `uv run alembic upgrade head` puis relance.")
        return
    if added:
        logger.info("Bibliothèque vide : %d trouvailles de démo ajoutées.", added)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Initialise et libère les ressources partagées au démarrage/arrêt du processus unique."""
    # NOTE : l'état temps réel (file, porte Shazam, registre d'analyses) vit en mémoire
    # dans un seul worker uvicorn (--workers 1).
    if app.state.settings.seed_on_empty:
        # Au démarrage et non à l'import : les migrations ont tourné avant (entrypoint Docker,
        # `make dev`) ; to_thread car SQLAlchemy est synchrone et la boucle ne doit pas bloquer
        await asyncio.to_thread(_seed_if_empty, app)
    try:
        yield
    finally:
        app.state.engine.dispose()


def create_app(settings: Settings | None = None) -> FastAPI:
    """Construit et configure l'application FastAPI WavesFinder."""
    cfg = settings or get_settings()
    engine = create_db_engine(cfg.database_url)
    session_factory = create_session_factory(engine)

    app = FastAPI(
        title="WavesFinder API",
        version=__version__,
        description=(
            "API de WavesFinder : reconnaissance de morceaux sur édits accélérés/ralentis "
            "et bibliothèque de trouvailles."
        ),
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )
    app.state.settings = cfg
    app.state.engine = engine
    app.state.session_factory = session_factory

    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)
    app.include_router(health.router, prefix="/api")
    app.include_router(finds.router, prefix="/api")
    app.include_router(tags.router, prefix="/api")
    app.include_router(analyses.router, prefix="/api")
    app.include_router(results.router, prefix="/api")
    app.include_router(stats.router, prefix="/api")

    return app


app = create_app()
