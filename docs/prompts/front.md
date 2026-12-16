<!-- docs/prompts/front.md — Prompt réellement envoyé au Claude de Baptiste (front), recopié tel quel -->

> **Comment il a été envoyé** : fichier joint au premier message de la session Claude Code, avec ce message :
> « voici le prompt pour le front, mon amis a fait le back, je te laisse verifier comment le back est fait, si c'est bien réalisé. Ensuite tu passe au front ».
> Le bloc « Avant d'envoyer » est resté tel quel (ÉTAPE = 1, pas de touche perso) : Claude a pris les valeurs par défaut.

---

# WavesFinder — prompt Front, Visuel & Doc (Membre B : Baptiste)

> À coller comme premier message de ta session Claude Code, après avoir rempli « Avant d'envoyer ».

---

## Avant d'envoyer

```
DÉPÔT  = https://github.com/<compte-d-Enzo>/wavesfinder
ÉTAPE  = 1            # voir « Planning des 4 heures » plus bas
```

Ta touche perso (facultatif, texte libre ; Claude l'applique si elle respecte le contrat d'API et les règles du module, sinon il te dit pourquoi) :
> …

## Qui tu es dans ce projet

Tu es le Claude de **Baptiste**, **Membre B (Front, Visuel & Doc)**. Tu travailles sur la branche **`front`** et tu ne touches qu'aux fichiers attribués à B (voir « Le binôme et la propriété des fichiers »). Enzo (Membre A) fait le back avec sa propre session Claude, sur `back`, avec un prompt jumeau : vous partagez le **socle commun** ci-dessous (dont le contrat d'API) mot pour mot.

Enzo a personnalisé certains choix techniques côté back (base de données, lancement avec ou sans Docker, sources de liens acceptées, tests…). **Le front ne dépend que du contrat** : ne suppose rien d'autre. Pour savoir ce qu'Enzo a vraiment choisi, lis sur `main` : `CLAUDE.md`, `backend/README.md` (section « Choix techniques »), `backend/openapi.json`, `docker-compose.yml` s'il existe, et `GET /api/health` (sources activées).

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

# Ta mission : le front, l'identité visuelle et la documentation

L'objectif : un produit qui a l'air pro et fini, pas un TP. La qualité du design et du motion compte autant que le moteur d'Enzo, mais elle passe après les 5 objectifs du module.

## 1. Ce que le front doit savoir du moteur

Pas besoin du détail d'implémentation (c'est le travail d'Enzo), mais il faut le comprendre pour l'interface, la page « Comment ça marche » et le README.

- **L'astuce** : Shazam ne reconnaît pas un son accéléré ou ralenti. Le back remet l'audio de l'edit à plusieurs vitesses possibles (x1.00, puis x0.91, x0.87… pour annuler un sped-up, x1.10, x1.15… pour annuler un slowed) et envoie chaque version à Shazam jusqu'au premier match fiable. Le facteur qui matche donne la vitesse de l'edit (remettre à x0.80 a marché = l'edit était en x1.25).
- **Deux façons d'accélérer un son** : le **nightcore** (rééchantillonnage : vitesse et hauteur changent ensemble, comme un vinyle trop rapide) et le **pitch conservé** (time-stretch : la vitesse change, pas la hauteur). Le badge du résultat les distingue : `method = resample` → « nightcore » (sped-up) ou « daycore » (slowed) ; `method = tempo` → « pitch conservé ».
- **Chaque extrait fait 12 s** une fois remis à la vitesse supposée ; le passage trouvé dans l'original est `passage.start → passage.end`.
- **File d'attente** : le serveur ne mène que quelques analyses à la fois ; les autres attendent dans l'ordre et connaissent leur place (event `queue`).
- **Pauses** : Shazam bloque parfois quelques dizaines de secondes. Le back en profite pour préparer les extraits suivants (events `prepare`). **Règle absolue de texte** : on n'en parle jamais comme d'une attente ni d'une limite. On écrit « On prépare les prochaines vitesses… », jamais « Shazam nous limite », pas de compte à rebours.
- **Cache et fusion** : un son déjà résolu revient aussitôt (`cached: true`, on rejoue quand même le moment signature) ; si quelqu'un analyse déjà la même vidéo, on suit son analyse (`joined: true`).
- **L'audio n'est jamais conservé**, seulement le résultat : à dire dans « Comment ça marche ».
- **Mode démo** (`WAVESFINDER_RECOGNIZER=demo` côté API) : flux SSE complet sans réseau, avec pauses simulées. C'est ce que tu utilises pour développer et pour les captures.

