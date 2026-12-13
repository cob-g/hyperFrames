// Renders the drawn art (desk props, lesson-thumbnail wall, cursor) to transparent PNGs.
// Everything here is invented; no real brands. Usage: node make-art.mjs <outDir>
import { chromium } from "/Users/cob/HyperFrames/node_modules/playwright/index.mjs";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2]);
fs.mkdirSync(OUT, { recursive: true });
const FONTS = "/Users/cob/HyperFrames/proptix/assets/fonts";
const f64 = (f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(FONTS, f)).toString("base64")})`;
const fontCss = `
@font-face{font-family:Hanken;font-weight:300;src:${f64("hanken-300.woff2")}}
@font-face{font-family:Hanken;font-weight:500;src:${f64("hanken-500.woff2")}}
@font-face{font-family:Hanken;font-weight:800;src:${f64("hanken-800.woff2")}}
@font-face{font-family:Anton;font-weight:400;src:${f64("anton-400.woff2")}}
*{box-sizing:border-box;margin:0;padding:0} html,body{background:transparent}
`;

// deterministic PRNG
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const noise = (id, freq, op) => `<svg width="0" height="0" style="position:absolute"><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 ${op}"/></feComponentTransfer></filter></svg>`;

const assets = {};

// ---------- Lesson-thumbnail wall (cold open fly-over) ----------
{
  const R = mulberry32(212);
  const titles = ["WATCH THIS FIRST", "MINDSET RESET", "7 HACKS", "DEEP DIVE", "PART 12", "REPLAY", "BONUS", "Q&A #48", "MUST WATCH",
    "RECAP OF THE RECAP", "LIVE · 3 HRS", "WATCH THIS SECOND", "MASTERCLASS", "THE SECRET", "QUICK WIN", "PART 2 OF 9", "UNLOCKED",
    "BONUS BONUS", "STARTER PACK", "MODULE 9", "WEBINAR", "NEW!", "ROUND-UP", "INTRO TO INTROS", "FAST TRACK", "LESSON 97"];
  const subs = ["Mindset", "Deal hacks", "Motivation", "Replay", "Bonus content", "Recap", "Live stream", "Q&A", "Intro", "Overview",
    "Part two", "Highlights", "Extended cut", "Behind the scenes", "Warm-up", "Pep talk"];
  const pal = [["#3a2a6b", "#e0644a"], ["#0f4c5c", "#f2a541"], ["#5b1f3a", "#ff7a4d"], ["#1d3b6e", "#47c2b1"], ["#4a3a1a", "#f4c95d"],
    ["#203f2b", "#9fd36b"], ["#5a2340", "#f2789f"], ["#24324f", "#ff9a5a"], ["#3d1f54", "#ffb27a"], ["#13404a", "#ffd166"]];
  const COLS = 9, ROWS = 9, W = 600, H = 338, GAP = 40, CAP = 92;
  let cards = "";
  let n = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    n++;
    const p = pal[Math.floor(R() * pal.length)];
    const t = titles[Math.floor(R() * titles.length)];
    const s = subs[Math.floor(R() * subs.length)];
    const lesson = 30 + Math.floor(R() * 180);
    const mm = 4 + Math.floor(R() * 58), ss = Math.floor(R() * 60);
    const prog = 20 + Math.floor(R() * 75);
    const shape = Math.floor(R() * 3);
    const ang = Math.floor(R() * 360);
    const deco = shape === 0 ? `<div style="position:absolute;right:-60px;top:-40px;width:300px;height:300px;border-radius:50%;background:${p[1]};opacity:.55"></div>`
      : shape === 1 ? `<div style="position:absolute;left:-40px;bottom:-80px;width:420px;height:200px;transform:rotate(-12deg);background:${p[1]};opacity:.45"></div>`
        : `<div style="position:absolute;right:30px;bottom:30px;font:400 190px/1 Anton;color:${p[1]};opacity:.5">${lesson}</div>`;
    cards += `<div class="card" style="left:${c * (W + GAP)}px;top:${r * (H + CAP + GAP)}px">
      <div class="thumb" style="background:linear-gradient(${ang}deg,${p[0]},#0b0f1c)">${deco}
        <div class="tt">${t}</div>
        <div class="play"></div><div class="dur">${mm}:${String(ss).padStart(2, "0")}</div>
        <div class="bar"><i style="width:${prog}%"></i></div></div>
      <div class="cap">Lesson ${lesson} of 212 · ${s}</div></div>`;
  }
  const WW = COLS * W + (COLS - 1) * GAP, HH = ROWS * (H + CAP + GAP) - GAP;
  assets["thumbs-wall"] = {
    w: WW + 160, h: HH + 160, html: `<style>${fontCss}
    #a{position:relative;width:${WW + 160}px;height:${HH + 160}px;background:#070b16;padding:80px}
    .card{position:absolute;width:${W}px;margin:80px} .thumb{position:relative;width:${W}px;height:${H}px;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.5)}
    .tt{position:absolute;left:28px;top:26px;right:120px;font:400 64px/1.02 Anton;color:#fff;text-transform:uppercase;text-shadow:0 4px 0 rgba(0,0,0,.35)}
    .play{position:absolute;left:50%;top:56%;width:84px;height:84px;margin:-42px;border-radius:50%;background:rgba(255,255,255,.88)}
    .play:after{content:"";position:absolute;left:33px;top:24px;border-left:28px solid #111;border-top:18px solid transparent;border-bottom:18px solid transparent}
    .dur{position:absolute;right:16px;bottom:22px;background:rgba(0,0,0,.75);color:#fff;font:500 26px Hanken;padding:4px 10px;border-radius:8px}
    .bar{position:absolute;left:0;right:0;bottom:0;height:9px;background:rgba(255,255,255,.25)} .bar i{display:block;height:100%;background:#ff7a4d}
    .cap{margin-top:16px;font:500 30px Hanken;color:#9aa3bb;white-space:nowrap;overflow:hidden}
    </style><div id="a">${cards}</div>`
  };
}

