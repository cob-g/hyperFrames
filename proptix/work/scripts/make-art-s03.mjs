// Renders the S03-S05 desk props to transparent PNGs (invented art, no brands).
// trophy.png: the garish "100% watched" trophy the cursor nudges off the desk (S03 "not" gag).
// Usage: node work/scripts/make-art-s03.mjs assets/art
import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";
const OUT = path.resolve(process.argv[2]);
const FONTS = "/Users/cob/HyperFrames/proptix/assets/fonts";
const f64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, f)).toString("base64")})`;
const css = `@font-face{font-family:Anton;src:${f64("anton-400.woff2")}}
@font-face{font-family:Hanken;font-weight:800;src:${f64("hanken-800.woff2")}}
*{margin:0;padding:0;box-sizing:border-box} html,body{background:transparent}`;
const trophy = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
 <defs>
  <linearGradient id="cup" x1="0" x2="1"><stop offset="0" stop-color="#c9441c"/><stop offset=".28" stop-color="#ff9a5c"/><stop offset=".42" stop-color="#ffe2c4"/><stop offset=".55" stop-color="#ff8a4d"/><stop offset="1" stop-color="#b33a16"/></linearGradient>
  <linearGradient id="stem" x1="0" x2="1"><stop offset="0" stop-color="#a5361a"/><stop offset=".45" stop-color="#ff9a5c"/><stop offset="1" stop-color="#93301a"/></linearGradient>
  <linearGradient id="base" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a2216"/><stop offset="1" stop-color="#1b0e08"/></linearGradient>
 </defs>
 <!-- handles -->
 <path d="M150 120 C40 120 30 300 190 330" fill="none" stroke="#e8642f" stroke-width="34" stroke-linecap="round"/>
 <path d="M450 120 C560 120 570 300 410 330" fill="none" stroke="#e8642f" stroke-width="34" stroke-linecap="round"/>
 <!-- bowl -->
 <path d="M120 70 H480 C480 270 420 380 300 400 C180 380 120 270 120 70 Z" fill="url(#cup)"/>
 <ellipse cx="300" cy="72" rx="180" ry="26" fill="#ffd2ad"/><ellipse cx="300" cy="74" rx="160" ry="17" fill="#8f2e12"/>
 <!-- star -->
 <path d="M300 150 L322 205 L380 207 L334 242 L351 298 L300 265 L249 298 L266 242 L220 207 L278 205 Z" fill="#fff4e6" opacity=".95"/>
 <!-- stem -->
 <path d="M270 395 H330 L340 520 H260 Z" fill="url(#stem)"/>
 <rect x="200" y="515" width="200" height="40" rx="10" fill="#e8642f"/>
 <!-- plinth -->
 <rect x="110" y="550" width="380" height="240" rx="18" fill="url(#base)"/>
 <rect x="140" y="585" width="320" height="170" rx="10" fill="#ff7a4d"/>
 <text x="300" y="675" text-anchor="middle" font-family="Anton" font-size="92" fill="#1b0e08">100%</text>
 <text x="300" y="735" text-anchor="middle" font-family="Anton" font-size="52" letter-spacing="3" fill="#1b0e08">WATCHED</text>
 <!-- sparkles -->
 <path d="M520 40 l8 22 22 8 -22 8 -8 22 -8 -22 -22 -8 22 -8z" fill="#ffe2c4"/>
 <path d="M70 380 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6z" fill="#ffe2c4"/>
</svg>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1 });
await page.setContent(`<html><head><style>${css}</style></head><body>${trophy}</body></html>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(OUT, "trophy.png"), omitBackground: true });
await browser.close();
console.log("trophy.png");
