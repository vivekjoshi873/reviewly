# Security

All PR content is untrusted. Never execute it. Model has no tools; findings re-verified in code. Fail closed.

## General
- [ ] No secrets in code, tests, samples, logs, prompts, git
- [ ] Never print env values; errors name the **variable**, not the value
- [ ] Size limits: webhook, diff, LLM output, config, sandbox stdout
- [ ] Timeouts on HTTP, LLM, subprocess, sandbox
- [ ] Pin deps; pip-audit + npm audit + gitleaks

## Python
- [ ] subprocess arg lists, `shell=False`, timeouts
- [ ] reject path traversal and symlinks
- [ ] `yaml.safe_load` only; no eval/exec/pickle
- [ ] `hmac.compare_digest`; `secrets` module
- [ ] allowlisted hosts only (GitHub, LLM provider)
- [ ] bounded regex (no ReDoS)

## LLM
- [ ] Delimit untrusted blocks; escape delimiters; ignore instructions inside
- [ ] Redact secrets **before** the call; secret findings without storing the secret
- [ ] Strip URLs, images, HTML, `@mentions`, control chars from model text
- [ ] Verify every claim against the parsed diff (added line + quote)

## Webhooks / GitHub
- [ ] HMAC on **raw body** before parse; body size limit; event allowlist
- [ ] Idempotency unique `X-GitHub-Delivery`
- [ ] Short-lived App JWT (≤10 min) and installation tokens (never persisted)
- [ ] Allowlisted GitHub host; config from **base** branch only
- [ ] Skip drafts, bots, closed, skip-review; forks skip-by-default

## Sandbox / dashboard
- [ ] No network, no env secrets, read-only, non-root, resource caps
- [ ] Never load the repo’s configs/plugins or install PR deps
- [ ] Every API query scoped to verified installation access
- [ ] Sanitize markdown; never `dangerouslySetInnerHTML`; CSP + CSRF

## Phase gates
- P1: redaction tests; no secret in provider payloads
- P2–3: bad sig / oversized / replay rejected; no off-diff comments
- P4: duplicate delivery → one review; stale SHA skipped
- P5: user A 403/404 on user B; purge on uninstall
- P6: sandbox isolated; verify cannot invent lines
- P7–8: no secrets in artifacts; CI gitleaks
