import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { rankResults, resultsFor } from "../src/scripts/core/ranking.js";

const home = pathToFileURL("dist/index.html").href;
const original = pathToFileURL("dist/dexjoco.html").href;
test.beforeEach(async ({ page }) => {
  // Keep analytics and third-party traffic out of local and CI runs.
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("News navigation and keyboard disclosure show the latest five updates first", async ({ page }) => {
  await page.goto(home);
  const toggle = page.locator("[data-nav-toggle]");
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("link", { name: "News", exact: true }).click();
  await expect(page).toHaveURL(home + "#news");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const news = page.locator("#news");
  await expect(news.getByRole("heading")).toBeInViewport();
  const entries = news.getByRole("listitem");
  await expect(entries).toHaveCount(5);
  const summary = news.locator("summary");
  await summary.press("Enter");
  const data = JSON.parse(readFileSync("src/_data/news.json", "utf8"));
  await expect(entries).toHaveCount(data.length);
  await expect(news.locator("time")).toHaveText(data.map(item => item.date.replace("-", ".")));
  await expect(news.getByText("Show less")).toBeVisible();
  await summary.click();
  await expect(entries).toHaveCount(5);
});

test("the homepage links to the published rankings or invites the first submission", async ({ page }) => {
  const published = JSON.parse(readFileSync("src/_data/submissions.json", "utf8"));
  await page.goto(home);
  const preview = page.getByRole("region", { name: "Leaderboard" });
  const link = preview.getByRole("link", { name: "View leaderboard" });
  await link.scrollIntoViewIfNeeded();
  if (published.entries.length) {
    const labels = await preview.locator(".ascent-pin b").allTextContents();
    expect(labels.length).toBeGreaterThan(0);
    const sync = resultsFor(published, "sync");
    const ranked = rankResults(sync.length ? sync : resultsFor(published, "rt"), "overall");
    const baselines = ranked.filter(row => row.source === "Official" && row.baseline);
    const logos = ranked.filter(row => row.logo && !baselines.includes(row))
      .map(row => "assets/image/leaderboard/" + encodeURIComponent(row.logo));
    async function checkLogos(container) {
      await expect(container.locator(".baseline-mark text")).toHaveText(
        baselines.map(row => row.baseline_label || row.name.slice(0, 5)));
      const images = container.locator("img.model-mark");
      await expect(images).toHaveCount(logos.length);
      expect(await images.evaluateAll(nodes => nodes.map(img => img.getAttribute("src")))).toEqual(logos);
      await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
    }
    await checkLogos(preview);
    await link.click();
    await expect(page.locator(".ascent-pin b")).toHaveText(labels);
    await checkLogos(page.locator(".ascent-pins"));
    await checkLogos(page.locator(".ranks"));
    return;
  }
  await expect(link).toHaveAccessibleDescription("Awaiting the first submission");
  await expect(preview.locator(".ascent-pin")).toHaveCount(0);
  await expect(preview.locator(".ridge-flag")).toBeInViewport({ ratio: 1 });
  await preview.locator(".ascent-scene").click();
  await expect(page).toHaveURL(pathToFileURL("dist/leaderboard.html").href);
  for (const title of ["No rankings yet", "No paired runs yet"]) {
    const board = page.locator(".board");
    await expect(board.getByRole("heading", { name: title })).toBeVisible();
    expect(JSON.parse(await board.locator("[data-submissions]").getAttribute("data-submissions")).entries).toEqual([]);
    await expect(board.locator("table:visible, button:visible, select:visible, .ascent-pin")).toHaveCount(0);
    await expect(board.locator(".ridge-flag")).toBeVisible();
    await expect(board.getByRole("link", { name: "Evaluation protocol" })).toHaveAttribute("href", "evaluation-protocol.html");
    await board.getByRole("link", { name: "Submit results" }).click();
    await expect(page).toHaveURL(pathToFileURL("dist/submit.html").href);
    if (title === "No rankings yet") await page.goto(pathToFileURL("dist/tactile-analysis.html").href);
  }
});

test("the film loads on demand, changes quality in place and releases its buffer", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (request.url().includes("/film-")) requests.push(request.url());
  });
  await page.goto(home);
  expect(requests).toEqual([]);
  const video = page.locator("[data-film] video");
  await page.locator("[data-film-link]").click();
  await expect(video).toHaveJSProperty("videoWidth", 1920);
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await video.evaluate(v => { v.pause(); v.currentTime = 12.5; });
  const group = page.getByRole("radiogroup", { name: "Video quality" });
  await group.getByText("720p").click();
  await expect(video).toHaveJSProperty("videoWidth", 1280);
  await expect(video).toHaveJSProperty("paused", true);
  expect(await video.evaluate(v => v.currentTime)).toBeCloseTo(12.5, 1);
  await page.keyboard.press("Escape");
  await expect(video).not.toHaveAttribute("src");
  await expect(page.locator("[data-film-link]")).toBeFocused();
});

