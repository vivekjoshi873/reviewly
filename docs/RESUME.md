# Resume bullets and interview notes

Use only numbers that `evals.run` and tests in this repo actually produced. Replace any remaining **X** after you re-run evals.

## Bullets

- Built an AI GitHub PR reviewer (FastAPI + Next.js) that HMAC-verifies webhooks, redacts secrets, and posts at most **10** comments that must quote an **added** diff line.
- Eval harness on **11** labeled diffs (`LLM_PROVIDER=fake`): precision **1.0**, recall **0.111**, noise per clean PR **0.0**, injection pass **0/4**, mean latency **0** ms (see `frontend/src/data/benchmark.json`; fake cost **$0**).
- Dashboard isolation: user A cannot read user B reviews/settings/purge (pytest + Playwright); GitHub OAuth session never stores an access token; mutations go through a same-origin BFF.
- Pipeline gates: webhook size/HMAC/idempotency, fork/draft/bot skip, daily spend budget, Bandit/Semgrep treated as untrusted, CI with pytest, eval, pip-audit, npm audit, gitleaks.

## Interview questions

1. **Why cap comments at ten?** Precision over recall; noisy bots get ignored. Postprocess drops extras after verify.
2. **How do you stop prompt injection?** Untrusted blocks are delimited; instructions in the diff/title are not trusted; injection diffs are in the eval set; verify still requires an added line + quote.
3. **Why not send the GitHub token to the browser?** Auth.js JWT keeps `githubId` and installation ids only. The BFF adds `DASHBOARD_API_SECRET` and identity headers.
4. **How is a finding validated?** Parser marks added lines; postprocess requires the evidence quote to appear on that line; verify cannot invent lines.
5. **What happens on a replayed webhook?** Unique `X-GitHub-Delivery`; duplicates do not enqueue a second job (PR synchronize still can review a new SHA).
6. **Why read `.reviewradar.yml` from the base branch?** The PR branch is attacker-controlled; base-only config avoids self-disabling the reviewer.
7. **How do you test without GitHub?** `GITHUB_APP_ID` empty uses `LocalDiffClient` + `scripts/replay_webhook.py` and Playwright live e2e with fake LLM.
8. **What is still unmeasured?** Live Gemini/Groq precision on real private PRs, production p95 under load, dollar cost with a paid model — those stay **X** until you run them with keys.
