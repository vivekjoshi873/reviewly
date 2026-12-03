# 2-minute demo script

1. **0:00 Landing** — Open `/`. Point at the hero: “quiet until the diff is wrong,” max ten comments. Scroll to **Benchmark**. Say the numbers are `LLM_PROVIDER=fake` on labeled diffs in this repo, not live GitHub.
2. **0:20 Overview (seed or live)** — Click **Open the dashboard**. Show reviews this week, findings, latency, the chart. If seed: say `NEXT_PUBLIC_USE_SEED=true`. If live: say this is Postgres via FastAPI.
3. **0:40 Reviews** — Open **Reviews**. Click a row. Show file, evidence quote, suggested fix, confidence. Click thumbs up (toast).
4. **1:00 GitHub comment** — Switch to a PR that has the planted SQL injection. Show the single COMMENT review: summary table + inline comment on the added line. Note HMAC webhook and redaction.
5. **1:20 Repos / Settings** — Enable/disable a repo. Settings: team rules, severity, **Delete my data** (do not confirm unless this is a throwaway install).
6. **1:40 Security one-liner** — PR text is untrusted; secrets stripped before the model; findings must quote an added line; dashboard BFF attaches installation scope; no GitHub token in the browser JWT.
7. **1:55 Close** — CLI: `py -3.11 -m reviewradar review samples/sql_injection.diff`. Point at evals in CI.
