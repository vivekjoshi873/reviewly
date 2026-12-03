#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
docker compose up -d
(cd "$ROOT/backend" && LLM_PROVIDER=fake python -m uvicorn reviewradar.api.main:app --reload --port 8000) &
(cd "$ROOT/backend" && python -m arq reviewradar.worker.jobs.WorkerSettings) &
(cd "$ROOT/frontend" && npm run dev) &
wait
