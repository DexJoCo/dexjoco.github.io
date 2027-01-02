import { resultsFor, rankResults, comparisonGroups } from "../src/scripts/core/ranking.js";
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import preview from "./fixtures/preview-results.json" with { type: "json" };
import tasks from "../src/_data/tasks.json" with { type: "json" };
import updates from "../src/_data/leaderboardUpdates.json" with { type: "json" };

const local = page => pathToFileURL("dist/" + page + ".html").href;
test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

// Inject sample trials into local test pages only. The published site never imports them.
async function withSampleResults(page, results = preview) {
  const data = JSON.stringify(results).replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  for (const name of ["leaderboard", "tactile-analysis"]) {
    const html = readFileSync("dist/" + name + ".html", "utf8");
    const body = html.replace(/data-submissions="[^"]*"/, () => 'data-submissions="' + data + '"');
    await page.route(local(name) + "*", route => route.fulfill({ contentType: "text/html", body }));
  }
}

test("the benchmark header offers a direct route home without opening the menu", async ({ page }) => {
  for (const name of ["leaderboard", "tactile-analysis", "evaluation-protocol", "submit"]) {
    await page.goto(local(name));
    const back = page.getByRole("link", { name: "Back to home", exact: true });
    await expect(back).toBeInViewport();
    await back.click();
    await expect(page).toHaveURL(local("index"));
  }
});

test("leaderboard updates keep earlier dates accessible across modes and filters", async ({ page }) => {
  await page.goto(local("leaderboard"));
  const section = page.getByRole("region", { name: "Updates" });
  const dates = updates.map(day => day.date);
  expect(dates).toEqual([...new Set(dates)].sort().reverse());
  const visible = section.locator("time:visible");
  const labels = dates.map(date => date.replaceAll("-", "."));
  await expect(visible).toHaveText(labels.slice(0, 2));
  const toggle = section.locator("summary");
  await toggle.press("Enter");
  await expect(visible).toHaveText(labels);
  await expect(section.locator("article p")).toHaveText(
    updates.flatMap(day => day.items.map(item => item.replaceAll("**", "")))
  );
  await page.locator('[data-mode="rt"]').click();
  await page.getByRole("searchbox").fill("no matches");
  await expect(page.locator(".no-results")).toBeVisible();
  await expect(visible).toHaveText(labels);
  await toggle.click();
  await expect(visible).toHaveText(labels.slice(0, 2));
});

test("the ranking graphic shows ties and opens the selected configuration", async ({ page }) => {
  await withSampleResults(page);
  await page.goto(local("leaderboard"));
  const pins = page.locator(".ascent-pin");
  await expect(pins).toHaveCount(6);
  const first = pins.first();
  await expect(first).toBeInViewport();
  await page.locator(".ascent .ascent-scene > img").evaluate(img => img.decode());
  await expect(pins.locator("svg.model-mark")).toHaveCount(6);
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
  await expect(page.locator(".run-meta")).toContainText("Wrench");
  const x = await selected.evaluate(pin => pin.style.left);
  await page.getByRole("searchbox").fill("kite");
  await expect(pins).toHaveCount(1);
  expect(await first.evaluate(pin => pin.style.left)).toBe(x);
  await expect(first).toHaveAccessibleName(/Rank 2, Kite/);
  await page.getByRole("searchbox").fill("no matches");
  await expect(page.locator(".ascent")).toBeHidden();
});

