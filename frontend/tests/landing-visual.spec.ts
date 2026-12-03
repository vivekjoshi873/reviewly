import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

test("capture landing screenshots", async ({ page }) => {
  const landing = path.join(process.cwd(), "docs", "screenshots", "landing");
  fs.mkdirSync(landing, { recursive: true });
  await page.goto("/", { waitUntil: "networkidle" });
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => {
      document.documentElement.classList.toggle("dark", t === "dark");
    }, theme);
    await page.waitForTimeout(1200);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.join(landing, `landing-${theme}-1440.png`), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(landing, `landing-${theme}-390.png`), fullPage: true });
  }
});
