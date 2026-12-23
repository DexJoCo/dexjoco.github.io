import { resultsFor, rankResults, comparisonGroups } from "../src/scripts/core/ranking.js";
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import preview from "../src/_data/preview-results.json" with { type: "json" };
import tasks from "../src/_data/tasks.json" with { type: "json" };

const local = page => pathToFileURL("dist/" + page + ".html").href;
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("the benchmark header offers a direct route home without opening the menu", async ({ page }) => {
  for (const name of ["leaderboard", "tactile-analysis", "evaluation-protocol", "submit"]) {
    await page.goto(local(name));
    const back = page.getByRole("link", { name: "Back to home", exact: true });
    await expect(back).toBeInViewport();
    await back.click();
    await expect(page).toHaveURL(local("index"));
  }
});

test("the ranking graphic shows ties and opens the selected configuration", async ({ page }) => {
  await page.goto(local("leaderboard"));
  const pins = page.locator(".ascent-pin");
  await expect(pins).toHaveCount(6);
  const first = pins.first();
  await expect(first).toBeInViewport();
  await page.locator(".ascent-scene img").evaluate(img => img.decode());
  const left = page.getByRole("button", {name: "Previous model on the left"});
  if (await left.isVisible()) {
    await left.click();
    await expect(pins.nth(1)).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", {name: "Next model on the right"}).click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
  }
  await expect(first).toHaveAccessibleName("Rank 1, Helix V2 by Plover Lab, Both, 74.3%");
  const [a, b] = await Promise.all([pins.nth(1).boundingBox(), pins.nth(2).boundingBox()]);
  expect(a.y).toBeCloseTo(b.y);
  expect(a.x - b.x).toBeGreaterThanOrEqual(b.width);
  const selected = pins.nth(2);
  await selected.click();
  const detail = page.locator(".ascent-detail");
  await expect(detail).toContainText("Kite");
  await expect(detail.locator(".team")).toHaveText("Tern Studio");
  await detail.click();
  await expect(page.locator(".expanded strong")).toContainText("Kite");
  await expect(page.locator(".expanded strong")).toContainText("Wrench");
  const x = await selected.evaluate(pin => pin.style.left);
  await page.getByRole("searchbox").fill("kite");
  await expect(pins).toHaveCount(1);
  expect(await first.evaluate(pin => pin.style.left)).toBe(x);
  await expect(first).toHaveAccessibleName(/Rank 2, Kite/);
  await page.getByRole("searchbox").fill("no matches");
  await expect(page.locator(".ascent")).toBeHidden();
});

test("all six views use complete trials and independent ranks", async ({ page }) => {
  await page.goto(local("leaderboard"));
  expect(preview.tasks.slice().sort()).toEqual(tasks.map(task => task.id).sort());
  for (const mode of ["sync", "rt"]) {
    await page.locator(`[data-mode="${mode}"]`).click();
    for (const view of ["overall", "vision", "visuotactile"]) {
      await page.locator(`[data-view="${view}"]`).click();
      const markers = page.locator(".ascent-pin");
      await expect(markers.locator("b")).toHaveText(
        (await page.locator(".result td:first-child").allTextContents()).map(rank => "#" + rank)
      );
      const expectedOrder = {
        sync: {
          overall: ["Helix V2", "Orbit 3", "Kite", "Relay 1.5", "SoraGrip", "Folio"],
          vision: ["Kite", "Orbit 3", "Helix V2", "Relay 1.5", "SoraGrip", "Folio"],
          visuotactile: ["Helix V2", "Orbit 3", "Kite", "Relay 1.5", "SoraGrip"]
        },
        rt: {
          overall: ["Helix V2", "Orbit 3", "Relay 1.5", "Kite", "SoraGrip", "Folio"],
          vision: ["Helix V2", "Orbit 3", "Relay 1.5", "Kite", "SoraGrip", "Folio"],
          visuotactile: ["Helix V2", "Orbit 3", "Relay 1.5", "Kite", "SoraGrip"]
        }
      }[mode][view];
      const names = await page.locator(".result th button > span:first-of-type").evaluateAll(nodes =>
        nodes.map(node => node.firstChild.textContent.trim()));
      expect(names).toEqual(expectedOrder);
      const scores = expectedOrder.map(name => Math.max(...preview.entries.filter(entry =>
        entry.name === name && (view === "overall" || (!Object.keys(entry.delivered_hz).length) === (view === "vision")))
        .map(row => row[mode].flat().reduce((a, b) => a + b) * (3 / row[mode].length))));
      await expect(page.locator(".score > span")).toHaveText(scores.map(n => (n / 27).toFixed(1) + "%"));
      await expect(page.locator(".result td:first-child")).toHaveText(scores.map(n => String(scores.indexOf(n) + 1)));
    }
  }
});