test("a failed 1080p request retries 720p", async ({ page }) => {
  await page.route("**/film-1920.mp4", route => route.abort());
  await page.goto(home);
  await page.locator("[data-film-link]").click();
  await expect(page.locator("[data-film] video")).toHaveJSProperty("videoWidth", 1280);
  await expect(page.getByRole("radio", { name: "720p" })).toBeChecked();
});

test("task filters, keyboard selection and on-demand demo controls", async ({ page }) => {
  await page.goto(home);
  await expect(page.locator("[data-task] .demo-player")).toHaveCount(1);
  await expect(page.locator(".original-project .demo-player")).toHaveCount(0);
  const filter = page.locator("[data-filters] select");
  if (await filter.isVisible()) await filter.selectOption("force");
  else await page.locator('[data-skill="force"]').click();
  const active = page.locator("[data-task]:not([hidden])");
  await expect(active.locator(".task-copy p")).toHaveText(await active.getAttribute("data-force"));
  const previews = page.locator("[data-task-picker] button:visible");
  await previews.first().press("End");
  await expect(previews.last()).toHaveAttribute("aria-pressed", "true");
  await expect(active.locator(".demo-player")).toHaveCount(1);
  await page.locator("[data-task-next]").click();
  await expect(previews.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#benchmark")).toHaveCount(0);
  await page.getByRole("link", { name: "Explore DexJoCo", exact: true }).click();
  await expect(page).toHaveURL(original);
  await page.locator("#benchmark").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-carousel-item]").first().locator(".demo-toggle")).toBeVisible();
  const carousel = page.locator("[data-carousel]").first();
  await carousel.locator("[data-carousel-next]").click();
  await expect(carousel.locator("[data-carousel-prev]")).toBeEnabled();
});

test("all stream combinations keep their estimates if the markup is reordered", async ({ page }) => {
  await page.route("**/index.html", async route => {
    const html = readFileSync("dist/index.html", "utf8");
    const body = html.replace(/(<label><input type="checkbox" value="rgb".*?<\/label>)([\s\S]*?)(<label><input type="checkbox" value="tactile".*?<\/label>)/, "$3$2$1");
    expect(body).not.toBe(html);
    await route.fulfill({ contentType: "text/html", body });
  });
  await page.goto(home);
  const readout = page.locator("[data-size]");
  await expect(readout).toBeHidden();
  await page.locator("#download-estimator summary").press("Enter");
  await expect(readout).toBeVisible();
  await expect(readout).toHaveText("11.53");
  const sizes = ["—", "8.49", "8.53", "16.29", "3.77", "11.53", "11.57", "19.33"];
  const ids = ["rgb", "randomized", "tactile"];
  for (const [mask, size] of sizes.entries()) {
    for (const [i, id] of ids.entries()) {
      await page.locator(`[data-download] input[value="${id}"]`).setChecked(Boolean(mask & (1 << i)));
    }
    await expect(readout).toHaveText(size);
  }
});

