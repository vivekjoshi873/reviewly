import { test, expect } from "@playwright/test";

test("landing states the product", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Reviews that stay quiet");
  await expect(page.getByRole("banner").getByRole("link", { name: "Install on GitHub" })).toBeVisible();
});
