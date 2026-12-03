import { test, expect } from "@playwright/test";

const API = process.env.API_BASE_URL || "http://localhost:8000";

test("user A cannot read user B review via API", async ({ request }) => {
  const res = await request.get(`${API}/api/reviews/20`, {
    headers: { "X-Github-Id": "1", "X-Installations": "1" },
  });
  expect([403, 404]).toContain(res.status());
});

test("user A cannot read user B settings", async ({ request }) => {
  const res = await request.get(`${API}/api/repos/1/settings?installation_id=2`, {
    headers: { "X-Github-Id": "1", "X-Installations": "1" },
  });
  expect([403, 404]).toContain(res.status());
});
