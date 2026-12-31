import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import works from "../docs/research-with-dexjoco.json" with { type: "json" };

const home = pathToFileURL("dist/index.html").href;
const year = pathToFileURL("dist/2026.html").href;

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("the annual review links to a downloadable poster and archived research", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-31T08:00:00Z"));
  await page.goto(home);
  await expect(page.locator(".year-button")).toBeInViewport({ ratio: 1 });
  await page.locator(".year-button").click();
  await expect(page).toHaveURL(year);
  await expect(page.locator(".year-cover h1")).toHaveText("Year in Review");
  await expect(page.locator(".year-cover video")).toHaveJSProperty("paused", true);
  await expect(page.locator(".year-stats dd")).toHaveText(["120,000+", "67", "332", "29"]);
  await expect(page.locator(".year-work a")).toHaveCount(6);
  await expect(page.locator(".year-timeline li", { hasText: "October" })).toContainText("preview");
  await expect(page.locator(".year-timeline li", { hasText: "December" })).toContainText("open-sourced DexJoCo2");
  await expect(page.locator(".year-timeline")).toContainText("1,000,000+");
  await expect(page.locator(".year-strip img")).toHaveCount(29);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize().width);
  // file: URLs have opaque origins. Exercise the download under a shared
  // HTTPS origin, serving both resources directly from the local build.
  const origin = "https://dexjoco.github.io/";
  for (const file of ["2026.html", "assets/image/2026/DexJoCo-2026.png"]) {
    await page.route(origin + file, route => route.fulfill({ path: "dist/" + file }));
  }
  await page.goto(origin + "2026.html");
  const download = page.waitForEvent("download");
  await page.locator(".year-cover a[download]").click();
  expect((await download).suggestedFilename()).toBe("DexJoCo-2026.png");
});

test("the chart distinguishes all works from adoptions by month", async ({ page }) => {
  await page.goto(year);
  const output = page.locator(".year-chart output");
  await expect(output).toContainText("87 total (+39) · 67 used or extended (+34)");
  const months = page.locator(".year-plot button");
  await months.nth(5).click();
  await expect(output).toContainText("Oct · 31 total (+16) · 20 used or extended (+12)");
  await months.nth(5).press("Tab");
  await expect(output).toContainText("Nov · 48 total (+17) · 33 used or extended (+13)");
  await expect(months.nth(6)).toHaveAttribute("aria-pressed", "true");
  await page.locator(".year-notes summary").click();
  await expect(page.locator(".year-notes p").first()).toContainText("120,082");
});

test("cover animation stops and leaves the final figures in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(year);
  const video = page.locator("[data-year-clip]");
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await expect(page.locator(".year-stats dd").first()).toHaveText("120,000+");
  await expect(video).toHaveJSProperty("paused", true, { timeout: 7000 });
});

test("home review banner matches the leaderboard and links from the artwork", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-31T08:00:00Z"));
  await page.goto(home);
  const banner = page.locator("#year-in-review");
  const link = banner.getByRole("link", { name: "Explore 2026" });
  await expect(link).toHaveAttribute("href", "2026.html");
  await expect(banner.locator("video")).toHaveCount(0);
  for (const width of [320, 390, 650, 760, 850, 1024, 1110, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const review = await link.boundingBox();
    const board = await page.locator("#leaderboard .ridge-banner").boundingBox();
    expect(review.width).toBe(board.width);
    expect(review.height).toBeCloseTo(board.height, 0);
    expect(review.y + review.height).toBeLessThan(board.y);
    const button = await banner.locator(".action").boundingBox();
    const art = await banner.locator(".year-art").boundingBox();
    expect(button.y + button.height <= art.y || button.x + button.width <= art.x).toBe(true);
    expect(art.y + art.height).toBeLessThanOrEqual(review.y + review.height);
  }
  await banner.locator(".year-preview-art").click();
  await expect(page).toHaveURL(year);
});

test("the temporary home promotions retire while the news link stays available", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-22T00:00:00+08:00"));
  await page.goto(home);
  await expect(page.locator(".year-button")).toBeHidden();
  await expect(page.locator("#year-in-review")).toBeHidden();
  await expect(page.locator('#news a[href="2026.html"]')).toBeVisible();
});

test("each map entry links to the corresponding institution in Research", async ({ page }) => {
  await page.goto(year);
  const links = page.locator(".institution-logos a:visible");
  const entries = await links.evaluateAll(items => items.map(a => [a.dataset.institution, a.href]));
  expect(new Set(entries.map(([, url]) => url)).size).toBe(60);
  for (const [name, url] of entries) {
    expect(url).toMatch(/research\.html#institution-[a-z0-9-]+$/);
    expect(works.some(w => w.usage !== "cited" &&
      [w.institution, ...(w.coAffiliations || [])].includes(name))).toBe(true);
  }
  for (const [name, count] of [["Asia", 39], ["Europe", 4], ["North America", 16], ["Oceania", 1], ["World", 60]]) {
    await page.getByRole("button", { name: new RegExp("^" + name) }).click();
    await expect(links).toHaveCount(count);
    await expect(page.locator(".institution-map i:visible")).toHaveCount(count);
  }
  const map = page.locator(".affiliations");
  await map.getByRole("button", { name: "Research institutes 4" }).click();
  await expect(links).toHaveCount(4);
  await map.getByRole("button", { name: "Europe 1" }).click();
  await expect(links).toHaveText(["Inria"]);
  await map.getByRole("button", { name: "Universities 3" }).click();
  await expect(links).toHaveText(["Imperial", "EPFL", "TUM"]);
  await map.getByRole("button", { name: "World 38" }).click();
  await expect(links).toHaveCount(38);
  await expect(links.filter({ hasText: "HIT Shenzhen" })).toHaveCount(1);

});

test("review logos open all matching works, including after reload", async ({ page }) => {
  await page.goto(year + "#generations");
  await page.locator('.institution-logos [data-institution="NVIDIA"]').click();
  await expect(page).toHaveURL(/research\.html#institution-nvidia$/);
  const results = page.locator("#works li:visible");
  const summary = page.locator(".institution-results");
  await expect(summary).toBeInViewport();
  await expect(summary).toContainText("3 works involving NVIDIA");
  const counts = page.locator(".research-tools [data-usage] span");
  await expect(counts).toHaveText(["3", "3", "0", "0"]);
  await expect(results).toHaveCount(3);
  await expect(results.first()).toBeInViewport();
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("NVIDIA");
  await expect(results).toHaveCount(3);
  await summary.getByRole("button", { name: "Clear filter" }).click();
  await expect(page).toHaveURL(/research\.html#works$/);
  await expect(results).toHaveCount(works.length);
  await expect(counts.first()).toHaveText(String(works.length));
  await page.goBack();
  await expect(page).toHaveURL(year + "#generations");
});

test("both generations play together, respect manual pause and stop offscreen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(year);
  await page.locator("#generations .year-pair").evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
  const clips = page.locator("video[data-comparison]");
  await expect(clips).toHaveCount(2);
  await expect.poll(() => clips.evaluateAll(items => items.every(v => !v.paused && v.muted && v.loop && v.currentTime > 0))).toBe(true);
  await clips.first().evaluate(v => v.pause());
  await page.locator(".year-work").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  await expect(clips.last()).toHaveJSProperty("paused", true);
  await page.locator("#generations .year-pair").evaluate(node => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(clips.last()).toHaveJSProperty("paused", false);
  await expect(clips.first()).toHaveJSProperty("paused", true);
});
