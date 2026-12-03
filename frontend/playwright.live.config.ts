import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

const backend = path.join(__dirname, "..", "backend");
const py = process.platform === "win32" ? "py -3.11" : "python";

export default defineConfig({
  testDir: "./tests-live",
  timeout: 120_000,
  use: { baseURL: "http://127.0.0.1:3011" },
  webServer: [
    {
      command: `${py} -m uvicorn reviewradar.api.main:app --host 127.0.0.1 --port 8010`,
      cwd: backend,
      url: "http://127.0.0.1:8010/health",
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        LLM_PROVIDER: "fake",
        LLM_MODEL: "fake-heuristic",
        GITHUB_WEBHOOK_SECRET: "e2e-webhook-secret",
        GITHUB_APP_ID: "",
        SYNC_WEBHOOK: "true",
        DATABASE_URL: "sqlite:///./e2e.db",
        DASHBOARD_API_SECRET: "",
      },
    },
    {
      command: "npx next dev --port 3011",
      url: "http://127.0.0.1:3011",
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        NEXT_PUBLIC_USE_SEED: "false",
        API_BASE_URL: "http://127.0.0.1:8010",
        E2E_BYPASS_AUTH: "true",
        DASHBOARD_GITHUB_ID: "1",
        DASHBOARD_INSTALLATION_IDS: "1",
        AUTH_SECRET: "e2e-auth-secret",
        NEXTAUTH_SECRET: "e2e-auth-secret",
      },
    },
  ],
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
