<!-- docs/journal-ia-back.md — Journal factuel des erreurs et corrections faites à Claude côté backend -->
# Journal IA — Backend (Enzo)

| Date | Proposition de Claude | Ce qui n'allait pas | Correction appliquée |
|---|---|---|---|
| 2026-12-07 | Charger les données de démo dans `create_app()`, donc dès l'import de `main.py`. | Les tables n'existent pas encore à ce moment-là : toute la suite de tests plantait (`no such table: finds`), et l'API ne démarrait pas sur une base non migrée. | Seed déplacé dans le `lifespan` (au démarrage, après les migrations), avec un message clair si la base n'est pas migrée. |
| 2026-12-07 | Stocker les tags dans une colonne JSON de `finds`, filtrés par `Find.tags.as_mutable().contains(tag)`. | Contraire au choix C7 (tables `tags` + `find_tags`) ; le filtre n'était couvert par aucun test, et le comptage de `/api/tags` demandait du SQL différent par base. | Vraie relation N-N (migration `0002_tags`), filtre `Find.tags.any(...)`, tags orphelins supprimés. |
| 2026-12-07 | Stocker `spotify_search_url` en base et le rendre facultatif dans `Find`. | Le contrat le veut toujours présent, et une valeur stockée ne suit pas une correction du titre. | Calculé à chaque lecture, à partir du titre et de l'artiste. |
| 2026-12-07 | `StringConstraints(to_lower=True, pattern=...)` pour normaliser les tags. | Pydantic vérifie `pattern` avant d'appliquer `to_lower` : « Hard-Techno » était refusé au lieu d'être mis en minuscules. | Normalisation dans un `BeforeValidator`, puis vérification du format. |
| 2026-12-07 | Générer le contrat par `wavesfinder openapi > openapi.json`. | Sous Windows, une sortie redirigée est en cp1252 : le fichier n'était plus lisible en UTF-8 (`UnicodeDecodeError` dans le test du contrat). | La CLI force `sys.stdout` en UTF-8. |
| 2026-12-07 | Clé `version_path_separator = os` dans `alembic.ini`. | Alembic 1.20 émet un `DeprecationWarning` (on vise zéro warning). | Remplacée par `path_separator = os`, comme le demande le message d'Alembic. |
