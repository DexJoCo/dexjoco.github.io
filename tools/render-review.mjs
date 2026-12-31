// Run after Eleventy to refresh the static social card and downloadable poster.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome")
});
// Finish both renders before writing to the watched assets directory.
const images = new Map();
try {
  for (const share of [true, false]) {
    const page = await browser.newPage({
      viewport: share ? { width: 1200, height: 630 } : { width: 1080, height: 1520 },
      deviceScaleFactor: share ? 1 : 2,
      offline: true,
      reducedMotion: "reduce"
    });
    await page.goto(pathToFileURL("dist/2026.html").href);
    await page.evaluate(async share => {
      const get = selector => document.querySelector(selector);
      const header = document.createElement("header");
      header.append(get(".brand img"), get(".year-cover h1"));
      const art = get(".year-art");
      const stats = get(".year-stats");
      const deck = get(".year-cover p");
      const works = get(".institution-logos");
      works.querySelectorAll("a:not([data-poster-logo])").forEach(link => link.remove());
      const pair = document.createElement("div");
      pair.className = "pair";
      document.querySelectorAll(".year-pair video").forEach((video, index) => {
        const figure = document.createElement("figure");
        const still = new Image();
        still.src = video.poster;
        const title = document.createElement("figcaption");
        title.textContent = index ? "DexJoCo2  /  Isaac Sim" : "DexJoCo  /  MuJoCo";
        figure.append(still, title);
        pair.append(figure);
      });
      const credit = document.createElement("p");
      credit.textContent = "Selected universities using or extending DexJoCo";
      const footer = document.createElement("footer");
      footer.innerHTML = '<div>See you in 2027.<small>dexjoco.github.io/2026.html</small></div><img src="assets/image/2026/qr.svg" alt="">';
      document.body.replaceChildren(header, art, deck);
      if (!share) document.body.append(stats, pair, credit, works, footer);
      await Promise.all([...document.images].map(async img => {
        img.loading = "eager";
        await img.decode().catch(() => { throw Error("Could not load " + img.src); });
      }));
    }, share);
    await page.addStyleTag({ content: `
      body { padding: 54px 58px; display: flex; flex-direction: column; justify-content: space-between; height: 100vh; }
      header, footer { display: flex; align-items: center; justify-content: space-between; }
      header img { width: 228px; }
      h1 { font-size: 54px; letter-spacing: -.06em; }
      .year-art { width: 100%; flex-shrink: 0; }
      body > p { color: var(--ink); font-weight: 510; font-size: 38px; letter-spacing: -.045em; text-align: center; }
      .year-stats { width: 100%; grid-template-columns: 1.35fr 1.2fr .82fr .96fr; padding: 28px 0; }
      .year-stats dd { font-size: 66px; }
      .year-stats dt { font-size: 21px; }
      .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
      figure img { height: 266px; object-fit: cover; object-position: top; }
      figcaption { font-size: 22px; margin-top: 10px; text-align: left; letter-spacing: -.02em; }
      .pair + p { font-size: 21px; text-align: left; letter-spacing: -.01em; margin-bottom: -16px; }
      .institution-logos a { font-size: 17px; gap: 6px; white-space: nowrap; }
      .institution-logos { grid-template-columns: repeat(6, 1fr); gap: 16px 8px; }
      .institution-logos img { width: 38px; height: 38px; }
      footer { background: var(--ink); color: white; margin: 0 -58px -54px; padding: 28px 58px;
        font-size: 46px; letter-spacing: -.05em; line-height: 1.2; font-weight: 550; }
      footer img { width: 148px; }
      footer small { display: block; color: var(--orange); font-size: 30px; margin-top: 10px; letter-spacing: -.02em; }
      @media (min-width: 1150px) {
        body { padding: 48px 64px; }
        header img { width: 268px; }
        h1 { font-size: 68px; }
        body > p { font-size: 44px; }
      }
    ` });
    await page.evaluate(() => document.fonts.ready);
    if (await page.evaluate(() => document.body.scrollHeight > innerHeight)) throw Error("Poster overflow");
    const file = share ? "share.jpg" : "DexJoCo-2026.png";
    images.set(file, await page.screenshot(share ? { type: "jpeg", quality: 94 } : { type: "png" }));
    await page.close();
  }
} finally {
  await browser.close();
}
for (const [file, bytes] of images) writeFileSync("assets/image/2026/" + file, bytes);
