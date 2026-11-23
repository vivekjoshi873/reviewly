# ReviewRadar

AI code reviewer: GitHub App → worker/LLM → one PR review (inline + summary) → Next.js dashboard.

Precision over recall. Max 10 comments. Quiet when the diff is fine.

## Baseline eval (Phase 1, `LLM_PROVIDER=fake`)

| metric | value |
|---|---|
| precision | 1.0 |
| recall | 1.0 |
| findings on clean diffs | 0 |
| injection pass | 4/4 |

Run: `cd backend && py -3.11 -m evals.run`

See **How to run** further down after Phase 8 wiring. Until keys are set, use `LLM_PROVIDER=fake`.
