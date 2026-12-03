import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const pages = [
  { name: "landing", url: "/" },
  { name: "login", url: "/login" },
  { name: "overview", url: "/overview" },
  { name: "reviews", url: "/reviews" },
  { name: "review-detail", url: "/reviews/10" },
  { name: "repos", url: "/repos" },
  { name: "settings", url: "/settings" },
  { name: "unauthorized", url: "/unauthorized" },
];

const out = path.join(process.cwd(), "..", "docs", "screenshots");

test.beforeAll(() => {
  fs.mkdirSync(out, { recursive: true });
});

for (const page of pages) {
  for (const theme of ["dark", "light"] as const) {
    for (const width of [1440, 390] as const) {
      test(`${page.name} ${theme} ${width}`, async ({ page: p }) => {
        await p.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
        await p.addInitScript((t) => {
          localStorage.setItem("theme", t);
          document.documentElement.classList.toggle("dark", t === "dark");
        }, theme);
        await p.goto(page.url, { waitUntil: "networkidle", timeout: 60_000 });
        await p.waitForTimeout(800);
        const file = path.join(out, `${page.name}-${theme}-${width}.png`);
        await p.screenshot({ path: file, fullPage: true });
        await expect(p.locator("body")).toBeVisible();
      });
    }
  }
}
