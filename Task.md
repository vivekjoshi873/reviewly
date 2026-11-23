# Task.md

## Current State
- Phases 1–8 implemented in `backend/` + `frontend/` with `LLM_PROVIDER=fake`.
- pytest covering parser, webhook, access isolation, sandbox, skip rules.
- Needs real keys for live LLM, GitHub App, OAuth (see README).

## Phase 1 — CLI POC
- [x] Parser, filter, Provider, redact, prompt, schema, postprocess, CLI, samples, evals
**Exit:** CLI + pytest + evals green with fake provider.

## Phase 2+3 — GitHub App + comments
- [x] Webhook HMAC/size/allowlist/idempotency; one COMMENT review (inline + summary)
**Exit:** unsigned/replayed payloads rejected; comments only on validated added lines.

## Phase 4 — Queue + reliability
- [x] ARQ settings, debounce/lock helpers, budgets, skip/stale SHA, job statuses
**Exit:** duplicate delivery → one enqueue; kill switch and budget skip.

## Phase 5 — DB + dashboard API
- [x] SQLAlchemy/Alembic; scoped `/api/*`; purge on uninstall
**Exit:** user A cannot read user B.

## Phase 6 — Quality
- [x] Constrained Bandit/Semgrep runner; Tree-sitter context; verify pass
**Exit:** tool output treated untrusted; path traversal rejected.

## Phase 7 — Benchmark
- [x] 30+ labeled cases; experiment harness
**Exit:** numbers recorded; limitations stated.

## Phase 8 — Config + deploy
- [x] `.reviewradar.yml` from BASE; Docker; GHA; gitleaks
**Exit:** CI defined without live keys.

## Frontend
- [x] Landing, login, repos, overview, history, detail, settings; seed + API swap in `api.ts`
**Exit:** isolation test + loading/error states.