test("home navigation, combined filters, CSV, reset and paired runs", async ({ page }) => {
  await page.goto(local("index"));
  const menu = page.locator("[data-nav-toggle]");
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", {name:"Leaderboard"}).click();
  await page.getByRole("button", {name:"Asynchronous (Real-Time)", exact:true}).click();
  const row = page.locator(".result").filter({hasText:"Orbit 3"}).filter({hasText:"Deform"});
  const rank = await row.locator("td").first().textContent();
  await page.getByRole("searchbox").fill("BiRcH");
  await expect(page.locator(".result")).toHaveCount(1);
  await expect(row.locator(".team")).toContainText("Birch Motion");
  for (const [key, value] of Object.entries({method:"Hybrid", touch:"Deform", access:"Open", source:"Official"})) {
    await page.locator(`[name="${key}"]`).selectOption(value);
  }
  await expect(page.locator(".result")).toHaveCount(1);
  await expect(row.locator("td").first()).toHaveText(rank);
  const download = page.waitForEvent("download");
  await page.locator(".export").click();
  const csv = readFileSync(await (await download).path(), "utf8");
  expect(csv.split("\n")).toHaveLength(2);
  expect(csv).toContain('"Model","Team"');
  expect(csv).toContain('"Orbit 3","Birch Motion"');
  expect(csv).toContain('"Simulated","Asynchronous (Real-Time)","overall","' + rank + '"');
  await page.getByRole("searchbox").fill("unknown");
  await page.locator(".no-results button").click();
  await expect(page.locator(".result")).toHaveCount(6);
  await row.locator("button").click();
  await expect(page.locator(".expanded li")).toHaveCount(tasks.length);
  await page.getByRole("link", {name:/Compare tactile/}).click();
  await expect(page.locator("#analysis select")).toHaveValue("Orbit 3");
  await expect(page.locator("#analysis option:checked")).toContainText("Birch Motion");
  await expect(page.getByRole("button", {name:"Asynchronous (Real-Time)", exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("[data-input]")).toHaveText("Deform");
  await page.locator('[data-touch="Both"]').click();
  await page.locator("[data-sort]").click();
  const gains = (await page.locator(".gain").allTextContents()).map(Number);
  expect(gains).toEqual([...gains].sort((a,b) => b-a));
  await page.locator("#analysis select").selectOption("Kite");
  await expect(page.locator("[data-input]")).toHaveText("Wrench");
});

test("submission guide separates local evaluation, emailed results and optional private runs", async ({ page }) => {
  await page.goto(local("submit"));
  const guide = page.locator(".submission");
  await expect(guide.locator("form, [download]")).toHaveCount(0);
  await expect(guide.locator(".tiers > div")).toHaveText([
    "Quick 360 1 seed · Local only", "Core 900 1 seed · Ranked", "Full Recommended 2,700 3 seeds · Ranked"
  ]);
  await expect(guide.getByRole("link", {name: "Evaluation guide"})).toHaveAttribute("href", /docs\/leaderboard\.md$/);
  await expect(guide.getByRole("link", {name: "Policy examples"})).toHaveAttribute("href", /examples\/leaderboard$/);
  await expect(guide.getByText("only the validated ZIP")).toBeVisible();
  for (const [name, subject] of [["Submit by email", "public submission"], ["Request private evaluation", "private evaluation"]]) {
    const link = guide.getByRole("link", { name });
    await expect(link).toBeVisible();
    const url = new URL(await link.getAttribute("href"));
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe("DexJoCo@outlook.com");
    expect(url.searchParams.get("subject")).toBe("DexJoCo2 " + subject);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test("Full only recomputes winners and preserves all versions in details", async ({ page }) => {
  await page.goto(local("leaderboard"));
  const kite = page.locator(".result").filter({hasText:"Kite"});
  await expect(kite).toContainText("v2.0");
  await expect(kite.locator(".score small")).toHaveText("Core");
  await kite.click();
  const history = page.getByLabel("Versions and configurations");
  await expect(history.locator("option")).toHaveCount(3);
  await history.selectOption({index:2});
  await expect(page.locator(".expanded strong")).toContainText("v1.0");
  await expect(page.locator(".expanded")).toContainText("150 trials per task");
  await expect(page.locator(".expanded")).toContainText("No paired run");
  await page.getByLabel("Full only").check();
  await expect(page.locator(".result")).toHaveCount(4);
  await expect(kite).toContainText("v1.0");
  await expect(kite.locator(".score small")).toContainText("Full ±");
  await expect(page.locator(".ascent-pin")).toHaveCount(4);
  await page.locator("[data-view=vision]").click();
  await expect(kite).toHaveCount(0);
  await page.getByRole("button", {name:"Clear filters"}).click();
  await expect(page.getByLabel("Full only")).not.toBeChecked();
  await expect(kite).toHaveCount(1);
});

test("invalid streams, partial runs, Quick and task-specific systems cannot enter any board", () => {
  const row = preview.entries[0];
  const wrench = { finger_wrench: 120 };
  const both = { ...wrench, deform_map: 60 };
  const invalid = [
    { delivered_hz: wrench, used_hz: {} },
    { delivered_hz: wrench, used_hz: { finger_wrench: 0 } },
    { delivered_hz: both, used_hz: wrench },
    { delivered_hz: {}, used_hz: wrench },
    { delivered_hz: { finger_wrench: 30 }, used_hz: wrench },
    { tier: "Quick" }, { sync: row.sync.slice(1) }, { policy_scope: "task_specific" }
  ];
  expect(resultsFor({ ...preview, entries: invalid.map(patch => ({ ...row, ...patch })) }, "sync")).toEqual([]);
});

test("prefer Full only within a version and configuration, and compare exact rates", () => {
  const row = preview.entries[0];
  const trial = n => preview.tasks.map(() => n);
  const entry = (n, tier, extra = {}) => ({ ...row, tier, ...extra,
    sync: tier === "Core" ? [trial(n)] : [trial(n-1),trial(n),trial(n+1)] });
  const rows = resultsFor({ ...preview, entries: [
    entry(48, "Core"), entry(30, "Full"),
    entry(36, "Core", { version: "2" }),
    entry(37, "Core", { delivered_hz: { finger_wrench: 120 }, used_hz: { finger_wrench: 60 } })
  ] }, "sync");
  expect(rankResults(rows, "overall", false)[0].mean).toBe(74);
  expect(rankResults(rows, "vision", false)[0].mean).toBe(72);
  expect(rankResults(rows, "overall", true)[0]).toMatchObject({mean:60, std:2});
  expect(comparisonGroups(rows)).toHaveLength(1);
});
