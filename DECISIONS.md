# Decisions

- 2026-11-23: Fixed stack as in AGENTS.md; layout `backend/` + `frontend/` (not a nested `reviewradar/` package root).
- 2026-11-23: LLM only via `Provider`; `LLM_PROVIDER`/`LLM_MODEL`. Dev Gemini Flash; Groq fallback; `fake` for no keys. Verify model via env. Default from P7.
- 2026-11-23: Precision over recall; max 10 comments; silence if code is fine.
- 2026-11-23: Agent authors parser + prompt (autonomous build); owner adds real keys later.
- 2026-11-23: P1 is local CLI before GitHub. Extra docs (PRD/Rules/Design/DASHBOARD) removed as stale vs section 9.
- 2026-11-23: Dashboard: accent `#2563eb`, zinc neutrals, Geist + Geist Mono, 4px scale, radii 6/10, light+dark, severity always text+icon.
- 2026-11-23: Fake provider uses bounded heuristics (not live LLM) so CLI/evals run without keys.
- 2026-11-23: tree-sitter packages included from P1 so P6 does not add a new stack later.