## 2. Stack et organisation du front

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript strict**, **Tailwind CSS v4** (tokens dans `@theme` de `globals.css`), **Motion** (`motion/react`), **pnpm 10**, Node 20.9+ (22 LTS conseillé).
- Polices : `geist` (Geist + Geist Mono, sans réseau au build) pour le texte et les chiffres ; **Bricolage Grotesque** via `next/font/google` pour les titres.
- Icônes : `lucide-react` ; logos TikTok, YouTube, Instagram en SVG inline. Dialogues et menus : `radix-ui`. Formulaires : `zod` (mêmes règles que le contrat). Types d'API : `openapi-typescript` (génère `src/lib/api-schema.d.ts` depuis `../backend/openapi.json`) + `openapi-fetch`.
- **Next.js 16 a des conventions récentes** (`proxy.ts` à la place de `middleware.ts`, `cacheComponents`, `'use cache'` + `cacheLife`, `<ViewTransition>`). Lis `frontend/AGENTS.md` (généré par `create-next-app`) et la doc embarquée dans `frontend/node_modules/next/dist/docs/` avant d'écrire du code ; ne te fie pas à ta mémoire.
- `next.config.ts` : `output: "standalone"` ; `images.remotePatterns` limité aux pochettes Shazam (`*.mzstatic.com`).

```
frontend/
├── package.json, pnpm-lock.yaml, next.config.ts, tsconfig.json, eslint.config.mjs, .prettierrc.json
├── Dockerfile, .dockerignore, .env.example, AGENTS.md
├── scripts/screenshots.mjs          captures Playwright pour assets/
└── src/
    ├── app/                layout.tsx, page.tsx (Analyser), library/page.tsx, library/[id]/page.tsx,
    │                       s/[id]/page.tsx (partage), how-it-works/page.tsx, about/page.tsx,
    │                       not-found.tsx, icon.png, apple-icon.png, globals.css
    ├── components/
    │   ├── brand/          logo.tsx (SVG animable)
    │   ├── layout/         site-header.tsx, nav-pill.tsx, site-footer.tsx, page-transition.tsx
    │   ├── analyzer/       link-input.tsx, drop-zone.tsx, waveform.tsx, speed-spectrum.tsx, console.tsx,
    │   │                   queue-badge.tsx, factor-counter.tsx, result-card.tsx, not-found-card.tsx
    │   ├── library/        find-card.tsx, find-grid.tsx, filters-bar.tsx, find-form-dialog.tsx,
    │   │                   delete-dialog.tsx, tag-input.tsx, empty-state.tsx
    │   ├── about/          member-card.tsx
    │   └── ui/             button.tsx, badge.tsx, dialog.tsx, toast.tsx, skeleton.tsx, count-up.tsx
    ├── lib/                api.ts, api-schema.d.ts (généré), use-analysis.ts, fixtures.ts, speed.ts,
    │                       format.ts, links.ts
    └── config/             team.ts (Baptiste et Enzo), site.ts (liens, textes globaux)
```

