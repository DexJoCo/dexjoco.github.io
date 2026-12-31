import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import works from "../docs/research-with-dexjoco.json" with { type: "json" };

const home = pathToFileURL("dist/index.html").href;
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("research preview opens the complete, dated collection without scores", async ({ page }) => {
  await page.goto(home);
  const toggle = page.locator("[data-nav-toggle]");
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("link", { name: "Research", exact: true }).click();
  const section = page.locator("#research");
  const entries = section.getByRole("listitem");
  await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(entries).toHaveCount(5);
  await expect(section.locator(".paper-stack")).toContainText(String(works.length));
  await section.getByRole("link", { name: /Browse/ }).click();
  await expect(page).toHaveURL(home + "#works");
  await expect(entries).toHaveCount(works.length);
  const dates = await entries.locator("time").evaluateAll(nodes => nodes.map(el => el.dateTime));
  expect(dates).toEqual([...dates].sort().reverse());
  expect(new Set(works.map(p => p.url)).size).toBe(works.length);
  const links = await entries.locator("a").evaluateAll(nodes => nodes.map(el => el.href));
  expect(links.sort()).toEqual(works.map(p => p.url).sort());
  await expect(section).not.toContainText("%");
  await section.getByRole("button", { name: "Show fewer" }).click();
  await expect(entries).toHaveCount(5);
  await section.getByRole("button", { name: /View all/ }).press("Enter");
  await expect(entries.nth(5).getByRole("link")).toBeFocused();
});

test("research search combines filters, methods and coauthors", async ({ page }) => {
  await page.goto(home + "#works");
  const section = page.locator("#works");
  const entries = section.getByRole("listitem");
  await expect(entries).toHaveCount(works.length);
  await entries.nth(20).scrollIntoViewIfNeeded();
  for (const usage of ["evaluated", "derived", "cited"]) {
    await section.locator('button[data-usage="' + usage + '"]').click();
    await expect(entries).toHaveCount(works.filter(p => p.usage === usage).length);
    await expect(entries.first()).toBeInViewport();
  }
  const input = section.getByRole("searchbox");
  await input.fill("DexRUA-Zero");
  await expect(entries).toHaveCount(0);
  await section.getByRole("button", { name: "Clear filters" }).click();
  await expect(input).toBeFocused();
  await expect(entries).toHaveCount(works.length);
  await input.fill("DexRUA Lin Shao");
  await expect(entries).toHaveCount(1);
  await expect(entries.first()).toContainText("11 tasks with XHand");
  await input.fill("Coordi-π");
  await expect(entries.first()).toContainText("Coordi-pi");
});

test("the complete research list is readable without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(home + "#research");
  await expect(page.locator("#research li:visible")).toHaveCount(works.length);
  await expect(page.locator(".research-tools")).toBeHidden();
  await page.close();
});

test("the directory distinguishes evaluation, reuse and citation across formats", async ({ page }) => {
  await page.goto(home + "#works");
  const section = page.locator("#works");
  const input = section.getByRole("searchbox");
  const entries = section.getByRole("listitem");
  await expect(section.locator(".work-institution")).toHaveCount(works.filter(w => w.institution).length);
  expect(new Set(works.map(w => w.usage))).toEqual(new Set(["evaluated", "derived", "cited"]));
  for (const [term, usage, credit] of [
    ["RLinf", "derived", "Project"],
    ["HWM-0", "evaluated", "Horizon Robotics"],
    ["Code-Guided Hong Kong", "evaluated", "The University of Hong Kong"],
    ["Embodied First Exam Northwestern", "evaluated", "Northwestern University"],
    ["2610.03278", "derived", "University of Electronic Science and Technology of China"],
    ["DexArena", "cited", "Shanghai Jiao Tong University"]
  ]) {
    await input.fill(term);
    await expect(entries).toHaveCount(1);
    await expect(entries).toHaveAttribute("data-usage", usage);
    await expect(entries.locator(".paper-credit")).toContainText(credit);
  }
});

test("News highlights milestones and keeps adoption separate from citations", async ({ page }) => {
  await page.goto(home + "#news");
  const news = page.locator("#news");
  const adoption = works.filter(work => work.usage !== "cited").length;
  await expect(news.getByRole("listitem").filter({ hasText: "Research with DexJoCo" }).locator("b")).toHaveText([String(works.length), String(adoption)]);
  await expect(news.locator(".news-highlight", { hasText: "RLinf" })).toBeVisible();
  await news.locator("summary").click();
  const counts = await news.locator("b").allTextContents();
  expect(counts).toEqual(expect.arrayContaining(["100,000", "1,800", "18", "300", "2,200", "10", "100"]));
  await expect(news.getByRole("listitem").filter({ hasText: "DexJoCo v1.1" }).locator("b")).toHaveCount(0);
});

test("collapse from deep in the list preserves the current search and category", async ({ page }) => {
  await page.goto(home + "#works");
  const section = page.locator("#works");
  const entries = section.getByRole("listitem");
  const collapse = section.getByRole("button", { name: "Collapse", exact: true });
  const category = section.locator("button[data-usage=derived]");
  const input = section.getByRole("searchbox");
  await entries.nth(40).scrollIntoViewIfNeeded();
  await expect(collapse).toBeInViewport();
  await collapse.click();
  await expect(entries).toHaveCount(5);
  await expect(entries.first()).toBeInViewport();
  await expect(collapse).toBeHidden();
  await category.click();
  await input.fill("Dex");
  const count = works.filter(work => work.usage === "derived").length;
  await expect(entries).toHaveCount(count);
  const sixth = await entries.nth(5).locator("h3").textContent();
  await entries.nth(9).scrollIntoViewIfNeeded();
  await expect(collapse).toBeInViewport();
  await collapse.click();
  await expect(entries).toHaveCount(5);
  await expect(input).toHaveValue("Dex");
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await expect(entries.first()).toBeInViewport();
  await section.getByRole("button", { name: "View all " + count + " works" }).press("Enter");
  await expect(entries).toHaveCount(count);
  await expect(entries.nth(5).getByRole("link")).toBeFocused();
  await expect(entries.nth(5).locator("h3")).toHaveText(sixth);
});
