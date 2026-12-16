<!-- README.md — Présentation, lancement, architecture, démarche GitHub et retour d'expérience sur Claude -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-white.png">
    <img src="assets/logo.png" alt="WavesFinder" width="320">
  </picture>
</p>

<h3 align="center">Retrouve le morceau original derrière un son d'edit TikTok, même accéléré ou ralenti.</h3>

<p align="center">
  Étude de cas du module <strong>Méthodologie DevOps</strong>, en binôme : Baptiste (front) et Enzo (back).
</p>

> **État au 16/12/2026** : la bibliothèque (CRUD complet sur une vraie base) et le logo sont terminés et fusionnés sur `main`. Le moteur d'analyse, Docker et la CI sont en cours : ils sont signalés « en cours » partout dans ce document.

## Sommaire

1. [Identité du projet](#1-identité-du-projet)
2. [Installation et lancement](#2-installation-et-lancement)
3. [Architecture et explication du code](#3-architecture-et-explication-du-code)
4. [Détail des étapes GitHub](#4-détail-des-étapes-github)
5. [Retour d'expérience sur Claude](#5-retour-dexpérience-sur-claude)
6. [Limites connues](#6-limites-connues)
7. [Licence et crédits](#7-licence-et-crédits)

---

## 1. Identité du projet

### Le problème : « song?? »

Sur TikTok, beaucoup de sons d'edits n'existent qu'en version **accélérée** (sped-up, nightcore) ou **ralentie** (slowed). Shazam reconnaît un enregistrement précis, pas une version modifiée : il échoue, et les commentaires se remplissent de « song?? ».

### Ce que fait WavesFinder

1. Tu colles un lien TikTok ou YouTube, ou tu déposes un fichier audio ou vidéo.
2. WavesFinder récupère l'audio, le remet à plusieurs vitesses possibles et interroge Shazam jusqu'au premier match fiable. Tu suis l'analyse en direct : ta place dans la file, les vitesses essayées, une console du vrai travail. *(en cours, issues [#3](https://github.com/KEPLERIEN/wavesfinder/issues/3), [#4](https://github.com/KEPLERIEN/wavesfinder/issues/4) et [#10](https://github.com/KEPLERIEN/wavesfinder/issues/10))*
3. Le résultat affiche la pochette, le titre, l'artiste, la vitesse de l'edit (« Sped-up x1.25 · nightcore »), le passage exact dans l'original (« ton extrait = 1:12 → 1:24 ») et un lien Spotify.
4. Tu ranges le résultat dans ta **bibliothèque**. Tu peux l'y retrouver, le modifier (titre, artiste, vitesse, tags, note, favori) ou le supprimer, et ajouter un son à la main quand l'analyse n'a rien trouvé. *(fait)*

### L'astuce, en 4 lignes

1. Un edit, c'est souvent le morceau joué plus vite ou plus lentement : sa vitesse n'est plus celle que Shazam connaît.
2. On découpe un extrait de l'edit et on le **remet à plusieurs vitesses possibles** (x0.80, x0.87, x1.20…), avec les deux façons de changer une vitesse : vitesse et hauteur ensemble (nightcore), ou vitesse seule.
3. Chaque version part à Shazam, de la plus probable à la moins probable, jusqu'au premier match fiable.
4. Le facteur qui a marché donne la vitesse de l'edit (**vitesse = 1 / facteur**), et Shazam donne le passage exact dans l'original.

Cette astuce a été validée sur **Yexound**, le prototype solo de Baptiste. WavesFinder en est la refonte en binôme : nouveau nom, nouvelle direction artistique (orange principal, violet secondaire) et une base de données au centre du produit.

### Captures

| Bibliothèque (liste, filtres, recherche) | Détail d'une trouvaille |
|---|---|
| ![La bibliothèque : grille de trouvailles avec pochettes, badges de vitesse, filtres et recherche](assets/capture-bibliotheque.png) | ![La page détail : grande pochette, vitesse de l'edit, passage dans l'original, tags et actions](assets/capture-detail.png) |

### Qui l'a fait

| | Baptiste (`Yexo0`) | Enzo (`DAMIOSKI`, compte `KEPLERIEN`) |
|---|---|---|
| Rôle | Front, visuel et documentation | Back, données et ops |
| Dossiers | `frontend/`, `assets/`, ce README | `backend/`, et à venir `deploy/` et `scripts/` |

La page « À propos » du site présentera le duo *(en cours, issue [#11](https://github.com/KEPLERIEN/wavesfinder/issues/11))*.

---

## 2. Installation et lancement

### Prérequis

| Outil | Version | Pourquoi |
|---|---|---|
| Git | toute version récente | cloner le dépôt |
| [uv](https://docs.astral.sh/uv/) | testé avec 0.11 | installe Python et les dépendances du back, versions verrouillées par `uv.lock` |
| Python | 3.12 (fixé par `backend/.python-version`) | uv le télécharge tout seul s'il n'est pas sur la machine |
| Node.js | ≥ 20.9 (testé avec 22) | le front Next.js |
| pnpm | 10 (fixé par `packageManager` dans `frontend/package.json`) | dépendances du front, versions verrouillées par `pnpm-lock.yaml` |

Pour installer uv, la commande officielle sous Linux ou macOS est :

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Sous Windows PowerShell :

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Pour activer pnpm, livré avec Node via Corepack :

```bash
corepack enable
```

> **Docker** : Enzo a choisi Docker Compose (PostgreSQL 17, API, front et reverse proxy Caddy sur un seul port, 8080). Ce lancement est **en cours** (issue [#5](https://github.com/KEPLERIEN/wavesfinder/issues/5)). En attendant, voici le lancement **sans Docker**, avec une base SQLite.

### Lancer le projet sans Docker

Ces commandes ont été rejouées le 16/12/2026 sur une **copie propre** du dépôt (`git clone` dans un dossier vide, sous Linux), de l'installation jusqu'à la bibliothèque affichée dans le navigateur. Les commandes `uv` et `pnpm` sont les mêmes sous Windows PowerShell ; seule la copie du fichier d'environnement change. Nous ne les avons pas encore rejouées sous Windows sur une copie propre.

**1. Cloner le dépôt**

```bash
git clone https://github.com/KEPLERIEN/wavesfinder.git
```

**2. Lancer l'API** (premier terminal)

```bash
cd wavesfinder/backend
```

```bash
uv sync
```

La commande suivante crée les tables dans `backend/data/wavesfinder.db` (dossier créé tout seul, ignoré par Git) :

```bash
uv run alembic upgrade head
```

```bash
uv run uvicorn wavesfinder.main:app --port 8000 --workers 1
```

Au premier démarrage, la bibliothèque est vide : l'API y charge **8 trouvailles de démo**. `--workers 1` est voulu, car l'état des analyses vivra en mémoire, dans un seul processus.

**3. Lancer le front** (second terminal, depuis le dossier où tu as cloné le dépôt)

```bash
cd wavesfinder/frontend
```

```bash
pnpm install
```

Copie le modèle de configuration. Il ne contient aucun secret, seulement l'adresse de l'API :

```bash
cp .env.example .env.local
```

Sous Windows PowerShell :

```powershell
copy .env.example .env.local
```

```bash
pnpm dev
```

**4. Ouvrir le site**

- Le site : <http://localhost:3000>. La bibliothèque est sur <http://localhost:3000/library>.
- La documentation interactive de l'API : <http://localhost:8000/api/docs>.

### Le mode démo (tester sans réseau)

`WAVESFINDER_RECOGNIZER=demo` remplacera Shazam et le téléchargement par une simulation, avec exactement les mêmes étapes à l'écran. Aujourd'hui, les routes d'analyse renvoient encore un résultat d'exemple : ce mode prendra tout son sens avec le moteur (issue [#3](https://github.com/KEPLERIEN/wavesfinder/issues/3)). Pour lancer l'API en mode démo :

```bash
WAVESFINDER_RECOGNIZER=demo uv run uvicorn wavesfinder.main:app --port 8000 --workers 1
```

Sous Windows PowerShell, on définit d'abord la variable :

```powershell
$env:WAVESFINDER_RECOGNIZER = "demo"
```

puis on lance la même commande `uv run uvicorn …`.

### Prouver la persistance

**À la main**, en 4 gestes :

1. Sur <http://localhost:3000/library>, clique sur **« Ajouter à la main »**, saisis un titre et un artiste, puis **« Ajouter à ma bibliothèque »**.
2. Arrête tout : `Ctrl + C` dans les deux terminaux.
3. Relance l'API (`uv run uvicorn wavesfinder.main:app --port 8000 --workers 1`) et le front (`pnpm dev`).
4. Recharge la bibliothèque : ta trouvaille est toujours là.

Les données vivent dans le fichier `backend/data/wavesfinder.db`, pas dans la mémoire de l'API. Nous avons fait ce test sur la copie propre : trouvaille créée, API arrêtée, API relancée, trouvaille relue.

**Par un test automatique**, écrit par Enzo : il crée une trouvaille par l'API, jette complètement l'application et sa connexion, en recrée une, et relit la trouvaille. Depuis `backend/` :

```bash
uv run pytest tests/test_persistence.py
```

La preuve par script sur toute la stack Docker (arrêt complet, relance, données relues) est **en cours** (issue [#5](https://github.com/KEPLERIEN/wavesfinder/issues/5)).

### Dépannage

| Symptôme | Cause et solution |
|---|---|
| Dans les logs de l'API : « Base non migrée : lance `uv run alembic upgrade head` puis relance. » | La commande de migration a été oubliée. Lance-la depuis `backend/`, puis relance l'API. |
| La bibliothèque affiche « L'API ne répond pas. Vérifie qu'elle est bien lancée. » | L'API n'est pas lancée, ou pas sur le port attendu. Vérifie le premier terminal, et l'adresse `NEXT_PUBLIC_API_URL` dans `frontend/.env.local`. Après un changement de ce fichier, relance `pnpm dev`. |
| Le port 8000 est déjà pris | Lance l'API sur un autre port (`--port 8001`) et mets la même adresse dans `NEXT_PUBLIC_API_URL` (`http://localhost:8001`). |
| Le port 3000 est déjà pris | Lance le front sur un autre port (`pnpm dev --port 3001`) et autorise cette origine côté API. La variable s'écrit **en JSON** (issue [#15](https://github.com/KEPLERIEN/wavesfinder/issues/15) : écrite en texte simple, elle fait planter l'API) : `WAVESFINDER_CORS_ORIGINS='["http://localhost:3001"]' uv run uvicorn wavesfinder.main:app --port 8000 --workers 1`. |
| Réinitialiser les données | Arrête l'API, supprime la base (`rm backend/data/wavesfinder.db*`, ou sous PowerShell `Remove-Item backend\data\wavesfinder.db*`), puis relance `uv run alembic upgrade head` et l'API. Les 8 trouvailles de démo reviennent. *(testé)* |

Le dépannage propre à Docker (Docker Desktop pas lancé) et au téléchargement TikTok (mettre à jour yt-dlp, déposer le fichier ou passer en mode démo) sera ajouté avec ces parties.

---

## 3. Architecture et explication du code

### Vue d'ensemble

```mermaid
flowchart LR
    U(["Navigateur"])
    W["Front Next.js 16<br/>port 3000"]
    A["API FastAPI<br/>port 8000"]
    D[("SQLite<br/>backend/data/wavesfinder.db")]
    Y["yt-dlp + ffmpeg<br/>audio temporaire"]
    S["Shazam<br/>via ShazamIO"]
    P[("PostgreSQL 17<br/>volume Docker")]

    U -- "pages et scripts" --> W
    U -- "JSON sur /api (fetch)" --> A
    A -- "SQLAlchemy" --> D
    A -. "en cours, issue 3" .-> Y
    A -. "en cours, issues 3 et 4" .-> S
    A -. "en cours, avec Docker, issue 5" .-> P
```

Les traits pleins existent et marchent. Les pointillés sont en cours. Le navigateur appelle l'API directement, à l'adresse `NEXT_PUBLIC_API_URL`. Avec Docker, un reverse proxy Caddy servira le front et `/api` sur une même adresse.

### Les dossiers

| Dossier | Rôle |
|---|---|
| `assets/` | Le logo (`logo.png`, `logo-white.png` pour le thème sombre, `logo-icon.png`) et les captures d'écran du README. |
| `backend/` | L'API FastAPI, la base et ses migrations, les tests (Enzo). |
| `frontend/` | L'interface Next.js (Baptiste). |
| `docs/` | Les journaux IA (`journal-ia-back.md`, `journal-ia-front.md`) et les prompts réellement envoyés à Claude (`prompts/`). |
| `CLAUDE.md` | Le socle commun des deux sessions Claude : règles, contrat d'API, propriété des fichiers, méthode Git. |
| `.github/pull_request_template.md` | Le modèle de description imposé à chaque PR. |

### Les fichiers clés du back (`backend/`)

| Fichier | Ce qu'il fait |
|---|---|
| `src/wavesfinder/main.py` | Fabrique l'application FastAPI : CORS, routeurs, erreurs au format commun. Au démarrage, il charge les données de démo si la bibliothèque est vide. |
| `src/wavesfinder/config.py` | Lit toute la configuration dans les variables `WAVESFINDER_*` (base, CORS, sources, réglages de la file). |
| `src/wavesfinder/db.py` | Crée la connexion SQLAlchemy. Pour SQLite, il active les clés étrangères et le mode WAL à chaque connexion. |
| `src/wavesfinder/models.py` | Les tables : morceaux, résultats d'analyse, clés de cache, trouvailles, tags. |
| `src/wavesfinder/schemas.py` | Le contrat d'API en Pydantic : formes JSON, règles de validation, events SSE. |
| `src/wavesfinder/services/finds.py` | La logique du CRUD : recherche, filtres, tri, tags, doublons. |
| `src/wavesfinder/routers/` | Une route par fichier : `finds`, `tags`, `health`, `stats` (réels) ; `analyses`, `results` (stubs pour l'instant). |
| `src/wavesfinder/engine/speed.py` | Classe une vitesse en `original`, `sped_up` ou `slowed`. En dessous de 1,5 % d'écart, on dit « vitesse d'origine », car c'est la précision réelle de la mesure. |
| `src/wavesfinder/engine/links.py` | La liste blanche des hôtes acceptés pour les liens. |
| `src/wavesfinder/seed.py` | Les 8 trouvailles de démo. |
| `src/wavesfinder/cli.py` | La commande `wavesfinder` : `openapi` (exporte le contrat), `seed`, `analyze`. |
| `migrations/versions/` | Les 3 migrations Alembic : `0001_initial`, `0002_tags`, `0003_result_source`. |
| `tests/` | 24 tests pytest : cycle CRUD complet, règles du contrat, santé, contrat OpenAPI, persistance. |
| `openapi.json` | Le contrat exporté. Le front génère ses types TypeScript à partir de ce fichier. |

### Les fichiers clés du front (`frontend/`)

| Fichier | Ce qu'il fait |
|---|---|
| `src/lib/api.ts` | Le **seul** fichier du front qui connaît les routes de l'API. Il est typé par `api-schema.d.ts`, généré depuis `openapi.json` (`pnpm gen:api`). Si le contrat change, le typecheck casse avant le navigateur. Il traduit chaque code d'erreur en phrase française. |
| `src/lib/find-form.ts` | Les règles de validation du contrat, réécrites en zod. Le front affiche l'erreur avant l'envoi, et une erreur `validation_error` du serveur s'affiche sous le bon champ. |
| `src/lib/use-library.ts` | L'état de la bibliothèque. Les filtres vivent dans l'URL : une recherche se partage, et le bouton retour fonctionne. |
| `src/lib/library-store.ts` | Un petit bus d'événements. Next 16 (`cacheComponents`) garde la page précédente en mémoire pour un retour instantané : quand on modifie une trouvaille sur sa page détail, la liste déjà en mémoire est prévenue et se met à jour. |
| `src/components/library/library-view.tsx` | La page Bibliothèque : filtres, grille, ajout, modification, suppression. |
| `src/components/library/use-find-actions.ts` | Le favori « optimiste » (l'étoile change tout de suite, et revient en arrière si l'API refuse), et la suppression avec un bouton « Annuler » qui recrée la trouvaille. |
| `src/components/library/find-form-dialog.tsx` | La même fenêtre sert à l'ajout à la main et à la modification. |
| `src/components/library/find-card.tsx`, `find-detail.tsx` | La carte et la page détail. La pochette glisse de l'une à l'autre (View Transitions de React 19). |
| `src/components/brand/logo.tsx` | Le logo en SVG dans la page, pour pouvoir l'animer : pendant une analyse, ses barres bougeront comme un égaliseur. |
| `src/app/globals.css` | Les couleurs, polices et animations de la direction artistique (`@theme` de Tailwind 4). Si le système demande moins de mouvement (`prefers-reduced-motion`), les déplacements deviennent des changements instantanés. |
| `scripts/render-logo.cjs` | Produit les PNG du logo (`assets/`, icônes d'onglet) à partir du SVG du site. |

### Le schéma de la base

Les 6 tables et leurs colonnes principales (la liste complète est dans `backend/src/wavesfinder/models.py`) :

```mermaid
erDiagram
    tracks |o--o{ analysis_results : "reconnu dans"
    tracks |o--o{ finds : "lié à"
    analysis_results ||--o{ cache_keys : "retrouvé par"
    analysis_results |o--o| finds : "enregistré en"
    finds ||--o{ find_tags : "porte"
    tags ||--o{ find_tags : "est porté par"

    tracks {
        int id PK
        string title
        string artist
        string album
        string year
        text cover_url
        text shazam_url
        string isrc UK
        datetime created_at
    }
    analysis_results {
        string id PK
        string status "found, not_found, unavailable"
        int track_id FK
        float edit_speed
        string kind
        string method "resample ou tempo"
        float factor
        float passage_start
        float passage_end
        float time_skew
        float duration
        json peaks "waveform, 160 niveaux"
        string platform
        text source_url
        datetime expires_at
    }
    cache_keys {
        string key PK "plateforme:id ou sha256"
        string result_id FK
    }
    finds {
        int id PK
        string title
        string artist
        text cover_url
        text source_url
        string platform
        float edit_speed
        string kind "recalculé depuis edit_speed"
        string method
        float passage_start
        float passage_end
        text note
        bool favorite
        int track_id FK
        string result_id FK,UK
        datetime created_at
        datetime updated_at
    }
    tags {
        int id PK
        string name UK
    }
    find_tags {
        int find_id PK,FK
        int tag_id PK,FK
    }
```

Trois choix à savoir expliquer :

- **Une trouvaille est une copie modifiable** du morceau. Corriger le titre d'une trouvaille ne touche pas la table `tracks`.
- **Les tags sont une vraie relation N-N** (`tags` + `find_tags`), pas une colonne JSON. Un tag qui n'est plus porté par personne est supprimé.
- **`result_id` est unique dans `finds`** : enregistrer deux fois le même résultat renvoie `409 already_saved`, avec l'id de la trouvaille existante.

### Le contrat d'API

Toutes les routes sont sous `/api`, en JSON `snake_case`. Le contrat complet est dans `CLAUDE.md` et dans `backend/openapi.json`.

| Méthode | Route | Rôle | État |
|---|---|---|---|
| GET | `/api/health` | Santé, sources de liens activées, upload possible | Fait |
| GET | `/api/finds` | Liste paginée : recherche `q`, filtres `kind`, `platform`, `favorite`, `tag`, tri `sort` | Fait |
| POST | `/api/finds` | Ajoute une trouvaille, depuis un résultat (`result_id`) ou à la main | Fait |
| GET | `/api/finds/{id}` | Détail d'une trouvaille | Fait |
| PATCH | `/api/finds/{id}` | Modification partielle : seuls les champs envoyés changent | Fait |
| DELETE | `/api/finds/{id}` | Suppression définitive | Fait |
| GET | `/api/tags` | Tags et leur nombre d'usages (autocomplétion) | Fait |
| GET | `/api/stats` | Compteurs calculés en base | Fait |
| POST | `/api/analyses`, `/api/analyses/upload` | Lance une analyse (lien ou fichier) | Stub |
| GET | `/api/analyses/{id}`, `/api/analyses/{id}/events` | État et flux SSE en direct | Stub |
| GET | `/api/results/{id}`, `/api/recent` | Page de partage, derniers morceaux trouvés | Stub |

Toutes les erreurs ont la même forme, et le front traduit chaque `code` en phrase française :

```json
{ "error": { "code": "find_not_found", "message": "Cette trouvaille n'existe pas (ou plus)." } }
```

### Une analyse, pas à pas *(conception prévue, en cours de développement)*

```mermaid
sequenceDiagram
    autonumber
    participant N as Navigateur
    participant A as API
    participant F as File (2 analyses à la fois)
    participant P as Porte Shazam (3 requêtes en vol)
    participant S as Shazam
    participant B as Base

    N->>A: POST /api/analyses (lien)
    A->>B: Ce son est-il déjà résolu ?
    A-->>N: 202, id de l'analyse
    N->>A: GET /api/analyses/id/events (flux SSE)
    A->>F: L'analyse entre dans la file
    F-->>N: event queue (ta place)
    F->>A: Un créneau se libère
    A->>A: yt-dlp télécharge, ffmpeg extrait (dossier temporaire)
    A-->>N: events stage, progress, waveform
    loop Une variante de vitesse après l'autre
        A->>P: Extrait de 12 s remis à la vitesse supposée
        P->>S: Empreinte audio
        S-->>P: Match ou rien
        A-->>N: event attempt (vitesse essayée, résultat)
    end
    A->>B: Résultat et clés de cache (jamais l'audio)
    A-->>N: event result
```

### L'astuce de vitesse, simplement

On ne connaît pas la vitesse de l'edit, alors on essaie des **variantes**. Chaque variante applique un facteur `f` à l'audio pour le remettre à sa vitesse d'origine : `f < 1` annule un sped-up, `f > 1` annule un slowed.

| L'edit a été modifié par… | Ce qui change | On annule avec le filtre ffmpeg |
|---|---|---|
| **Rééchantillonnage** (nightcore, daycore) | la vitesse **et** la hauteur, comme un vinyle trop rapide | `asetrate` puis `aresample` |
| **Time-stretch** (sped-up ou slowed « pitch conservé ») | la vitesse seule | `atempo` |

Shazam reconnaît encore un extrait joué quelques pourcents trop vite, et il mesure l'écart restant (le *skew*). WavesFinder s'en sert pour affiner la vitesse : on affiche x0.84, et non le cran x0.83 de la grille.

### La file d'attente *(prévue)*

- **Au plus 2 analyses à la fois**, car chacune lance un téléchargement et plusieurs ffmpeg. Les suivantes attendent dans une vraie file, premier arrivé, premier servi, et chacune voit sa place en direct.
- **Une seule « porte » vers Shazam** pour tout le site, avec au plus 3 requêtes en vol. Si Shazam refuse, tout le site fait une pause commune, mise à profit pour préparer les prochains extraits.
- **Fusion** : si la même vidéo est déjà en cours d'analyse, la nouvelle demande suit celle-là au lieu d'en relancer une.
- **Cache** : un son déjà résolu répond aussitôt.

### Ce qui est stocké, et ce qui ne l'est jamais

- **Stocké** : les trouvailles de la bibliothèque, les tags, les morceaux reconnus et les résultats d'analyse (vitesse, passage, waveform réduite à 160 niveaux), avec leurs clés de cache.
- **Jamais stocké** : l'audio et la vidéo. Chaque analyse travaillera dans un dossier temporaire, supprimé à la fin quoi qu'il arrive.
- **Jamais dans le dépôt** : les secrets. Il n'y a que des fichiers `.env.example`. `frontend/.env.example` ne contient que des adresses publiques.

---

## 4. Détail des étapes GitHub

### Qui a fait quoi

| Étape | Baptiste | Enzo |
|---|---|---|
| Dépôt public, collaborateur invité, commit d'initialisation, milestone, 13 issues | | ✔ |
| Base, migrations, API CRUD, contrat OpenAPI, tests, données de démo (PR #14) | | ✔ |
| Relecture du back et signalement d'un bug par issue (#15) | ✔ | |
| Logo (Canva), direction artistique, interface, bibliothèque CRUD branchée sur l'API, captures (PR #16) | ✔ | |
| Fusion de la PR du front (#16) | | ✔ |
| Ce README | ✔ | |

### Les branches

| Branche | Propriétaire | Rôle |
|---|---|---|
| `main` | les deux, par PR uniquement | La version qui marche. Seul le commit d'initialisation y a été poussé directement. |
| `backend` | Enzo | Le back. |
| `frontend` | Baptiste | Le front. |
| `claude/dreamy-mendel-22srn1` | Baptiste | Copie de `frontend` utilisée par la session Claude Code cloud de Baptiste. Aucune PR n'en part. |

Le socle prévoyait de nommer les branches `back` et `front`. Nous avons créé `backend` et `frontend` : le principe, une branche par membre et par dossier, est le même.

L'historique réel, jusqu'à la fusion de la PR #16 :

```mermaid
gitGraph
    commit id: "Initial commit"
    commit id: "initialisation du dépôt"
    branch backend
    checkout backend
    commit id: "squelette FastAPI"
    commit id: "modèles et migration"
    commit id: "contrat OpenAPI"
    commit id: "tags N-N"
    commit id: "routes CRUD"
    commit id: "tests CRUD et persistance"
    commit id: "données de démo"
    commit id: "prompt et journal back"
    checkout main
    merge backend id: "PR 14"
    branch frontend
    checkout frontend
    commit id: "squelette Next.js"
    commit id: "tokens DA"
    commit id: "en-tête et menu"
    commit id: "client API typé"
    commit id: "composants UI"
    commit id: "formulaire validé"
    commit id: "bibliothèque CRUD"
    commit id: "page détail"
    commit id: "journal IA 1"
    commit id: "prompt front"
    commit id: "logo"
    commit id: "captures"
    commit id: "journal IA 2"
    checkout main
    merge frontend id: "PR 16"
```

Après la fusion, `frontend` a été remise à jour depuis `main` (`git fetch origin` puis `git merge origin/main`, sans rebase ni push forcé). Le travail continue dessus, en commençant par ce README.

### Les Pull Requests

Chaque PR suit le modèle `.github/pull_request_template.md` : Quoi, Pourquoi, Fichiers et rôle de chacun, Comment tester (commandes exactes), Captures, Ce que Claude a proposé et qu'on a corrigé, puis `Closes #n` pour fermer les issues. Elles sont fusionnées par un merge commit, pour garder l'historique lisible.

| PR | Branche | Ouverte par | Fusionnée par | Commits | Issues fermées |
|---|---|---|---|---|---|
| [#14 feat(api): base, contrat OpenAPI et CRUD des trouvailles (back v1)](https://github.com/KEPLERIEN/wavesfinder/pull/14) | `backend` → `main` | Enzo | Enzo, le 07/12 | 8 | #1, #2 |
| [#16 feat(web): bibliothèque CRUD branchée sur l'API (front v1)](https://github.com/KEPLERIEN/wavesfinder/pull/16) | `frontend` → `main` | Baptiste | Enzo, le 16/12 | 13 | #7, #9 |

Il n'y a pas encore de CI : les workflows `backend.yml` et `frontend.yml` sont à venir (issue [#6](https://github.com/KEPLERIEN/wavesfinder/issues/6) pour le back). En attendant, chacun lance lint, tests et build avant chaque commit.

### Les issues

16 numéros au total : 14 issues et 2 PR, sur la milestone **v1.0 — rendu**. Chaque issue est assignée et porte son label (`back`, `front`, `doc`, `ops`, `design`, `bug`).

| # | Issue | Assignée à | Label | État |
|---|---|---|---|---|
| [1](https://github.com/KEPLERIEN/wavesfinder/issues/1) | Créer la base de données (modèles, migrations, persistance) | Enzo | back | fermée par #14 |
| [2](https://github.com/KEPLERIEN/wavesfinder/issues/2) | API CRUD des trouvailles + contrat OpenAPI | Enzo | back | fermée par #14 |
| [3](https://github.com/KEPLERIEN/wavesfinder/issues/3) | Moteur d'analyse : vitesse, Shazam, pipeline | Enzo | back | ouverte |
| [4](https://github.com/KEPLERIEN/wavesfinder/issues/4) | File d'attente, porte Shazam, SSE, cache, fusion | Enzo | back | ouverte |
| [5](https://github.com/KEPLERIEN/wavesfinder/issues/5) | Lancement reproductible et preuve de persistance | Enzo | ops | ouverte |
| [6](https://github.com/KEPLERIEN/wavesfinder/issues/6) | CI backend | Enzo | ops | ouverte |
| [7](https://github.com/KEPLERIEN/wavesfinder/issues/7) | Logo WavesFinder (Canva) | Baptiste | design | fermée par #16 |
| [8](https://github.com/KEPLERIEN/wavesfinder/issues/8) | Direction artistique, layout, navigation et transitions | Baptiste | front, design | ouverte |
| [9](https://github.com/KEPLERIEN/wavesfinder/issues/9) | Bibliothèque : liste, ajout, modification, suppression | Baptiste | front | fermée par #16 |
| [10](https://github.com/KEPLERIEN/wavesfinder/issues/10) | Analyse en direct (SSE) et résultat | Baptiste | front | ouverte |
| [11](https://github.com/KEPLERIEN/wavesfinder/issues/11) | Pages À propos (le duo) et Comment ça marche | Baptiste | front | ouverte |
| [12](https://github.com/KEPLERIEN/wavesfinder/issues/12) | Rédiger la documentation (README, captures, schémas) | Baptiste | doc | ouverte |
| [13](https://github.com/KEPLERIEN/wavesfinder/issues/13) | Fiche À propos d'Enzo (infos pour la page) | Baptiste | front | ouverte |
| [15](https://github.com/KEPLERIEN/wavesfinder/issues/15) | bug(config): `WAVESFINDER_CORS_ORIGINS` en texte simple fait planter l'API | Enzo | back, bug | ouverte |

L'issue #15 montre la règle « un fichier, un propriétaire » en action. En relisant le back, la session Claude de Baptiste a trouvé ce bug dans `backend/src/wavesfinder/config.py`. Elle ne l'a pas corrigé elle-même : elle a ouvert une issue pour Enzo, avec le message d'erreur et la correction proposée.

### Les conventions de commit

Format [Conventional Commits](https://www.conventionalcommits.org/fr/), en français : `type(portée): ce qui a été fait`, sujet de 72 caractères au plus, corps pour le *pourquoi*, `Refs #n` pour lier l'issue. Types utilisés : `feat`, `test`, `docs`, `chore`, `style`. Un commit correspond à un état qui marche : lint, tests et build passent avant chaque commit.

### Les commits par membre

Vrais chiffres de `git shortlog -sn --all`, au 16/12/2026, avant ce README :

| Auteur Git | Qui | Commits |
|---|---|---|
| `Claude` | Baptiste, depuis sa session Claude Code cloud | 13 |
| `DAMIOSKIDEV` | Enzo | 9 |
| `KEPLERIEN` | Enzo, depuis l'interface GitHub (commit initial, 2 fusions de PR) | 3 |

Les commits du front portent l'auteur `Claude`, car c'est l'identité Git configurée dans la session cloud de Baptiste. Chacun de ces commits se termine par une ligne `Co-Authored-By`. Aucun « Big Bang commit » : la plus grosse étape du front, la bibliothèque, est découpée en 5 commits (composants, formulaire, liste, détail, journal).

---

## 5. Retour d'expérience sur Claude

### Comment on l'a utilisé

- **Une session Claude Code par membre** : Enzo pour le back, Baptiste pour le front (session cloud). Les deux sessions ne se parlent jamais. Ce qui les relie : le contrat d'API, `backend/openapi.json` et les issues GitHub.
- **Deux prompts jumeaux et un socle commun.** Le socle `CLAUDE.md` est identique pour les deux : règles du module, contrat d'API, propriété des fichiers, méthode Git. Chaque prompt ajoute sa partie : back pour Enzo, front pour Baptiste.
- **Un questionnaire de choix pour Enzo.** En haut de son prompt, Enzo a coché ses choix techniques (C1 à C12) : PostgreSQL dans Docker et SQLite sans Docker, SQLAlchemy et Alembic, uv, Docker Compose avec Caddy, tags en relation N-N, suppression définitive… Claude devait d'abord les récapituler, puis s'y tenir.
- **Le contrat d'API d'abord.** La première PR d'Enzo contenait le contrat exporté (`openapi.json`), avec des routes en stub qui renvoient des exemples. Le front a généré ses types TypeScript depuis ce fichier : si l'un des deux s'écarte du contrat, le typecheck du front échoue.
- **Des règles pour garder la main.** Chaque fichier commence par une ligne qui donne son chemin et son rôle. Claude annonce un plan court avant chaque étape et lance lint, tests et build avant chaque commit. Il explique chaque fichier à la fin de l'étape, et il note ses propres erreurs dans un journal.
- **Claude comme relecteur.** Avant de coder le front, la session de Baptiste a relu le back : ruff, 24 tests et contrat respecté. Elle a trouvé le bug de l'issue #15.
- **Le logo avec Canva.** Claude a généré trois pistes dans Canva, et Baptiste a choisi la troisième. Le logo a ensuite été redessiné en SVG pour pouvoir être animé dans le site.

### Deux exemples de prompts utiles

1. **[`docs/prompts/back.md`](docs/prompts/back.md)** : le prompt envoyé par Enzo, avec ses choix cochés. Son point fort : les choix techniques sont posés avant la première ligne de code, et Claude doit dire si deux choix sont incompatibles avant de commencer.
2. **[`docs/prompts/front.md`](docs/prompts/front.md)** : le prompt envoyé par Baptiste. Son point fort : il interdit d'inventer (une API de librairie se lit dans le code installé, une information absente reste vide) et il fixe le ton de l'interface (jamais de rouge pour « pas trouvé », jamais de mention des pauses de Shazam).

Et des prompts courts du quotidien, recopiés tels qu'ils ont été envoyés par Baptiste :

> « voici le prompt pour le front, mon amis a fait le back, je te laisse verifier comment le back est fait, si c'est bien réalisé. Ensuite tu passe au front »

Ce premier message a déclenché la relecture du back, et donc l'issue #15.

> « on prend le C, celui de droite »

Ce message a servi à choisir le logo, parmi les trois pistes que Claude avait présentées côte à côte.

### Des erreurs de Claude qu'on a corrigées

Les journaux complets sont dans [`docs/journal-ia-back.md`](docs/journal-ia-back.md) et [`docs/journal-ia-front.md`](docs/journal-ia-front.md). Quatre exemples :

| Côté | Ce que Claude a proposé | Ce qui n'allait pas | La correction |
|---|---|---|---|
| Back | Charger les données de démo dès l'import de `main.py` | Les tables n'existaient pas encore : toute la suite de tests plantait (`no such table: finds`) | Chargement déplacé au démarrage de l'API, après les migrations, avec un message clair si la base n'est pas migrée |
| Back | Mettre les tags en minuscules avec `StringConstraints(to_lower=True, pattern=...)` | Pydantic vérifie le format **avant** de passer en minuscules : « Hard-Techno » était refusé | Normalisation d'abord, vérification ensuite (`BeforeValidator`) |
| Front | Précharger la pochette avec la prop `priority` de `next/image` | La documentation embarquée de Next 16 indique que cette prop est dépréciée | Prop `preload`, même effet |
| Front | Exporter le logo depuis Canva en PNG à fond transparent | Refusé : le fond transparent est réservé à l'offre payante, et le projet n'utilise aucun service payant | Logo redessiné en SVG à partir des cotes de l'export Canva ; les PNG transparents sont produits depuis ce SVG par un script |

Ce que ces erreurs ont en commun : Claude devine parfois l'API d'une librairie à partir de souvenirs anciens (Next 15, Pydantic). La parade qui a marché : lire la documentation installée dans `node_modules` ou le code de la librairie, puis faire tourner lint, tests et build avant chaque commit.

### Ce qu'on referait autrement

- **Relire la PR du back avant sa fusion.** La PR #14 a été fusionnée par son auteur, sans relecture croisée. La PR #16 a, elle, été fusionnée par l'autre membre.
- **Régler l'auteur Git de la session cloud avant le premier commit**, pour que les commits du front apparaissent sous le compte de Baptiste.
- **Garder les noms de branches du socle**, ou mettre le socle à jour dès qu'on en change.

---

## 6. Limites connues

- **Le moteur d'analyse n'est pas encore branché** : les routes d'analyse renvoient un résultat d'exemple (issues #3 et #4). Docker Compose, la preuve de persistance par script et la CI sont en cours (issues #5 et #6).
- **Shazam** est interrogé par ShazamIO, une API **non officielle** : usage pédagogique uniquement.
- **Les remixes ne sont pas retrouvés** : un remix change la musique elle-même, pas seulement sa vitesse.
- **YouTube peut demander une connexion** quand on l'appelle depuis un serveur. Le dépôt de fichier reste alors le plan B. Instagram n'est pas activé.
- **La bibliothèque est commune** : il n'y a pas de comptes, tout le monde voit les mêmes trouvailles.
- **Un seul worker uvicorn** : la file d'attente vivra en mémoire, dans un seul processus.
- **`WAVESFINDER_CORS_ORIGINS` doit être écrite en JSON** (`'["http://localhost:3001"]'`) tant que l'issue #15 n'est pas corrigée.

---

## 7. Licence et crédits

Le code est sous licence **MIT** (voir [`LICENSE`](LICENSE)).

Crédits :

- **Reconnaissance et audio** : [ShazamIO](https://github.com/shazamio/ShazamIO) (API Shazam non officielle), [yt-dlp](https://github.com/yt-dlp/yt-dlp) et [ffmpeg](https://ffmpeg.org/). Ils sont déclarés pour le moteur d'analyse, en cours.
- **Back** : [FastAPI](https://fastapi.tiangolo.com/), [SQLAlchemy](https://www.sqlalchemy.org/), [Alembic](https://alembic.sqlalchemy.org/), [Pydantic](https://docs.pydantic.dev/) et [uv](https://docs.astral.sh/uv/).
- **Front** : [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Motion](https://motion.dev/), [Radix](https://www.radix-ui.com/), [zod](https://zod.dev/), [openapi-typescript et openapi-fetch](https://openapi-ts.dev/), les icônes [Lucide](https://lucide.dev/) et [Simple Icons](https://simpleicons.org/).
- **Polices** : [Geist](https://vercel.com/font) et [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque).
- **Logo** : créé par Baptiste sur Canva (offre gratuite), puis redessiné en SVG.
- **Pochettes** : elles restent la propriété de leurs ayants droit. Elles sont affichées depuis le CDN d'Apple, telles que Shazam les renvoie.
