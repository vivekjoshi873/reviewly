import { test, expect } from "@playwright/test";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SECRET = "e2e-webhook-secret";
const API = "http://127.0.0.1:8010";

test("webhook in, review stored, visible in dashboard", async ({ request, page }) => {
  const payloadPath = path.join(__dirname, "..", "..", "backend", "samples", "webhook_pull_request.json");
  const body = fs.readFileSync(payloadPath);
  const sig = "sha256=" + crypto.createHmac("sha256", SECRET).update(body).digest("hex");
  const hook = await request.post(`${API}/webhook`, {
    headers: {
      "Content-Type": "application/json",
      "X-Hub-Signature-256": sig,
      "X-GitHub-Event": "pull_request",
      "X-GitHub-Delivery": `pw-${Date.now()}`,
    },
    data: body,
  });
  expect(hook.ok()).toBeTruthy();

  const list = await request.get(`${API}/api/reviews?installation_id=1`, {
    headers: { "X-Github-Id": "1", "X-Installations": "1" },
  });
  expect(list.ok()).toBeTruthy();
  const json = await list.json();
  expect(json.total).toBeGreaterThan(0);

  await page.goto("/reviews");
  await expect(page.getByRole("heading", { name: "Reviews" })).toBeVisible();
  await expect(page.locator("body")).toContainText(/local replay|acme\/app|PR #42|security|sql/i);
});
