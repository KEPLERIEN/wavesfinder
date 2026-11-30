# backend/src/wavesfinder/cli.py — Interface en ligne de commande (openapi, seed, analyze)
"""CLI WavesFinder pour exporter le contrat OpenAPI, peupler la base ou lancer une analyse."""

import argparse
import json
import sys

from wavesfinder.main import create_app


def _cmd_openapi() -> int:
    """Exporte le schéma OpenAPI JSON de l'application sur stdout."""
    app = create_app()
    schema = app.openapi()
    sys.stdout.write(json.dumps(schema, indent=2, ensure_ascii=False) + "\n")
    return 0


def main(argv: list[str] | None = None) -> int:
    """Point d'entrée principal de la commande `wavesfinder`."""
    parser = argparse.ArgumentParser(prog="wavesfinder")
    subparsers = parser.add_subparsers(dest="command", required=True)

    subparsers.add_parser("openapi", help="Affiche le schéma OpenAPI sur stdout.")

    args = parser.parse_args(argv)
    if args.command == "openapi":
        return _cmd_openapi()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
