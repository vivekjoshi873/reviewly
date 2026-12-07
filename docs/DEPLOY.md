# Deploy

## Frontend (Vercel)

Root directory: `frontend`. Build `npm run build`, output Next.js.

| Variable | Required |
|---|---|
| `NEXTAUTH_URL` | `https://<your-app>.vercel.app` |
| `NEXTAUTH_SECRET` / `AUTH_SECRET` | yes |
| `GITHUB_OAUTH_ID` | yes |
| `GITHUB_OAUTH_SECRET` | yes |
| `API_BASE_URL` | backend origin, e.g. `https://api.example.com` |
| `DASHBOARD_API_SECRET` | same string as the API |
| `NEXT_PUBLIC_USE_SEED` | `false` |
| `NEXT_PUBLIC_GITHUB_APP_INSTALL_URL` | GitHub App install URL |
| `DASHBOARD_INSTALLATION_IDS` | optional fallback |

Do not put `GEMINI_API_KEY`, webhook secrets, or the App private key in Vercel unless this project hosts the API (it should not).

GitHub OAuth callback: `https://<frontend>/api/auth/callback/github`.

GitHub App Setup URL: `https://<frontend>/installed`. Enable redirect on update so choosing repositories returns to the dashboard login.

## Backend + worker + Postgres + Redis (Railway or Render)

Run **two** processes from `backend/Dockerfile`:

- API: `uvicorn reviewradar.api.main:app --host 0.0.0.0 --port $PORT`
- Worker: `arq reviewradar.worker.jobs.WorkerSettings`

Add Postgres 16 and Redis 7 as managed services.

### API env

| Variable | Required |
|---|---|
| `DATABASE_URL` | `postgresql+psycopg://…` |
| `REDIS_URL` | Redis URL |
| `GITHUB_APP_ID` | yes |
| `GITHUB_APP_PRIVATE_KEY_PATH` | path or mount the PEM |
| `GITHUB_WEBHOOK_SECRET` | yes |
| `GITHUB_API_BASE` | `https://api.github.com` |
| `DASHBOARD_API_SECRET` | yes |
| `FRONTEND_ORIGIN` | Vercel origin (comma-separated if preview URLs) |
| `LLM_PROVIDER` | `gemini` or `groq` |
| `LLM_MODEL` | model id |
| `GEMINI_API_KEY` or `GROQ_API_KEY` | matching provider |
| `LLM_VERIFY_PROVIDER` / `LLM_VERIFY_MODEL` | optional stronger verify |
| `DAILY_BUDGET_USD` / `GLOBAL_BUDGET_USD` | budgets |
| `SENTRY_DSN` | optional |
| `KILL_SWITCH` | `false` |
| `POST_ON_CLEAN` | your choice |
| `REVIEW_FORKS` | default `false` |

### Worker env

Same as API (`DATABASE_URL`, `REDIS_URL`, GitHub App, LLM keys, budgets). Worker does not serve HTTP.

Webhook URL on the GitHub App: `https://<api-host>/webhook`.

Health: `GET /health`. Readiness: `GET /ready` (needs Postgres).
