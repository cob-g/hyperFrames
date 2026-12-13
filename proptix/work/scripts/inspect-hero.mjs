import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await p.route(/agent\.proptix\.ai/, (r) => r.abort());
await p.goto("https://proptix.ai/", { waitUntil: "networkidle", timeout: 90000 });
await p.evaluate(() => { const x=[...document.querySelectorAll("button,a")].find(e=>/^accept$/i.test((e.innerText||"").trim())); x&&x.click(); });
await p.waitForTimeout(800);
const info = await p.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)]; };
  const pick = (sel) => [...document.querySelectorAll(sel)].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.top + scrollY < 1300; })
    .map(e => ({ tag: e.tagName, cls: (e.className && e.className.baseVal === undefined ? e.className : "").toString().slice(0, 60), txt: (e.innerText || e.alt || e.src || "").toString().trim().slice(0, 50), rect: r(e) }));
  return { nav: pick("nav a, nav button, header a, header button, nav img, header img"), h: pick("h1, h1 *"), p: pick("section:first-of-type p, main p"), btn: pick("section a, section button"), media: pick("video, section img, iframe"), bg: getComputedStyle(document.body).background.slice(0, 200) };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
