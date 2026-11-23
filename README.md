# ReviewRadar

AI code reviewer: a GitHub App receives pull request webhooks, a worker reviews the diff with an LLM, and one COMMENT review is posted (inline + summary). A Next.js dashboard shows history, findings, cost and latency.

Precision over recall. Max 10 comments. Quiet when the diff is fine.

```mermaid
flowchart LR
  GH[GitHub webhook] --> API[FastAPI]
  API --> Q[Redis ARQ]
  Q --> W[Worker]
  W --> LLM[Provider]
  W --> GH
  W --> DB[(Postgres)]
  UI[Next.js] --> API
```

## How to run

```bash
docker compose up -d
cd backend
py -3.11 -m pip install -e ".[dev]"
copy .env.example .env   # keep LLM_PROVIDER=fake until you add keys
py -3.11 -m alembic upgrade head   # needs Postgres; tests use sqlite
py -3.11 -m uvicorn reviewradar.api.main:app --reload --port 8000
py -3.11 -m arq reviewradar.worker.jobs.WorkerSettings
cd ../frontend
copy .env.example .env
npm install
npm run dev
```

CLI: `cd backend && py -3.11 -m reviewradar review samples/sql_injection.diff`

Tests: `cd backend && py -3.11 -m pytest -q`

Evals: `cd backend && py -3.11 -m evals.run`

Experiments: `cd backend && py -3.11 evals/experiment.py`

## GitHub App

Permissions: `contents:read`, `pull_requests:write`, `metadata:read`.

Events: `pull_request` (opened, reopened, synchronize, ready_for_review), `installation`, `installation_repositories`.

Webhook URL: `https://<host>/webhook`. Set `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY_PATH`, `GITHUB_WEBHOOK_SECRET`.

OAuth app (dashboard): `GITHUB_OAUTH_ID`, `GITHUB_OAUTH_SECRET`, `NEXTAUTH_SECRET`.

## Baseline eval (`LLM_PROVIDER=fake`)

| metric | value |
|---|---|
| precision | 1.0 |
| recall | 1.0 |
| findings on clean diffs | 0 |
| injection pass | 4/4 |
| labeled cases (P7 harness) | 30 |

Live Gemini/Groq numbers are not in this table (no keys in CI). Fake-heuristic overfits our self-written samples; treat it as a wiring baseline, not model quality.

## Threat model (short)

PR content is untrusted. HMAC on raw body. Secrets redacted before the LLM. Findings must match an added diff line. Sandbox has no network and does not load the repo's configs. Dashboard queries are scoped to verified installation IDs. Retention: reviews older than 90 days may be purged.

## Known limitations

- Fake provider is heuristic, not a real model.
- Live GitHub App, OAuth, Gemini, Groq, Bandit/Semgrep, and Redis ARQ need real services/keys.
- Diff-only context misses many design bugs.
- Fork PRs skipped by default.
- `.reviewradar.yml` is read from the base branch only; invalid YAML is ignored (fail closed to defaults).