// ---------- Desk mat ----------
assets["desk"] = {
  w: 4800, h: 3000, html: `<style>${fontCss}
  #a{position:relative;width:4800px;height:3000px;background:radial-gradient(ellipse 60% 55% at 50% 48%,#16264f 0%,#0d1834 45%,#070d1f 80%,#050a18 100%)}
  #g{position:absolute;inset:0;filter:url(#n)} #mat{position:absolute;left:700px;top:520px;width:3400px;height:1960px;border-radius:60px;
  background:radial-gradient(ellipse 70% 60% at 50% 45%,#1a2c5c 0%,#13224a 55%,#0f1c3d 100%);box-shadow:0 0 0 6px #1d3266 inset,0 30px 80px rgba(0,0,0,.45)}
  #mat:after{content:"";position:absolute;inset:26px;border-radius:40px;border:3px dashed rgba(185,154,240,.18)}
  </style>${noise("n", 0.6, 0.18)}<div id="a"><div id="mat"></div><div id="g" style="background:#fff;mix-blend-mode:overlay;opacity:.5"></div></div>`
};

// ---------- Laptop base (top view; hinge at the top of the image) ----------
{
  let keys = "";
  const rows = [14, 14, 14, 13, 12];
  let y = 70;
  rows.forEach((n, ri) => {
    const kw = 1180 / n;
    for (let i = 0; i < n; i++) keys += `<div class="k" style="left:${210 + i * kw + (ri === 3 ? 30 : 0)}px;top:${y}px;width:${kw - 12}px"></div>`;
    y += 74;
  });
  keys += `<div class="k" style="left:470px;top:${y}px;width:660px"></div>`;
  assets["laptop-base"] = {
    w: 1600, h: 1080, html: `<style>${fontCss}
    #a{position:relative;width:1600px;height:1080px;border-radius:46px;background:linear-gradient(180deg,#3b445c,#2a3145 60%,#252b3d);box-shadow:inset 0 0 0 3px #4a5470}
    #well{position:absolute;left:180px;top:46px;width:1240px;height:500px;border-radius:18px;background:#10131d}
    .k{position:absolute;height:60px;border-radius:9px;background:linear-gradient(180deg,#232838,#1a1e2b);box-shadow:inset 0 2px 0 rgba(255,255,255,.07)}
    #pad{position:absolute;left:520px;top:600px;width:560px;height:400px;border-radius:24px;background:linear-gradient(180deg,#323a50,#2c3348);box-shadow:inset 0 0 0 2px #46506a}
    #lip{position:absolute;left:700px;bottom:0;width:200px;height:16px;border-radius:12px 12px 0 0;background:#1e2333}
    </style><div id="a"><div id="well"></div>${keys}<div id="pad"></div><div id="lip"></div></div>`
  };
}

