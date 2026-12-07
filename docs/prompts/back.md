<!-- docs/prompts/back.md — Prompt réellement envoyé au Claude d'Enzo (back), avec ses choix cochés -->

# WavesFinder — prompt Back, Data & Ops (Membre A : Enzo)

> **Enzo, avant d'envoyer** : remplis le bloc « Avant d'envoyer », coche tes choix dans « Tes choix » et ajoute ta touche perso si tu veux. Tout est déjà pré-coché avec nos recommandations : tu peux aussi l'envoyer tel quel. Puis colle tout le fichier comme premier message de ta session Claude Code.

---

## Avant d'envoyer

```
DÉPÔT  = https://github.com/<ton-compte>/wavesfinder
ÉTAPE  = 1            # voir « Planning des 4 heures » plus bas
```

## Qui tu es dans ce projet

Tu es le Claude d'**Enzo**, **Membre A (Back, Data & Ops)**. Tu travailles sur la branche **`back`** et tu ne touches qu'aux fichiers attribués à A (voir « Le binôme et la propriété des fichiers »). Baptiste (Membre B) fait le front avec sa propre session Claude, sur `front`, avec un prompt jumeau : vous partagez le **socle commun** ci-dessous (dont le contrat d'API) mot pour mot.

Ta première responsabilité envers Baptiste : **le contrat d'API en stub et `backend/openapi.json` sur `main` le plus tôt possible**, pour qu'il puisse brancher son interface.

---

## Tes choix (à cocher avant d'envoyer)

**Mode d'emploi** : une case `[x]` par question (sauf mention « plusieurs cases possibles »). Les cases déjà cochées sont nos recommandations. Ligne « Autre » : écris ton idée.

**Règles pour Claude** :
- applique les cases cochées ; si une question n'a aucune case cochée, ou plusieurs alors qu'une seule est permise, prends l'option marquée *(recommandé)* et dis-le ;
- le reste de ce prompt est écrit pour les options recommandées : si Enzo a coché autre chose, adapte en gardant l'esprit ;
- si deux choix sont incompatibles (ex. « pas de Docker » + « PostgreSQL partout »), ou si une idée d'Enzo casse le contrat d'API ou une règle du module, dis-le clairement et propose le compromis le plus proche avant de coder ;
- **dans ta première réponse**, récapitule les choix retenus en une liste courte, et ce qu'ils changent par rapport aux recommandations ;
- écris ces choix et leur raison dans `backend/README.md` (section « Choix techniques ») : Baptiste s'en sert pour le README principal.

**Ce qui n'est pas au choix** : le contrat d'API (le front de Baptiste en dépend), les dossiers attribués, la branche `back`, les règles du module.

### C1. Base de données
- [x] PostgreSQL 17 dans Docker (volume nommé) + SQLite quand on lance sans Docker *(recommandé : un vrai service avec état, et un lancement simple sans Docker)*
- [ ] SQLite partout (fichier, monté dans un volume si Docker) : le plus simple
- [ ] PostgreSQL partout (en dev aussi, via `docker compose up db`)
- Autre : …

### C2. Accès aux données
- [x] SQLAlchemy 2.0 (ORM typé) + Alembic pour les migrations *(recommandé)*
- [ ] SQLModel + Alembic : modèles de tables et schémas Pydantic dans une seule classe
- [ ] SQL écrit à la main (`psycopg` / `sqlite3`) + migrations en fichiers `.sql` numérotés : chaque requête est visible, pratique pour l'oral
- Autre : …

### C3. Outils Python
- [x] uv + `pyproject.toml` + `uv.lock` *(recommandé : rapide, versions verrouillées)*
- [ ] pip + venv + `requirements.txt` : le plus classique
- [ ] Poetry
- Autre : …

### C4. Lancement et reproductibilité
- [x] Docker Compose complet : base + API + front + reverse proxy sur un seul port (8080), plus une méthode sans Docker *(recommandé)*
- [ ] Docker Compose sans reverse proxy : front sur 3000, API sur 8000 (CORS), plus une méthode sans Docker
- [ ] Pas de Docker : scripts de lancement `start.sh` (Linux/macOS) et `start.ps1` (Windows), base SQLite
- Reverse proxy, si option 1 : [x] Caddy *(recommandé : 10 lignes de config)* · [ ] nginx
- Autre : …

### C5. Moteur de reconnaissance
- [x] Shazam (ShazamIO) et mode démo dès le départ *(recommandé)*
- [ ] D'abord le mode démo seul (tout le site marche sans réseau), Shazam dans une seconde PR
- Autre : …

### C6. Sources acceptées (plusieurs cases possibles)
- [x] TikTok *(indispensable : c'est le cœur du produit)*
- [x] YouTube (vidéos, Shorts) : demande Deno ≥ 2.3 ou Node ≥ 22 sur la machine
- [ ] Instagram (reels) : jamais testé sur Yexound
- [x] Dépôt de fichier audio/vidéo *(recommandé : le plan B quand un lien ne passe pas)*

### C7. Tags
- [x] Table `tags` + table de liaison `find_tags` *(recommandé : une vraie relation N-N à présenter)*
- [ ] Colonne JSON dans `finds` : plus simple

### C8. Suppression
- [x] Définitive : la ligne disparaît vraiment *(recommandé)*
- [ ] Logique : colonne `deleted_at` + route `POST /api/finds/{id}/restore` (ajout au contrat, qui reste compatible)

### C9. Tests
- [x] Complets : CRUD, persistance, moteur (vitesse, file, porte, pipeline en mode démo) *(recommandé)*
- [ ] Essentiels : CRUD + persistance ; le moteur testé à la main avec la CLI
- Autre : …

### C10. Intégration continue (GitHub Actions)
- [x] Lint + tests sur SQLite **et** PostgreSQL + migrations + build de l'image *(recommandé)*
- [ ] Lint + tests seulement
- [ ] Tout le recommandé + un job qui lance toute la stack et prouve la persistance
- Autre : …

### C11. Données de démo
- [x] Chargées automatiquement si la bibliothèque est vide *(recommandé : le formateur voit tout de suite quelque chose)*
- [ ] Seulement à la main (`wavesfinder seed`)

### C12. Réglages (modifie les valeurs si tu veux)
```
Analyses lancées en parallèle (yt-dlp + ffmpeg)  : 2
Requêtes Shazam en vol pour tout le site         : 3
Analyses par IP sur 10 minutes                    : 15
Taille max d'un fichier déposé (Mo)               : 50
Durée max d'une vidéo (min)                       : 10
Port public                                       : 8080
```

### C13. Langue
- Commits : [x] français avec préfixes Conventional Commits, ex. `feat(api): routes CRUD des trouvailles` *(recommandé)* · [ ] anglais
- Commentaires du code : [x] français *(recommandé)* · [ ] anglais

### C14. Comment Claude t'explique son travail
- [x] Un résumé de 3 à 8 lignes par fichier à chaque étape *(recommandé)*
- [ ] Explication détaillée des parties clés, avec 3 questions de révision par étape pour préparer l'oral
- [ ] Le minimum : la liste des fichiers et une phrase chacun

### C15. Ta touche perso (texte libre)
> Ce que tu veux en plus ou autrement. Exemples : « des logs en JSON », « une route `/api/export` en CSV », « je veux comprendre chaque requête SQL », « Python 3.13 ».
>
> …

### Ta fiche pour la page À propos

C'est Baptiste qui fait la page À propos (dossier `frontend/`). Remplis ta fiche : ton Claude la dépose dans l'**issue n° 13 « Fiche À propos d'Enzo »** (label `front`, assignée à Baptiste) juste après la création des issues. Laisse vide ce que tu ne veux pas afficher : rien ne sera inventé à ta place.

```
Pseudo                     : DAMIOSKI
Présentation (2 phrases)   :
Formation / parcours       :
Compétences (5 à 8)        :
Projets dont tu es fier    :
Portfolio                  : https://portfolio.damioski.de
GitHub                     :
LinkedIn                   :
Photo                      : non (monogramme)   # ou : oui, je l'envoie à Baptiste
```
La ligne « ce qu'Enzo a fait sur WavesFinder » est ajoutée à la fin, à partir de tes vrais commits.

---

<!-- ===== SOCLE COMMUN : début. Identique dans le prompt back et le prompt front. Le Membre A le recopie tel quel dans CLAUDE.md au commit d'initialisation. ===== -->

# Socle commun WavesFinder

## Règles de travail (les deux sessions Claude)

1. **Réponds toujours en français**, messages intermédiaires compris. Code (variables, fonctions, fichiers) en anglais, commentaires et docstrings en français.
2. **Tu es un accélérateur, pas le pilote.** Le module évalue notre capacité à expliquer chaque fichier livré. Donc :
   - chaque fichier commence par un commentaire d'une ligne : son chemin et son rôle ;
   - à la fin de chaque étape, tu expliques ce que fait chaque fichier créé ou modifié, assez simplement pour qu'on puisse le réexpliquer à l'oral ;
   - tu commentes le *pourquoi* (l'astuce de vitesse, la file d'attente, un choix d'animation), pas l'évident.
3. **Avant chaque étape, un plan court** (5 à 10 lignes : fichiers touchés, commits prévus), puis tu avances sans attendre, sauf si un choix est vraiment à nous.
4. **Teste avant de committer** : lint, tests, build du côté que tu touches. Un commit = un état qui marche.
5. **N'invente rien.** Pas de chemin de fichier supposé, pas d'API de librairie devinée : lis le code installé ou la doc officielle. Si tu ne sais pas, dis-le.
6. **Garde-fous** :
   - jamais de commit direct sur `main`, sauf le commit d'initialisation du Membre A ;
   - jamais de `push --force`, jamais de rebase d'une branche déjà poussée ;
   - jamais de merge ni d'approbation de PR : c'est l'autre membre du binôme, un humain, qui relit et fusionne ;
   - jamais de secret dans le dépôt (il est **public**) : `.env` ignoré, seulement des `.env.example` ;
   - jamais d'information inventée sur Baptiste ou Enzo ;
   - aucun service payant, aucune clé API payante.
7. **Les deux sessions Claude ne se parlent pas.** Ce qui les relie : ce socle (dans `CLAUDE.md`), le contrat d'API, `backend/openapi.json` et les **issues GitHub**. Besoin de quelque chose dans le dossier de l'autre = une issue avec son label, jamais une modification.
8. **Journal IA** : chaque fois qu'une de tes propositions s'avère fausse (test qui échoue, chemin inventé, config trop complexe, API mal devinée) et qu'on la corrige, ajoute une ligne factuelle dans ton journal (`docs/journal-ia-back.md` ou `docs/journal-ia-front.md`) : date, ce qui était proposé, ce qui n'allait pas, la correction. Rien d'inventé : ce journal nourrit la section « Retour d'expérience sur Claude » du README.
9. **Priorités** : d'abord les 5 objectifs du module, ensuite la qualité produit. On ne peaufine pas une animation ou une optimisation tant que le CRUD, la persistance et le README ne sont pas en place.

## Le cahier des charges du module (non négociable)

Module **Méthodologie DevOps**, étude de cas en binôme. Environnement : GitHub + base de données locale + Claude. Durée : **4 heures**. Livrable : **le lien du dépôt GitHub public**, rien d'autre.

| # | Objectif évalué | Comment WavesFinder y répond |
|---|---|---|
| 1 | **Produit fonctionnel** : créer, lire, modifier, supprimer (CRUD) dans une vraie base | La **bibliothèque de trouvailles**, CRUD complet depuis l'interface |
| 2 | **Persistance** : on arrête tout, on relance, les données sont là | Base dans un volume Docker nommé ou un fichier, et un script qui le prouve |
| 3 | **Collaborer sans conflits** : branches séparées + Pull Requests | `back` (A) et `front` (B), dossiers attribués, contrat d'API figé avant de coder, PR relues par l'autre |
| 4 | **Reproductible** : le formateur clone et lance en quelques commandes | Commandes exactes dans le README, testées sur une copie propre du dépôt |
| 5 | **Maîtrise de l'IA** : expliquer chaque fichier et les corrections faites à Claude | En-têtes de fichiers, résumés d'étape, PR détaillées, journaux IA, prompts versionnés dans `docs/prompts/` |

Exigences précises du sujet :
- **Logo** dans l'interface **et** tout en haut du `README.md`.
- **Issues GitHub** : au moins 4, chacune assignée à A ou B, fermées par les PR.
- **Branches** `back` et `front` créées depuis `main` ; PR vers `main` dès qu'une première version marche, puis fusions intermédiaires.
- **Zéro « Big Bang Commit »** : au moins 8 à 10 commits au total, messages clairs. On vise ~15 par membre, un toutes les ~20 minutes.
- **Données sensibles** : `.env` dans `.gitignore`, `.env.example` sans vrais secrets.
- **Structure attendue** (on peut ajouter, pas retirer) :
  ```
  wavesfinder/
  ├── assets/       # logo.png + au moins 2 captures d'écran de l'appli
  ├── backend/      # code serveur, API, base de données (Membre A)
  ├── frontend/     # interface web (Membre B)
  ├── .gitignore
  └── README.md     # présentation, lancement, architecture, GitHub, retour sur Claude
  ```
- **README**, 5 sections obligatoires : identité du projet (logo en haut), guide d'installation et de lancement, architecture et explication du code, détail des étapes GitHub (qui a fait quoi, branches, PR, issues), retour d'expérience sur Claude (comment on l'a utilisé, 2 exemples de prompts utiles, au moins 1 erreur de Claude qu'on a dû corriger).

## Le produit

**WavesFinder retrouve le morceau original derrière un son d'edit TikTok, même accéléré (sped-up, nightcore) ou ralenti (slowed), et garde tes trouvailles dans une bibliothèque.**

Le problème : Shazam reconnaît un enregistrement précis, pas une version modifiée. Sur TikTok, beaucoup de sons d'edits n'existent qu'en version accélérée : Shazam échoue et les commentaires se remplissent de « song?? ».

Le parcours :
1. Je colle un lien (TikTok, YouTube… selon les sources activées par le back) ou je dépose un fichier audio/vidéo.
2. WavesFinder télécharge l'audio, le remet à plusieurs vitesses possibles et interroge Shazam jusqu'au premier match fiable. Je vois l'analyse en direct : ma place dans la file, les vitesses essayées, une console du vrai travail.
3. Résultat : pochette, titre, artiste, vitesse de l'edit (« Sped-up x1.25 · nightcore »), passage exact dans l'original (« ton extrait = 1:12 → 1:24 »), lien Spotify.
4. J'ajoute le résultat à ma **bibliothèque**, puis je peux le retrouver, le modifier (titre, artiste, vitesse, tags, note, favori) ou le supprimer. Je peux aussi ajouter un son à la main quand l'analyse n'a rien trouvé.

**Origine** : WavesFinder est la refonte en binôme de **Yexound**, prototype solo de Baptiste. Nouveau nom, nouvelle direction artistique (orange principal, violet secondaire sobre), et une base de données au centre du produit.

## Le binôme et la propriété des fichiers (zéro conflit)

| | **Membre A — Enzo** | **Membre B — Baptiste** |
|---|---|---|
| Rôle | Back, Data & Ops | Front, Visuel & Doc |
| Branche | `back` | `front` |
| Dossiers | `backend/`, `deploy/`, `scripts/` | `frontend/`, `assets/` |
| Fichiers racine | `docker-compose.yml` (si Docker), `Makefile`, `.env.example`, `.gitignore`, `.editorconfig`, `CLAUDE.md`, `.github/pull_request_template.md`, `.github/workflows/backend.yml` | `README.md`, `.github/workflows/frontend.yml` |
| Docs | `backend/README.md`, `docs/journal-ia-back.md`, `docs/prompts/back.md` | `docs/journal-ia-front.md`, `docs/prompts/front.md` |
| Missions | dépôt GitHub, collaborateur, base, migrations, API CRUD, moteur (vitesse, Shazam, file, SSE, cache), données de démo, Docker, CI back, preuve de persistance | logo (Canva), direction artistique, interface, connexion à l'API, animations, pages, captures, CI front, README complet |

- Un fichier n'a qu'un propriétaire. Si l'autre a besoin d'une ligne dedans (une variable dans `docker-compose.yml`, une précision dans le README), il le demande par issue.
- Le README est à B ; A lui fournit le contenu backend dans `backend/README.md` (choix techniques réels, schéma de la base, commandes testées).
- `docs/prompts/` : chacun y committe le prompt qu'il a réellement envoyé à son Claude (avec ses choix). Ce sont nos « exemples de prompts utiles » pour le README.

## Contrat d'API (figé avant de coder)

Toutes les routes sous `/api`, JSON en `snake_case`. **A** écrit ce contrat en premier (routes en stub qui renvoient des données d'exemple), exporte `backend/openapi.json`, le committe et ouvre sa première PR au plus tôt. **B** génère ses types TypeScript depuis ce fichier : front et back parlent exactement le même langage. Les choix techniques du back (base, ORM, Docker…) ne changent **jamais** ce contrat. Après la v1, les changements sont **additifs** ; un changement cassant passe par une issue et l'accord des deux.

Erreurs, toujours au même format :
```json
{ "error": { "code": "find_not_found", "message": "Cette trouvaille n'existe pas (ou plus)." } }
```
Codes stables (le front les traduit) : `invalid_link`, `unsupported_platform`, `not_a_video`, `too_long`, `too_large`, `download_failed`, `login_required`, `audio_unreadable`, `recognizer_unavailable`, `rate_limited`, `find_not_found`, `result_not_found`, `analysis_not_found`, `already_saved`, `validation_error` (avec `"fields": {"title": "message"}`), `internal`.

### Santé et capacités
| Méthode | Route | Réponse |
|---|---|---|
| GET | `/api/health` | `200 {"status":"ok","db":"ok","recognizer":"shazam","platforms":["tiktok","youtube"],"upload":true,"max_upload_mb":50,"version":"1.0.0","commit":"abc1234"}` |

`platforms` liste les sources de liens activées par le back : le front n'affiche que celles-là.

### Bibliothèque (CRUD)
| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| GET | `/api/finds?q=&kind=&platform=&favorite=&tag=&sort=-created_at&limit=24&offset=0` | — | `200 {"items":[Find],"total":42,"limit":24,"offset":0}` |
| GET | `/api/finds/{id}` | — | `200 Find` · `404` |
| POST | `/api/finds` | `{"result_id":"..."}` ou `FindCreate` | `201 Find` + en-tête `Location` · `409 already_saved` (avec `"id"` existant) · `422` |
| PATCH | `/api/finds/{id}` | `FindUpdate` (partiel) | `200 Find` · `404` · `422` |
| DELETE | `/api/finds/{id}` | — | `204` · `404` |
| GET | `/api/tags` | — | `200 [{"name":"phonk","count":3}]` (autocomplétion) |

- `sort` ∈ `-created_at` (défaut), `created_at`, `title`, `artist`, `edit_speed`, `-edit_speed`. `limit` ≤ 100.
- `kind` ∈ `original`, `sped_up`, `slowed`, `unknown`. `platform` ∈ `tiktok`, `youtube`, `instagram`, `upload`, `other`.

```jsonc
// Find
{
  "id": 12,
  "title": "Poker Face", "artist": "Lady Gaga",
  "cover_url": "https://is1-ssl.mzstatic.com/...jpg",          // null pour un ajout manuel
  "source_url": "https://www.tiktok.com/@x/video/123",
  "platform": "tiktok",
  "edit_speed": 0.84, "kind": "slowed", "method": "tempo",     // method : resample | tempo | null
  "passage_start": 69.7, "passage_end": 81.7,
  "note": "le son de l'edit Jett", "tags": ["pop", "slowed"], "favorite": true,
  "result_id": "q8Zr2xLk",
  "spotify_search_url": "https://open.spotify.com/search/Poker%20Face%20Lady%20Gaga",
  "created_at": "2026-12-01T09:12:00Z", "updated_at": "2026-12-01T09:15:00Z"
}
// FindCreate (ajout manuel) : title et artist obligatoires ; source_url, edit_speed, method,
//   passage_start, passage_end, note, tags, favorite facultatifs
// FindUpdate : les mêmes champs, tous facultatifs (seuls les champs envoyés changent)
```

Règles de validation (le back les applique, le front les affiche avant l'envoi) : titre et artiste de 1 à 200 caractères après suppression des espaces autour, note ≤ 1000, au plus 8 tags de 1 à 32 caractères (minuscules, lettres, chiffres, tirets), `edit_speed` entre 0.50 et 2.00, `passage_end > passage_start`, `source_url` en http(s) d'une source acceptée, ou vide. `kind` est recalculé depuis `edit_speed` quand elle est fournie.

### Analyses (le moteur)
| Méthode | Route | Corps | Réponse |
|---|---|---|---|
| POST | `/api/analyses` | `{"url":"https://vm.tiktok.com/...","pass":0}` | `202 {"id":"a1b2","joined":false,"cached":false}` · `400` · `422` · `429` |
| POST | `/api/analyses/upload` | multipart, champ `file` | `202` idem |
| GET | `/api/analyses/{id}` | — | `200 {"id":"a1b2","done":false,"events":[Event]}` (reprise après rechargement) |
| GET | `/api/analyses/{id}/events` | — | flux **SSE** : rejoue l'historique puis le direct ; `id:` = index de l'event (reprise via `Last-Event-ID`) ; heartbeat toutes les ~15 s ; fermé après `result` ou `error` |
| GET | `/api/results/{id}` | — | `200 AnalysisResult` (page de partage) · `404` |
| GET | `/api/recent?limit=6` | — | `200 [{"result_id","title","artist","cover_url","edit_speed","kind"}]` (un par morceau ; jamais la vidéo ni le son TikTok) |
| GET | `/api/stats` | — | `200 {"finds":42,"tracks":31,"analyses":120,"avg_sped_up":1.21,"avg_slowed":0.83}` |

`pass` : 0 = analyse normale, 1 = « essayer un autre passage » (ignore le cache). `joined: true` = la même vidéo était déjà en cours d'analyse, on suit celle-là. `429` arrive avec un en-tête `Retry-After`.

Events SSE (`event: <type>` + `data: <json>`), union discriminée par `type` :
```
queue     {position}                                        place dans la file (1 = la prochaine)
stage     {stage: queue|download|extract|search|cache|wait, status: start|done}
progress  {done, total|null, rate|null}                     téléchargement (octets, octets/s)
waveform  {peaks: number[160], duration}                    la waveform de l'edit (niveaux de 0 à 1)
segment   {index, start, end}                               passage de l'edit essayé (secondes)
attempt   {segment, variant: {factor, method, kind, edit_speed, label},
           status: trying|sent|queued|miss|match|error,
           sample: {start, seconds, filter}|null,           filter = le vrai filtre ffmpeg
           fingerprint: {id, seconds, size}|null,           id = 12 caractères hexadécimaux
           ready, ms|null, offset|null, skew|null}
prepare   {segment, variant, sample, fingerprint, done, total}    extrait préparé pendant une pause
result    {result: AnalysisResult}
error     {code, message}
```
```jsonc
// AnalysisResult
{
  "id": "q8Zr2xLk",
  "status": "found",                     // found | not_found | unavailable
  "duration": 31.4,
  "track": { "title": "Poker Face", "artist": "Lady Gaga", "album": "The Fame", "year": "2008",
             "cover_url": "...", "shazam_url": "...", "isrc": "...", "spotify_search_url": "..." },
  "speed": { "factor": 1.2, "method": "tempo", "kind": "slowed", "edit_speed": 0.84, "label": "x1.20 tempo" },
  "passage": { "start": 69.7, "end": 81.7 },
  "time_skew": -0.0099, "attempts": 9, "segments": 1, "elapsed": 14.2,
  "recognizer": "shazam", "cached": false,
  "sound": { "title": "Poker Face - Slowed + Reverb", "author": null }   // indice TikTok, ou null
}
```

## Contrat d'intégration (ports, variables, Docker)

- **API** : écoute sur le port `8000`, toutes ses routes sous `/api`, documentation interactive sur `/api/docs`. Origines CORS autorisées lues dans `WAVESFINDER_CORS_ORIGINS`.
- **Front** : écoute sur le port `3000`. Deux variables :
  - `NEXT_PUBLIC_API_URL` (lue au build, côté navigateur) : vide = appels en relatif sur `/api` (même origine, derrière un reverse proxy) ; sinon l'adresse de l'API (ex. `http://localhost:8000`) ;
  - `API_URL` (côté serveur Next, à l'exécution) : l'adresse de l'API vue depuis le serveur (ex. `http://api:8000` dans Docker).
- **`frontend/Dockerfile`** (fourni par B) : build `standalone`, port 3000, argument de build `NEXT_PUBLIC_API_URL`, variable d'exécution `API_URL`, utilisateur non-root.
- **Lancement** : c'est A qui décide (Docker Compose avec ou sans reverse proxy, ou sans Docker) et qui l'écrit dans `backend/README.md` et `docker-compose.yml`. B n'en suppose rien : il lit ces fichiers avant d'écrire le guide de lancement du README.
- **Dev sans Docker** : API sur `http://localhost:8000`, front sur `http://localhost:3000` avec `NEXT_PUBLIC_API_URL=http://localhost:8000`.

## Git et GitHub : la méthode

### Mise en place (15 min, les deux ensemble)
1. **A (Enzo)** crée le dépôt **public** `wavesfinder` sur son compte GitHub, avec un `README.md` initial, puis *Settings > Collaborators > Add people* : il invite **Baptiste** (compte GitHub `Yexo0`), qui accepte.
2. **A** pousse sur `main` le **commit d'initialisation** (le seul commit direct sur `main`) : arborescence vide (`backend/.gitkeep`, `frontend/.gitkeep`, `assets/.gitkeep`), `.gitignore` (couvre aussi le front : `node_modules/`, `.next/`), `.editorconfig`, `CLAUDE.md` (ce socle commun, recopié tel quel), `.github/pull_request_template.md`, `docs/` (journaux vides, dossier `prompts/`).
3. **Labels** : `back`, `front`, `doc`, `ops`, `design`, `bug`. **Milestone** : `v1.0 — rendu`.
4. **Issues** (le sujet en exige 4, on en ouvre ~13), chacune assignée :

| # | Titre | Membre | Labels |
|---|---|---|---|
| 1 | Créer la base de données (modèles, migrations, persistance) | A | back |
| 2 | API CRUD des trouvailles + contrat OpenAPI | A | back |
| 3 | Moteur d'analyse : vitesse, Shazam, pipeline | A | back |
| 4 | File d'attente, porte Shazam, SSE, cache, fusion | A | back |
| 5 | Lancement reproductible et preuve de persistance | A | ops |
| 6 | CI backend | A | ops |
| 7 | Logo WavesFinder (Canva) | B | design |
| 8 | Direction artistique, layout, navigation et transitions | B | front, design |
| 9 | Bibliothèque : liste, ajout, modification, suppression | B | front |
| 10 | Analyse en direct (SSE) et résultat | B | front |
| 11 | Pages À propos (le duo) et Comment ça marche | B | front |
| 12 | Rédiger la documentation (README, captures, schémas) | B | doc |
| 13 | Fiche À propos d'Enzo (infos pour la page) | B | front |

   Si `gh` est installé et connecté, propose de créer labels, milestone et issues toi-même, commande par commande, après accord.
5. Chacun clone et crée sa branche : `git checkout -b back` (A) ou `git checkout -b front` (B), puis `git push -u origin <branche>`.

### Pendant le développement
- **Commits** toutes les ~20 min, petits, qui marchent, au format Conventional Commits : `type(portée): ce qui a été fait`. Types : `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `ops`, `style`. Sujet ≤ 72 caractères ; corps pour le *pourquoi* si utile ; `Refs #n` pour lier l'issue.
- **Synchroniser** sa branche quand l'autre a fusionné : `git fetch origin && git merge origin/main`. Pas de rebase d'une branche poussée, pas de force push.
- **Pull Requests** : dès qu'une première version marche, PR de `back` ou `front` vers `main`. Au moins 2 PR par membre (une v1 tôt, puis la suite). Titre au format commit. Corps selon le template :
  ```markdown
  ## Quoi
  ## Pourquoi
  ## Fichiers et rôle de chacun
  ## Comment tester (commandes exactes)
  ## Captures (front)
  ## Ce que Claude a proposé et qu'on a corrigé
  Closes #n
  ```
  L'**autre membre relit et fusionne** (merge commit, pour garder un historique lisible). Les issues se ferment via `Closes #n`. La CI doit être verte avant de fusionner.
- **Fin** : tag `v1.0.0` sur `main` et une GitHub Release (ce qui marche, comment lancer, limites connues).

## Planning des 4 heures

| Temps | Membre A — Enzo (back) | Membre B — Baptiste (front) |
|---|---|---|
| 0:00–0:15 | Ensemble : relecture du contrat d'API, dépôt, collaborateur, commit d'init, labels, issues, branches | idem |
| 0:15–1:15 | Squelette API, base + migrations, CRUD des trouvailles, tests, `openapi.json` → **PR back v1** | Squelette Next, tokens de la DA, **logo Canva**, layout + menu, bibliothèque sur données d'exemple |
| 1:15–1:30 | Relit et fusionne la PR de B | Relit et fusionne la PR de A, génère les types depuis `openapi.json` |
| 1:30–2:45 | Vitesse, Shazam, mode démo, pipeline, file, porte, SSE, cache, sources | Bibliothèque branchée sur la vraie API (CRUD complet), champ de lien, analyse en direct, waveform, résultat → **PR front v1** |
| 2:45–3:30 | Lancement reproductible (Docker ou scripts), CI back, preuve de persistance → **PR back v2** | Dockerfile front, CI front, À propos, Comment ça marche, moment signature, finitions |
| 3:30–3:50 | Test sur une copie propre du dépôt, `backend/README.md` complet | README complet, captures, retour d'expérience → **PR front v2** |
| 3:50–4:00 | Fusions finales, issues fermées, tag `v1.0.0` | idem |

Si le temps manque, dans l'ordre : CRUD, persistance, README et logo passent avant le moteur Shazam ; le moteur passe avant les finitions d'animation ; le lancement reproductible passe avant les extras de CI.

## Définition de terminé (v1.0.0)

- [ ] On clone le dépôt et on lance le projet avec les commandes du README sur une machine propre ; la bibliothèque contient des données de démo.
- [ ] CRUD complet depuis l'interface : ajouter (depuis un résultat et à la main), afficher (liste, filtres, détail), modifier, supprimer.
- [ ] Persistance prouvée : arrêt complet, relance, les données sont là (script et démarche à la main dans le README).
- [ ] Une vraie analyse TikTok trouvée de bout en bout, et le mode démo fonctionne sans réseau.
- [ ] File d'attente visible avec deux onglets qui analysent en même temps ; aucune mention de pause ou de limite dans l'interface.
- [ ] Logo dans l'interface et en haut du README ; au moins 2 captures dans `assets/`.
- [ ] ≥ 12 issues assignées et fermées par des PR ; ≥ 4 PR relues par l'autre ; ≥ 20 commits au total (le sujet en exige 8 à 10), aucun « Big Bang ».
- [ ] CI verte sur `main` ; lint, tests et build sans warning.
- [ ] Aucun secret dans l'historique.
- [ ] README avec les 5 sections exigées, schémas Mermaid, retour d'expérience réel ; prompts réellement utilisés dans `docs/prompts/`.
- [ ] Contraste AA, navigation au clavier, `prefers-reduced-motion` respecté.
- [ ] Chacun de nous deux sait expliquer chaque fichier de son dossier et les corrections faites aux propositions de Claude.
- [ ] Tag `v1.0.0` et Release GitHub.

<!-- ===== SOCLE COMMUN : fin ===== -->

# Ta mission : le back de WavesFinder

Ce qui suit est écrit pour les choix recommandés. Adapte selon « Tes choix » en haut de ce prompt.

Référence : Yexound, le prototype de Baptiste, a déjà validé tout ce qui suit contre le vrai Shazam (dépôt privé `Yexo0/yexound`, branche `claude/trusting-lovelace-q0onee`). Si Baptiste t'y a donné accès, c'est une référence de lecture : reprends la logique éprouvée, mais réécris-la dans la nouvelle arborescence, par petits commits, de façon à pouvoir l'expliquer. Sinon, tout ce qu'il faut savoir est ici.

## 1. L'astuce de vitesse (à commenter en détail dans `engine/speed.py`)

On ne connaît pas la vitesse de l'edit, alors on essaie des **variantes** : chaque variante applique un facteur `f` à l'audio de l'edit pour le remettre à sa vitesse d'origine.

- `f < 1` ralentit : ça annule un **sped-up** (edit en x1.25 → `f = 1 / 1.25 = 0.80`).
- `f > 1` accélère : ça annule un **slowed** (edit en x0.80 → `f = 1.25`).

Deux façons de changer la vitesse d'un son, à annuler différemment :

| Modification de l'edit | Ce qui change | Annulation ffmpeg | Précision |
|---|---|---|---|
| **Rééchantillonnage** (nightcore, daycore) | vitesse **et** hauteur, comme un vinyle trop rapide | `asetrate=44100*f,aresample=44100` | exacte |
| **Time-stretch** (sped-up / slowed « pitch conservé ») | vitesse seule | `atempo=f` | approximative |

Le facteur qui matche donne directement la vitesse de l'edit : `vitesse = 1 / f`.

**Grille et ordre d'essai** (du plus probable au moins probable) :
1. l'audio brut, `x1.00` ;
2. les inverses de sped-up : `0.91, 0.87, 0.83, 0.80, 0.77, 0.74, 0.70`, pour chaque facteur d'abord en rééchantillonnage (nightcore, le plus fréquent) puis en atempo ;
3. les inverses de slowed : `1.10, 1.15, 1.20, 1.25, 1.30`, même logique ;
4. si rien : un autre passage de l'edit (section 3).

**Indice de sens** : si le titre du son TikTok, ou d'une réponse Shazam, contient `slowed` ou `daycore`, les slowed passent juste après l'audio brut ; `sped up`, `speed up` ou `nightcore` : les sped-up d'abord. Chaque requête compte.

**Fenêtre** : chaque extrait envoyé dure **12 s une fois remis à la vitesse supposée**, donc on découpe `12 × f` secondes de l'edit. Shazam calcule sa signature sur 12 s et ne renvoie plus aucun match à partir de 15 s (vérifié dans le code de ShazamIO).

Structure suggérée : `Variant(factor, method)` immuable avec `edit_speed`, `kind`, `ffmpeg_filter`, `label` ; `variant_order(prefer)` ; `refine_edit_speed(variant, skew)` ; `kind_of(speed)` ; `speed_hint(text)` ; `is_modified_version(text)`.

## 2. Shazam via ShazamIO (`recognizer/`)

- **ShazamIO** : librairie Python, API Shazam non officielle, gratuite. Elle peut casser du jour au lendemain : tout passe par une interface `Recognizer` (protocole Python) pour pouvoir la remplacer sans toucher au reste. Le pipeline ne plante jamais si elle casse.
- **Deux étapes séparées** dans l'interface :
  - `fingerprint(sample) -> Fingerprint` : calcul local de la signature, sans réseau (pour Shazam, la signature de `shazamio_core`, mêmes options que `Shazam.recognize`) ;
  - `recognize(sample) -> Match | None` : envoie la signature (réutilise `sample.fingerprint` si elle est déjà calculée). `None` = pas trouvé. Une panne lève `RecognizerError`, un refus `RateLimitedError` : le pipeline doit faire la différence entre « pas trouvé » et « pas de réponse ».
  - Séparer l'empreinte permet de **préparer d'avance** les extraits pendant une pause imposée (section 4) et de l'afficher dans la console du front.
- **Retries** : par défaut ShazamIO réessaie 20 fois, jusqu'à 60 s, sur un 429 : une analyse resterait bloquée des minutes. Client HTTP avec `ExponentialRetry(attempts=2, max_timeout=4, statuses={500, 502, 503, 504})` : on ne réessaie jamais un 429, c'est le pipeline qui décide.
- **Ne pas utiliser `max_skew`** de ShazamIO : il rejetterait justement nos extraits, dont la vitesse n'est jamais parfaitement remise.
- **Proxy** : aiohttp (sous ShazamIO) ignore `HTTPS_PROXY`. Le lire avec `urllib.request.getproxies()` et le passer explicitement à `send_recognize_request_v2(sig=..., proxy=...)`.
- **Langue** : `Shazam(language="fr-FR", endpoint_country="FR")`.
- **Lire la réponse** (`parse_answer`) : `matches[0]` donne `offset`, `timeskew`, `frequencyskew` ; `track` donne `title`, `subtitle` (l'artiste), `images.coverarthq` (ou `coverart`), `url`, `isrc`, et album et année dans `sections[type=SONG].metadata` (paires `title`/`text`). Pas de `matches` ou pas de `track` = pas de match. Réponse inattendue = `RecognizerError`, jamais une exception brute.
- **Offset** : l'extrait étant remis à la vitesse de l'original, `offset` est directement du temps de l'original. Passage : `[offset, offset + 12]`.
- **Spotify** : pas d'API (depuis février 2026 elle exige un compte Premium pour le propriétaire d'une app en développement, contraire au « 100 % gratuit »). `spotify_search_url = https://open.spotify.com/search/<titre artiste encodés>`.

## 3. Fiabiliser le résultat (mesures réelles faites sur Yexound le 19/11/2026)

- **Skew** : Shazam reconnaît encore un extrait joué quelques % trop vite ou trop lentement, et mesure l'écart restant : `timeskew ≈ facteur appliqué / vrai facteur − 1`, exact à ±0,2 % jusqu'à 5 % d'écart. Vitesse affinée : `vitesse = (1 + skew) / f` si `|skew| ≤ 0.05`, sinon la vitesse de la grille. On affiche x0.84 et non le cran x0.83. Sous 1,5 % d'écart à 1 : vitesse d'origine.
- **Faux positifs** : un match avec `|skew| > 0.06` est probablement faux, on l'ignore.
- **Un seul match ne garantit pas la vitesse** : Shazam reconnaît le morceau jusqu'à ~7 % d'écart, mais au-delà de ~4 % il s'aligne parfois sur un autre passage (refrain répété) et annonce un facteur faux, avec un skew qui a l'air sage. Mesure sur Poker Face ralenti x0.84 : x1.10 annonçait 1.091 à 138,6 s, x1.15 annonçait 1.096 à 77,0 s, alors que x1.19 et x1.24 annonçaient tous deux 1.18 à 69,7 s. Donc, après un premier match, essayer jusqu'à 4 crans suivants :
  - deux matchs qui annoncent le même vrai facteur (à 1,5 % près) au même endroit (à 1,5 s près) : vitesse confirmée, on s'arrête ;
  - sinon, la vraie vitesse est au milieu des crans qui matchent : garder le match dont le facteur annoncé en est le plus proche.
- **Versions modifiées** : Shazam connaît aussi des « (Sped Up) », « Nightcore », « (Slowed + Reverb) » publiés comme morceaux à part. Un tel match **n'arrête pas** la recherche de l'original : c'est une réponse de secours, et son titre dit dans quel sens chercher.
- **Passages** : passe 0 = le milieu de l'edit (les débuts ont souvent une voix off ou des SFX), puis 10 s plus loin et 10 s plus tôt s'il y a la place (passages séparés d'au moins 8 s). Passe 1 (« essayer un autre passage ») = premier et dernier quart.
- **Statuts** : `found`, `not_found` (aucune variante n'a matché), `unavailable` (le moteur n'a pas répondu : panne, refus persistant).
- Résultats réels de référence : « Poker Face - Slowed + Reverb » → Lady Gaga, Poker Face, slowed x0.84 ; « SPIT IN MY FACE! (Sped Up) » → ThxSoMch, sped-up x1.11 ; « Cool for the Summer - Hardstyle » → le remix lui-même (un remix n'est pas qu'un changement de vitesse : limite connue).

## 4. Plusieurs visiteurs : file d'attente, porte Shazam, cache, fusion

L'état des analyses vit **en mémoire, dans un seul processus** : uvicorn tourne avec **1 worker** (à écrire dans `backend/README.md` et en commentaire au lancement).

### File d'attente des analyses (`engine/queue.py`, classe `Slots`)
- Chaque analyse lance yt-dlp et plusieurs ffmpeg : au plus **2** à la fois (réglage C12).
- Les suivantes attendent dans une **vraie file FIFO**. Chacune connaît sa place (1 = la prochaine) et la réapprend à chaque fois que la file avance : event `queue {position}`.
- Annulation propre : une analyse qui quitte la file en sort, et celles de derrière avancent. Si le créneau venait d'arriver au moment de l'annulation, on le rend.
- Le créneau libéré passe directement au premier de la file (pas de course entre analyses).

### Porte Shazam commune (`engine/pipeline.py`, classe `Gate`)
Shazam limite par IP, et tout le site n'en a qu'une. Mesure depuis une IP de datacenter : ~3 ou 4 requêtes rapprochées, puis 45 à 60 s de blocage. Toutes les analyses passent par la même porte :
- au plus **3 requêtes en vol** pour tout le site, servies dans l'ordre ;
- une **seule pause, commune** (45 s) quand Shazam refuse : plus personne n'envoie rien jusqu'à la fin (une requête envoyée pendant un blocage est perdue, et peut le prolonger) ;
- **abandon** (`unavailable`) seulement si Shazam refuse encore après **2 pauses d'affilée sans aucune réponse entre deux**. Une pause causée par une autre analyse ne compte pas contre la tienne. Un refus plus de 2 min après la dernière pause ouvre une nouvelle série ;
- **la pause n'est pas perdue** : chaque analyse y prépare ses prochains extraits (découpe ffmpeg + empreinte, jusqu'à 16), étalés sur la pause, qui partent dès la reprise. Events `prepare {done, total, ...}` ;
- côté texte (messages d'erreur, events), on ne présente **jamais** ça comme une attente : le front affiche « On prépare les prochaines vitesses… », jamais « Shazam nous limite ».

### Cache et fusion
- **Cache en base** (`analysis_results` + `cache_keys`) : un son déjà résolu répond aussitôt, en rejouant le moment signature (le front montre l'edit à sa vitesse ~0,6 s avant le blanc : envoie l'event `waveform` puis le `result` avec ce petit décalage). Trouvé : gardé (c'est sa page de partage). Pas trouvé : 24 h. Indisponible : jamais mis en cache. `pass: 1` ignore le cache.
- **Fusion** : si la même vidéo est déjà en cours d'analyse, la nouvelle demande la rejoint (`joined: true`, le flux SSE rejoue tous les events) au lieu d'en relancer une.
- **Pas de cache par son TikTok** : « son original - pseudo » couvre tous les sons d'un compte, on servirait le mauvais morceau. Le titre du son est seulement renvoyé comme indice (`sound`) quand il nomme un vrai morceau.
- Une analyse terminée reste consultable 15 min en mémoire (rechargement de page), puis est oubliée ; son résultat, lui, est en base.

### Limites et protections
- **Par IP** : 15 analyses sur 10 min, fenêtre glissante (`pass: 1` compte aussi). `429` + `Retry-After`.
- Derrière le reverse proxy, l'IP réelle vient de `X-Forwarded-For` : uvicorn avec `--proxy-headers`. On ne peut faire confiance à cet en-tête que parce que l'API n'est joignable que par le proxy (aucun port publié pour l'API dans Compose). Sans proxy : l'IP de la connexion.
- **SSE** : heartbeat (commentaire SSE) toutes les ~15 s, sinon un proxy coupe une connexion muette. Pas de compression ni de buffering sur les flux SSE (Caddy : `flush_interval -1` ; nginx : `proxy_buffering off`).

## 5. Récupération de l'audio (`engine/links.py`, `engine/audio.py`)

- **yt-dlp** côté serveur, puis ffmpeg : WAV mono 44,1 kHz pour le travail, extraits de reconnaissance en WAV mono 16 bits à 16 kHz. Waveform : 160 niveaux de 0 à 1 (event `waveform`).
- yt-dlp **épinglé à une version exacte** (il casse régulièrement sur TikTok, on le met à jour volontairement) avec l'extra `pin-curl-cffi` : sans curl_cffi, TikTok renvoie une page anti-robot de 537 octets (« Unexpected response from webpage request ») à tout client qui n'a pas l'empreinte TLS d'un navigateur.
- **YouTube** (si C6) : un moteur JavaScript sur la machine (Deno ≥ 2.3 ou Node ≥ 22) et le paquet `yt-dlp-ejs`, épinglé avec yt-dlp. Depuis une IP de serveur il peut exiger une connexion : code `login_required`, l'interface propose l'upload. Pas de cookies de compte Google.
- **Liens acceptés** : liste blanche d'hôtes des sources cochées en C6, rien d'autre (protection SSRF). TikTok : liens complets et courts (`vm.`, `vt.`, `/t/`) ; YouTube : vidéos, Shorts, `youtu.be`, YouTube Music ; Instagram : reels, posts. Une vidéo précise : profils, chaînes et playlists refusés (`not_a_video`). Les liens courts TikTok sont résolus en suivant seulement leur redirection, timeout 5 s.
- **Clés de cache** : `<plateforme>:<id vidéo>` (lue dans le lien sans rien télécharger) et `sha256:<hash>` du fichier.
- **Limites** (C12) : vidéo de 10 min max, seules les 3 premières minutes analysées, 50 Mo max, téléchargement en 90 s max. yt-dlp forcé en IPv4 (`source_address="0.0.0.0"`).
- **Upload** : audio ou vidéo, type vérifié avec ffprobe (jamais sur la seule extension).
- **On ne stocke JAMAIS l'audio** : un dossier temporaire par analyse (`tempfile.TemporaryDirectory`), supprimé à la fin quoi qu'il arrive. Seules les métadonnées du résultat vont en base.

## 6. Mode démo (`recognizer/demo.py`, indispensable pour le formateur et pour Baptiste)

`WAVESFINDER_RECOGNIZER=demo` simule Shazam **et** le téléchargement (n'importe quel lien donne un audio généré), sans réseau, avec exactement les mêmes events :
- `WAVESFINDER_DEMO_MATCH=0.80:resample` (par défaut : nightcore x1.25), ou `none` pour l'écran « pas trouvé » ;
- `WAVESFINDER_DEMO_RATE_LIMIT_AFTER=4` et `WAVESFINDER_DEMO_PAUSE_S=12` : simule les pauses de Shazam pour que Baptiste puisse travailler la console et la file ;
- jamais activé par défaut.

## 7. Base de données

### Choix recommandés (C1, C2)
- **PostgreSQL 17** dans Docker Compose, données dans le **volume nommé `pgdata`** ; **SQLite** (`backend/data/wavesfinder.db`) quand on lance sans Docker. Même code grâce à **SQLAlchemy 2.0** (API typée `Mapped[...]`, sessions synchrones, driver `psycopg` 3).
- **Alembic** pour le schéma versionné (`render_as_batch=True` pour que les migrations passent aussi sur SQLite). `alembic upgrade head` au démarrage du conteneur et dans `make dev`. Jamais de `create_all` hors tests.
- SQLite : `PRAGMA foreign_keys=ON` et `journal_mode=WAL` à chaque connexion (event listener).
- Dates en UTC, *timezone-aware*, ISO 8601 en JSON. `updated_at` mis à jour automatiquement.
- Routes CRUD en `def` (threadpool de FastAPI) ; écritures depuis le pipeline async via `asyncio.to_thread`.

### Schéma
```
tracks                      -- morceaux reconnus par Shazam, dédoublonnés (par isrc, sinon titre + artiste)
  id            INTEGER PK
  title         VARCHAR(300) NOT NULL
  artist        VARCHAR(300) NOT NULL
  album         VARCHAR(300) NULL
  year          VARCHAR(10)  NULL
  cover_url     TEXT NULL
  shazam_url    TEXT NULL
  isrc          VARCHAR(20)  NULL UNIQUE
  created_at    TIMESTAMPTZ NOT NULL

analysis_results            -- cache des analyses + pages de partage
  id            VARCHAR(16) PK          -- id public court et aléatoire (secrets.token_urlsafe)
  status        VARCHAR(16) NOT NULL    -- found | not_found
  track_id      INTEGER NULL FK tracks(id) ON DELETE SET NULL
  edit_speed    REAL NULL
  kind          VARCHAR(16) NULL        -- original | sped_up | slowed
  method        VARCHAR(16) NULL        -- resample | tempo
  factor        REAL NULL
  passage_start REAL NULL
  passage_end   REAL NULL
  time_skew     REAL NULL
  duration      REAL NOT NULL
  attempts      INTEGER NOT NULL
  segments      INTEGER NOT NULL
  elapsed       REAL NOT NULL
  recognizer    VARCHAR(16) NOT NULL    -- shazam | demo
  peaks         JSON NULL               -- 160 niveaux de 0 à 1
  sound_title   VARCHAR(300) NULL
  created_at    TIMESTAMPTZ NOT NULL
  expires_at    TIMESTAMPTZ NULL        -- NULL : gardé ; not_found : +24 h

cache_keys
  key           VARCHAR(120) PK         -- tiktok:<id> | youtube:<id> | instagram:<id> | sha256:<hash>
  result_id     VARCHAR(16) NOT NULL FK analysis_results(id) ON DELETE CASCADE

finds                       -- LA ressource CRUD : les trouvailles de la bibliothèque
  id            INTEGER PK
  title         VARCHAR(200) NOT NULL   -- copie modifiable : corriger un titre ne touche pas `tracks`
  artist        VARCHAR(200) NOT NULL
  cover_url     TEXT NULL               -- seulement celle de Shazam, jamais saisie à la main
  source_url    TEXT NULL
  platform      VARCHAR(16) NOT NULL
  edit_speed    REAL NULL
  kind          VARCHAR(16) NOT NULL
  method        VARCHAR(16) NULL
  passage_start REAL NULL
  passage_end   REAL NULL
  note          TEXT NULL
  favorite      BOOLEAN NOT NULL DEFAULT false
  track_id      INTEGER NULL FK tracks(id) ON DELETE SET NULL
  result_id     VARCHAR(16) NULL FK analysis_results(id) ON DELETE SET NULL
  created_at    TIMESTAMPTZ NOT NULL
  updated_at    TIMESTAMPTZ NOT NULL
  INDEX (created_at), INDEX (kind), INDEX (favorite)

tags                        -- si C7 = tables (sinon : colonne `tags JSON` dans finds)
  id            INTEGER PK
  name          VARCHAR(32) NOT NULL UNIQUE

find_tags
  find_id       INTEGER FK finds(id) ON DELETE CASCADE
  tag_id        INTEGER FK tags(id)  ON DELETE CASCADE
  PRIMARY KEY (find_id, tag_id)
```
Migrations prévues : `0001_initial` (tracks, analysis_results, cache_keys, finds), `0002_tags`. Donne ce schéma à Baptiste en diagramme Mermaid `erDiagram` dans `backend/README.md` (GitHub l'affiche).

### Règles métier du CRUD
- **Create** : depuis un résultat (`{"result_id": "..."}` : tu recopies titre, artiste, pochette, vitesse, passage, plateforme, lien ; `track_id` et `result_id` renseignés) ou **à la main** (titre et artiste obligatoires). Deux fois le même `result_id` → `409 already_saved` avec l'`id` existant.
- **Read** : liste paginée, recherche simple sur titre, artiste et note (insensible à la casse, portable SQLite/PostgreSQL), filtres, tri ; détail par id.
- **Update** : `PATCH` partiel (seuls les champs envoyés changent, `exclude_unset`). `kind` recalculé quand `edit_speed` change. Les tags envoyés remplacent la liste : créés s'ils n'existent pas, tags orphelins supprimés.
- **Delete** : `204`, cascade sur `find_tags` (ou suppression logique si C8). L'annulation côté interface recrée la trouvaille par un POST avec les mêmes données.
- **Validation** : celle du contrat, en Pydantic, avec le format d'erreur commun (`validation_error` + `fields`). Ne laisse pas passer le format d'erreur 422 natif de FastAPI : un gestionnaire d'exception le convertit.
- **Données de démo** (`wavesfinder seed`) : ~8 trouvailles, dont Poker Face (Lady Gaga) slowed x0.84 et SPIT IN MY FACE! (ThxSoMch) sped-up x1.11, avec des tags variés, sans pochette. Chargées automatiquement si la table est vide et si `WAVESFINDER_SEED_ON_EMPTY=true` (C11).
- **Bibliothèque commune** à tous les visiteurs (pas de comptes en v1) : à écrire dans les limites connues.

## 8. Stack et arborescence du backend

**Python 3.12**, **uv** (lockfile committé), **FastAPI** (SSE natif `EventSourceResponse`), **uvicorn[standard]**, **pydantic-settings**, **SQLAlchemy 2.0**, **Alembic**, **psycopg[binary] 3**, **shazamio**, **yt-dlp[pin-curl-cffi]** épinglé exactement, **yt-dlp-ejs** épinglé avec lui (si YouTube). Dev : **pytest**, **httpx**, **ruff** (lint + format, `line-length = 100`, règles E, W, F, I, B, UP, SIM, ASYNC, RUF). Système : **ffmpeg** (et Deno si YouTube).

```
backend/
├── pyproject.toml, uv.lock, .python-version, alembic.ini
├── Dockerfile, .dockerignore, .env.example, README.md, openapi.json
├── migrations/                env.py, versions/0001_initial.py, 0002_tags.py
├── src/wavesfinder/
│   ├── main.py                create_app, lifespan (moteur, porte, file), CORS, routeurs, erreurs
│   ├── config.py              Settings (pydantic-settings, préfixe WAVESFINDER_)
│   ├── db.py                  engine, session, pragmas SQLite
│   ├── models.py              tables SQLAlchemy
│   ├── schemas.py             entrées et sorties Pydantic, events SSE
│   ├── errors.py              ApiError et format d'erreur unique
│   ├── ratelimit.py           fenêtre glissante par IP
│   ├── seed.py, cli.py        `wavesfinder seed | analyze <fichier|lien> | openapi`
│   ├── routers/               health, finds, tags, analyses, results, stats
│   ├── services/              finds.py (logique CRUD), results.py (cache, récents, stats)
│   ├── engine/                speed, audio, links, pipeline (Gate), queue (Slots), analyses (registre, fusion, historique SSE)
│   └── recognizer/            base.py (protocole, erreurs), shazam.py, demo.py, factory.py
└── tests/                     test_speed, test_gate, test_queue, test_pipeline, test_links, test_shazam_parse,
                               test_finds_api, test_persistence, test_ratelimit, test_analyses_api
```

- `config.py` : toutes les variables préfixées `WAVESFINDER_` : `DATABASE_URL`, `CORS_ORIGINS`, `RECOGNIZER`, `DEMO_MATCH`, `DEMO_RATE_LIMIT_AFTER`, `DEMO_PAUSE_S`, `PLATFORMS`, `MAX_CONCURRENT_ANALYSES`, `SHAZAM_CONCURRENCY`, `RATE_LIMIT_PER_10_MIN`, `MAX_UPLOAD_MB`, `SEED_ON_EMPTY`, `PROXIES` (JSON par plateforme, ex. `{"youtube":"socks5://127.0.0.1:40000"}`).
- `lifespan` : crée le moteur de reconnaissance, la porte, la file et le registre d'analyses ; les ferme proprement à l'arrêt.
- **CLI** `wavesfinder analyze <fichier|lien>` : progression sur stderr, résultat JSON sur stdout. Le moyen le plus simple de vérifier le pipeline et le téléchargement sur une machine.
- **Contrat** : `wavesfinder openapi > openapi.json`. La CI vérifie qu'il est à jour (`git diff --exit-code`).
- `/api/health` renvoie `platforms` d'après C6 et `commit` d'après une variable d'environnement posée au build.

## 9. Tests (C9)

Sans réseau en CI ; marqueur `network` pour les vrais appels Shazam ou TikTok, lancés à la main.
- `test_speed` : filtres ffmpeg, ordre des variantes, indice de sens, affinage par le skew, `kind_of` ;
- `test_gate` / `test_queue` : 3 requêtes en vol max, pause commune, abandon après 2 pauses sans réponse, une pause d'un autre ne compte pas ; FIFO, positions annoncées, annulation qui fait avancer la file ;
- `test_pipeline` : audio généré avec ffmpeg, accéléré à x1.15, x1.25, x1.35 (rééchantillonnage et atempo), moteur démo : le bon facteur est retrouvé ; arrêt au premier match confirmé ; une version « Sped Up » n'est pas la réponse finale ;
- `test_shazam_parse` : réponses Shazam d'exemple (match, pas de match, format inattendu) ;
- `test_links` : liens acceptés et refusés, clés de cache, profils et playlists refusés ;
- `test_finds_api` : cycle CRUD complet, 404, 409, validations au format commun, filtres, tri, pagination, tags créés, remplacés, orphelins supprimés, cascade ;
- `test_persistence` : base SQLite sur un fichier temporaire ; on crée via l'API, on jette l'engine et l'app, on en recrée une : la trouvaille est toujours là ;
- en CI (C10) : les tests CRUD tournent aussi contre un **service PostgreSQL**, puis `alembic upgrade head`, `downgrade base`, `upgrade head`.

## 10. Lancement reproductible et persistance (C4)

### Option recommandée : Docker Compose
- `backend/Dockerfile` : base `python:3.12-slim`, `ffmpeg` par apt (Deno si YouTube), dépendances via `uv sync --frozen --no-dev`, utilisateur non-root, `HEALTHCHECK` sur `/api/health`, point d'entrée : `alembic upgrade head`, seed si demandé, puis `uvicorn wavesfinder.main:app --host 0.0.0.0 --port 8000 --workers 1 --proxy-headers --forwarded-allow-ips="*"` (acceptable seulement parce que l'API n'est joignable que par le proxy, à écrire en commentaire).
- `deploy/Caddyfile` :
  ```
  :80 {
      handle /api/* {
          reverse_proxy api:8000 {
              flush_interval -1
          }
      }
      handle {
          reverse_proxy web:3000
      }
  }
  ```
- `docker-compose.yml` : `db` (`postgres:17-alpine`, volume nommé `pgdata`, healthcheck `pg_isready`), `api` (`depends_on: db: condition: service_healthy`), `web` (build `./frontend`, argument `NEXT_PUBLIC_API_URL` vide, `API_URL=http://api:8000`, `depends_on: api`), `proxy` (`caddy:2-alpine`, port `${PUBLIC_PORT:-8080}:80`). Seul `proxy` publie un port. Tant que `frontend/Dockerfile` n'est pas sur `main`, laisse le service `web` derrière un profil Compose ou en commentaire, et ouvre une issue `front` pour le rappeler.
- Option « sans proxy » : `web` publié sur 3000 avec `NEXT_PUBLIC_API_URL=http://localhost:8000`, `api` publié sur 8000 avec CORS pour `http://localhost:3000`.
- Option « pas de Docker » : `start.sh` / `start.ps1` qui installent les dépendances, appliquent les migrations et lancent l'API et le front ; base SQLite.

### Variables
- `.env.example` (racine, Compose) :
  ```
  # Copier en .env avant `docker compose up`. Ne jamais committer le .env.
  PUBLIC_PORT=8080
  POSTGRES_USER=wavesfinder
  POSTGRES_PASSWORD=change-moi
  POSTGRES_DB=wavesfinder
  # shazam (par défaut) ou demo : simule Shazam et le téléchargement, sans réseau
  WAVESFINDER_RECOGNIZER=shazam
  WAVESFINDER_SEED_ON_EMPTY=true
  WAVESFINDER_MAX_CONCURRENT_ANALYSES=2
  WAVESFINDER_RATE_LIMIT_PER_10_MIN=15
  ```
- `backend/.env.example` (dev sans Docker) : `WAVESFINDER_DATABASE_URL=sqlite:///./data/wavesfinder.db`, `WAVESFINDER_CORS_ORIGINS=["http://localhost:3000"]`, les variables du mode démo en commentaire.
- `.gitignore` (commit d'init) : `.env`, `*.env.local`, `node_modules/`, `.next/`, `.venv/`, `__pycache__/`, `.pytest_cache/`, `.ruff_cache/`, `backend/data/`, `*.db`, `*.db-wal`, `*.db-shm`, `backend/local/`, fichiers audio (`*.mp3`, `*.wav`, `*.m4a`, `*.mp4`) hors `assets/`, `.DS_Store`.

### Makefile (raccourcis ; `backend/README.md` donne aussi les commandes brutes, pour Windows)
```
make install        dépendances API (uv) et front (pnpm)
make dev            API :8000 (SQLite, migrations auto) + front :3000
make demo           pareil avec le moteur démo (aucun réseau)
make up / down      docker compose up -d --build --wait / docker compose down
make logs           docker compose logs -f
make reset          docker compose down -v (EFFACE les données, demande confirmation)
make seed           données de démo
make test           tests de l'API (sans réseau)
make lint / format  ruff (et le front si présent)
make openapi        régénère backend/openapi.json
make persist-check  prouve la persistance
make check          tout ce que fait la CI back
```

### Prouver la persistance (objectif 2)
`scripts/check-persistence.sh` (bash, compatible Git Bash sous Windows) :
1. crée une trouvaille au titre unique via `POST /api/finds` ;
2. `docker compose down` (sans `-v`) puis `docker compose up -d --wait` ;
3. relit la trouvaille par son id, échoue si elle a disparu ;
4. la supprime et affiche `OK : la donnée a survécu au redémarrage`.

Dans `backend/README.md`, explique aussi la démarche à la main (ajouter un son dans l'interface, arrêter, relancer, il est toujours là) et la différence avec `docker compose down -v`, qui efface le volume. Sans Docker : arrêter et relancer l'API, le fichier SQLite garde les données.

## 11. Intégration continue (C10) : `.github/workflows/backend.yml`

Sur chaque push et PR qui touchent `backend/` : setup uv (version épinglée), installation de ffmpeg, `uv sync --locked`, `ruff check`, `ruff format --check`, `pytest -m "not network"` sur SQLite, puis les tests CRUD contre un service `postgres:17`, migrations aller-retour, vérification que `openapi.json` est à jour, build de l'image Docker. Actions épinglées (version majeure, ou SHA si l'action ne publie pas de tag majeur).

## 12. Sécurité

Liste blanche d'hôtes pour les liens (SSRF), taille et type des fichiers vérifiés, requêtes paramétrées uniquement (jamais de SQL concaténé), validation Pydantic partout, limite par IP, CORS limité aux origines de dev, mot de passe PostgreSQL uniquement dans `.env`, utilisateur non-root dans les conteneurs, pas de trace de pile renvoyée au client (`internal` + log côté serveur), dossiers temporaires toujours supprimés.

## 13. Ce que tu fournis à Baptiste

- `backend/openapi.json` à jour à chaque PR qui touche l'API.
- `backend/README.md` : choix techniques retenus (C1 à C15) et pourquoi, schéma de la base en `erDiagram`, commandes exactes de lancement **testées** (Docker et sans Docker, Windows compris), mode démo, CLI, tests, persistance, limites connues. Baptiste l'utilise pour le README principal : ce fichier doit dire ce qui est vrai, pas ce que ce prompt recommandait.
- L'issue n° 13 « Fiche À propos d'Enzo », remplie avec la fiche du haut.
- Pour le README : une phrase simple sur chaque dossier de `backend/`, et le schéma de séquence d'une analyse (navigateur → API → file → porte → Shazam → SSE → base) en Mermaid.

## 14. Plan de commits indicatif (branche `back`)

1. `chore: initialisation du dépôt (arborescence, gitignore, socle commun)` (sur `main`)
2. `chore(api): squelette FastAPI avec uv, ruff et pytest`
3. `feat(db): modèles SQLAlchemy et migration initiale Alembic`
4. `feat(api): contrat OpenAPI et routes en stub pour le front`
5. `feat(api): routes CRUD des trouvailles avec validation`
6. `test(api): cycle CRUD complet et test de persistance`
7. `feat(db): tags et relation trouvailles-tags`
8. `feat(db): données de démo`
9. `feat(engine): variantes de vitesse, l'astuce du projet`
10. `feat(engine): outils ffmpeg (décodage, variantes, waveform)`
11. `feat(recognizer): interface Recognizer, Shazam et moteur démo`
12. `feat(engine): pipeline, confirmation de vitesse et autre passage`
13. `feat(engine): file d'attente des analyses et porte Shazam commune`
14. `feat(api): liens TikTok et YouTube via yt-dlp`
15. `feat(api): analyses en SSE, cache et fusion des analyses identiques`
16. `feat(api): limite d'analyses par IP`
17. `ops: Dockerfile de l'API et Compose avec PostgreSQL`
18. `ops: Caddy en point d'entrée unique`
19. `ci: workflow backend (lint, tests SQLite et PostgreSQL, migrations, image)`
20. `ops: script de vérification de la persistance`
21. `docs(api): README du backend et choix techniques`

Plus `docs: prompt back utilisé` (ce fichier, avec tes choix, dans `docs/prompts/back.md`) et les lignes du journal IA au fil de l'eau.

## 15. Pour démarrer maintenant

1. Récapitule tes choix retenus (liste courte) et ce qu'ils changent.
2. Donne ton plan pour l'étape 1 en 10 lignes.
3. Prépare le commit d'initialisation sur `main` (`CLAUDE.md` = le socle commun recopié tel quel), puis la création des labels, de la milestone et des issues (dont l'issue n° 13 avec la fiche d'Enzo).
4. Sur `back` : squelette API → modèles + migration → contrat en stub + `openapi.json` → **première PR au plus tôt** pour débloquer Baptiste → puis le CRUD réel et ses tests.
