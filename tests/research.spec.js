import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import works from "../docs/research-with-dexjoco.json" with { type: "json" };

const home = pathToFileURL("dist/index.html").href;
const directory = pathToFileURL("dist/research.html").href;
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("research preview opens the complete, dated collection without scores", async ({ page }) => {
  await page.goto(home);
  const section = page.locator("#research");
  await expect(section.locator(".paper-stack")).toContainText(String(works.length));
  const examples = section.getByRole("list", { name: "Selected community work" });
  await expect(examples.locator(".project-mark")).toHaveCount(3);
  await expect(examples.getByRole("heading")).toHaveCount(3);
  await expect(examples.getByRole("heading", { name: "TouchWAM" })).toHaveCount(1);
  const linksOnHome = await examples.locator(".featured-work").evaluateAll(links => links.map(link => link.href));
  const labels = ["RLinf", "PyRUA-Dex", "TouchWAM"];
  expect(linksOnHome).toEqual(labels.map(label => works.find(work => work.label === label).url));
  await expect(examples.locator('a[href^="https://github.com/"]')).toHaveCount(labels.length);
  const selected = works.filter(work => linksOnHome.includes(work.url));
  expect(selected.map(work => work.kind).sort()).toEqual(["Paper", "Paper", "Project"]);
  expect(selected.every(work => work.usage !== "cited")).toBe(true);
  const starts = await examples.locator("p").evaluateAll(nodes => nodes.map(p => p.getBoundingClientRect().top));
  expect(Math.max(...starts) - Math.min(...starts)).toBeLessThan(1);
  await expect(section.locator("#works")).toHaveCount(0);
  await section.getByRole("link", { name: "Explore research" }).click();
  await expect(page).toHaveURL(directory);
  await expect(section.getByRole("heading", { level: 1 })).toBeInViewport();
  const entries = section.getByRole("listitem");
  await expect(entries).toHaveCount(works.length);
  const dates = await entries.locator("time").evaluateAll(nodes => nodes.map(el => el.dateTime));
  expect(dates).toEqual([...dates].sort().reverse());
  for (const [name, date] of [["DECO", "2026-08-17"], ["HexaShell", "2026-12-17"], ["PyRUA-Dex", "2026-11-24"]]) {
    const work = works.find(w => w.label === name);
    const entry = entries.locator(`a[href="${work.url}"]`);
    await expect(entry.locator("time")).toHaveAttribute("datetime", date);
    await expect(entry.locator("time")).toHaveText(date.replaceAll("-", "."));
    if (date !== work.submitted) await expect(entry.locator("small")).toHaveText("v4");
  }
  expect(new Set(works.map(p => p.url)).size).toBe(works.length);
  const links = await entries.locator("a").evaluateAll(nodes => nodes.map(el => el.href));
  expect(links.sort()).toEqual(works.map(p => p.url).sort());
  await expect(section).not.toContainText("%");
  await section.getByRole("button", { name: "Show fewer" }).click();
  await expect(entries).toHaveCount(5);
  await section.getByRole("button", { name: /View all/ }).press("Enter");
  await expect(entries.nth(5).getByRole("link")).toBeFocused();
});

test("all three featured works are reachable on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home + "#research");
  const section = page.locator(".research-selection");
  const next = section.getByRole("button", { name: "Next selected work" });
  const prev = section.getByRole("button", { name: "Previous selected work" });
  await expect(prev).toBeDisabled();
  for (let i = 1; i < 3; i++) {
    await next.click();
    await expect(section.locator("h3").nth(i)).toBeInViewport({ ratio: 0.95 });
  }
  await expect(next).toBeDisabled();
  await prev.click();
  await expect(section.getByRole("heading", { name: "PyRUA-Dex" })).toBeInViewport();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(next).toBeHidden();
  await expect(prev).toBeHidden();
  await section.scrollIntoViewIfNeeded();
  for (const heading of await section.locator("h3").all()) {
    await expect(heading).toBeInViewport({ ratio: 0.95 });
  }
});

test("research search combines filters, methods and coauthors", async ({ page }) => {
  await page.goto(directory + "#works");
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
  await input.fill("Embodied First Exam Northwestern");
  await expect(entries).toHaveCount(2);
  await expect(entries.first().locator("h3")).toHaveText("Embodied First Exam");
  await expect(entries.first().locator(".work-institution")).toHaveText("Northwestern University");
  await expect(entries.last().locator(".work-scope")).toContainText("Embodied First Exam");
  await input.clear();
  const dates = await entries.locator("time").evaluateAll(items => items.map(item => item.dateTime));
  expect(dates).toEqual([...dates].sort().reverse());
  await input.fill("Coordi-π");
  await expect(entries.first()).toContainText("Coordi-pi");
});

test("the complete research list is readable without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(directory);
  await expect(page.locator("#research li:visible")).toHaveCount(works.length);
  await expect(page.locator(".research-tools")).toBeHidden();
  await page.close();
});

