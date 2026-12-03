# Task.md

## Current State
Public landing rebuilt (dashboard routes unchanged). Auth still required for /overview. Magic UI-style components live in `frontend/src/components/magicui/`. Benchmark section reads `frontend/src/data/benchmark.json`. Playwright landing shots in `frontend/docs/screenshots/landing/`.

### Dashboard data (after Step 2)

| Page | Data source |
| Landing | `frontend/src/data/benchmark.json` from `evals.run --write-frontend` |
| Login | Auth.js GitHub OAuth |
| Overview | `GET /api/stats` + `GET /api/reviews` (seed if `NEXT_PUBLIC_USE_SEED=true`) |
| Reviews | `GET /api/reviews` |
| Review detail | `GET /api/reviews/{id}`; feedback `POST /api/findings/{id}/feedback` via BFF |
| Repos | `GET /api/repos`; enable `PATCH /api/repos/{id}` via BFF |
| Settings | `GET/PUT /api/repos/{id}/settings`; purge `POST /api/installations/{id}/purge` via BFF |

### Backend routes
**Used:** `/health`, `/ready`, `/webhook`, `/api/installations`, `/api/repos`, `/api/reviews`, `/api/reviews/{id}`, `/api/findings/{id}/feedback`, `/api/stats`, `/api/repos/{id}/settings`, `/api/installations/{id}/purge`.

## Phase 1–8 + Frontend
- [x] As previously completed.

## Finish (this run)
- [x] Step 1 audit
- [x] Step 2 connect dashboard
- [x] Step 3 E2E local (docs, replay script, Playwright live spec)
- [x] Step 4 eval JSON
- [x] Step 5 production docs/CI/Docker
- [x] Step 6 polish docs (screenshots via Playwright visual spec)
- [x] Public landing marketing rebuild (Magic UI copies, eval JSON only, dashboard pages untouched)
