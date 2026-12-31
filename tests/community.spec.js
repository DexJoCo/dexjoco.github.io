import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
import community from "../src/_data/community.json" with { type: "json" };

const local = name => pathToFileURL("dist/" + name + ".html").href;
const home = local("index");
const expiry = Date.parse(community.wechat.expiresAt);

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:/, route => route.abort());
  page.on("pageerror", error => { throw error; });
});

test("Community navigation, Discord invite and both QR buttons", async ({ page }) => {
  await page.clock.setFixedTime(expiry - 60000);
  await page.goto(home);
  const toggle = page.locator("[data-nav-toggle]");
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole("link", { name: "Community" }).click();
  await expect(page).toHaveURL(home + "#community");
  await expect(page.locator("#community h2")).toBeInViewport();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const invite = page.getByRole("link", { name: "Discord", exact: true });
  await expect(invite).toHaveAttribute("href", community.discord.invite);
  await expect(invite).toHaveAttribute("target", "_blank");
  for (const channel of ["discord", "wechat"]) {
    const button = page.locator('[aria-controls="join-' + channel + '"]');
    await button.click();
    const image = page.getByRole("dialog").getByRole("img");
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(image).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
    await expect(page).toHaveURL(home + "#community");
  }
});

test("QR deep links work on load and hash changes without reopening on refresh", async ({ page }) => {
  await page.clock.setFixedTime(expiry - 60000);
  await page.goto(home + "?from=readme#wechat");
  await expect(page.locator("#join-wechat img")).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page).toHaveURL(home + "?from=readme");
  await page.reload();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto(home + "?from=readme#discord");
  await expect(page.locator("#join-discord img")).toBeVisible();
  await page.getByRole("dialog").getByRole("button").click();
  await expect(page).toHaveURL(home + "?from=readme");
});

test("WeChat switches to email at expiry, including on a fresh visit", async ({ page }) => {
  await page.clock.install({ time: expiry - 60000 });
  await page.goto(home + "#wechat");
  const dialog = page.locator("#join-wechat");
  await expect(dialog.locator("img")).toBeVisible();
  await page.clock.fastForward(60000);
  await expect(dialog.locator("img")).toBeHidden();
  await expect(dialog).toContainText("expired");
  await page.reload();
  await expect(dialog.getByRole("link")).toHaveAttribute("href", "mailto:" + community.email + "?subject=DexJoCo%20WeChat%20group%20invitation");
  await expect(dialog.locator("img")).not.toHaveAttribute("src");
});

test("subpage footers open locally with an email fallback on image failure", async ({ page }) => {
  await page.clock.setFixedTime(expiry - 60000);
  await page.route("**/wechat.png*", route => route.abort());
  for (const name of ["leaderboard", "submit", "evaluation-protocol", "tactile-analysis", "dexjoco", "research"]) {
    await page.goto(local(name));
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Discord" })).toBeVisible();
    await footer.getByRole("button", { name: "WeChat" }).click();
    await expect(page.getByRole("dialog")).toContainText("unavailable");
    await expect(page.getByRole("dialog").getByRole("link")).toHaveText(community.email);
    await expect(page).toHaveURL(local(name));
  }
});
