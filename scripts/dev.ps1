# Start Postgres + Redis, then API, worker, and Next.js (three extra windows).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

docker compose up -d

$backend = Join-Path $Root "backend"
$frontend = Join-Path $Root "frontend"

Start-Process powershell -WorkingDirectory $backend -ArgumentList @(
  "-NoExit",
  "-Command",
  "`$env:LLM_PROVIDER='fake'; `$env:SYNC_WEBHOOK='false'; py -3.11 -m uvicorn reviewradar.api.main:app --reload --port 8000"
)
Start-Process powershell -WorkingDirectory $backend -ArgumentList @(
  "-NoExit",
  "-Command",
  "py -3.11 -m arq reviewradar.worker.jobs.WorkerSettings"
)
Start-Process powershell -WorkingDirectory $frontend -ArgumentList @(
  "-NoExit",
  "-Command",
  "npm run dev"
)

Write-Host "API http://localhost:8000/health  dashboard http://localhost:3000"
Write-Host "Keep LLM_PROVIDER=fake unless GEMINI_API_KEY or GROQ_API_KEY is set."