test("interactive measurements, chapters and domain choice", async ({ page }) => {
  await page.goto(home);
  await page.locator('[data-frame="560"]').click();
  await expect(page.locator("[data-trajectory] input")).toHaveValue("560");
  await page.locator("#fingertip-contact").scrollIntoViewIfNeeded();
  const depth = page.locator("#indentation");
  await expect(depth).toBeVisible();
  await depth.press("ArrowLeft");
  await expect(page.locator("[data-depth-reading]")).toHaveText("1.99 mm");
  await page.getByRole("tab", { name: "Task generation" }).click();
  await page.locator('[data-start="4.2"]').click();
  await expect(page.locator('[data-start="4.2"]')).toHaveAttribute("aria-current", "step");
  await page.getByRole("tab", { name: "Domain randomization" }).click();
  await page.locator("[data-domain-next]").click();
  await expect(page.locator("[data-domain-video]")).toHaveAttribute("src", /02-relative-layout.mp4$/);
  await expect(page.locator("[data-generation-video]")).toHaveJSProperty("paused", true);
});

test("generation and domain players recover from a failed request", async ({ page }) => {
  await page.goto(home);
  for (const [selector, button] of [["[data-generation]", ".generation-play"], ["[data-domains]", "[data-domain-play]"]]) {
    const section = page.locator(selector);
    const id = await section.getAttribute("id");
    await page.locator(`[role="tab"][aria-controls="${id}"]`).click();
    await page.route("**/*.mp4", route => route.abort(), { times: 1 });
    await section.locator(button).click();
    const retry = section.getByRole("button", { name: "Retry" });
    await expect(retry).toBeVisible();
    await retry.click();
    await expect(section.locator("video")).toHaveJSProperty("paused", false);
    await expect(retry).toBeHidden();
  }
});

