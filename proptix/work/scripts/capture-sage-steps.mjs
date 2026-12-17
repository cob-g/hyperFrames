// Viewport captures through the sticky "Meet Sage" section, so each of its six steps is recorded.
import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
import fs from "node:fs"; import path from "node:path";
const OUT = path.resolve(process.argv[2]); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ headless: true });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
await p.route(/agent\.proptix\.ai/, (r) => r.abort());
await p.goto("https://proptix.ai/", { waitUntil: "networkidle", timeout: 90000 });
await p.evaluate(() => { const b=[...document.querySelectorAll("button,a")].find(x=>/^accept$/i.test((x.innerText||"").trim())); b&&b.click(); });
await p.waitForTimeout(600);
const box = await p.evaluate(() => { const s=[...document.querySelectorAll("section")].find(x=>/meet sage/i.test(x.innerText)); const r=s.getBoundingClientRect(); return {top:r.top+scrollY,h:r.height}; });
const texts = [];
for (let i = 0; i < 12; i++) {
  const y = box.top + (box.h - 1080) * (i / 11);
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, `sage-scroll-${String(i).padStart(2,"0")}.png`) });
  texts.push(await p.evaluate(() => [...document.querySelectorAll("section")].find(x=>/meet sage/i.test(x.innerText)).innerText.replace(/\s+/g," ").slice(0,600)));
}
console.log(JSON.stringify({ box, texts: [...new Set(texts)] }, null, 1));
await b.close();
