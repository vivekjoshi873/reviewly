import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.cwd(), "public", "screens");
const landingOut = path.join(process.cwd(), "docs", "screenshots", "landing");

async function main() {
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(landingOut, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3010/", { waitUntil: "networkidle", timeout: 60_000 });
  for (const theme of ["dark", "light"] as const) {
    await page.evaluate((t) => {
      document.documentElement.classList.toggle("dark", t === "dark");
    }, theme);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, `landing-${theme}-1440.png`), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(landingOut, `landing-${theme}-390.png`), fullPage: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: path.join(landingOut, `landing-${theme}-1440.png`), fullPage: true });
  }
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
