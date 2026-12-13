// Headless capture of public proptix.ai pages: full page + one crop per section.
// 1920 px wide, device scale factor 2, cookie banner dismissed. No logins, proptix.ai only.
// Usage: node capture-site.mjs <outDir>
import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2]);
const PAGES = [
  ["home", "https://proptix.ai/"],
  ["enterprisecircle", "https://proptix.ai/enterprisecircle/"],
  ["flip180", "https://proptix.ai/flip180/"],
  ["faq", "https://proptix.ai/faq/"],
];

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 2,
  reducedMotion: "no-preference",
});
const report = [];

for (const [slug, url] of PAGES) {
  const page = await ctx.newPage();
  const dir = path.join(OUT, slug);
  fs.mkdirSync(dir, { recursive: true });
  // Never reach the logged-in app.
  await page.route(/agent\.proptix\.ai/, (route) => route.abort());
  await page.goto(url, { waitUntil: "networkidle", timeout: 90000 }).catch((e) => console.log(slug, "goto:", e.message));
  await page.waitForTimeout(1500);

  // Dismiss cookie / consent banners: click an accept-style button if one is visible.
  const dismissed = await page.evaluate(() => {
    const words = /^(accept|accept all|allow all|agree|i agree|got it|ok|okay|allow cookies|accept cookies)$/i;
    const btns = [...document.querySelectorAll("button, a, [role=button]")].filter((b) => {
      const t = (b.innerText || "").trim();
      const r = b.getBoundingClientRect();
      return words.test(t) && r.width > 0 && r.height > 0;
    });
    if (btns[0]) { btns[0].click(); return (btns[0].innerText || "").trim(); }
    return null;
  });
  await page.waitForTimeout(800);

  // Scroll through to trigger lazy images and scroll-reveal animations, then return to top.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(220);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);

  // Any banner still visible after the click? Hide fixed-position consent layers only.
  const hidden = await page.evaluate(() => {
    let n = 0;
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if ((cs.position === "fixed" || cs.position === "sticky") && /cookie|consent|gdpr/i.test(el.id + " " + el.className + " " + (el.innerText || "").slice(0, 200))) {
        el.style.setProperty("display", "none", "important"); n++;
      }
    }
    return n;
  });

  await page.screenshot({ path: path.join(dir, "full.png"), fullPage: true });

  // Per-section crops: <section> elements, else large direct children of main/body.
  const sections = await page.evaluate(() => {
    let els = [...document.querySelectorAll("section")];
    if (els.length < 2) els = [...(document.querySelector("main") || document.body).children];
    return els
      .map((el, i) => {
        const r = el.getBoundingClientRect();
        const h = el.querySelector("h1,h2,h3");
        return { i, top: r.top + window.scrollY, height: r.height, width: r.width, heading: h ? h.innerText.trim().slice(0, 80) : "", id: el.id || "" };
      })
      .filter((s) => s.height > 120 && s.width > 600);
  });
  const handles = await page.$$(sections.length && (await page.$("section")) ? "section" : "main > *, body > *");
  const crops = [];
  let k = 0;
  for (const s of sections) {
    const h = handles[s.i];
    if (!h) continue;
    k++;
    const name = `section-${String(k).padStart(2, "0")}-${(s.heading || s.id || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}.png`;
    try {
      await h.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await h.screenshot({ path: path.join(dir, name) });
      crops.push({ file: name, heading: s.heading, height: Math.round(s.height) });
    } catch (e) { crops.push({ file: name, error: e.message }); }
  }
  const title = await page.title();
  report.push({ slug, url, title, dismissed, hiddenBanners: hidden, pageHeight: height, crops });
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, "capture-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
