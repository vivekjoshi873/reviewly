import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000" },
  webServer: {
    command: "npx next dev --port 3000",
    port: 3000,
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_USE_SEED: "true",
      E2E_BYPASS_AUTH: "true",
      AUTH_SECRET: "seed-mode-dev-secret",
      NEXTAUTH_SECRET: "seed-mode-dev-secret",
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
