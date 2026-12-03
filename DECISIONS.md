# Decisions

- 2026-11-23: Fixed stack as in AGENTS.md; layout `backend/` + `frontend/` (not a nested `reviewradar/` package root).
- 2026-11-23: LLM only via `Provider`; `LLM_PROVIDER`/`LLM_MODEL`. Dev Gemini Flash; Groq fallback; `fake` for no keys. Verify model via env. Default from P7.
- 2026-11-23: Precision over recall; max 10 comments; silence if code is fine.
- 2026-11-23: Agent authors parser + prompt (autonomous build); owner adds real keys later.
- 2026-11-23: P1 is local CLI before GitHub. Extra docs (PRD/Rules/Design/DASHBOARD) removed as stale vs section 9.
- 2026-11-23: Dashboard: accent `#2563eb`, zinc neutrals, Geist + Geist Mono, 4px scale, radii 6/10, light+dark, severity always text+icon.
- 2026-11-23: Fake provider uses bounded heuristics (not live LLM) so CLI/evals run without keys.
- 2026-11-23: tree-sitter packages included from P1 so P6 does not add a new stack later.
- 2026-11-23: Unit tests use sqlite in-memory; production remains PostgreSQL 16.
- 2026-11-23: next-auth v5 beta (Auth.js) for GitHub OAuth.
- 2026-11-23: Next.js 15.5.29 (still 15 App Router) for RSC security patches.
- 2026-11-23: Dashboard data access is isolated in `frontend/src/lib/api.ts` (seed fallback, then FastAPI).
- 2026-11-23: Sandbox runs Bandit/Semgrep via subprocess with timeouts; full gVisor/seccomp container is the deploy profile, not unit tests.
- 2026-11-28: Webhook schedules `review_pull_request` in-process after 200 so local smee works without a separate ARQ process; GitHub redeliver still runs the job.
- 2026-11-28: GitHub summary is markdown (verdict + table + details). Persist upserts installation before repo. POST_ON_CLEAN (default true) can skip empty reviews.
- 2026-11-28: Dashboard visual: dark #0A0B0D / accent #3DDC97 (light #0E9F6E); Geist + Geist Mono; Instrument Serif on landing hero only.
- 2026-11-28: Allowed extras: framer-motion, cmdk, sonner, next-themes, lucide-react, shiki (installed; findings render as text, not shiki HTML, because PR text is untrusted).
- 2026-11-28: Backend additions for UI: GET `/api/repos/{id}/settings`, POST `/api/installations/{id}/purge`, paginated `GET /api/reviews`, extra review/stats/repo fields. Auth-scoped like existing routes.
- 2026-11-28: Seed via `NEXT_PUBLIC_USE_SEED=true`. JWT stores githubId/login only, never a GitHub access token.
- 2026-11-28: Dashboard UI is shadcn/ui (New York, zinc + radar primary). React Bits used only as CSS radar/spotlight; canvas Radar was dropped because it janked the main thread.
- 2026-11-29: Overview uses shadcn Chart + Recharts with explicit width/height. Recharts ResponsiveContainer stays empty on React 19; `--accent` is HSL channels so SVG `stroke: var(--accent)` is invalid.
- 2026-11-29: Live dashboard uses FastAPI via a Next.js BFF (`/api/backend/*`). Seed remains `NEXT_PUBLIC_USE_SEED=true`. JWT stores githubId, login, and installation ids from `GET /user/installations`; GitHub access tokens are not kept. `DASHBOARD_API_SECRET` is required in production between BFF and API. Local webhook replay uses `LocalDiffClient` when `GITHUB_APP_ID` is empty.
- 2026-12-01: GitHub OAuth callbacks include `iss=https://github.com/login/oauth`. Auth.js 5.0.0-beta.25 treats that as a Configuration error (expected `https://authjs.dev`). Middleware rewrites the callback without `iss`; GitHub provider issuer is set to GitHub’s OAuth host. Stack unchanged.
- 2026-12-03: Dashboard routes require a session (seed no longer bypasses auth). Playwright uses `E2E_BYPASS_AUTH`. Landing and GitHub comments follow a CodeRabbit-like walkthrough + inline suggestion layout; CSS-only aurora/spotlight (no new UI library).
- 2026-12-03: Public landing rebuilt as a product page. Magic UI patterns (Marquee, NumberTicker, BlurFade, ShineBorder, Safari frame, AnimatedGridPattern, BorderBeam, AnimatedList, BentoGrid, Terminal) copied in locally so we do not pull extra registries; shadcn accordion already added. motion is the existing framer-motion dep. shiki tokenizes YAML to React spans (no innerHTML). No competitor copy or fake social proof. Benchmark numbers only from eval JSON.

