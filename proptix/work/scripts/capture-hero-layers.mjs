// Capture the light-mode proptix.ai hero as a page plate plus transparent floating cutouts.
// 1920 px viewport, device scale factor 2, cookie banner and chat widget hidden, hero video paused
// on its first frame. The plate is captured with every floating element hidden (no duplicates);
// each element is captured alone with a transparent background (true alpha, original colours).
// Usage: node capture-hero-layers.mjs <outDir>
import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2]);
fs.mkdirSync(OUT, { recursive: true });
const PAD = 10; // CSS px around each cutout (antialiasing, hover rotation)
const PLATE_H = 1500;

const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
await p.route(/agent\.proptix\.ai/, (r) => r.abort());
await p.goto("https://proptix.ai/", { waitUntil: "networkidle", timeout: 90000 });
await p.evaluate(() => { const x = [...document.querySelectorAll("button,a")].find((e) => /^accept$/i.test((e.innerText || "").trim())); x && x.click(); });
await p.waitForTimeout(800);
await p.evaluate(async () => {
  window.scrollTo(0, 0);
  // hide consent layers and the chat widget
  for (const el of document.querySelectorAll("iframe, [id*=cookie], [class*=cookie], [class*=consent]")) el.style.setProperty("display", "none", "important");
  const v = document.querySelector("video");
  if (v) { v.pause(); v.currentTime = 0; await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); }); }
  // split the headline and subline into line spans
  const split = (el, prefix) => {
    const walk = (node) => {
      for (const c of [...node.childNodes]) {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t)); else { const s = document.createElement("span"); s.className = "w-" + prefix; s.textContent = t; frag.appendChild(s); } });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
      }
    };
    walk(el);
    const tops = [];
    for (const s of el.querySelectorAll(".w-" + prefix)) {
      const t = Math.round(s.getBoundingClientRect().top);
      let k = tops.findIndex((x) => Math.abs(x - t) < 8);
      if (k < 0) { tops.push(t); k = tops.length - 1; }
      s.dataset.line = prefix + "-" + (k + 1);
    }
  };
  split(document.querySelector("h1"), "headline");
  split([...document.querySelectorAll("p")].find((e) => /Opportunities uncovered/.test(e.innerText)), "subline");
});
await p.waitForTimeout(400);

// floating elements: [name, selector or line id, lift px, start s]
await p.evaluate(() => {
  let e = document.querySelector("a.logo").parentElement;
  while (e && e !== document.body) { const cs = getComputedStyle(e); if (cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none") break; e = e.parentElement; }
  e.setAttribute("data-pill", "1");
});
const ELEMS = [
  ["nav-pill", "[data-pill]"],
  ["logo", "a.logo"], ["about", "nav a[href*='about'], header a:text-is('About')"], ["meet-sage", "a:text-is('Meet Sage')"],
  ["services", "a.dropdown-toggle"], ["log-in", "a.btn-tertiary"], ["free-trial", "a.btn-black"],
  ["headline-1", "line:headline-1"], ["headline-2", "line:headline-2"],
  ["subline", "p:has-text('Opportunities uncovered')"],
  ["try-free", "a.btn-primary >> nth=0"], ["request-demo", "a.btn-primary >> nth=1"], ["hero-card", "video"],
];
const layout = [];
for (const [name, sel] of ELEMS) {
  const id = await p.evaluate(({ name, sel }) => {
    let els;
    if (sel.startsWith("line:")) els = [...document.querySelectorAll(`[data-line="${sel.slice(5)}"]`)];
    else return null;
    els.forEach((e) => e.setAttribute("data-float", name));
    return els.length;
  }, { name, sel });
  if (id === null) {
    const loc = p.locator(sel).first();
    await loc.evaluate((e, name) => e.setAttribute("data-float", name), name);
  }
}
// rects
const rects = await p.evaluate(() => {
  const out = {};
  for (const e of document.querySelectorAll("[data-float]")) {
    const n = e.dataset.float, r = e.getBoundingClientRect();
    const o = out[n] || { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    o.x0 = Math.min(o.x0, r.left); o.y0 = Math.min(o.y0, r.top + scrollY); o.x1 = Math.max(o.x1, r.right); o.y1 = Math.max(o.y1, r.bottom + scrollY);
    out[n] = o;
  }
  return out;
});
// plate: every floating element hidden
await p.addStyleTag({ content: "[data-float]{visibility:hidden!important}" });
await p.screenshot({ path: path.join(OUT, "plate.png"), clip: { x: 0, y: 0, width: 1920, height: PLATE_H }, fullPage: true });
// each element alone, transparent background
await p.addStyleTag({ content: "html,body{background:transparent!important} *{visibility:hidden!important} .show-one, .show-one *{visibility:visible!important}" });
for (const [name] of ELEMS) {
  const r = rects[name];
  if (!r) { console.log("missing", name); continue; }
  await p.evaluate((n) => { document.querySelectorAll(".show-one").forEach((e) => e.classList.remove("show-one")); document.querySelectorAll(`[data-float="${n}"]`).forEach((e) => e.classList.add("show-one"));
    document.getElementById("pill-only")?.remove();
    if (n === "nav-pill") { const st = document.createElement("style"); st.id = "pill-only"; st.textContent = ".show-one *{visibility:hidden!important}"; document.head.appendChild(st); } }, name);
  const clip = { x: Math.floor(r.x0 - PAD), y: Math.floor(r.y0 - PAD), width: Math.ceil(r.x1 - r.x0 + 2 * PAD), height: Math.ceil(r.y1 - r.y0 + 2 * PAD) };
  await p.screenshot({ path: path.join(OUT, `${name}.png`), clip, omitBackground: true, fullPage: true });
  layout.push({ name, rect: [clip.x, clip.y, clip.width, clip.height] });
}
fs.writeFileSync(path.join(OUT, "layout.json"), JSON.stringify({ scale: 2, plateHeight: PLATE_H, pad: PAD, layers: layout }, null, 1));
console.log(JSON.stringify(layout));
await b.close();