test("the directory distinguishes evaluation, reuse and citation across formats", async ({ page }) => {
  await page.goto(directory + "#works");
  const section = page.locator("#works");
  const input = section.getByRole("searchbox");
  const entries = section.getByRole("listitem");
  await expect(section.locator(".work-institution")).toHaveCount(works.filter(w => w.institution).length);
  expect(new Set(works.map(w => w.usage))).toEqual(new Set(["evaluated", "derived", "cited"]));
  for (const [term, usage, credit] of [
    ["RLinf", "derived", "Project"],
    ["HWM-0", "evaluated", "Horizon Robotics"],
    ["Code-Guided Hong Kong", "evaluated", "The University of Hong Kong"],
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
  expect(counts).toEqual(expect.arrayContaining(["120,000", "1,800", "18", "300", "3,600", "100"]));
  await expect(news.getByRole("listitem").filter({ hasText: "DexJoCo v1.1" }).locator("b")).toHaveCount(0);
});

test("collapse from deep in the list preserves the current search and category", async ({ page }) => {
  await page.goto(directory + "#works");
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

test("research navigation and old list bookmarks open the directory", async ({ page }) => {
  await page.goto(home);
  const toggle = page.locator("[data-nav-toggle]");
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("link", { name: "Research", exact: true }).click();
  await expect(page).toHaveURL(directory);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(home + "#research");
  await expect(page.locator("#research-title")).toBeInViewport();
  await page.goto(home + "#works");
  await expect(page).toHaveURL(directory + "#works");
  await expect(page.locator("#works li:visible")).toHaveCount(works.length);
});

test("institution links show only matching affiliations and preserve category filters", async ({ page }) => {
  await page.goto(directory);
  const wall = page.locator(".affiliations [data-institution]");
  const names = await wall.evaluateAll(items => items.map(item => item.dataset.institution));
  expect(new Set(names).size).toBe(60);
  await expect(page.locator(".institution-logos a:visible")).toHaveCount(12);
  for (const name of names) {
    expect(works.some(work => work.usage !== "cited" && (work.institution === name || work.coAffiliations?.includes(name)))).toBe(true);
  }
  const search = page.getByRole("searchbox");
  const entries = page.locator(".paper-list li:visible");
  const name = "The University of Hong Kong";
  await page.locator('[data-institution="' + name + '"]').click();
  await expect(search).toHaveValue(name);
  const matches = works.filter(w => w.usage !== "cited" && (w.institution === name || w.coAffiliations?.includes(name)));
  await expect(entries).toHaveCount(matches.length);
  await expect(entries.first()).toBeInViewport();
  await page.locator("button[data-usage=evaluated]").click();
  await expect(entries).toHaveCount(matches.filter(w => w.usage === "evaluated").length);
  await search.fill("Ego2Dex");
  await expect(entries).toHaveCount(1);
  await expect(entries).toContainText("Fudan University");
  await search.clear();
  await expect(entries).toHaveCount(works.filter(w => w.usage === "evaluated").length);
});

test("research marks decode locally, including the fallback for unverified identities", async ({ page }) => {
  for (const url of [directory, home]) {
    await page.goto(url);
    const marks = page.locator("#research img");
    expect(await marks.count()).toBeGreaterThan(0);
    await marks.evaluateAll(images => Promise.all(images.map(img => {
      img.loading = "eager";
      return img.decode();
    })));
    if (url === directory) {
      await expect(page.locator(".paper-list .work-mark > :is(img, svg)")).toHaveCount(works.length);
      expect(await page.locator(".work-mark img").count()).toBeGreaterThanOrEqual(75);
    }
  }
});

test("institution preview, filters and grouped company links", async ({ page }) => {
  await page.goto(directory);
  const map = page.locator(".affiliations");
  const logos = map.locator(".institution-logos a:visible");
  await map.getByRole("button", { name: "Show all 60 institutions" }).click();
  await expect(logos).toHaveCount(60);
  await map.getByRole("button", { name: "Show fewer institutions" }).click();
  await expect(logos).toHaveCount(12);
  await map.getByRole("button", { name: "Industry 18" }).click();
  await expect(logos).toHaveCount(18);
  await expect(map.getByRole("button", { name: "Oceania 0" })).toBeDisabled();
  await map.getByRole("button", { name: "Asia 16" }).click();
  await map.locator('[data-institution="Linkerbot"]').click();
  await expect(page.locator("#works li:visible")).toHaveCount(2);
  await expect(page.locator("#works li:visible .work-institution")).toHaveText(["Linkerbot EvoLabs", "Linkerbot"]);
});

test("SenseTime is discoverable under the organization, Chinese name and project", async ({ page }) => {
  await page.goto(directory);
  await page.locator('[data-institution="SenseTime"]').click();
  const result = page.locator("#works li:visible");
  for (const alias of ["SenseTime", "商汤", "SenseNova-RoboRSI", "Team SenseNova"]) {
    await page.getByRole("searchbox").fill(alias);
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute("data-usage", "evaluated");
    await expect(result.locator("a")).toHaveAttribute("href", "https://arxiv.org/abs/2610.22471v3");
    await expect(result.locator(".work-institution")).toHaveText("SenseTime");
  }
});

test("coauthor filters keep the first credit and exclude citation-only works", async ({ page }) => {
  await page.goto(directory);
  const results = page.locator("#works li:visible");
  await page.locator('[data-institution="NVIDIA"]').click();
  await expect(results.locator(".work-institution")).toHaveText([
    "The University of Texas at Dallas", "Peking University", "Harvard University"
  ]);
  await page.getByRole("searchbox").fill("英伟达");
  await expect(results).toHaveCount(3);
  await page.locator('[data-institution="University of California, Berkeley"]').click();
  await expect(results).toHaveCount(2);
  await expect(results.locator('[href*="2610.22496"]')).toHaveCount(1);
  await page.locator("button[data-usage=cited]").click();
  await expect(results).toHaveCount(0);
  await page.locator('[data-institution="Alibaba Group"]').click();
  await expect(results).toHaveCount(1);
  await expect(results).toHaveAttribute("data-usage", "derived");
  await expect(results).toContainText("EgoGenesis");
});
