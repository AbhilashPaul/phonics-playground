# Phonics Playground — Project Plan

A phonics learning app for early readers. This document is the source of truth for goals, architecture, data, API, audio, and phased delivery.

---

## Table of contents

1. [Goals and non-goals](#1-goals-and-non-goals)
2. [Delivery phases](#11-delivery-phases)
3. [Architecture overview](#2-architecture-overview)
4. [Proposed repo layout](#3-proposed-repo-layout)
5. [Initial data model](#4-initial-data-model)
6. [REST API outline](#5-rest-api-outline)
7. [Audio strategy](#6-audio-strategy)
8. [Phased roadmap](#7-phased-roadmap)
9. [Testing strategy](#8-testing-strategy)
10. [Coding standards, branching, and definition of done](#9-coding-standards-branching-and-definition-of-done)
11. [Risks and open questions](#10-risks-and-open-questions)
12. [Vowels, consonants, and CVC design](DESIGN-VOWELS-CVC.md)

---

## 1. Goals and non-goals

### 1.1 Product goals

Build a kid-friendly phonics app that an early reader can use with almost no reading, and that a caregiver can use to see what still needs practice.

| # | Learning area | What the child does |
| --- | --- | --- |
| 1 | Letter sounds | Tap a letter, hear its sound (not the letter name). |
| 2 | Vowels and consonants | Learn that letters come in two kinds, then sort a few letters into those groups. |
| 3 | CVC blending | Hear and see a simple word such as **s-a-t**, with each sound highlighting as it plays, then the blended word. |
| 4 | Sight words | Practice Dolch / Fry pre-primer words (`the`, `and`, `is`, …) as a light game that awards stars. |
| 5 | Progress | Attempts are recorded. A parent view shows which sounds and words are still mixed up. |

Kid-facing constraints:

- Big touch targets (minimum ~64×64 dp; prefer larger).
- Audio-first: every primary action has spoken or recorded feedback.
- Minimal on-screen reading for the child. Parent screens may use normal text.
- No ads. No third-party analytics or tracking SDKs.
- Privacy-conscious for a child: collect the least data needed, keep it on infrastructure the family controls, and never sell or share it.

### 1.2 Engineering goals

- One TypeScript codebase for iOS, Android, and web via **Expo** (React Native + Expo web).
- A Node.js + TypeScript REST API with a clear service-oriented layout (routes → services → data access).
- PostgreSQL with versioned migrations and seed data.
- Everything runnable locally with **Docker Compose** first (API + Postgres). Cloud comes later.
- Automated tests and CI on every PR.
- Production practices throughout: component architecture, state management, REST design, query performance, containers, CI, observability, and secure development.

### 1.3 Users

| User | Who | Needs |
| --- | --- | --- |
| Child | Early reader | Tap, listen, try again. Immediate audio feedback. Short sessions. No account setup. |
| Caregiver | Parent or other adult | See progress, which items are mixed up, and start or reset a practice set. Light PIN or similar gate so the child stays in kid mode. |

v1 supports one primary learner. Multi-learner support is a later extension, not a v1 requirement. The data model still uses a `learner` row so a second learner does not force a rewrite.

### 1.4 Non-goals (v1)

- A public App Store product, payments, or multi-tenant SaaS.
- Classroom / teacher dashboards, school SSO, or rostering.
- Adaptive curriculum engines, speech recognition scoring, or handwriting.
- Social features, leaderboards against other children, or chat.
- Ads, third-party analytics, crash reporters that send PII, or marketing pixels.
- A separate React + Vite web app. Web is Expo web from the same codebase.
- Cloud deployment, Kubernetes, or Pub/Sub in the early steps. Those are a later phase after the product loop works locally.
- Supporting every English phonics pattern (digraphs, magic-e, vowel teams) in the first feature slice. Start with single-letter sounds and short-vowel CVC words.

### 1.5 Delivery process

Each step is one reviewable PR with a written definition of done. The next step does not start until the previous PR is reviewed.

### 1.6 Delivery phases

Work ships in phases. Each phase is usable on its own. Later phases add scope; they do not block the MVP.

| Phase | Name | What ships | Out of this phase |
| --- | --- | --- | --- |
| **1** | **MVP** | Local Expo app. Grid of 26 letters. Tap a letter, hear its **sound** (not the letter name). Big touch targets, audio-first, no ads, no tracking. Letter catalog and audio live in the app. | API, Postgres, Docker, CVC blending, sight words, progress, parent view, cloud |
| **2** | Learning loop | Vowels and consonants, then CVC word building. Later: sight-word game, attempt recording, parent progress view. Design: [DESIGN-VOWELS-CVC.md](DESIGN-VOWELS-CVC.md). | Cloud deploy, Pub/Sub, Kubernetes |
| **3** | Shared backend | Node API, PostgreSQL, Docker Compose, typed client talking to `/v1` | GCP, app stores |
| **4** | Production shape | Tests/CI hardening, observability, threat model, GCP, optional Kubernetes, EAS / TestFlight | Public multi-tenant product |

Phase 1 definition of done:

- [ ] Expo TypeScript app runs locally (web is enough to review; iOS/Android when a simulator is available).
- [ ] All 26 letters are visible as large tap targets.
- [ ] Tapping a letter plays that letter’s sound clip.
- [ ] A missing clip does not crash the app.
- [ ] TTS is not used for isolated letter sounds.
- [ ] README explains how to start the app.

The long-term stack in [§2](#2-architecture-overview) (API, Postgres, Compose) remains the target for Phase 3. Phase 1 does not wait for that stack.

---

## 2. Architecture overview

### 2.1 Runtime picture (local first)

**Phase 1 MVP:** the Expo app runs on the host. Letters and sound clips are bundled. There is no API and no database yet.

**Phase 3 onward:** local development uses Docker Compose for Postgres and the API. Metro stays on the host.

- **Postgres** and the **API** run in Docker Compose (Phase 3).
- The **Expo dev server (Metro)** runs on the host, not in a container. See [§2.4](#24-why-expo-runs-on-the-host).
- From Phase 3, the Expo app talks to the API over HTTP on a published host port.

```mermaid
flowchart LR
  subgraph clients["Clients"]
    Kid["Child: Expo app<br/>iOS / Android / web"]
    Parent["Parent view<br/>same Expo app"]
  end

  subgraph host["Developer machine"]
    Metro["Expo / Metro<br/>host process"]
  end

  subgraph compose["Docker Compose"]
    API["apps/api<br/>Fastify + TypeScript"]
    DB[("PostgreSQL")]
  end

  Kid --> Metro
  Parent --> Metro
  Kid -->|"REST /v1"| API
  Parent -->|"REST /v1"| API
  API --> DB
```

Later phase (not in Steps 1–5): API container on **Cloud Run**, Postgres on **Cloud SQL**, secrets in Secret Manager, optional Pub/Sub for practice-attempt events, Terraform for provisioning.

### 2.2 Logical layers

```mermaid
flowchart TB
  subgraph mobile["apps/mobile — Expo"]
    UI["Screens and kid UI components"]
    State["Client state<br/>server cache + local session"]
    Audio["Audio player<br/>recorded clips, TTS fallback"]
    ApiClient["Typed API client"]
  end

  subgraph shared["packages/shared"]
    Schemas["Zod schemas and shared types"]
  end

  subgraph api["apps/api — Fastify"]
    Routes["HTTP routes /v1"]
    Services["Domain services"]
    Repo["Repositories / Drizzle"]
  end

  DB[("PostgreSQL")]

  UI --> State
  UI --> Audio
  State --> ApiClient
  ApiClient --> Schemas
  ApiClient -->|"JSON"| Routes
  Routes --> Schemas
  Routes --> Services
  Services --> Repo
  Repo --> DB
```

Service-oriented, without premature microservices: one API process, internally split by domain (`letters`, `words`, `practice`, `progress`). That is enough to keep service boundaries, contracts, and independent testing clear, and it can be split later if a second service is justified (for example an analytics consumer).

### 2.3 Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Mobile + web UI | **Expo** (React Native) + TypeScript, Expo Router | One codebase for iOS, Android, and web. Covers native mobile and ReactJS-style web UI. Expo web covers a browser parent view without a second app. |
| Client state | **TanStack Query** for server state; React context or a small store (Zustand) for session/UI state | Separates cached API data from ephemeral kid-session state: what is server state vs client state. |
| API | **Fastify** + TypeScript | Schema-first routes, first-class TypeScript, built-in Pino logging, plugin encapsulation. See [§2.5](#25-fastify-over-express). |
| Validation | **Zod** in `packages/shared` | One schema validates API input and types the client. Fail closed on bad payloads. |
| Database | **PostgreSQL 16** | Relational fit for letters, words, attempts, and parent aggregations. Query plans and indexes are inspectable (`EXPLAIN ANALYZE`). |
| Query / migrations | **Drizzle ORM + Drizzle Kit** | TypeScript schema, SQL-shaped queries, generated `.sql` migrations that can be reviewed and edited. See [§2.6](#26-drizzle-over-prisma-and-raw-sql). |
| Monorepo | **pnpm workspaces** | Strict dependency isolation, `workspace:*` protocol, first-class Expo support. See [§2.7](#27-pnpm-workspaces). |
| Local runtime | **Docker Compose** | API + Postgres with one command. Containerized local workloads before any cloud work. |
| Unit / API tests | **Vitest** | Fast TypeScript test runner for `packages/shared` and `apps/api`. |
| Component tests | **React Native Testing Library** | Screen and component behavior without a device. |
| E2E | **Maestro** (later, once there is a stable kid flow) | YAML flows against Expo; works with Expo Go / dev builds. |
| CI | **GitHub Actions** | Lint, typecheck, test, Docker build on every PR. |
| Lint / format | **ESLint** + **Prettier** | Shared config at the repo root. |
| Cloud (later) | **GCP Cloud Run**, Cloud SQL, Secret Manager, **Terraform** | GCP + containers + IaC. Cloud Run keeps the first deploy simpler than GKE. |
| Events (later) | **Pub/Sub** | Practice-attempt events for analytics without coupling the request path to reporting. |

Node.js: current LTS at scaffold time (pin in `.nvmrc` / `engines` in Step 1). Expo SDK: current stable at Step 1 (SDK 54+ so pnpm isolated installs are supported).

### 2.4 Why Expo runs on the host

Docker Compose owns **Postgres** and the **API**. Metro stays on the host.

Reasons:

1. The iOS Simulator is a host (macOS) process and expects Metro on a reachable host address.
2. A physical phone on the LAN must reach Metro. A container IP is not reachable from the phone without extra tunnel or hostname hacks.
3. Bind-mount file watching for Metro is slower and flakier than a host process, especially across Docker Desktop.
4. Expo only needs public config (`EXPO_PUBLIC_API_URL`). Database credentials stay in the API container.

How the pieces connect:

| Client | API base URL (local) |
| --- | --- |
| iOS Simulator / Expo web | `http://localhost:<api-port>` |
| Android emulator | `http://10.0.2.2:<api-port>` |
| Physical device | `http://<machine-LAN-IP>:<api-port>` |

Typical loop: `docker compose up` for API + Postgres, then `pnpm --filter mobile start` on the host. CI still **builds** the API image; it does not need to run Metro in Docker.

A containerized Metro profile can be added later for Expo web-only workflows. It is not the default.

### 2.5 Fastify over Express

**Recommendation: Fastify.**

| Criterion | Fastify | Express |
| --- | --- | --- |
| TypeScript | First-class; route types from schemas | Usable via `@types/express`; types are not driven by validation |
| Validation / serialization | JSON Schema per route; pairs with Zod via a type provider | Manual (`zod` + middleware) |
| Logging | Pino built in (structured JSON) | Add and wire a logger yourself |
| Structure | Plugins and encapsulation map cleanly to domain modules | Middleware chain; structure is convention |
| Throughput | Higher on paper; irrelevant next to Postgres for this app | Fine for this load |

Express remains a reasonable choice and is more common in older codebases. For a **new** TypeScript REST API, Fastify’s schema-first routes and built-in structured logs line up better with validation, observability, and explicit API contracts. Load is tiny (one household), so the decision is about correctness and structure, not requests per second.

### 2.6 Drizzle over Prisma and raw SQL

**Recommendation: Drizzle ORM + Drizzle Kit for migrations.**

| Option | Strength | Why not the default here |
| --- | --- | --- |
| **Drizzle** | Schema in TypeScript; queries look like SQL; Kit emits reviewable `.sql` | Need discipline to read generated SQL before commit |
| Prisma | Excellent DX and migrations | Extra engine; SQL is less visible, which weakens query-tuning practice |
| `node-pg-migrate` + `pg` | Maximum SQL control | More hand-written types; slower to keep API types in sync |
| Kysely | Strong typed SQL | Migrations are a separate story |

Query tuning: parent-progress queries will need joins and indexes. Drizzle keeps those queries close to SQL so `EXPLAIN ANALYZE` and index choices stay visible. Generated migrations are committed and applied in order; `drizzle-kit push` is for throwaway local experiments only, never for shared environments.

### 2.7 pnpm workspaces

**Recommendation: pnpm workspaces.** Turborepo is optional later if CI time grows.

- Expo documents npm, pnpm, Yarn, and Bun workspaces. SDK 54+ supports pnpm’s isolated `node_modules`.
- Isolated installs catch undeclared (“phantom”) dependencies. That matters once `apps/mobile`, `apps/api`, and `packages/shared` share code.
- `workspace:*` pins internal packages to the repo, not the public registry.
- npm workspaces would work for three packages, but hoisting makes it easier to import a dependency the package never declared.

If a native module fails under isolated installs, set `nodeLinker: hoisted` in `pnpm-workspace.yaml` and record why. Do not start hoisted “just in case.”

---

## 3. Proposed repo layout

This is the target layout after Step 5. Step 0 adds only this plan and a README pointer.

```text
phonics-playground/
├── apps/
│   ├── mobile/                 # Expo app (iOS, Android, web)
│   │   ├── app/                # Expo Router screens
│   │   ├── src/
│   │   │   ├── components/     # Kid UI: LetterTile, SoundButton, StarRow, …
│   │   │   ├── features/       # letter-sounds, blending, sight-words, parent
│   │   │   ├── audio/          # playback, preload, fallback
│   │   │   └── api/            # typed client
│   │   ├── assets/audio/       # recorded phonemes and words (see §6)
│   │   └── app.json
│   └── api/
│       ├── src/
│       │   ├── routes/         # HTTP adapters, /v1
│       │   ├── services/       # domain logic
│       │   ├── repositories/   # Drizzle queries
│       │   ├── plugins/        # db, error handler, request id
│       │   └── server.ts
│       ├── drizzle/            # SQL migrations
│       ├── seed/               # seed scripts
│       └── Dockerfile
├── packages/
│   └── shared/                 # Zod schemas, DTO types, error codes
├── docs/
│   └── PLAN.md                 # this file
├── .github/workflows/          # CI (Step 5)
├── docker-compose.yml          # api + postgres (Step 2)
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
├── eslint.config.js
├── prettier.config.js
├── LICENSE
└── README.md
```

Conventions:

- `apps/*` are deployable. `packages/*` are libraries.
- Shared request/response shapes live in `packages/shared`. The mobile app does not import API or Drizzle code.
- SQL migrations live with the API (`apps/api/drizzle/`).
- Audio binaries live with the mobile app so they can ship in the client bundle. The API stores asset *keys*, not the files, in v1.

---

## 4. Initial data model

### 4.1 Design notes

- A **letter** is a grapheme (`c`). A **phoneme** is a sound (`/k/`). One letter can map to more than one sound (`c` → `/k/` in *cat*, `/s/` in *city*). v1 seeds the common kindergarten sound for each letter and keeps the join table so a second sound can be added later.
- A **word** is a spelling. **word_phonemes** records the ordered sounds used for blending and highlighting (`c-a-t` → `/k/ /æ/ /t/`).
- A **sight word** is a word flagged for the sight-word game. Many pre-primer words are also decodable (`can`, `big`); the flag means “practice as a whole word,” not “cannot be sounded out.”
- **attempts** are the append-only fact table. **progress** is a per-learner, per-item summary the parent view reads. Progress can be rebuilt from attempts.
- Store a learner display name only. No email, no precise birth date, no device advertising id.

### 4.2 Tables

#### `phonemes`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `ipa` | `text` UNIQUE NOT NULL | e.g. `k`, `æ` |
| `label` | `text` NOT NULL | Kid-facing hint for parents, e.g. `/k/ as in cat` |
| `audio_asset_key` | `text` NOT NULL | Key into the mobile audio bundle |
| `created_at` | `timestamptz` NOT NULL | |

#### `letters`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `grapheme` | `char(1)` UNIQUE NOT NULL | `a`–`z`, stored lowercase |
| `sort_order` | `smallint` NOT NULL | Display order |
| `created_at` | `timestamptz` NOT NULL | |

#### `letter_phonemes`

| Column | Type | Notes |
| --- | --- | --- |
| `letter_id` | `uuid` FK → `letters` | |
| `phoneme_id` | `uuid` FK → `phonemes` | |
| `is_primary` | `boolean` NOT NULL | Sound played on a simple tap in v1 |
| PK | (`letter_id`, `phoneme_id`) | |

#### `words`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `text` | `text` UNIQUE NOT NULL | Lowercase spelling |
| `kind` | `text` NOT NULL | `cvc`, `sight`, or `cvc_and_sight` |
| `audio_asset_key` | `text` | Whole-word clip; nullable until recorded |
| `created_at` | `timestamptz` NOT NULL | |

#### `word_phonemes`

| Column | Type | Notes |
| --- | --- | --- |
| `word_id` | `uuid` FK → `words` | |
| `position` | `smallint` NOT NULL | 0-based order in the blend |
| `phoneme_id` | `uuid` FK → `phonemes` | |
| `grapheme` | `text` NOT NULL | Letters highlighted for this sound (`c`, later `sh`) |
| PK | (`word_id`, `position`) | |

#### `sight_words`

| Column | Type | Notes |
| --- | --- | --- |
| `word_id` | `uuid` PK FK → `words` | |
| `list_name` | `text` NOT NULL | `dolch_preprimer` (Fry overlap noted in seed) |
| `sort_order` | `smallint` NOT NULL | |

Dolch pre-primer (40 words) is the v1 seed list: `a, and, away, big, blue, can, come, down, find, for, funny, go, help, here, I, in, is, it, jump, little, look, make, me, my, not, one, play, red, run, said, see, the, three, to, two, up, we, where, yellow, you`.

#### `learners`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `display_name` | `text` NOT NULL | First name or nickname |
| `created_at` | `timestamptz` NOT NULL | |

v1 seed: one learner row. No login for the child.

#### `practice_sessions`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `learner_id` | `uuid` FK → `learners` | |
| `activity` | `text` NOT NULL | `letter_sounds`, `cvc_blend`, `sight_words` |
| `started_at` | `timestamptz` NOT NULL | |
| `ended_at` | `timestamptz` | Null while open |

#### `attempts`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` PK | |
| `session_id` | `uuid` FK → `practice_sessions` | |
| `learner_id` | `uuid` FK → `learners` | Denormalized for simpler parent queries |
| `item_type` | `text` NOT NULL | `phoneme`, `word`, `sight_word` |
| `item_id` | `uuid` NOT NULL | Id in the matching catalog table |
| `prompt` | `text` | What was shown or played |
| `response` | `text` | What the child chose, if any |
| `correct` | `boolean` NOT NULL | |
| `latency_ms` | `integer` | Optional |
| `created_at` | `timestamptz` NOT NULL | |

`item_id` is not a single FK because it points at different tables. The service layer checks that the id exists for `item_type`. A later migration can split this into typed nullable FKs if the extra integrity is worth the complexity.

#### `progress`

| Column | Type | Notes |
| --- | --- | --- |
| `learner_id` | `uuid` FK → `learners` | |
| `item_type` | `text` NOT NULL | |
| `item_id` | `uuid` NOT NULL | |
| `attempts_count` | `integer` NOT NULL | |
| `correct_count` | `integer` NOT NULL | |
| `incorrect_count` | `integer` NOT NULL | |
| `last_attempt_at` | `timestamptz` | |
| `last_correct_at` | `timestamptz` | |
| `mastery` | `text` NOT NULL | `new`, `practicing`, `familiar`, `mixed_up` |
| PK | (`learner_id`, `item_type`, `item_id`) | |

`mixed_up` is the parent-view signal: recent misses, or confusion with a sibling item (for example `b`/`d`). The exact rule is an open question in [§10](#10-risks-and-open-questions); a simple starting rule is “incorrect on 2 of the last 3 attempts.”

### 4.3 ERD

```mermaid
erDiagram
  LEARNERS ||--o{ PRACTICE_SESSIONS : starts
  LEARNERS ||--o{ ATTEMPTS : makes
  LEARNERS ||--o{ PROGRESS : has
  PRACTICE_SESSIONS ||--o{ ATTEMPTS : contains

  LETTERS ||--o{ LETTER_PHONEMES : maps
  PHONEMES ||--o{ LETTER_PHONEMES : maps
  PHONEMES ||--o{ WORD_PHONEMES : used_in
  WORDS ||--o{ WORD_PHONEMES : spelled_as
  WORDS ||--o| SIGHT_WORDS : flagged_as

  PHONEMES {
    uuid id PK
    text ipa UK
    text audio_asset_key
  }
  LETTERS {
    uuid id PK
    char grapheme UK
    smallint sort_order
  }
  LETTER_PHONEMES {
    uuid letter_id FK
    uuid phoneme_id FK
    boolean is_primary
  }
  WORDS {
    uuid id PK
    text text UK
    text kind
    text audio_asset_key
  }
  WORD_PHONEMES {
    uuid word_id FK
    smallint position
    uuid phoneme_id FK
    text grapheme
  }
  SIGHT_WORDS {
    uuid word_id PK
    text list_name
  }
  LEARNERS {
    uuid id PK
    text display_name
  }
  PRACTICE_SESSIONS {
    uuid id PK
    uuid learner_id FK
    text activity
  }
  ATTEMPTS {
    uuid id PK
    uuid session_id FK
    uuid learner_id FK
    text item_type
    uuid item_id
    boolean correct
  }
  PROGRESS {
    uuid learner_id FK
    text item_type
    uuid item_id
    text mastery
  }
```

### 4.4 Indexing notes

Catalog tables stay small (26 letters, ~40 phonemes, tens to low hundreds of words). Primary keys and unique constraints are enough there.

Attempts and progress grow with use. Plan these indexes with the first progress queries, then confirm with `EXPLAIN ANALYZE` on seeded volume (for example 10k synthetic attempts):

| Index | Serves |
| --- | --- |
| `attempts (learner_id, created_at DESC)` | Recent history for a learner |
| `attempts (learner_id, item_type, item_id, created_at DESC)` | Last-N attempts for one sound or word (mix-up rule) |
| `attempts (session_id)` | Session replay / debug |
| `progress (learner_id, mastery)` | Parent view: “still mixed up” |
| `practice_sessions (learner_id, started_at DESC)` | Recent sessions |
| `word_phonemes (phoneme_id)` | “Words that use this sound” |
| `sight_words (list_name, sort_order)` | Ordered sight-word list |

Avoid indexing every column. Add an index when a query in the parent view or a list endpoint needs it, and keep the `EXPLAIN` output in the PR that adds it.

`progress` is updated in the same transaction as the attempt insert so the parent view does not scan the full attempts table on every load.

---

## 5. REST API outline

### 5.1 Style

- JSON over HTTPS in deployed environments; HTTP on localhost.
- Resource-oriented URLs, plural nouns.
- Version prefix: **`/v1`**. Breaking changes go to `/v2`; additive fields stay in `/v1`.
- Timestamps: ISO-8601 UTC.
- IDs: UUID strings.
- The API is the system of record. The mobile app does not talk to Postgres.

### 5.2 Resources and example endpoints

Health (unversioned, for Compose and later Cloud Run probes):

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness: process is up |
| `GET` | `/ready` | Readiness: can reach Postgres |

Catalog (read-only for the app):

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/v1/letters` | Letters with primary phoneme and audio key |
| `GET` | `/v1/letters/:id` | One letter |
| `GET` | `/v1/phonemes` | Phoneme catalog |
| `GET` | `/v1/phonemes/:id` | One phoneme |
| `GET` | `/v1/words?kind=cvc` | CVC word list |
| `GET` | `/v1/words/:id` | Word plus ordered phonemes for blending |
| `GET` | `/v1/sight-words?list=dolch_preprimer` | Sight-word list |

Learner and practice:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/v1/learners` | Learners in this household (v1: one) |
| `GET` | `/v1/learners/:id` | One learner |
| `POST` | `/v1/learners/:id/sessions` | Start a practice session `{ "activity": "letter_sounds" }` |
| `PATCH` | `/v1/sessions/:id` | End a session |
| `POST` | `/v1/sessions/:id/attempts` | Record an attempt |
| `GET` | `/v1/learners/:id/progress` | Progress rows, filter `?mastery=mixed_up` |
| `GET` | `/v1/learners/:id/progress/summary` | Parent view: counts and mixed-up items |

Example: list letters

```http
GET /v1/letters
```

```json
{
  "data": [
    {
      "id": "3f1c0a2e-6b7a-4c1d-9e2f-1a2b3c4d5e6f",
      "grapheme": "c",
      "sortOrder": 3,
      "primaryPhoneme": {
        "id": "9a8b7c6d-5e4f-3210-abcd-ef1234567890",
        "ipa": "k",
        "label": "/k/ as in cat",
        "audioAssetKey": "phonemes/k"
      }
    }
  ]
}
```

Example: record an attempt

```http
POST /v1/sessions/2c3d4e5f-6789-40ab-8cde-f12345678900/attempts
Content-Type: application/json
```

```json
{
  "itemType": "sight_word",
  "itemId": "11111111-2222-3333-4444-555555555555",
  "prompt": "the",
  "response": "the",
  "correct": true,
  "latencyMs": 1800
}
```

### 5.3 Success and error format

Success: `{ "data": ... }` for a single resource or list. Lists may add `"meta": { "count": 26 }` when useful. Pagination is unnecessary for v1 catalog sizes; add `limit` / `cursor` only if a collection can grow without bound (attempts history).

Errors use one envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request body is invalid.",
    "details": [
      { "path": "itemType", "message": "Must be phoneme, word, or sight_word." }
    ],
    "requestId": "req_01HZX..."
  }
}
```

| HTTP | `code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body, query, or params fail Zod |
| 404 | `NOT_FOUND` | Unknown id |
| 409 | `CONFLICT` | Session already ended, duplicate illegal write |
| 401 | `UNAUTHORIZED` | Later: parent routes without a valid parent session |
| 500 | `INTERNAL_ERROR` | Unexpected failure; message is generic; details stay in logs |

Every response carries `x-request-id`. The same id is written on structured logs.

### 5.4 Validation

- Zod schemas in `packages/shared` define params, query, body, and response DTOs.
- Fastify validates on the way in. Invalid input never reaches a service.
- Response schemas are added for public routes so accidental extra fields (especially anything learner-related) are not serialized.
- The mobile client parses responses with the same schemas in development; production can trust the API but still guards empty states.

### 5.5 Auth (phased)

v1 local: no child login. The API binds to localhost / LAN for development.

Before any shared or cloud deployment:

- Parent routes (`/progress`, session history) require a parent credential (PIN verified server-side, or a simple household token).
- Kid catalog reads can stay unauthenticated on a private deployment, or sit behind the same household token.
- No third-party identity provider in v1.

CORS: allow the Expo web origin in development; tighten in deployment.

---

## 6. Audio strategy

Audio quality is a product requirement. A child who hears “see” for the letter **c**, or “buh” with a heavy extra vowel, learns the wrong sound.

### 6.1 Options

| Approach | Pros | Cons |
| --- | --- | --- |
| **Pre-recorded clips** | Same sound every time; can be reviewed by a parent; works offline once bundled; timing is known, so CVC highlighting can sync to clip duration | Recording and editing work; adding a word means adding a file; need a clear license |
| **Device TTS** (`expo-speech`) | No asset pipeline; easy for parent-facing sentences | Voices differ by OS; **isolated phonemes are unreliable** (engines say letter names or add vowels); iOS silent mode can mute speech; no audio buffer for precise highlight sync |
| **Cloud TTS** | Consistent voice | Network dependency, cost, a third party receiving child-session text, licensing and privacy review |

### 6.2 Recommendation

**Primary: pre-recorded audio for every letter sound and every v1 CVC / sight word.**

**Fallback: device TTS only for whole words and parent-facing phrases**, and only when a clip is missing. Never use TTS as the source of an isolated letter sound. If a phoneme clip is missing, play nothing for that sound and log the missing key; do not invent a pronunciation.

Playback notes:

- Use `expo-av` or `expo-audio` (whichever is current at Step 6) so playback works with the iOS silent switch where the API allows it. Document the silent-mode behavior in the letter-sounds PR.
- Preload the 26 primary phoneme clips on the letter-sounds screen.
- For blending, play phoneme clips in `word_phonemes` order, highlight the matching `grapheme` while each clip plays, then play the whole-word clip.
- Keep clips short, mono, normalized loudness, and free of background noise.

### 6.3 Licensing

Ship only audio the project has the right to use:

1. **Preferred:** original recordings from a consenting adult. Keep a short note in the repo: who recorded, when, and that the clips are for this project.
2. **Acceptable:** clips with an explicit license that allows redistribution in an app (for example CC0 / public domain), with the source and license recorded next to the asset. Phase 1 may ship a CC0 letter-sound set so the MVP is usable before original recordings exist; a listening pass is still required.
3. **Do not use:** ripped clips from commercial phonics programs, YouTube, or TTS output whose terms forbid this use. Do not assume “educational” means free to redistribute.

If a clip’s license is unclear, leave the asset out and track it as missing. The UI should handle a missing clip without crashing.

Asset keys in the database (`phonemes/k`, `words/cat`) stay stable if a file is re-recorded.

---

## 7. Phased roadmap

Each step is one PR. Review happens before the next step starts.

Delivery is grouped into the phases in [§1.6](#16-delivery-phases). Phase 1 is the letter-sounds MVP. The next learning design is [DESIGN-VOWELS-CVC.md](DESIGN-VOWELS-CVC.md): vowels and consonants first, then CVC word building. Later numbered steps below still apply, but they land after the MVP unless a step is required to ship letter sounds.

```mermaid
flowchart LR
  P1["Phase 1 MVP<br/>letter sounds"] --> P2a["Phase 2a<br/>vowels and consonants"]
  P2a --> P2b["Phase 2b<br/>CVC word builder"]
  P2b --> P2c["Phase 2c<br/>sight words and progress"]
  P2c --> P3["Phase 3<br/>API + Postgres"]
  P3 --> P4["Phase 4<br/>production shape"]
```

---

### Step 0 — Project plan

This step is the plan document. Phase 1 starts after the plan is updated for MVP-first delivery.

**PR:** docs only (`docs/PLAN.md`, README intro)

**Definition of done**

- [ ] `docs/PLAN.md` covers goals, architecture, layout, data model, API, audio, roadmap, testing, standards, and risks.
- [ ] `README.md` introduces the project and links to the plan.
- [ ] No application code, `package.json`, or Dockerfiles.

> **Engineering focus — translating requirements into a design**  
> Skills: turning product requirements into a technical design and flagging gaps early.  
> Trade-offs: why Expo instead of two front ends; why local Compose before GCP; which decisions are locked vs still open (PIN auth, mastery rule, recording voice).  
> Design checks: what was deliberately left out of v1; how this design protects a child’s data.

---

### Step 1 — Monorepo, TypeScript, lint/format, test runners


Create the pnpm workspace, TypeScript project references or a shared `tsconfig.base.json`, ESLint, Prettier, and Vitest. Empty `apps/mobile`, `apps/api`, and `packages/shared` packages with a smoke test each. Pin Node and pnpm versions.

**Definition of done**

- [ ] `pnpm install` works from the repo root.
- [ ] `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, and `pnpm test` run and pass.
- [ ] `packages/shared` exports a sample type consumed by both apps (or by placeholder modules).
- [ ] README documents the commands.
- [ ] No product UI yet.

> **Engineering focus — TypeScript and repo structure**  
> Skills: TypeScript project setup, monorepo boundaries, code quality gates.  
> Trade-offs: why `shared` cannot import `api`; how pnpm isolation prevents phantom deps; what `strict` catches.  
> Design checks: how types are shared between a React Native app and a Node API; what belongs in a shared package.

---

### Step 2 — Docker Compose: Postgres and API, hot reload


Add `docker-compose.yml` with Postgres and the API. The API image is for local dev and later deploy. Source is bind-mounted; the API process reloads on change (`tsx watch` or equivalent). Postgres data lives on a named volume. Provide `.env.example` with non-secret local defaults. Expo stays on the host ([§2.4](#24-why-expo-runs-on-the-host)).

**Definition of done**

- [ ] `docker compose up --build` starts Postgres and the API.
- [ ] `GET /health` and `GET /ready` succeed; `/ready` fails if Postgres is stopped.
- [ ] Editing an API source file reloads the process without rebuilding the image.
- [ ] README explains host Expo vs Compose, and the API URLs for iOS, Android emulator, and a physical device.
- [ ] No secrets committed.

> **Engineering focus — containers**  
> Skills: containerized workloads, local parity, health checks.  
> Trade-offs: why Metro is on the host; liveness vs readiness; bind mounts vs image rebuilds; what never goes in the mobile bundle (`DATABASE_URL`).  
> Design checks: how the stack runs on a laptop; the difference between `/health` and `/ready`.

---

### Step 3 — Migrations and seed data


Add Drizzle schema, first migration for the tables in [§4](#4-initial-data-model), and a seed script: 26 letters, primary phonemes, a starter CVC list (`cat`, `dog`, `sun`, `pig`, `hat`, `map`, `sit`, `bed`, `cup`, `fox`, and similar), Dolch pre-primer sight words, and one learner. Apply migrations from Compose (API startup or a one-shot `migrate` service). Document reset: drop volume, migrate, seed.

**Definition of done**

- [ ] `migrate` against an empty database creates the schema.
- [ ] Seed is idempotent (safe to run twice).
- [ ] A documented SQL query returns letters with their primary phoneme.
- [ ] Migration files are committed SQL, reviewed in the PR.
- [ ] README explains migrate, seed, and reset.

> **Engineering focus — relational modeling**  
> Skills: PostgreSQL, migrations, seed data, keys and constraints.  
> Trade-offs: letter vs phoneme; why attempts are append-only; why `progress` is a summary table; unique constraints on `words.text` and `letters.grapheme`.  
> Design checks: how schema changes without losing data; why progress is not stored only as a JSON blob on the learner.

---

### Step 4 — Thin end-to-end slice


Prove the wiring: Expo screen lists letters from `GET /v1/letters`. Fastify route → service → Drizzle → Postgres. Shared Zod schema for the response. Kid-sized letter tiles are enough; audio can wait for Step 6. Include loading, empty, and error states.

**Definition of done**

- [ ] With Compose up and Expo running on the host, the letter list renders from the API on at least one target (web is acceptable if a simulator is unavailable; note which target was used).
- [ ] Stopping the API shows the error state, not a blank screen.
- [ ] Response shape is validated with the shared schema.
- [ ] README has the exact commands for this slice.

> **Engineering focus — React Native consuming a REST API**  
> Skills: React Native / ReactJS component structure, client data fetching, REST consumption.  
> Trade-offs: loading / error / success states; why the screen does not know SQL; Expo web as the same components.  
> Design checks: what happens when this screen mounts; how API failure is handled on a child-facing screen.

---

### Step 5 — Tests and GitHub Actions CI


Add the test pyramid base and CI.

| Layer | What Step 5 adds |
| --- | --- |
| Unit | Shared Zod schemas; one API service with the repository mocked |
| API integration | Fastify inject + **real Postgres** (Compose service in CI): health, list letters, validation error shape |
| Component | Letter list screen: loading, success, error (Testing Library) |
| E2E | Document the Maestro approach and add one placeholder flow *or* a short `docs/e2e.md`; full device E2E can land with the first kid feature if CI emulators are not ready |

GitHub Actions on pull request and `main`:

1. Install with pnpm (cached).
2. Lint, format check, typecheck.
3. Unit tests.
4. Integration tests against Postgres.
5. Build the API Docker image.

**Definition of done**

- [ ] CI workflow is in the repo and green on the PR.
- [ ] Integration tests use a real Postgres, not a mock of SQL.
- [ ] A failing test fails the workflow.
- [ ] README badge or a short “CI” section lists the workflow checks.
- [ ] Branch protection can require the workflow (enable in GitHub settings when ready).

> **Engineering focus — automated tests and CI/CD**  
> Skills: test suites, CI pipelines, containers in CI.  
> Trade-offs: unit vs integration vs E2E; why API tests hit real Postgres; what CI must do before merge.  
> Design checks: what is tested at each layer; how integration tests stay independent of a developer’s local database.

---

### Step 6 — Letter sounds (Phase 1 MVP)

**Suggested issue title:** Letter sounds: tap a letter, hear its sound

This is the MVP. It ships as a local Expo app with bundled letter data and sound clips. API, database, and Docker are not required for this step.

**User story:** As a kindergarten child, I tap a big letter and hear its sound, so I can learn that letters stand for sounds.

**Acceptance criteria**

- [ ] Letter grid shows all 26 letters with large tap targets.
- [ ] Tap plays the **primary phoneme** clip, not the letter name.
- [ ] Missing clip does not crash; the tile still highlights; the miss is logged.
- [ ] TTS is not used for isolated letter sounds.
- [ ] Optional: a second tap or a parent toggle can play the letter name *after* the sound, clearly labeled for the parent.
- [ ] Works on the targets used in Step 4 (at least web plus one mobile target when available).
- [ ] Component tests cover tap → play request (audio module mocked).

> **Engineering focus — React Native UI and device APIs**  
> Skills: component architecture, touch targets, audio APIs, platform differences (silent mode).  
> Trade-offs: why recorded phonemes beat TTS; accessibility labels on tiles; keeping the screen audio-first.  
> Design checks: how iOS silent mode is handled; how audio is tested without asserting on a speaker.

---

### Step 6b — Vowels and consonants

**Suggested issue title:** Teach vowels and consonants before word building

Design: [DESIGN-VOWELS-CVC.md](DESIGN-VOWELS-CVC.md#feature-1--introducing-vowels-and-consonants).

**User story:** As a child, I learn that some letters are vowels and some are consonants, so I can later see the vowel in the middle of a short word.

This step comes before CVC blending. It stays in the local Expo app.

---

### Step 7 — CVC blending

**Suggested issue title:** Blend CVC words with sounds highlighting in order

Design: [DESIGN-VOWELS-CVC.md](DESIGN-VOWELS-CVC.md#feature-2--cvc-word-builder).

**User story:** As a child, I see a word like **sat**, hear `/s/` `/a/` `/t/` while each letter highlights, then hear “sat,” so I can connect sounds to a spoken word. After a guided `sat` → `mat` swap, I can change each slot: consonants on the sides, a vowel in the middle.

**Acceptance criteria**

- [ ] Guided mode starts with `sat`, then a guided swap to `mat`.
- [ ] In free mode, tapping a slot opens a picker of that slot’s allowed letters.
- [ ] Slot 1 and slot 3 accept allowed consonants; slot 2 accepts only vowels.
- [ ] The active grapheme is highlighted while its clip plays.
- [ ] After the last sound, curated real words play a whole-word clip or TTS fallback; nonsense words use sound-by-sound blending; blocked strings are not celebrated.
- [ ] A completed blend records a local attempt. API and database work stay deferred.
- [ ] Unit tests cover slot rules and real / nonsense / blocked classification.

> **Engineering focus — API design and UI state**  
> Skills: nested REST payloads, sequencing async audio, client state.  
> Trade-offs: why phoneme order lives in the database; how highlight timing follows clip end events; canceling playback on unmount.  
> Design checks: how the highlight stays in sync with audio; what state stays on the client vs the server.

---

### Step 8 — Sight-word game

**Suggested issue title:** Sight-word practice game with stars

**User story:** As a child, I play a short game with words like **the**, **and**, and **is**, and I earn stars, so practice feels light rather than like a test.

**Acceptance criteria**

- [ ] Game uses the seeded Dolch pre-primer list from the API.
- [ ] Prompt is audio-first (hear the word, tap the matching card among a small set, e.g. 3).
- [ ] Correct answer awards a star; incorrect answer plays a gentle retry cue, with no harsh fail state.
- [ ] Session length is short (for example 5–8 words) and configurable in one place.
- [ ] Stars are session-local in the UI; correctness is stored as attempts.
- [ ] No ads, timers that punish, or public scores.

> **Engineering focus — product state and kid UX**  
> Skills: React state management, list rendering, simple game loop.  
> Trade-offs: why the distractor set is small; how attempts are posted without blocking the star animation; keeping the game free of reading instructions.  
> Design checks: how game state is managed; what happens if the attempt POST fails after a correct tap.

---

### Step 9 — Progress tracking

**Suggested issue title:** Record attempts and update per-item progress

**User story:** As a parent, I want each practice tap or answer saved, so the app can tell which sounds and words are solid and which are not.

**Acceptance criteria**

- [ ] Letter, blend, and sight-word flows write attempts through the API.
- [ ] Inserting an attempt updates `progress` in the same transaction.
- [ ] Mastery rule is implemented as documented (start with the “2 of last 3” rule unless §10 is resolved differently).
- [ ] Integration test: three attempts produce the expected `progress` row.
- [ ] `EXPLAIN ANALYZE` for “last attempts for this item” is captured in the PR, with the index used.

> **Engineering focus — writes, transactions, query tuning**  
> Skills: REST writes, PostgreSQL transactions, indexes, `EXPLAIN`.  
> Trade-offs: why progress is updated transactionally; which index serves last-N attempts; how progress can be rebuilt from attempts.  
> Design checks: how the summary table stays consistent; a query that was tuned, with the plan before and after.

---

### Step 10 — Parent view

**Suggested issue title:** Parent view of mixed-up sounds and words

**User story:** As a caregiver, I open a simple view and see which sounds and words the learner still mixes up, so I know what to practice next.

**Acceptance criteria**

- [ ] Parent view lists items with `mastery = mixed_up`, grouped by activity.
- [ ] Each row shows attempts, correct count, and last practiced time.
- [ ] A simple gate (PIN or equivalent) keeps the child from treating this as a kid screen. PIN is not stored in plaintext.
- [ ] Empty state: “Nothing mixed up yet” when the list is empty.
- [ ] No third-party charts SDK required; a clear list is enough.
- [ ] Parent view is usable on Expo web and on a phone.

> **Engineering focus — ReactJS / Expo web and secure basics**  
> Skills: React component architecture, web target from the same codebase, basic authz for parent data.  
> Trade-offs: same components on web and native; why parent data is gated; hashing the PIN; least data on screen.  
> Design checks: how UI is shared between native and web; how a child is kept off the parent screen.

---

### Later phase — production shape

These steps start after the local product loop works. Each is still one PR (or a short series if a PR would be too large to review).

#### Step 11 — Observability

Structured JSON logs (Pino) with `requestId`, route, status, and latency. Basic metrics (request count, error count, latency histogram). OpenTelemetry tracing on the API, exported locally first. No child PII in logs (no display name on every line; ids only).

**Definition of done:** a failed request can be followed from `x-request-id` to the log line; a dashboard or local trace view shows one request across handler and database.

> **Engineering focus — observability**  
> Skills: production-grade logs, metrics, and traces.  
> Trade-offs: logs vs metrics vs traces; correlation ids; what is refused in logs for a child user.  
> Design checks: how a failed letter-list request is debugged from the request id.

#### Step 12 — Security hardening and threat model

Write a short threat model (STRIDE or similar): assets (learner progress, parent PIN), actors (child, parent, someone on the LAN, a future internet client), and mitigations. Add Helmet-equivalent headers, rate limits on write routes, dependency audit in CI, secret scanning already on GitHub, and a parent-auth check on progress routes.

**Definition of done:** threat model in `docs/THREAT_MODEL.md`; CI fails on high-severity dependency advisories that have a fix; progress routes reject unauthenticated calls in non-dev config.

> **Engineering focus — secure development / DevSecOps**  
> Skills: threat modeling, fail-closed validation, secret handling.  
> Trade-offs: threats specific to a child’s data; fail-closed validation; secrets only in the API environment.  
> Design checks: what belongs in the threat model; how secrets are handled in containers.

#### Step 13 — GCP Cloud Run with Terraform

Provision Artifact Registry, Cloud Run (API), Cloud SQL (Postgres), and Secret Manager with Terraform. Deploy the same API image built in CI. Expo clients point at the Cloud Run URL. Local Compose remains the default development path.

**Definition of done:** `terraform apply` in a documented GCP project brings up the API; `/ready` is green; README has deploy and rollback notes; no secrets in git.

> **Engineering focus — GCP, containers, Terraform**  
> Skills: cloud deploy, container images, infrastructure as code.  
> Trade-offs: why Cloud Run before GKE; how the image built in CI is the image that runs; least-privilege service account.  
> Design checks: how this API is deployed to GCP; what Terraform owns vs what CI owns.

#### Step 14 — Pub/Sub practice-attempt events

On each recorded attempt, the API publishes an event (`attempt.recorded`) to Pub/Sub. A small subscriber updates analytics or an export without slowing the kid-facing write. Locally, use the Pub/Sub emulator.

**Definition of done:** attempt POST still succeeds if the subscriber is down (publish failure is logged and retried or written to an outbox — pick one and document it); emulator-based test covers publish.

> **Engineering focus — messaging**  
> Skills: event publishing, asynchronous consumers, local emulators.  
> Trade-offs: why the request path should not wait on analytics; at-least-once delivery and idempotent consumers; Pub/Sub vs Kafka for this scale.  
> Design checks: when a broker is justified; how double-counting an attempt is avoided.

#### Step 15 — Optional Kubernetes

Only if there is a reason to run more than Cloud Run (for example a long-lived subscriber plus the API, or hands-on practice with GKE). Manifests or a Helm chart for API + subscriber; still Postgres on Cloud SQL.

**Definition of done:** documented apply path to a cluster; health probes match `/health` and `/ready`.

> **Engineering focus — Kubernetes (optional)**  
> Skills: cluster deploys, probes, config, and secrets.  
> Trade-offs: when Cloud Run is enough; probes, config, and secrets in a cluster.  
> Design checks: why GKE would be chosen over Cloud Run for this app.

#### Step 16 — App distribution (EAS / TestFlight)

EAS Build for iOS and Android internal distribution. TestFlight for the household. Privacy nutrition labels / Play data-safety form filled to match the actual data collected (progress, display name). No tracking.

**Definition of done:** a build installs on a family device and talks to the deployed API; store forms match the threat model.

> **Engineering focus — shipping a React Native app**  
> Skills: native builds, environment-specific config, store distribution.  
> Trade-offs: Expo Go vs a development build vs a store build; environment-specific API URLs.  
> Design checks: how a React Native build reaches a tester’s phone.

---

## 8. Testing strategy

### 8.1 Pyramid

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest | Zod schemas, mastery rule, pure helpers, services with fake repositories |
| API integration | Vitest + Fastify `inject` + real Postgres | Routes, validation errors, transactions, seed assumptions |
| Component | React Native Testing Library | Screens: loading, success, error, tap targets calling the right handler |
| E2E | Maestro | A few kid journeys on a simulator once flows are stable |

Do not mock Postgres in integration tests. Do mock audio playback in component tests.

### 8.2 What “good” looks like per feature PR

- New API behavior has an integration test.
- New kid screen has a component test for the main path and the error path.
- Bug fixes add a regression test when the bug is logic or API behavior.
- CI stays required: lint, typecheck, unit, integration, API image build.

### 8.3 E2E approach

Maestro drives the installed app through the accessibility tree. Prefer `testID` selectors over visible text. First flows (when added):

1. Open letter list, see a letter tile.
2. Open parent view gate (later).

E2E on every PR is optional until device CI is reliable. Document how to run Maestro locally in the PR that adds the first flow.

### 8.4 Manual checks for kid UX

Automation will not catch “the sound is wrong” or “the tile is too small.” Each feature PR includes a short manual checklist: tap target size, audio correctness, and a parent listening pass on the clips used.

---

## 9. Coding standards, branching, and definition of done

### 9.1 Coding standards

- TypeScript `strict` in every package.
- No `any` unless a PR explains why and narrows immediately.
- API: routes stay thin; services own rules; repositories own SQL.
- Shared package: types and Zod only. No Fastify, no React, no Drizzle.
- Naming: `camelCase` in TypeScript JSON; `snake_case` in SQL.
- Errors: throw typed domain errors; the Fastify error handler maps them to the envelope in [§5.3](#53-success-and-error-format).
- Logs: structured, with `requestId`; never log PINs, tokens, or raw authorization headers.
- Formatting: Prettier. Linting: ESLint. Both run in CI.
- Comments explain *why*, not *what*.

### 9.2 Branching and pull requests

- `main` is the stable branch. Direct pushes to `main` stop once CI exists.
- One step (or one feature slice) per branch and PR.
- Branch names: short and descriptive (`step-2-compose`, `feature/letter-sounds`).
- PR description: what changed, how to verify, definition-of-done checklist, engineering notes if useful.
- Review before merge. The next step waits for that review.
- Prefer squash merge so `main` stays one commit per step, unless a step truly needs multiple commits preserved.

### 9.3 Definition of done (every PR)

A PR is done when all of the following are true:

1. The step’s own checklist is complete.
2. Lint, typecheck, and tests pass locally and in CI (once CI exists).
3. README or `docs/` is updated if commands or behavior changed.
4. No secrets, credentials, or child PII fixtures beyond a fake display name.
5. The reviewer can run the verification steps from the PR description.
6. Scope matches the step. Follow-on work is a new issue, not a silent extra.

---

## 10. Risks and open questions

### 10.1 Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| TTS or a bad recording teaches the wrong letter sound | Child learns incorrect phonics | Recorded phonemes only; parent listening pass; no TTS fallback for isolated sounds |
| Audio licensing is unclear | Cannot ship or share the repo publicly with those assets | Record original clips or use clearly licensed audio; keep a license note |
| Expo in Docker wastes time on Metro networking | Slow local loop | Metro on the host; Compose for API + Postgres only |
| pnpm isolated installs break a native module | Mobile build fails | Stay on Expo SDK 54+; hoist only if a specific module requires it |
| Scope grows into a full literacy curriculum | Plan stalls | v1 is 26 sounds, a short CVC list, and pre-primer sight words |
| Child data on a public API | Privacy harm | Local/LAN first; parent gate and HTTPS before any cloud URL; no third-party trackers |
| Progress summary drifts from attempts | Parent view lies | Same-transaction updates; a rebuild script from attempts |
| Tooling work crowds out a usable app | The learner cannot use the app | Feature steps stay product-first; infrastructure work attaches to real PRs |
| iOS silent mode mutes speech | Child hears nothing | Prefer media playback APIs for clips; document TTS limits |
| Android emulator cannot reach `localhost` | “API is down” false alarm | Document `10.0.2.2` and LAN IP in README from Step 2 |

### 10.2 Open questions

Resolve these in the PR that first needs the answer. Defaults are listed so work is not blocked.

1. **Mastery rule.** Default: `mixed_up` if 2 of the last 3 attempts are incorrect; `familiar` after 3 correct in a row; otherwise `practicing`. Confirm with how the parent actually wants to use the view.
2. **Letter name vs letter sound.** Default: tap plays the sound only. Should a parent setting allow “name, then sound”?
3. **Who records audio?** Default: a clearly licensed clip set. Alternative: original recordings.
4. **Vowel pronunciation.** Default: US English short vowels, matching the Phase 1 clip set. Seed IPA labels accordingly.
5. **Parent gate.** Default: 4-digit PIN hashed on the API, entered on the parent view. Alternative: device biometrics only (weaker if the child uses the same device).
6. **Attempt on listen-only letter taps.** Default: a letter-sound tap is practice, recorded as an attempt with `correct = true` meaning “played,” until a listen-and-choose mode exists. Revisit in Step 6.
7. **Sight-word list.** Default: Dolch pre-primer (40). Add Fry pre-primer overlap notes in seed; do not merge lists until the parent asks.
8. **Offline use.** Default: v1 needs the API for catalog and progress. Bundled audio still plays if a clip is local. Full offline catalog is later.
9. **Second learner.** Default: schema supports it; UI assumes one child until needed.
10. **Public GitHub repo.** The repo is public. Do not commit private recordings; keep personal clips out of git or use a private asset store later.
11. **Cloud region.** Default when deploying: a GCP region close to the intended users. Confirm at Step 13.
12. **Analytics events.** Default: no third-party analytics ever. First-party Pub/Sub events in Step 14 stay inside the GCP project.
13. **Vowels, consonants, and CVC.** Defaults and open questions are in [DESIGN-VOWELS-CVC.md](DESIGN-VOWELS-CVC.md#open-questions). Free CVC mode lets the child change each slot, with a curated real-word list and a blocklist.

---

## Appendix A — Local command sketch (filled in as steps land)

These commands become real in the scaffolding PRs. They are listed here so the plan stays operational.

```bash
# Step 1+
pnpm install
pnpm lint && pnpm typecheck && pnpm test

# Step 2+
docker compose up --build
# API: http://localhost:<port>/health

# Step 3+
docker compose run --rm api pnpm migrate
docker compose run --rm api pnpm seed

# Step 4+
pnpm --filter mobile start
# set EXPO_PUBLIC_API_URL for the target device
```

## Appendix B — Engineering practice map

| Practice | Where this project exercises it |
| --- | --- |
| TypeScript | Entire monorepo, strict mode |
| React Native and ReactJS, components, state | Expo app, Expo web parent view, TanStack Query + session state |
| Node.js / TypeScript REST, service-oriented design | Fastify API, routes / services / repositories |
| Relational DB and query tuning | PostgreSQL, indexes, `EXPLAIN ANALYZE` on progress queries |
| GCP and containers | Compose now; Cloud Run + Cloud SQL later |
| Automated tests | Vitest, Testing Library, integration vs real Postgres, Maestro |
| CI/CD | GitHub Actions from Step 5; deploy pipeline in the later phase |
| Observability | Pino, request ids, metrics, tracing in Step 11 |
| Secure development | Validation, threat model, PIN hashing, no trackers |
| Kubernetes (optional) | Optional Step 15 |
| Terraform | Step 13 |
| Kafka / Pub/Sub | Pub/Sub in Step 14 |
| Threat modeling / DevSecOps | Step 12 |

## Appendix C — Seed CVC starter list (suggested)

Short-vowel words for Step 3 / Step 7, easy to record:  
`cat, hat, map, sat, pig, sit, dog, fox, sun, cup, bed, red, hen, bus, bug`.

Adjust after the first recording session if a word is hard to blend cleanly.
