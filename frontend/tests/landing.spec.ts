import { test, expect } from "@playwright/test";

test("landing states the product", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Precise review comments");
  await expect(page.getByRole("link", { name: "Install on GitHub" })).toBeVisible();
});