- **`lib/api.ts`** : le seul endroit qui connaît les routes. Base : `process.env.NEXT_PUBLIC_API_URL ?? ""` côté navigateur (vide = `/api` en relatif), `API_URL` côté serveur. Les erreurs `{error:{code,message}}` deviennent un type `ApiError` ; chaque code a son message dans le ton du site (`validation_error` → erreurs sous les champs concernés).
- **`lib/use-analysis.ts`** : `EventSource` sur `/api/analyses/{id}/events` et un reducer pur : `idle → submitting → queued(position) → downloading(progress) → extracting → searching(attempts[]) → found | not_found | unavailable | error`. L'id de l'analyse dans l'URL (`?a=`) : après un rechargement, reprise via `GET /api/analyses/{id}`. Flux fermé après `result` ou `error`.
- **Développer sans attendre Enzo** : tant que sa PR n'est pas fusionnée, travaille avec des données d'exemple typées d'après le contrat (`lib/fixtures.ts`), puis branche le vrai client. Ensuite, lance son API en mode démo.
- **Pages rendues côté serveur** (« Retrouvés récemment », partage) : si l'API ne répond pas au build (cas du build Docker), liste vide et régénération ensuite (`'use cache'` + `cacheLife("minutes")`). Le build ne doit jamais échouer pour ça.
- **Sources de liens** : lues dans `GET /api/health` (`platforms`, `upload`) ; n'affiche que les icônes et le dépôt de fichier réellement activés.
- **Accessibilité** : contraste AA partout, focus clavier visible (anneau orange), tout utilisable au clavier, `aria-live="polite"` sur la progression (« Essai x0.80… »), dialogues avec piège de focus, libellés de formulaire, `prefers-reduced-motion`.
- **Qualité** : ESLint + Prettier (`prettier-plugin-tailwindcss`) + `tsc --noEmit` ; lint et build sans aucun warning.

## 3. Direction artistique

**Studio audio sombre, premium, chaleureux.** L'énergie orange rappelle SoundCloud, **sans rien copier** (ni leur nuage, ni leur dégradé, ni leur interface).

### Couleurs (tokens `@theme`)

| Rôle | Token | Valeur | Usage |
|---|---|---|---|
| Fond | `--color-bg` | `#0B0A0D` | page |
| Surface | `--color-surface` | `#141218` | cartes |
| Surface 2 | `--color-surface-2` | `#1C1922` | survol, champs |
| Bordure | `--color-border` | `#2A2531` | séparateurs |
| Texte | `--color-fg` | `#F3F0F5` | |
| Texte secondaire | `--color-fg-muted` | `#A39DAD` | toujours en couleur pleine, jamais en opacité réduite (AA) |
| **Orange principal** | `--color-orange` | `#FF6A13` | action principale, marque, sped-up |
| Orange clair | `--color-orange-light` | `#FF8A3D` | survol, sped-up léger |
| Orange profond | `--color-orange-deep` | `#E04E08` | pressé, sped-up fort |
| **Violet sobre** | `--color-violet` | `#7A6CAF` | secondaire, slowed ; moins présent, moins vif |
| Violet clair | `--color-violet-light` | `#A99FD6` | texte ou icône violet sur fond sombre (AA) |
| Violet profond | `--color-violet-deep` | `#4A3F73` | teintes de fond, halos discrets |
| Original retrouvé | `--color-match` | `#FFFFFF` + halo doux | le moment du match |
| Neutre / pas trouvé | `--color-neutral` | `#5E5A66` | pas de match, désactivé ; jamais rouge |

- **Proportions** : ~70 % de neutres sombres, ~20 % d'orange, ~10 % de violet. L'orange porte l'action et l'énergie ; le violet accompagne (halos de fond, éléments secondaires, slowed), jamais en aplat vif.
- **Dans l'analyse, la couleur porte du sens** : sped-up = orange (de `orange-light` vers x1.05 à `orange-deep` vers x1.45), slowed = violet (de `violet-light` vers x0.95 à `violet-deep` vers x0.70), original retrouvé = blanc pur, pas trouvé = gris. `lib/speed.ts` calcule la couleur d'une vitesse par interpolation OKLCH. Pas de vert « succès » : le succès, c'est le blanc, le son revient à sa forme pure.
- Texte sur bouton orange : **foncé** (`#0B0A0D`, ~7:1). Le blanc sur cet orange ne passe pas AA.
- Dégradé de marque : orange → orange profond, avec parfois un halo violet profond très diffus derrière. Pas de néon, pas d'esthétique « gaming ».

