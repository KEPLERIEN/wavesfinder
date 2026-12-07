# backend/src/wavesfinder/cli.py — Interface en ligne de commande (openapi, seed, analyze)
"""CLI WavesFinder pour exporter le contrat OpenAPI, peupler la base ou lancer une analyse."""

import argparse
import json
import sys

from wavesfinder.config import get_settings
from wavesfinder.db import create_db_engine, create_session_factory
from wavesfinder.main import create_app
from wavesfinder.seed import seed_demo_finds


def _cmd_openapi() -> int:
    """Exporte le schéma OpenAPI JSON de l'application sur stdout."""
    app = create_app()
    schema = app.openapi()
    sys.stdout.write(json.dumps(schema, indent=2, ensure_ascii=False) + "\n")
    return 0


def _cmd_seed() -> int:
    """Charge les données de démo dans la base configurée, si la bibliothèque est vide."""
    settings = get_settings()
    engine = create_db_engine(settings.database_url)
    try:
        with create_session_factory(engine)() as session:
            added = seed_demo_finds(session, settings.platforms)
    finally:
        engine.dispose()
    if added:
        print(f"{added} trouvailles de démo ajoutées.")
    else:
        print("La bibliothèque n'est pas vide : rien n'a été ajouté.")
    return 0


def main(argv: list[str] | None = None) -> int:
    """Point d'entrée principal de la commande `wavesfinder`."""
    # Sous Windows, une sortie redirigée (`> openapi.json`) est en cp1252 par défaut :
    # on force l'UTF-8 pour que fichiers et accents soient identiques sur toutes les machines
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")  # type: ignore[union-attr]
    parser = argparse.ArgumentParser(prog="wavesfinder")
    subparsers = parser.add_subparsers(dest="command", required=True)

    subparsers.add_parser("openapi", help="Affiche le schéma OpenAPI sur stdout.")
    subparsers.add_parser("seed", help="Ajoute les données de démo si la bibliothèque est vide.")

    args = parser.parse_args(argv)
    if args.command == "openapi":
        return _cmd_openapi()
    if args.command == "seed":
        return _cmd_seed()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
