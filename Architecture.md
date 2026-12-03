# Architecture

## Flow
```
GitHub pull_request webhook
  → FastAPI /webhook (raw HMAC, size, allowlist, known install, rate limit)
  → persist delivery (unique X-GitHub-Delivery) → 200 → ARQ
  → lock PR → skip draft/bot/closed/skip-review/fork(default)
  → App JWT → installation token (not stored)
  → fetch diff/files/meta (allowlisted host) → filter → redact
  → (P6) sandbox Bandit/Semgrep + Tree-sitter context
  → Provider.detect (LLM_PROVIDER / LLM_MODEL)
  → Pydantic validate → postprocess (added-line + quote, cap 10)
  → (P6) Provider.verify (stronger model via env)
  → check head SHA still current → ONE review event=COMMENT
  → persist Review/Finding → dashboard API (auth-scoped)
```
P1: `diff file → same pipeline → stdout` (`fake` provider).

## Components
| Piece | Phase |
| parser/filter/redact/Provider/schema/post/CLI/evals | 1 |
| webhook, GitHub client, summary+inline | 2–3 |
| ARQ, locks, budget, debounce | 4 |
| Postgres, dashboard API | 5 |
| sandbox, tree-sitter, verify | 6 |
| bench harness | 7 |
| `.reviewradar.yml`, Docker, GHA | 8 |
| Next.js dashboard | 5–8 |

## Repo map
- `backend/src/reviewradar/` config, diff, llm, review, security, github, worker, db, api, sandbox, cli
- `backend/tests/` `samples/` `evals/`
- `frontend/` Next.js 15 App Router: `src/lib/api.ts` (zod + seed), `(app)` shell (overview/reviews/repos/settings), public landing (`src/app/page.tsx` + `components/landing` + `components/magicui`), login
- Dashboard API: `GET /health`, `GET /ready`, `GET /api/installations`, `GET/PATCH /api/repos`, `GET/PUT /api/repos/{id}/settings`, `GET /api/reviews` (paginated), `GET /api/reviews/{id}`, `POST /api/findings/{id}/feedback`, `GET /api/stats`, `POST /api/installations/{id}/purge`. Next.js BFF: `/api/backend/*`.
- `docker-compose.yml` Postgres 16 + Redis 7

## Finding
`file`, `line`, `severity` (critical|warning|suggestion), `category` (bug|security|performance|maintainability), `title`, `explanation`, `suggested_fix`, `confidence` 0–1, `evidence_quote`. Must be an **added** line; quote must appear on that line.

## Data
`users`, `installations`, `repositories`, `pull_requests`, `reviews`, `findings`, `repo_config`, `webhook_deliveries`. Every row has `installation_id`. Dashboard queries re-verify GitHub access (short cache).

## Stack / LLM
Fixed stack in `AGENTS.md`. Dev: Gemini Flash free tier; Groq Llama fallback; `fake` canned/heuristic for tests. Verify: `LLM_VERIFY_MODEL`. Final default from P7 table.
