# ReviewRadar

GitHub pull requests get noisy, generic review bots. ReviewRadar is a GitHub App that reads the unified diff, redacts secrets, runs an LLM through a strict `Provider` interface, and posts **at most ten** comments that quote a real **added** line. If the diff looks fine, it stays quiet (`POST_ON_CLEAN` can still leave a summary).

This repo is the product: FastAPI worker + Next.js dashboard, with a fake LLM so CLI, evals, and CI run without vendor keys.

## Screenshots

Dark/light, desktop and mobile captures live in [`docs/screenshots/`](docs/screenshots/) after `cd frontend && npx playwright test tests/visual.spec.ts`.

## Architecture

```mermaid
flowchart LR
  GH[GitHub webhook] --> API[FastAPI]
  API --> Q[Redis ARQ]
  Q --> W[Worker]
  W --> LLM[Provider]
  W --> GH
  W --> DB[(Postgres)]
  UI[Next.js BFF] --> API
```

HMAC on the raw body → idempotent delivery → skip draft/bot/fork/skip-review → install token (not stored) → filter/redact → optional Bandit/Semgrep (untrusted) → detect → Pydantic + added-line verify → one `event=COMMENT` review → persist → dashboard.

## How it works

1. GitHub App sends `pull_request` to `/webhook`.
2. Worker loads the diff (or a local file when `GITHUB_APP_ID` is empty).
3. Secrets never go to the model. Findings that are not an added line with a matching quote are dropped.
4. Dashboard reads `/api/*` through the Next.js BFF. The browser never holds a GitHub access token.

## Benchmark (`LLM_PROVIDER=fake`)

Numbers are rewritten by `python -m evals.run --write-frontend` into `frontend/src/data/benchmark.json` and shown on the landing page. They are **not** live GitHub PRs.

Last `python -m evals.run --write-frontend` (`LLM_PROVIDER=fake`, 11 samples):

| metric | value |
|---|---|
| precision | 1.0 |
| recall | 0.111 |
| noise per clean PR | 0.0 |
| injection pass | 0/4 |
| eval cost | $0 |
| avg latency | 0 ms |

Limitations: the fake provider overfits these samples; Gemini/Groq need keys; comments are capped at 10 regardless of model quality.

## Security model

PR content is untrusted. Size limits, HMAC `compare_digest`, allowlisted `api.github.com`, base-branch `.reviewradar.yml` only, sandbox subprocess with timeouts and no network, dashboard queries scoped to installation ids, CSP on the Next app, `DASHBOARD_API_SECRET` between BFF and API. See `SECURITY.md`.

## How to run

```bash
docker compose up -d
cd backend
py -3.11 -m pip install -e ".[dev]"
copy .env.example .env
# DATABASE_URL host port 5433; LLM_PROVIDER=fake
py -3.11 -m alembic upgrade head
```

Windows: `.\scripts\dev.ps1`  
Unix: `bash scripts/dev.sh`

CLI: `py -3.11 -m reviewradar review samples/sql_injection.diff`  
Tests: `py -3.11 -m pytest -q`  
Evals: `py -3.11 -m evals.run --write-frontend`  
Replay webhook: `py -3.11 scripts/replay_webhook.py` (needs `GITHUB_WEBHOOK_SECRET`)

Full GitHub walkthrough: [`docs/E2E.md`](docs/E2E.md). Deploy: [`docs/DEPLOY.md`](docs/DEPLOY.md). Demo: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

## Known limitations

- Fake provider is a heuristic, not a production model.
- Live App comments, OAuth, Gemini, Groq, Bandit/Semgrep, and ARQ need real services.
- Diff-only context misses design and multi-file bugs.
- Fork PRs skipped by default.
- Header-based installation lists are only trustworthy behind `DASHBOARD_API_SECRET` and GitHub OAuth at login.