test("all six views use complete trials and independent ranks", async ({ page }) => {
  await withSampleResults(page);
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

test("capability radar averages overlapping tasks by ID and follows the selected run", async ({ page }) => {
  const ids = preview.tasks.toReversed();
  const seed = (...passed) => ids.map(id => passed.includes(id) ? 50 : 0);
  const full = { ...preview.entries[0],
    sync: [seed("power_screwdriving", "pipette_transfer"), seed("power_screwdriving"), seed("power_screwdriving")],
    rt: [seed(...ids), seed(...ids), seed(...ids)] };
  const core = { ...full, version: "2.0", tier: "Core", sync: [seed("insert_usb")], rt: [seed()] };
  await withSampleResults(page, { tasks: ids, entries: [full, core] });
  await page.goto(local("leaderboard"));
  const bars = page.locator(".result .capability-bars");
  await expect(bars).toBeVisible();
  await expect(bars.locator("span")).toHaveText(["D1", "D2", "D3", "D4", "D5", "D6"]);
  await expect(bars).toHaveAccessibleName(/D1 · Precision alignment · 25.0%.*D6 · Planning and reasoning · 4.2%/);
  await page.locator(".result button").click();
  const profile = page.getByRole("region", { name: "Capability profile" });
  const scores = profile.locator("summary b");
  const points = profile.locator(".capability-radar circle");
  await expect(points).toHaveCount(6);
  await expect(points.first()).toHaveAttribute("cy", "-25.00");
  const tip = profile.locator(".radar-tip");
  await expect(profile.locator(".capability-radar")).not.toContainText(/50%|100%/);
  await expect(tip).toBeHidden();
  await points.first().hover();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText("25.0%");
  await profile.locator("h3").hover();
  await expect(tip).toBeHidden();
  await profile.locator(".radar-axis").last().focus();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText("4.2%");
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(scores).toHaveText(["25.0%", "22.2%", "26.7%", "22.2%", "6.7%", "4.2%"]);
  await expect(profile.locator(".task-count")).toHaveText(["4 tasks", "6 tasks", "5 tasks", "6 tasks", "5 tasks", "8 tasks"]);
  await profile.locator("summary").first().click();
  await expect(profile.locator("details[open] dt")).toHaveText(
    ["power_screwdriving", "card_swiping", "insert_usb", "assembly"].map(id => tasks.find(t => t.id === id).title));
  await page.getByLabel("Versions and configurations").selectOption({ index: 1 });
  await expect(scores).toHaveText(["25.0%", "0.0%", "0.0%", "0.0%", "0.0%", "0.0%"]);
  await expect(bars).toHaveAccessibleName(/D6 · Planning and reasoning · 4.2%/);
  await page.locator('[data-mode="rt"]').click();
  await expect(bars).toHaveAccessibleName(/D6 · Planning and reasoning · 100.0%/);
  await page.locator(".result button").click();
  await expect(scores).toHaveText(Array(6).fill("100.0%"));
  await expect(points.first()).toHaveAttribute("cy", "-100.00");
});

test("task details and CSV keep overall rates and separate the two conditions by task ID", async ({ page }) => {
  const by_task = {
    [preview.tasks[1]]: { standard: 1, randomized: 0.6 },
    [preview.tasks[0]]: { standard: 0.68, randomized: 0 }
  };
  const entry = { ...preview.entries[0], submitted_at: "2026-12-29", metrics: { sync: { breakdown: { by_task } } } };
  await withSampleResults(page, { ...preview, entries: [entry] });
  await page.goto(local("leaderboard"));
  await page.locator(".result button").click();
  const rows = page.locator(".task-splits li");
  await expect(page.locator(".task-summary")).toHaveText(`Task success rates ${entry.sync.length * 50} trials per task`);
  await expect(page.locator(".expanded")).not.toContainText("Submitted");
  await expect(rows).toHaveCount(tasks.length);
  await expect(rows.first().locator(":scope > span")).toHaveText(["Overall34%", "Standard68%", "Randomized0%"]);
  await expect(rows.nth(1).locator(":scope > span")).toHaveText(["Overall80%", "Standard100%", "Randomized60%"]);
  await expect(rows.nth(2)).toContainText("Randomized—");
  expect(await page.locator(".expanded").evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  const download = page.waitForEvent("download");
  await page.locator(".export").click();
  const [fields, values] = readFileSync(await (await download).path(), "utf8").split("\r\n")
    .map(line => line.slice(1, -1).split('","'));
  expect(values[fields.indexOf("Submitted")]).toBe(entry.submitted_at);
  expect(values[fields.indexOf(preview.tasks[0] + " (%)")]).toBe("34");
  expect(values[fields.indexOf(preview.tasks[0] + " Randomized (%)")]).toBe("0");
  expect(values[fields.indexOf(preview.tasks[1] + " Standard (%)")]).toBe("100");
  expect(values[fields.indexOf(preview.tasks[2] + " Standard (%)")]).toBe("");
  await page.locator('[data-mode="rt"]').click();
  await page.locator(".result button").click();
  await expect(page.locator(".expanded li")).toHaveCount(tasks.length);
  await expect(page.locator(".task-splits")).toHaveCount(0);
});

test("task videos play in place with the demonstration source visible", async ({ page }) => {
  await withSampleResults(page);
  for (const [name, selector] of [["leaderboard", ".expanded"], ["tactile-analysis", ".breakdown"]]) {
    await page.goto(local(name));
    if (name === "leaderboard") await page.locator(".result button").first().click();
    const tasks = page.locator(selector + " .task-preview");
    const dialog = page.locator(".task-demo");
    const video = dialog.locator("video");
    await expect(video).not.toHaveAttribute("src");
    for (const index of [0, 1]) {
      const button = tasks.nth(index);
      await button.click();
      await expect(page).toHaveURL(local(name));
      await expect(dialog).toBeVisible();
      await expect(dialog.locator("#demo-source")).toBeInViewport();
      await expect(dialog.locator("#demo-source")).toHaveText("DexJoCo2 · Human demonstration");
      await expect(dialog.locator("#demo-title")).toHaveText(await button.innerText());
      await expect(video).toHaveAttribute("src", "assets/video/dexjoco2/" + preview.tasks[index] + "_ego_tactile_960x1080.mp4");
      await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
      if (index) await page.keyboard.press("Escape");
      else await dialog.getByRole("button", { name: "Close demonstration" }).click();
      await expect(dialog).toBeHidden();
      await expect(video).not.toHaveAttribute("src");
      await expect(button).toBeFocused();
    }
  }
});

test("home navigation, combined filters, CSV, reset and paired runs", async ({ page }) => {
  await withSampleResults(page);
  await page.goto(local("index"));
  const menu = page.locator("[data-nav-toggle]");
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("link", {name:"Leaderboard", exact:true}).click();
  await page.getByRole("button", {name:"Real-Time Async", exact:true}).click();
  await expect(page.locator('[name="method"] option')).toHaveCount(13);
  const row = page.locator(".result").filter({hasText:"Orbit 3"}).filter({hasText:"Deform"});
  const rank = await row.locator("td").first().textContent();
  await page.getByRole("searchbox").fill("BiRcH");
  await expect(page.locator(".result")).toHaveCount(1);
  await expect(row.locator(".team")).toContainText("Birch Motion");
  for (const [key, value] of Object.entries({method:"Agent + VLA", touch:"Deform", access:"Open", source:"Official"})) {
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
  expect(csv).toContain('"Real-Time Async","overall","' + rank + '"');
  await page.getByRole("searchbox").fill("unknown");
  await page.locator(".no-results button").click();
  await expect(page.locator(".result")).toHaveCount(6);
  await row.locator("button").click();
  await expect(page.locator(".expanded li")).toHaveCount(tasks.length);
  await expect(page.locator(".expanded li button")).toHaveText(preview.tasks.map(id => tasks.find(task => task.id === id).title));
  await expect(page.locator(".run-metrics dt")).toHaveText(["Overall", "Standard", "Randomized", "Single-arm", "Bimanual", "Mean latency"]);
  await expect(page.locator(".run-metrics")).toContainText("23.5 ms");
  await expect(page.locator(".expanded")).toContainText("uint8 TacMap");
  await expect(page.locator(".training-data dt")).toHaveText("Additional training data");
  await expect(page.locator(".training-data dd")).toHaveText("Test data");
  await expect(page.locator(".training-data a")).toHaveCount(0);
  await expect(page.locator(".run-links a").filter({hasText:"Paper"})).toHaveAttribute("href", "https://example.org/paper");
  await page.getByRole("link", {name:/Compare tactile/}).click();
  await expect(page.locator("#analysis select")).toHaveValue("Orbit 3");
  await expect(page.locator("#analysis option:checked")).toContainText("Birch Motion");
  await expect(page.getByRole("button", {name:"Real-Time Async", exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("[data-input]")).toHaveText("Deform");
  await expect(page.locator(".breakdown .task-preview")).toHaveCount(tasks.length);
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
  for (const [id, text] of Object.entries({
    setup: "resources_verified", examples: "tactile_policy.py", sdk: "ModelPolicy",
    checkpoint: "--checkpoint", methods: "agent_vla", evaluate: "evaluate --core", export: "validate"
  })) {
    await guide.locator(`[popovertarget="note-${id}"]`).click();
    const panel = page.locator("#note-" + id);
    await expect(panel).toBeVisible();
    await expect(panel).toContainText(text);
    expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await panel.getByRole("button", {name: "Close"}).click();
  }
  await expect(page).toHaveURL(local("submit"));
  await guide.locator("summary").click();
  await expect(guide.locator("details p").first()).toContainText("including failures");
  await expect(guide.getByText("Email the validated ZIP")).toBeVisible();
  await expect(guide.getByText("you may attach your model or team logo as a separate SVG or transparent PNG file")).toBeVisible();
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

test("submission dates appear only in details and follow the selected version", async ({ page }) => {
  const entries = ["2026-12-29", "2026-12-20", undefined].map((submitted_at, i) =>
    ({ ...preview.entries[0], version: String(3 - i), submitted_at }));
  await withSampleResults(page, { ...preview, entries });
  await page.goto(local("leaderboard"));
  await expect(page.locator(".ranks thead")).not.toContainText("Submitted");
  await expect(page.locator(".result")).not.toContainText("2026-12-29");
  await page.locator(".result button").click();
  const history = page.getByLabel("Versions and configurations");
  await expect(page.locator(".expanded time")).toHaveAttribute("datetime", "2026-12-29");
  await history.selectOption({ index: 1 });
  await expect(page.locator(".expanded time")).toHaveText("2026-12-20");
  await history.selectOption({ index: 2 });
  await expect(page.locator(".expanded time")).toHaveCount(0);
});

test("versions appear in details only, with a v prefix for numeric versions", async ({ page }) => {
  const entries = ["DexJoCo2-60k", "v2.0", "1.0"].map(version => ({ ...preview.entries[0], version }));
  await withSampleResults(page, { ...preview, entries });
  await page.goto(local("leaderboard"));
  await expect(page.locator(".result")).not.toContainText("DexJoCo2-60k");
  await page.locator(".result button").click();
  await expect(page.locator(".run-title strong span")).toHaveText("DexJoCo2-60k");
  await expect(page.getByLabel("Versions and configurations").locator("option")).toHaveText([
    /^\s*DexJoCo2-60k ·/, /^\s*v2\.0 ·/, /^\s*v1\.0 ·/
  ]);
});

test("highlights describe only the evaluated camera configuration", async ({ page }) => {
  const run = preview.entries[0];
  const tagged = { ...run, version: "ego", highlights: ["Ego-View Only"] };
  await withSampleResults(page, { ...preview, entries: [tagged, run, { ...run, name: "Untagged" }] });
  await page.goto(local("leaderboard"));
  const tag = page.locator(".result .highlight");
  await expect(tag).toBeVisible();
  await expect(tag).toHaveText("Ego-View Only");
  await expect(tag).toHaveAttribute("title", /without wrist or external camera views/);
  await expect(page.locator(".result").filter({ hasText: "Untagged" }).locator(".highlights")).toHaveText("—");
  await tag.click();
  await expect(page.locator(".expanded")).toContainText("Uses only the egocentric camera");
  await page.getByLabel("Versions and configurations").selectOption({ index: 1 });
  await expect(page.locator(".expanded")).not.toContainText("egocentric camera");
});

test("a display label and pending checkpoint appear on the selected open run", async ({ page }) => {
  const entry = { ...preview.entries[0], version: "internal-40k", version_label: "Single-View Ego RGB · step-40k",
    access: "Open", checkpoint_pending: true, checkpoint: undefined };
  await withSampleResults(page, { ...preview, entries: [entry, preview.entries[0]] });
  await page.goto(local("leaderboard"));
  await page.locator(".result button").click();
  await expect(page.locator(".run-title strong span")).toHaveText(entry.version_label);
  await expect(page.getByLabel("Versions and configurations").locator("option").first()).toContainText(entry.version_label);
  await expect(page.locator(".expanded")).not.toContainText(entry.version);
  await expect(page.locator(".open-badge")).toHaveAttribute("title", /checkpoint pending/);
  await expect(page.locator(".expanded")).toContainText("plans to release the evaluated checkpoint");
  await expect(page.locator(".run-links").getByText("Checkpoint")).toHaveCount(0);
});

test("Full only recomputes winners and preserves all versions in details", async ({ page }) => {
  await withSampleResults(page);
  await page.goto(local("leaderboard"));
  const kite = page.locator(".result").filter({hasText:"Kite"});
  await expect(kite).not.toContainText("v2.0");
  await expect(kite.locator(".score small")).toHaveText("Core");
  await expect(kite.locator(".full-badge")).toHaveCount(0);
  await kite.click();
  await expect(page.locator(".expanded strong")).toContainText("v2.0");
  const history = page.getByLabel("Versions and configurations");
  await expect(history.locator("option")).toHaveCount(3);
  await history.selectOption({index:2});
  await expect(page.locator(".expanded strong")).toContainText("v1.0");
  await expect(page.locator(".expanded .full-badge")).toHaveText("Full");
  const detailsWidth = await page.locator(".expanded").evaluate(el => el.clientWidth);
  expect(detailsWidth).toBeGreaterThanOrEqual(await page.locator(".ranks").evaluate(el => el.clientWidth - 2));
  await expect(page.locator(".expanded")).toContainText("150 trials per task");
  await expect(page.locator(".expanded")).toContainText("No paired run");
  await page.getByLabel("Full only").check();
  await expect(page.locator(".result")).toHaveCount(4);
  await expect(kite).not.toContainText("v1.0");
  await expect(kite.locator(".score small")).toContainText("Full ±");
  await expect(kite.locator(".score .full-badge")).toHaveText("Full");
  await kite.click();
  await expect(page.locator(".expanded strong")).toContainText("v1.0");
  await expect(page.locator(".ascent-pin")).toHaveCount(4);
  await page.locator("[data-view=vision]").click();
  await expect(kite).toHaveCount(0);
  await page.getByRole("button", {name:"Clear filters"}).click();
  await expect(page.getByLabel("Full only")).not.toBeChecked();
  await expect(kite).toHaveCount(1);
});

test("model and team names align across logos, fallback marks and baseline badges", async ({ page }) => {
  const run = preview.entries[0];
  await withSampleResults(page, { ...preview, entries: [
    { ...run, name: "Paidex", team: "Primotion", source: "Community", logo: "primotion.svg" },
    { ...run, name: "ACT", team: "DexJoCo", baseline: true },
    { ...run, name: "Orbit", source: "Community" }
  ] });
  await page.goto(local("leaderboard"));
  await page.evaluate(() => document.fonts.ready);
  const rows = page.locator(".result th button");
  await expect(rows).toHaveCount(3);
  const positions = await rows.evaluateAll(buttons => buttons.map(button => {
    const mark = button.querySelector(".model-mark").getBoundingClientRect();
    const name = button.querySelector("span").getBoundingClientRect();
    const team = button.querySelector(".team").getBoundingClientRect();
    return [mark.x + mark.width / 2, name.x, team.x, name.y - mark.y - mark.height / 2, team.y - name.y];
  }));
  for (const position of positions) {
    expect(position[1]).toBe(position[2]);
    position.forEach((value, i) => expect(Math.abs(value - positions[0][i])).toBeLessThan(1));
  }
});

test("official baseline flags and open access badges are independent", async ({ page }) => {
  const run = preview.entries[0];
  await withSampleResults(page, { ...preview, entries: [
    { ...run, baseline: true, baseline_label: "O-3", logo: "primotion.svg", access: "Closed" },
    { ...run, name: "Retest", access: "Closed" },
    { ...run, name: "Third party", source: "Community", baseline: true, access: "Open" }
  ] });
  await page.goto(local("leaderboard"));
  await expect(page.locator(".result .Official")).toHaveCount(2);
  await expect(page.locator(".result .baseline-mark text")).toHaveText(["O-3"]);
  await expect(page.locator(".ascent-pin .baseline-mark text")).toHaveText(["O-3"]);
  await expect(page.locator(".result img.model-mark")).toHaveCount(0);
  await expect(page.locator(".result .open-badge")).toHaveCount(1);
  await expect(page.locator(".result").filter({ hasText: "Third party" }).locator(".open-badge")).toBeVisible();
  const badge = page.locator(".result .baseline-badge");
  await expect(badge).toHaveCount(1);
  await expect(badge).toBeVisible();
  await badge.click();
  await expect(page.locator(".run-meta")).toContainText("Official baseline");
});

test("differently named variants rank separately and link to the correct comparison ID", async ({ page }) => {
  const [vision, tactile] = preview.entries;
  const variant = { ...tactile, name: "Orbit Touch", team: "BIRCH MOTION",
    comparison_notes: "Separate training runs." };
  const other = [vision, tactile].map(row => ({ ...row, name: "Other", comparison_id: "other" }));
  const data = { ...preview, entries: [...other, variant, vision] };
  await withSampleResults(page, data);
  await page.goto(local("leaderboard"));
  await expect(page.locator(".result")).toHaveCount(3);
  await page.locator(".result").filter({ hasText: variant.name }).locator("button").click();
  await page.getByRole("link", { name: /Compare tactile/ }).click();
  await expect(page.locator("#analysis select")).toHaveValue(vision.name);
  await expect(page.locator(".comparisons [aria-pressed=true]")).toContainText(variant.name);
  await expect(page.locator("[data-comparison-notes]")).toHaveText(variant.comparison_notes);
  await page.locator("#analysis select").selectOption("Other");
  await expect(page.locator("[data-comparison-notes]")).toBeHidden();
});

test("standalone tactile runs rank with or without a comparison ID", () => {
  const tactile = preview.entries[1];
  for (const comparison_id of [undefined, "standalone"]) {
    const rows = resultsFor({ ...preview, entries: [{ ...tactile, comparison_id }] }, "sync");
    expect(comparisonGroups(rows)).toEqual([]);
    for (const view of ["overall", "visuotactile"]) {
      expect(rankResults(rows, view)).toMatchObject([{ name: tactile.name, rank: 1 }]);
    }
  }
});

test("automatic comparisons require exactly one vision run and matching metadata", () => {
  const [vision, tactile, wrench] = preview.entries;
  const variant = { ...tactile, name: "Orbit Touch" };
  const rows = (...entries) => resultsFor({ ...preview, entries }, "sync");
  const valid = comparisonGroups(rows(variant, vision, wrench));
  expect(valid.map(group => group.map(row => row.name))).toEqual([[vision.name, variant.name, wrench.name]]);
  expect(comparisonGroups(rows(vision, variant, { ...vision, name: "Other baseline" }))).toEqual([]);
  expect(comparisonGroups(rows(variant, wrench))).toEqual([]);
  expect(comparisonGroups(rows(vision))).toEqual([]);
  for (const patch of [{ team: "Unrelated" }, { version: "2" }, { tier: "Core", sync: variant.sync.slice(0, 1) },
    { comparison_id: "other" }, { comparison_id: undefined }]) {
    expect(comparisonGroups(rows(vision, { ...variant, ...patch }))).toEqual([]);
  }
  for (const comparison_id of [undefined, "", " "]) {
    expect(comparisonGroups(rows({ ...vision, comparison_id }, { ...variant, comparison_id }))).toEqual([]);
  }
  const asyncRows = resultsFor({ ...preview, entries: [variant] }, "rt");
  expect(asyncRows).toHaveLength(1);
  expect(comparisonGroups([...rows(vision), ...asyncRows])).toEqual([]);
});

test("invalid streams, partial runs, Quick and task-specific systems cannot enter any board", () => {
  const row = preview.entries[0];
  const wrench = { finger_wrench: 120 };
  const both = { ...wrench, deform_map: 60 };
  const invalid = [
    { delivered_hz: wrench, used_hz: {} },
    { delivered_hz: wrench, used_hz: { finger_wrench: 0 } },
    { delivered_hz: both, used_hz: { finger_wrench: 15 }, deform_format: { encoding: "mm" } },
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

test("partial tactile usage counts only the channels used", () => {
  const delivered_hz = { finger_wrench: 60, deform_map: 30 };
  const row = { ...preview.entries[0], delivered_hz, deform_format: { encoding: "mm" } };
  const entries = [{ finger_wrench: 30 }, { finger_wrench: 30, deform_map: 0 }, { deform_map: 30 },
    { deform_map: 60 }, { finger_wrench: 0, deform_map: 0 }, {}, { other: 30 }]
    .map(used_hz => ({...row, used_hz}));
  const rows = resultsFor({ ...preview, entries }, "sync");
  expect(rows.map(row => row.touch)).toEqual(["Wrench", "Wrench", "Deform"]);
  expect(rows[0].config).toBe(rows[1].config);
  expect(rankResults(rows, "vision", false)).toHaveLength(0);
});

test("map encoding separates configurations and lossless compression does not", () => {
  const rates = { deform_map: 30 };
  const row = { ...preview.entries[0], delivered_hz: rates, used_hz: rates };
  const core = { ...row, tier: "Core", sync: [preview.tasks.map(() => 45)], deform_format: { encoding: "mm" } };
  const full = encoding => ({...row, deform_format: { encoding, compression: "lz4" }});
  const winner = encoding => rankResults(resultsFor({ ...preview, entries: [core, full(encoding)] }, "sync"), "overall")[0];
  expect(winner("tacmap_uint8_v1").tier).toBe("Core");
  expect(winner("mm").tier).toBe("Full");
});

test("old Async results stay off the current board without affecting Sync", () => {
  const row = preview.entries[0];
  const data = { ...preview, entries: [row, {...row, async_settings: undefined},
    {...row, async_settings: {...row.async_settings, replan_ratio: 0.5}}] };
  expect(resultsFor(data, "rt")).toHaveLength(1);
  expect(resultsFor(data, "sync")).toHaveLength(3);
});

test("all task criteria open locally and follow the active task", async ({ page }) => {
  await page.goto(local("index"));
  const trigger = page.getByRole("button", { name: "Success criteria" });
  await expect(page.locator(".task-meta a")).toHaveCount(0);
  const criteria = JSON.parse(readFileSync("src/_data/criteria.json", "utf8"));
  expect(Object.keys(criteria).sort()).toEqual(tasks.map(t => t.id).sort());
  for (const task of tasks) {
    await trigger.click();
    const panel = page.locator("#note-" + task.id);
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAccessibleName(task.title);
    await expect(panel.locator("p")).toHaveText(criteria[task.id]);
    await expect(panel).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await page.locator("[data-task-next]").click();
  }
  await expect(page).toHaveURL(local("index"));
});

test("hover previews, click pins and keyboard dismisses a task note", async ({ page }) => {
  await page.goto(local("index"));
  const button = page.getByRole("button", { name: "Success criteria" });
  const panel = page.locator("#note-pipette_transfer");
  await button.hover();
  await expect(panel).toBeVisible();
  await panel.hover();
  await expect(panel).toBeVisible();
  await page.mouse.move(3, 3);
  await expect(panel).toBeHidden();
  await button.hover();
  await expect(panel).toBeVisible();
  await button.click();
  await page.mouse.move(3, 3);
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(panel).toBeHidden();
  await button.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await button.click();
  await page.locator("[data-task-next]").press("Enter");
  await expect(panel).toBeHidden();
});

test("the protocol explains timing and methods in place", async ({ page }) => {
  await page.goto(local("evaluation-protocol"));
  await expect(page.locator(".timing")).toContainText("10–29");
  await page.getByRole("button", { name: "methods" }).click();
  await expect(page.locator("#note-methods dt")).toHaveCount(12);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Action timing" }).click();
  await expect(page.locator("#note-timing")).toContainText("80%");
  await page.locator("h1").click();
  await expect(page.locator("#note-timing")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
