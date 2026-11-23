# Task.md

## Current State
- Phase 1 complete: CLI + parser + fake LLM; pytest 18 passed; evals precision=1.0 recall=1.0 injection 4/4.
- Next: Phase 2+3 webhook + one GitHub review.

## Phase 1 — CLI POC
- [x] Parser, filter, Provider (gemini/groq/fake), redact, prompt, schema, postprocess, CLI, samples, evals
**Exit:** CLI + pytest + evals green with `LLM_PROVIDER=fake`; baseline in README.

## Phase 2+3 — GitHub App + comments
- [ ] Webhook HMAC/size/allowlist/idempotency; enqueue; one COMMENT review (inline + summary)
**Exit:** unsigned/replayed payloads rejected; comments only on validated added lines.

## Phase 4 — Queue + reliability
- [ ] ARQ, debounce, per-PR lock, SHA check, budgets, job statuses
**Exit:** duplicate delivery → one review; stale SHA not posted.

## Phase 5 — DB + dashboard API
- [ ] SQLAlchemy/Alembic; scoped routes; purge on uninstall
**Exit:** user A cannot read user B; IDs from URL never trusted alone.

## Phase 6 — Quality
- [ ] Isolated Bandit/Semgrep; Tree-sitter context; verify pass
**Exit:** tool output treated untrusted; verify cannot invent lines.

## Phase 7 — Benchmark
- [ ] 30+ labeled cases; experiment table in README
**Exit:** numbers recorded; limitations stated.

## Phase 8 — Config + deploy
- [ ] `.reviewradar.yml` from BASE; Docker; GHA; gitleaks
**Exit:** CI green without live keys.

## Frontend
- [ ] Landing, login, repos, overview, history, detail, settings; seed then real API
**Exit:** Playwright two-user isolation; skeletons/empty/error; a11y bar.