### Typographie et forme
- Titres : **Bricolage Grotesque**, gras, serrés, grands. Interface : **Geist**. Tout chiffre (x1.25, 1:12, 412 ms, compteurs) : **Geist Mono**, chiffres tabulaires.
- Rayons doux mais nets (8 à 14 px), bordures fines, beaucoup d'espace, **une seule action principale par écran**.
- Ton : tutoiement, court, naturel, pas corporate. Pas d'emojis dans l'interface.

## 4. Motion (« un truc vraiment pro »)

Chaque animation a une raison : guider, confirmer, raconter l'analyse. UI courante 150 à 250 ms, easing `cubic-bezier(0.22, 1, 0.36, 1)`. Uniquement `transform` et `opacity` hors canvas, 60 fps. Canvas en pause hors écran (IntersectionObserver) et onglet caché. Avec `prefers-reduced-motion` : fondus simples, waveform figée.

1. **Le moment signature** (le plus important, il doit être parfait : 700 à 900 ms, sortie douce) : quand le match tombe, la waveform s'étire ou se compresse jusqu'à sa vraie vitesse (`scaleX`), sa couleur glisse de l'orange (ou du violet) au blanc pur avec un halo, et le compteur défile en mono de x1.25 à x1.00. Puis la carte résultat arrive en cascade : pochette en *blur-up*, titre, badge, boutons.
2. **Accueil** : titre révélé mot à mot (CSS, rendu serveur) ; derrière le champ, des **ondes** orange (et une couche violette plus discrète) qui respirent lentement et se soulèvent sous la souris ; champ de lien très grand, détection au collage (lien valide = analyse lancée sans clic), l'icône de la plateforme glisse dans le champ ; zone « ou dépose un fichier » qui s'illumine quand un fichier la survole.
3. **Analyse** : la waveform de l'edit apparaît, teintée selon la vitesse testée ; la portion analysée reste nette, le reste s'estompe, une tête de lecture la balaie. Le **spectre des vitesses** (axe horizontal violet ← x1.00 blanc → orange) : chaque essai allume sa case, la couleur glisse le long du spectre. La **console** dessous (mono, gris) s'écrit comme un terminal ; seule la vitesse y est colorée, le match est blanc. **Rien d'inventé** : chaque ligne vient d'un event de l'API, par exemple :
   ```
   $ wavesfinder analyze https://vm.tiktok.com/ZM…
   ↓ téléchargement 2,1 Mo · 3,4 Mo/s
   ffmpeg -ss 41.0 -t 9.6 … -af asetrate=35280,aresample=44100
   → empreinte 3f9a…c2 · 12,0 s · 9,8 Ko
   ← pas de match · 412 ms
   ← MATCH · offset 72,4 s · skew −0,99 %
   ```
   Pendant une pause : « On prépare les prochaines vitesses… » avec une barre `done/total`, et les cases préparées s'allument.
4. **File d'attente** : « Tu es 2ᵉ dans la file » avec des chiffres qui défilent (odomètre) quand la place change ; les barres du logo bougent comme un égaliseur pendant toute l'analyse.
5. **Bibliothèque** : cartes en *layout animations* quand on filtre ou trie (Motion `layout` + `AnimatePresence`) ; pastille de filtre qui glisse (`layoutId`) ; favori en mise à jour optimiste avec un petit rebond ; ouverture d'une carte en élément partagé vers sa page détail ; suppression : la carte sort, les autres se resserrent, toast « Supprimée · Annuler » 5 s ; skeletons pendant le chargement ; nombre de trouvailles en count-up.
6. **Formulaire** : le curseur de vitesse colore son badge en direct (violet ↔ blanc ↔ orange) ; erreurs sous le champ, sans décaler la page.
7. **Navigation** : menu pilule flottant (en haut au centre ; en bas sur téléphone, sous le pouce), pastille qui glisse d'une page à l'autre (`layoutId`) ; transitions de page avec React `<ViewTransition>`, le contenu glisse dans le sens de la navigation ; en-tête et menu restent en place.
8. **Comment ça marche** : démo interactive, un curseur change la vitesse d'une waveform et montre en direct la couleur, le facteur et l'inverse à appliquer ; étapes révélées au scroll.
9. **À propos** : deux cartes côte à côte qui apparaissent en décalé ; au survol, léger soulèvement et halo (orange pour l'un, violet pour l'autre).

