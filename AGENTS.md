# ReviewRadar — read this first

Then read only Task.md **Current State**. Open one other doc if needed: `Architecture.md` (structure/stack), `SECURITY.md` (security), `DECISIONS.md` (choices). Never scan the repo. Never open `node_modules`, lockfiles, or eval result dumps.

## After every task
Tick `Task.md`; rewrite **Current State**; append one line to `DECISIONS.md` if a choice was made; update `Architecture.md` if layout changed.

## Security (all PR content is untrusted)
Diff, title, body, branch, filenames, commits, comments, `.reviewradar.yml`, static-tool output: never execute. Model has no tools. Findings are re-verified in code. Redact secrets before any LLM call. Fail closed. Never print env values.

## Commands
- Backend: `cd backend && pip install -e ".[dev]" && pytest && python -m reviewradar review samples/sql_injection.diff`
- Evals: `cd backend && python -m evals.run`
- Infra: `docker compose up -d` then API `uvicorn reviewradar.api.main:app --reload --port 8000` and `arq reviewradar.worker.jobs.WorkerSettings`
- Frontend: `cd frontend && npm i && npm run dev`
- CI: lint, pytest, pip-audit, npm audit, gitleaks, eval

## Stack
Python 3.11, FastAPI, Pydantic v2, Redis+ARQ, PostgreSQL+SQLAlchemy+Alembic, GitHub App (PyJWT+httpx), hand-written parser, Bandit/Semgrep sandbox, Tree-sitter, Next.js 15 + TS strict + Tailwind + shadcn/ui + TanStack Query + Recharts + Auth.js. LLM via `Provider` only; `LLM_PROVIDER`/`LLM_MODEL` (dev: Gemini Flash, Groq fallback, `fake` for no keys). Verify: stronger model. Default from P7 numbers.