test("narrow layouts keep actions and the chapter menu reachable", async ({ page }) => {
  await page.goto(home);
  for (const width of [320, 390, 720, 721, 800, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const fits = await page.evaluate(() => {
      const actions = [...document.querySelectorAll(".intro-copy .actions a")];
      return document.documentElement.scrollWidth <= innerWidth && actions.every(link => {
        const box = link.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth;
      });
    });
    expect(fits, "width " + width).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.locator("[data-nav-toggle]");
  await toggle.click();
  await page.locator(".chapters summary").first().click();
  await page.locator('.chapters a[href="#datasets"]').click();
  await expect(page).toHaveURL(/#datasets$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("autoplay starts with the intro only and yields to the film", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const requests = new Set();
  page.on("request", request => {
    if (request.url().endsWith(".mp4")) requests.add(request.url().split("/").pop());
  });
  await page.goto(home);
  const intro = page.locator("[data-intro-video]");
  await expect.poll(() => intro.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  const width = page.viewportSize().width;
  expect([...requests]).toEqual([width <= 1024 ? "intro-1280.mp4" : "intro-1920.mp4"]);
  await page.locator("[data-film-link]").click();
  await expect(page.locator("[data-film] video")).toHaveJSProperty("paused", false);
  await expect(intro).toHaveJSProperty("paused", true);
});

test("native content and controls work with scripting disabled", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(home);
  await expect(page.locator("[data-task] video[controls]")).toHaveCount(18);
  await expect(page.locator("[data-film-link]")).toHaveAttribute("href", /film-1920.mp4$/);
  await expect(page.locator("[data-size]")).toHaveText("11.53");
  await expect(page.locator("[data-bibtex]")).toHaveCount(2);
  await expect(page.locator("#highlights > section:visible")).toHaveCount(3);
  await page.locator("#download-estimator summary").click();
  await expect(page.locator("[data-size]")).toBeVisible();
  await page.goto(original);
  await expect(page.locator("#benchmark")).toBeVisible();
  await page.close();
});

test("technical highlights support deep links, keyboard navigation and playback changes", async ({ page }) => {
  await page.goto(home + "#task-generation");
  const tabs = page.locator(".highlight-tabs");
  await expect(tabs).toBeInViewport();
  await expect(page.locator("#task-generation")).toBeVisible();
  await page.locator(".generation-play").click();
  await expect(page.locator("[data-generation-video]")).toHaveJSProperty("paused", false);
  await tabs.getByRole("tab", { name: "Task generation" }).press("ArrowRight");
  await expect(page.locator("#domain-randomization")).toBeVisible();
  await expect(page.locator("[data-generation-video]")).toHaveJSProperty("paused", true);
  await expect(page).toHaveURL(home + "#domain-randomization");
  await page.keyboard.press("Home");
  await expect(page.locator("#fingertip-contact")).toBeVisible();
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
  await page.goto(home + "#domain-randomization");
  await expect(page.locator("#domain-randomization")).toBeInViewport();
});

test("old bookmarks and navigation still lead to the right project and section", async ({ page }) => {
  await page.goto(home + "?from=paper#toolkit");
  await expect(page).toHaveURL(original + "?from=paper#toolkit");
  await expect(page.locator("#toolkit")).toBeInViewport();
  await expect(page.locator("[data-bibtex]")).toHaveCount(1);
  const toggle = page.locator("[data-nav-toggle]");
  if (await toggle.isVisible()) await toggle.click();
  await page.locator(".chapters summary").first().press("Enter");
  await page.getByRole("link", { name: "Task generation" }).click();
  await expect(page).toHaveURL(home + "#task-generation");
  await expect(page.locator("#task-generation")).toBeInViewport();
});


test("the three DexJoCo2 formats have separate download links and correct coverage", async ({ page }) => {
  await page.goto(home + "#datasets");
  const datasets = page.locator("#datasets");
  await expect(datasets.locator(".releases .release-size")).toHaveText(["19.33 GB", "46.89 GB", "288 GB"]);
  const formats = ["DexJoCo2-LeRobot", "DexJoCo2-Raw", "DexJoCo2_OXT"];
  for (const format of formats) {
    const article = datasets.getByRole("article").filter({ hasText: format });
    await expect(article.getByRole("link")).toHaveAttribute("href", "https://huggingface.co/datasets/DexJoCo/" + format);
  }
  await expect(datasets).toContainText("1,800 human demonstrations across 18 tasks");
  await expect(datasets).toContainText("3,600 episodes");
  await expect(page.locator("#tasks")).toContainText("1,000,000+");
});

test("project names navigate independently of the chapter arrows", async ({ page }) => {
  await page.goto(home + "#news");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const toggle = nav.locator("[data-nav-toggle]");
  const current = nav.getByRole("link", { name: "DexJoCo2", exact: true });
  const legacy = nav.getByRole("link", { name: "DexJoCo", exact: true });
  const chapters = nav.locator(".chapters").last();
  const arrow = chapters.locator("summary");
  if (await toggle.isVisible()) await toggle.click();
  await arrow.click();
  await expect(chapters).toHaveJSProperty("open", true);
  await expect(page).toHaveURL(home + "#news");
  await arrow.click();
  await expect(chapters).toHaveJSProperty("open", false);
  if (!await toggle.isVisible()) {
    await legacy.hover();
    await expect(chapters).toHaveJSProperty("open", true);
  }
  await legacy.click();
  await expect(page).toHaveURL(original);
  await expect(page.locator("#dexjoco-title")).toBeInViewport();
  if (await toggle.isVisible()) await toggle.click();
  await current.press("ArrowDown");
  await expect(nav.locator(".chapters").first().getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await current.click();
  await expect(page).toHaveURL(home + "#dexjoco2");
  await expect(page.locator("#dataset-title")).toBeInViewport();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(nav.locator("details[open]")).toHaveCount(0);
});