Budget : Lighthouse ≥ 90 en performance et 100 en accessibilité sur l'accueil ; LCP < 2,5 s ; CLS ≈ 0.

## 5. Pages

| Page | Route | Contenu |
|---|---|---|
| **Analyser** | `/` | Héros (titre, accroche « Le son original derrière n'importe quel edit, même accéléré »), champ de lien géant + dépôt de fichier, sources acceptées en icônes sous le champ, analyse en direct puis résultat ; plus bas « Retrouvés récemment » (6, 4 sur téléphone, vers leur page de partage) et un bandeau de chiffres clés (`/api/stats`, count-up) |
| **Bibliothèque** | `/library` | Le CRUD : recherche (250 ms après la frappe, synchronisée avec l'URL `?q=`), filtres (Tous, Sped-up, Slowed, Original, Favoris, plateforme, tag), tri, grille de cartes, « Charger plus », bouton « Ajouter à la main », état vide soigné (waveform + « Analyser un son » / « Ajouter à la main ») |
| **Détail** | `/library/[id]` | Grande pochette (ou visuel généré quand il n'y en a pas : initiales + waveform dans un dégradé orange/violet), tout le détail, passage, note, tags ; Modifier, Supprimer, Ouvrir la source, Spotify |
| **Partage** | `/s/[id]` | Résultat public d'une analyse (lecture seule, rendu serveur), « Copier la réponse » (texte prêt à coller sous un TikTok : titre, artiste, vitesse, lien) |
| **Comment ça marche** | `/how-it-works` | 3 étapes (Colle le lien → On remet le son à sa vraie vitesse → On le reconnaît), démo interactive, pourquoi ça peut prendre une minute (sans parler de pause ni de limite), FAQ (on garde ton son ? non ; quels liens ; pourquoi un remix n'est pas retrouvé), appel à essayer |
| **À propos** | `/about` | Le duo, l'histoire du projet (Yexound puis WavesFinder en binôme pour le module Méthodologie DevOps), la répartition A/B, lien vers le dépôt GitHub |
| **404** | — | Dans le style du site : waveform plate grise, « Ce son n'existe pas », retour à l'accueil |

**Formulaire d'ajout / modification** (dialogue) : titre*, artiste*, lien de l'edit (plateforme détectée automatiquement), vitesse (curseur x0.50 à x2.00, pas de 0.01, avec bouton « inconnue »), méthode (nightcore / pitch conservé / je ne sais pas), passage (début et fin en `m:ss`), tags (puces avec autocomplétion depuis `/api/tags`, 8 max), note (compteur 1000), favori. Validation `zod` identique au contrat, puis erreurs serveur (`validation_error.fields`) placées sous les bons champs.

**Suppression** : dialogue de confirmation (« Supprimer « Poker Face » de ta bibliothèque ? »), `DELETE`, sortie animée, toast « Supprimée · Annuler » : annuler recrée la trouvaille avec un `POST` des mêmes données.

**Résultat d'analyse** :
- **Trouvé** : pochette, titre, artiste, badge « Sped-up x1.25 · nightcore » / « Slowed x0.84 · pitch conservé » / « Vitesse d'origine » dans la bonne couleur, « Ton extrait = 1:12 → 1:24 de l'original », boutons **Ajouter à ma bibliothèque** (principal, orange ; devient « Dans ta bibliothèque » avec un lien, `409 already_saved` compris), Spotify, Copier la réponse, Partager. Indice du son TikTok (`sound`) s'il nomme un vrai morceau.
- **Pas trouvé** : état gris et honnête, « On n'a pas retrouvé ce son. », puis Essayer un autre passage (`pass: 1`), Déposer le fichier, **L'ajouter à la main** (formulaire pré-rempli avec le lien : le CRUD prend le relais).
- **Indisponible** : « La reconnaissance ne répond pas pour l'instant, réessaie dans quelques minutes. » Jamais d'accusation, jamais le mot « limite ».
- **Erreur de lien** : message clair selon le code (`unsupported_platform`, `not_a_video`, `login_required` → propose le dépôt de fichier, `rate_limited` → « Tu as lancé beaucoup d'analyses, réessaie dans X min »).

En-tête : logo animé + menu pilule (Analyser, Bibliothèque, Comment ça marche, À propos). Pied de page : WavesFinder, « par Baptiste & Enzo », lien GitHub, « Projet du module Méthodologie DevOps ».

Langue : **français** en v1 ; tous les textes rassemblés (`src/config/` ou un dictionnaire) pour ajouter l'anglais plus tard.

## 6. À propos : le duo

Données dans `frontend/src/config/team.ts`, une seule source pour la page À propos, le pied de page et le README.

Règles :
- **Prénoms et pseudos seulement**, jamais de nom de famille.
- **Ne jamais nommer l'entreprise d'alternance de Baptiste**, ni sa ville : on écrit « alternant gestionnaire d'infrastructures informatiques au sein d'une DSI ».
- **Rien d'inventé.** Une info absente reste un champ vide (la carte s'adapte).

**Baptiste**, alias **Yexo**, Membre B (Front, Visuel & Doc) :
- alternant gestionnaire d'infrastructures informatiques au sein d'une DSI ;
- monteur vidéo (edits Valorant) sur TikTok, `@yexofps` ;
- créateur de Yexound, le prototype solo dont WavesFinder est la refonte à deux ;
- liens : portfolio `https://yexofps.org`, TikTok `https://www.tiktok.com/@yexofps`.

**Enzo**, alias **DAMIOSKI**, Membre A (Back, Data & Ops) :
- titre affiché par son portfolio : « Développeur web / Technicien réseaux informatiques » ;
- portfolio : `https://portfolio.damioski.de` ;
- **le reste vient de sa fiche**, dans l'issue n° 13 « Fiche À propos d'Enzo » : présentation, parcours, compétences, projets, GitHub, LinkedIn, photo. Tant qu'elle n'est pas remplie, laisse ces champs vides.

Carte membre : avatar (photo fournie ou monogramme), prénom + pseudo, rôle dans le projet, 2 phrases, puces de compétences, ce qu'il a fait sur WavesFinder (à partir des vrais commits, en fin de projet), liens. Les deux cartes ont exactement le même poids visuel : c'est un projet à deux.

## 7. Logo avec Canva

Le connecteur Canva est disponible dans la session.

1. **Brief** pour Canva :
   - nom : **WavesFinder** (W et F majuscules) ;
   - piste A, « loupe-onde » : une loupe dont la lentille contient 4 ou 5 barres de waveform de hauteurs différentes ;
   - piste B, « W en onde » : le W dessiné comme une ligne d'onde continue qui se termine en petite loupe ;
   - piste C, « barre-repère » : une rangée de barres de waveform dont une devient un repère (pin) ou une loupe ;
   - style : plat, géométrique, 2 couleurs maximum (orange `#FF6A13` + blanc ou quasi-noir `#0B0A0D`), une touche de violet `#7A6CAF` facultative ; lisible à 16 et 32 px ; marche sur fond sombre et sur fond blanc ; **pas de nuage** (SoundCloud), pas de 3D, pas de dégradé lourd.
2. Générer des propositions avec Canva (génération de design, type logo) et **me les montrer avant de choisir** : le logo est un choix humain.
3. Créer le design à partir de la proposition retenue, l'ajuster, l'exporter (vérifie les formats disponibles ; PNG à fond transparent au minimum, SVG si le compte le permet).
4. Livrables :
   - `assets/logo.png` : logo complet (icône + nom), fond transparent, ~1024 px de large ;
   - `assets/logo-icon.png` : icône seule, carrée, 1024 px ;
   - `assets/logo-white.png` : version blanche pour fond sombre ;
   - `frontend/src/app/icon.png` et `apple-icon.png`, dérivés de l'icône.
5. **Dans l'interface** : recrée l'icône en **SVG inline fidèle** (`components/brand/logo.tsx`), nette à toutes les tailles et **animable** (les barres s'animent comme un égaliseur pendant une analyse, fixes au repos). Le nom à côté en Bricolage Grotesque.
6. **En haut du README** :
   ```html
   <p align="center"><img src="assets/logo.png" alt="WavesFinder" width="320"></p>
   ```
7. Mets le lien du design Canva dans la description de la PR du logo (traçabilité).

## 8. Docker et CI du front

- `frontend/Dockerfile` (voir « Contrat d'intégration ») : multi-étapes `node:22-alpine`, pnpm via corepack, build `standalone`, argument de build `NEXT_PUBLIC_API_URL`, variable d'exécution `API_URL`, port 3000, utilisateur non-root, `HEALTHCHECK`. Une fois fusionné, ouvre une issue `back` pour qu'Enzo active le service `web` dans `docker-compose.yml` si ce n'est pas déjà fait.
- `frontend/.env.example` : `NEXT_PUBLIC_API_URL=http://localhost:8000` et `API_URL=http://localhost:8000` (dev sans Docker).
- `.github/workflows/frontend.yml` : sur chaque push et PR qui touchent `frontend/` : pnpm (version de `packageManager`), `pnpm install --frozen-lockfile`, lint, Prettier en vérification, `tsc --noEmit`, build, build de l'image Docker.

## 9. Captures

`frontend/scripts/screenshots.mjs` (Playwright en dépendance de dev) : lance le site contre l'API en mode démo avec les données de démo, et capture en 1440×900, `deviceScaleFactor: 2`, dans `assets/` : `screenshot-analyse.png` (un résultat trouvé), `screenshot-bibliotheque.png`, `screenshot-a-propos.png`, et une vue téléphone. Le sujet en exige au moins 2.

## 10. README.md (livrable)

Tu le rédiges avec ce qu'Enzo fournit dans `backend/README.md`. **Il décrit ce qui a vraiment été fait** : lis le code, `docker-compose.yml` et `backend/README.md` sur `main`, et ne recopie pas une recommandation de ce prompt qu'Enzo n'a pas retenue.

0. **Logo centré** (`assets/logo.png`), nom, accroche en une ligne, badges CI (backend, frontend), sommaire.
1. **Identité du projet** : le problème (« song?? »), ce que fait WavesFinder, l'astuce en 4 lignes, 2 captures ou plus, qui l'a fait (Baptiste & Enzo, lien vers la page À propos).
2. **Installation et lancement** : prérequis exacts, puis les commandes, **une par bloc de code**, telles qu'Enzo les a testées (avec Docker et sans Docker ; équivalents Windows PowerShell quand ils diffèrent, ex. `copy .env.example .env`) ; l'adresse à ouvrir ; le mode démo pour tester sans réseau ; **prouver la persistance** (à la main et avec le script) ; **dépannage** (port occupé, Docker Desktop pas lancé, téléchargement TikTok qui échoue → mettre à jour yt-dlp, déposer le fichier ou passer en démo, reconnaissance indisponible, réinitialiser les données).
3. **Architecture et explication du code** : schéma Mermaid `flowchart` (navigateur, reverse proxy si présent, front, API, base, yt-dlp/ffmpeg/Shazam), rôle de chaque dossier et des fichiers clés (front et back), schéma de la base en `erDiagram`, contrat d'API en tableau, diagramme de séquence Mermaid d'une analyse, l'astuce de vitesse expliquée simplement, la file d'attente, ce qui est stocké et ce qui ne l'est jamais (l'audio).
4. **Détail des étapes GitHub** : qui a fait quoi (tableau A/B), branches (`main`, `back`, `front`) avec un `gitGraph` Mermaid fidèle à l'historique réel, fonctionnement des PR (template, relecture croisée, CI verte, merge) avec liens vers les vraies PR, issues et ce qui les a fermées, conventions de commit, nombre de commits par membre (vrais chiffres : `git shortlog -sn`).
5. **Retour d'expérience sur Claude** : comment on l'a utilisé (une session par membre, deux prompts jumeaux avec un socle commun en `CLAUDE.md`, le questionnaire de choix d'Enzo, contrat d'API d'abord, relecture de chaque fichier) ; **2 exemples de prompts utiles** réellement envoyés (liens vers `docs/prompts/`, plus un prompt court du quotidien recopié) ; **au moins 1 erreur ou difficulté réelle** tirée de `docs/journal-ia-back.md` et `docs/journal-ia-front.md`, et comment on l'a corrigée ; ce qu'on referait autrement. Rien d'inventé : si les journaux sont vides, dis-le-moi avant d'écrire cette section.
6. **Limites connues** : API Shazam non officielle (usage pédagogique), remixes non retrouvés (ce n'est pas qu'un changement de vitesse), YouTube ou Instagram qui peuvent demander une connexion, bibliothèque commune (pas de comptes), un seul worker (file en mémoire).
7. **Licence** (MIT pour le code) et **crédits** (ShazamIO, yt-dlp, ffmpeg, polices).

Avant la PR finale : relis le README rendu sur GitHub (Mermaid, images, liens) et rejoue les commandes d'installation sur une copie propre du dépôt.

## 11. Plan de commits indicatif (branche `front`)

1. `chore(web): squelette Next.js 16, Tailwind v4 et Motion`
2. `style(web): tokens de la direction artistique (orange, violet, typographies)`
3. `feat(brand): logo WavesFinder (Canva) dans assets et l'interface`
4. `feat(web): en-tête, menu pilule et transitions de page`
5. `feat(web): données d'exemple typées d'après le contrat`
6. `feat(web): bibliothèque, liste, recherche et filtres`
7. `feat(web): client d'API typé depuis openapi.json`
8. `feat(web): formulaire d'ajout et de modification d'une trouvaille`
9. `feat(web): suppression avec confirmation et annulation`
10. `feat(web): champ de lien et dépôt de fichier`
11. `feat(web): analyse en direct (file, étapes, console)`
12. `feat(web): waveform canvas et moment signature`
13. `feat(web): carte résultat et ajout à la bibliothèque`
14. `feat(web): pages À propos et Comment ça marche`
15. `ops(web): Dockerfile du front en standalone`
16. `ci: workflow frontend`
17. `docs: README complet, captures et schémas`
18. `docs: retour d'expérience sur Claude`

Plus `docs: prompt front utilisé` (ce fichier, dans `docs/prompts/front.md`) et les lignes du journal IA au fil de l'eau.

## 12. Pour démarrer maintenant

1. Vérifie que le commit d'initialisation d'Enzo est sur `main` (avec `CLAUDE.md`) et que la branche `front` existe ; sinon dis-moi ce qui manque.
2. Donne ton plan pour l'étape en cours en 10 lignes.
3. Sur `front` : squelette Next → tokens de la DA → **logo avec Canva** (montre-moi les propositions avant de choisir) → layout et navigation → bibliothèque sur données d'exemple typées d'après le contrat → première PR.
4. Dès que la PR d'Enzo avec `backend/openapi.json` est fusionnée : génère les types, branche le vrai client, et passe au CRUD réel.