// ---------- Laptop lid bezel (front view; screen area transparent) ----------
assets["laptop-bezel"] = {
  w: 1600, h: 1040, html: `<style>${fontCss}
  #a{position:relative;width:1600px;height:1040px}
  svg{position:absolute;inset:0}
  </style><div id="a"><svg width="1600" height="1040"><defs><mask id="m"><rect width="1600" height="1040" rx="44" fill="#fff"/>
  <rect x="40" y="38" width="1520" height="950" rx="10" fill="#000"/></mask></defs>
  <rect width="1600" height="1040" rx="44" fill="#07080c" mask="url(#m)"/>
  <rect x="2" y="2" width="1596" height="1036" rx="43" fill="none" stroke="#4a5470" stroke-width="5" mask="url(#m)"/>
  <rect x="690" y="38" width="220" height="30" rx="12" fill="#07080c"/><circle cx="800" cy="52" r="7" fill="#1b2030"/></svg></div>`
};

// ---------- Notebook with pen ----------
{
  const R = mulberry32(9);
  let lines = "", scr = "";
  for (let i = 0; i < 22; i++) lines += `<line x1="110" x2="800" y1="${170 + i * 44}" y2="${170 + i * 44}" stroke="#b9c3dc" stroke-width="2"/>`;
  const rowsUsed = [0, 1, 2, 4, 5, 7, 9, 10, 11, 13];
  rowsUsed.forEach((ri) => {
    const y = 160 + ri * 44;
    let x = 130, d = `M${x} ${y}`;
    const len = 200 + R() * 430;
    while (x < 130 + len) { x += 14 + R() * 16; d += ` Q${x - 8} ${y - 14 - R() * 10} ${x} ${y - 2 + R() * 4}`; }
    scr += `<path d="${d}" fill="none" stroke="#2b3a78" stroke-width="5" stroke-linecap="round" opacity=".85"/>`;
  });
  scr += `<path d="M560 520 l22 24 l48 -60" fill="none" stroke="#8454c0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  let rings = "";
  for (let i = 0; i < 18; i++) rings += `<rect x="18" y="${80 + i * 58}" width="70" height="16" rx="8" fill="#9aa3bb"/>`;
  assets["notebook"] = {
    w: 980, h: 1240, html: `<style>${fontCss}#a{position:relative;width:980px;height:1240px}</style><div id="a">
    <svg width="980" height="1240"><rect x="40" y="30" width="880" height="1180" rx="26" fill="#2a1f5c"/>
    <rect x="62" y="40" width="840" height="1150" rx="16" fill="#d6d3ca"/>${lines}
    <line x1="150" x2="150" y1="60" y2="1170" stroke="#e0a7b8" stroke-width="3"/>${scr}${rings}
    <g transform="translate(700 760) rotate(28)"><rect x="-22" y="-330" width="44" height="560" rx="20" fill="#3c0c84"/>
    <rect x="-22" y="-330" width="44" height="90" rx="20" fill="#8454c0"/><path d="M-22 230 L0 300 L22 230 Z" fill="#cfd5e6"/></g></svg></div>`
  };
}

// ---------- Sticky notes ----------
for (const [name, col, seed] of [["sticky-lilac", "#c7b3f2", 3], ["sticky-cream", "#efe6c8", 5], ["sticky-mist", "#b9cdf0", 8]]) {
  const R = mulberry32(seed);
  let scr = "";
  for (let i = 0; i < 3; i++) {
    const y = 120 + i * 70; let x = 60, d = `M${x} ${y}`;
    const len = 120 + R() * 150;
    while (x < 60 + len) { x += 12 + R() * 12; d += ` Q${x - 6} ${y - 12 - R() * 8} ${x} ${y}`; }
    scr += `<path d="${d}" fill="none" stroke="#2b3a78" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
  }
  assets[name] = {
    w: 400, h: 400, html: `<style>${fontCss}#a{position:relative;width:400px;height:400px}</style><div id="a"><svg width="400" height="400">
    <path d="M20 20 H380 V350 Q370 382 330 380 H20 Z" fill="${col}"/><path d="M20 20 H380 V60 H20Z" fill="rgba(0,0,0,.06)"/>${scr}</svg></div>`
  };
}

