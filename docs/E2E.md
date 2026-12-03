# End-to-end: GitHub App → comment → dashboard

You need Docker (Postgres + Redis), Python 3.11, Node 20, and a GitHub account that can install GitHub Apps on a test repo.

## 1. Infrastructure

```bash
docker compose up -d
cd backend
py -3.11 -m pip install -e ".[dev]"
copy .env.example .env
```

Set `DATABASE_URL` to Postgres on **host port 5433**:

`DATABASE_URL=postgresql+psycopg://reviewradar:CHANGE_ME@localhost:5433/reviewradar`

Keep `LLM_PROVIDER=fake` until you add model keys.

```bash
py -3.11 -m alembic upgrade head
```

## 2. Register the GitHub App

1. GitHub → Settings → Developer settings → GitHub Apps → New.
2. Webhook URL: a public HTTPS URL that forwards to `http://localhost:8000/webhook`.
   - [smee.io](https://smee.io): create a channel, run `npx smee -u <smee-url> -t http://localhost:8000/webhook`.
   - or ngrok: `ngrok http 8000`, webhook `https://<ngrok>/webhook`.
3. Webhook secret: generate a long random string; put it in `GITHUB_WEBHOOK_SECRET` (name the variable; never paste the value into tickets).
4. Permissions:
   - Repository contents: **Read**
   - Pull requests: **Read and write**
   - Metadata: **Read**
5. Events: **Pull request**, **Installation**, **Installation repositories**.
6. Download the private key. Save it outside git. Set `GITHUB_APP_PRIVATE_KEY_PATH` to that file.
7. Copy the App ID into `GITHUB_APP_ID`.
8. Optional: enable the App as an OAuth App. Callback `http://localhost:3000/api/auth/callback/github`. Put client id/secret in frontend `GITHUB_OAUTH_ID` / `GITHUB_OAUTH_SECRET`.

## 3. Environment checklist

**backend/.env**

| Variable | Role |
|---|---|
| `LLM_PROVIDER` | `fake` (no keys) or `gemini` / `groq` |
| `LLM_MODEL` | model id for the chosen provider |
| `GEMINI_API_KEY` | only if provider is gemini |
| `GROQ_API_KEY` | only if provider is groq |
| `GITHUB_APP_ID` | GitHub App id |
| `GITHUB_APP_PRIVATE_KEY_PATH` | path to the `.pem` |
| `GITHUB_WEBHOOK_SECRET` | webhook HMAC secret |
| `GITHUB_API_BASE` | must stay `https://api.github.com` |
| `DATABASE_URL` | Postgres URL (`postgresql+psycopg://…`) |
| `REDIS_URL` | `redis://localhost:6379/0` |
| `DASHBOARD_API_SECRET` | shared with the Next.js BFF |
| `FRONTEND_ORIGIN` | `http://localhost:3000` |
| `POST_ON_CLEAN` | `true` to comment even with zero findings |

**frontend/.env**

| Variable | Role |
|---|---|
| `NEXTAUTH_URL` | `http://localhost:3000` |
| `NEXTAUTH_SECRET` / `AUTH_SECRET` | Auth.js secret |
| `GITHUB_OAUTH_ID` | OAuth client id |
| `GITHUB_OAUTH_SECRET` | OAuth client secret |
| `API_BASE_URL` | `http://localhost:8000` (server only) |
| `NEXT_PUBLIC_USE_SEED` | `false` for live data |
| `NEXT_PUBLIC_GITHUB_APP_INSTALL_URL` | GitHub App install URL |
| `DASHBOARD_API_SECRET` | same as backend |
| `DASHBOARD_INSTALLATION_IDS` | fallback if `/user/installations` is empty |

Do not set `NEXT_PUBLIC_API_BASE_URL` to a secret. The browser talks to `/api/backend/*` on the Next.js origin.

## 4. Run the stack

```powershell
.\scripts\dev.ps1
```

or manually: uvicorn `:8000`, `arq reviewradar.worker.jobs.WorkerSettings`, `npm run dev`.

Install the App on a **test** repository. Open a PR that adds a planted bug (copy `backend/samples/sql_injection.diff`). Confirm:

1. GitHub shows one COMMENT review (unless `POST_ON_CLEAN=false` and the pipeline was silent).
2. Dashboard **Reviews** lists that PR after GitHub OAuth.

## 5. Replay without GitHub

Leave `GITHUB_APP_ID` empty, `LLM_PROVIDER=fake`, `SYNC_WEBHOOK=true` (optional, waits for the job).

```powershell
$env:GITHUB_WEBHOOK_SECRET = "<same as backend>"
py -3.11 scripts/replay_webhook.py
```

The job reads `backend/samples/sql_injection.diff` (or `LOCAL_DIFF_PATH`) and stores a review. It does **not** call GitHub.

## 6. Automated checks

```bash
cd backend && py -3.11 -m pytest -q
cd frontend && npm run test:e2e:live
```

Live Playwright starts uvicorn with sqlite + fake LLM, POSTs the saved webhook, then asserts the review appears on `/reviews`.
