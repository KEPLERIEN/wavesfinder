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