// ---------- Keys with a house tag ----------
assets["keys"] = {
  w: 760, h: 640, html: `<style>${fontCss}#a{position:relative;width:760px;height:640px}</style><div id="a"><svg width="760" height="640">
  <circle cx="240" cy="200" r="70" fill="none" stroke="#c9cfdc" stroke-width="14"/>
  <g transform="translate(300 180) rotate(-8)"><rect x="0" y="-26" width="120" height="70" rx="30" fill="#c9cfdc"/><circle cx="34" cy="9" r="13" fill="#0d1834"/>
  <path d="M110 -6 H360 v22 h-24 v18 h-22 v-18 h-20 v24 h-22 v-24 h-34 H110 Z" fill="#c9cfdc"/></g>
  <g transform="translate(240 270) rotate(64)"><rect x="0" y="-24" width="100" height="62" rx="26" fill="#aeb6c8"/>
  <path d="M90 -4 H300 v18 h-20 v16 h-18 v-16 h-22 v20 h-18 v-20 h-34 H90 Z" fill="#aeb6c8"/></g>
  <g transform="translate(150 120) rotate(-30)"><path d="M0 40 L60 -10 L120 40 V130 Q120 140 110 140 H10 Q0 140 0 130Z" fill="#8454c0"/>
  <circle cx="60" cy="22" r="12" fill="#0d1834"/></g></svg></div>`
};

// ---------- Voice puck (waveform base) ----------
assets["puck"] = {
  w: 440, h: 440, html: `<style>${fontCss}#a{position:relative;width:440px;height:440px}</style><div id="a"><svg width="440" height="440">
  <defs><radialGradient id="g" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1d2b55"/><stop offset="1" stop-color="#0b1430"/></radialGradient></defs>
  <circle cx="220" cy="220" r="210" fill="url(#g)"/><circle cx="220" cy="220" r="206" fill="none" stroke="#3c0c84" stroke-width="6"/>
  <circle cx="220" cy="220" r="150" fill="none" stroke="rgba(185,154,240,.25)" stroke-width="3"/></svg></div>`
};

// ---------- Cursor (the viewer's hand), drawn at 4x ----------
assets["cursor"] = {
  w: 200, h: 280, html: `<style>${fontCss}#a{position:relative;width:200px;height:280px}</style><div id="a"><svg width="200" height="280" viewBox="0 0 50 70">
  <path d="M6 4 L6 52 L18 41 L26 60 L34 56 L26 38 L42 38 Z" fill="#fff" stroke="#0a1430" stroke-width="3.2" stroke-linejoin="round"/></svg></div>`
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const only = process.argv.slice(3);
for (const [name, a] of Object.entries(assets)) {
  if (only.length && !only.includes(name)) continue;
  await page.setViewportSize({ width: Math.min(a.w, 8000), height: Math.min(a.h, 8000) });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body>${a.html}</body></html>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.locator("#a").screenshot({ path: path.join(OUT, `${name}.png`), omitBackground: true });
  console.log("wrote", name, a.w, a.h);
}
await browser.close();
