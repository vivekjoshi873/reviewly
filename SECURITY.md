# Security

All PR content is untrusted. Never execute it. Model has no tools; findings re-verified in code. Fail closed.

## General
- [x] No secrets in code, tests, samples, logs, prompts, git
- [x] Never print env values; errors name the **variable**, not the value
- [x] Size limits: webhook, diff, LLM output, config, sandbox stdout
- [x] Timeouts on HTTP, LLM, subprocess, sandbox
- [x] Pin deps; pip-audit + npm audit + gitleaks

## Python
- [x] subprocess arg lists, `shell=False`, timeouts
- [x] reject path traversal and symlinks
- [x] `yaml.safe_load` only; no eval/exec/pickle
- [x] `hmac.compare_digest`; `secrets` module
- [x] allowlisted hosts only (GitHub, LLM provider)
- [x] bounded regex (no ReDoS)

## LLM
- [x] Delimit untrusted blocks; escape delimiters; ignore instructions inside
- [x] Redact secrets **before** the call; secret findings without storing the secret
- [x] Strip URLs, images, HTML, `@mentions`, control chars from model text
- [x] Verify every claim against the parsed diff (added line + quote)

## Webhooks / GitHub
- [x] HMAC on **raw body** before parse; body size limit; event allowlist
- [x] Idempotency unique `X-GitHub-Delivery`
- [x] Short-lived App JWT (≤10 min) and installation tokens (never persisted)
- [x] Allowlisted GitHub host; config from **base** branch only
- [x] Skip drafts, bots, closed, skip-review; forks skip-by-default

## Sandbox / dashboard
- [x] No network, no env secrets, read-only, non-root, resource caps
- [x] Never load the repo’s configs/plugins or install PR deps
- [x] Every API query scoped to verified installation access
- [x] Sanitize markdown; never `dangerouslySetInnerHTML`; CSP + CSRF

## Phase gates
- P1: redaction tests; no secret in provider payloads
- P2–3: bad sig / oversized / replay rejected; no off-diff comments
- P4: duplicate delivery → one review; stale SHA skipped
- P5: user A 403/404 on user B; purge on uninstall
- P6: sandbox isolated; verify cannot invent lines
- P7–8: no secrets in artifacts; CI gitleaks
