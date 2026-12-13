#!/usr/bin/env node
// Generate a v5 lesson cover still (1920x1080 PNG) in one of the client's two cover designs.
//
//   layout "launchpad" (default) - the Operator Launchpad cover, measured from the client's Lesson 02 cover
//     (assets/cover/reference-cover-launchpad-source.png in this skill): proptix.ai lockup, white series line,
//     "LESSON 0N" pill, two-tone title, description, five icon rings around a central panel on a dashed orbit,
//     and a four-feature strip along the bottom.
//   layout "dealpath" - the Operator Deal Path cover (client's FIND / ASSESS covers): letter-spaced PROPTIX wordmark
//     with a short cyan rule, pale-blue series line, the PHASE name in the pill ("ASSESS"), a benefit title of 2-3
//     lines (first line white, the rest cyan), one short sentence, four icon rings around the panel, no feature strip.
//
// The central panel is the lesson: pick a `scene` that draws the lesson's own subject (find, assess, control, fund,
// deliver, exit) or compose one from blocks. The rings default to that scene's topic icons. Never reuse one generic
// panel for every lesson (client feedback 2026-11-23: "hindi nagbabago ang icon based on the lesson").
//
// Usage: node px5-cover.mjs <cover.json> <out.png> [--logo path/to/proptix-mark.png] [--keep dir]
// cover.json (launchpad): { "series", "pill": "LESSON 01", "title": [white, cyan], "desc", "panel": "OPERATOR",
//   "scene"?, "rings": [5 icons: top, top-left, top-right, bottom-left, bottom-right]?, "illustration": "corners"? (the
//   client's newer unlabelled panel with 4 corner rings [TL, TR, BL, BR] and bold solid icons), "features": [{ "icon", "title", "line" } x4], "titleSize"? }
// cover.json (dealpath): { "layout": "dealpath", "series": "OPERATOR DEAL PATH", "pill": "ASSESS",
//   "title": ["Know Your", "Numbers Before", "You Commit"], "white": 1, "desc": "...", "scene": "assess",
//   "rings": [4 icons: top-left, top-right, bottom-left, bottom-right]?, "titleSize"? }
// scene: a preset name (SCENES below) or an array of blocks [type, x, y, w, h] in 0-1 panel units, e.g.
//   blocks: app, search, listing, house, house-sold, lines, calc, bars, checklist, rows, doc, gantt, donut, coins, trend, icon:<name>
//   e.g. [["search", 0, 0, 1, .17], ["listing", 0, .23, 1, .23], ["icon:key", .6, .5, .4, .3]].
// Icons are the builder's icon names (build-proptix-v5.mjs ICONS) plus the cover icons below.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !['--logo', '--keep'].includes(args[i - 1]));
if (pos.length < 2) { console.error('Usage: node px5-cover.mjs <cover.json> <out.png> [--logo mark.png] [--keep dir]'); process.exit(1); }
const spec = JSON.parse(readFileSync(resolve(pos[0]), 'utf8'));
const out = resolve(pos[1]);
const logo = resolve(opt('--logo', resolve(HERE, '../assets/brand/proptix-mark.png')));
if (!existsSync(logo)) { console.error(`missing logo ${logo}`); process.exit(1); }
const LAYOUT = spec.layout === 'dealpath' ? 'dealpath' : 'launchpad';

// the builder's icon set, so covers and lessons share one drawing language, plus topic icons for covers
const src = readFileSync(join(HERE, 'build-proptix-v5.mjs'), 'utf8');
const ICONS = {
  ...Function(`return {${src.match(/const ICONS = \{([\s\S]*?)\n\};/)[1]}}`)(),
  houses: '<path d="M1.5 12 5 8.5 8.5 12v6h-7zM8.5 12 12 8.5l3.5 3.5v6h-7zM15.5 12 19 8.5l3.5 3.5v6h-7z"/><path d="M1 21h22"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="3.5" rx=".5"/><path d="M8.5 12.5h.01M12 12.5h.01M15.5 12.5h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 18.5h.01M12 18.5h.01M15.5 18.5h.01"/>',
  risk: '<path d="M12 2 18.5 12.5h-13z"/><path d="M12 6.2v2.6M12 10.6h.01"/><path d="M12 14v3.2L6.5 21M12 17.2l5.5 3.8"/><path d="M5.6 18.4l.9 2.6 2.7-.2M18.4 18.4l-.9 2.6-2.7-.2"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M9 15h.01M15 15h.01M11 21v-4h2v4"/>',
  bank: '<path d="M3 9 12 4l9 5z"/><path d="M5 10.5v6.5M9.5 10.5v6.5M14.5 10.5v6.5M19 10.5v6.5M3 20h18"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8 20 3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
  contract: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 12.5h6M7.5 17c1-1.6 2-1.6 2.5 0s1.5 1.6 2.5 0 1.5-1 2.5 0"/>',
  coins: '<ellipse cx="9" cy="6" rx="6" ry="2.5"/><path d="M3 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6"/><path d="M3 10v4c0 1.4 2.7 2.5 6 2.5"/><ellipse cx="16" cy="14.5" rx="5" ry="2.2"/><path d="M11 14.5v4c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2v-4"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17.5" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.3 10.6l1.3 1.3 2.1-2.3M13.4 10.9h2.8M8.3 15.4l1.3 1.3 2.1-2.3M13.4 15.7h2.8"/>',
  moneybag: '<path d="M9 2.8h6l-1.7 3.4h-2.6z"/><path d="M10.7 6.2C6.6 8 4 12 4 15.5 4 19 7 21.2 12 21.2s8-2.2 8-5.7c0-3.5-2.6-7.5-6.7-9.3"/><path d="M13.9 11.3c-.4-.8-1.1-1.2-1.9-1.2-1.1 0-1.9.6-1.9 1.5 0 2.1 3.9 1.1 3.9 3.2 0 .9-.9 1.6-2 1.6-.9 0-1.7-.5-2-1.3M12 9.1v1M12 16.4v1"/>',
  summit: '<path d="M1.8 20.8 9 9.2l3.4 5.3L15 11l7.2 9.8z"/><path d="M15 11V3"/><path d="M15 3.2h4.6l-1.3 1.9 1.3 1.9H15"/>',
  doccheck: '<path d="M14 2.5H6.2A2.2 2.2 0 0 0 4 4.7v14.6a2.2 2.2 0 0 0 2.2 2.2H11"/><path d="M14 2.5 19.5 8v3"/><path d="M14 2.5V8h5.5"/><path d="M7.5 11h6M7.5 14.5h3"/><circle cx="17" cy="17" r="4.6"/><path d="m15 17.1 1.4 1.4 2.7-2.9"/>',
  badge: '<circle cx="12" cy="9.5" r="6.5"/><path d="m9.4 9.6 1.8 1.8 3.4-3.6"/><path d="M8.2 14.8 7 21.5l5-2.6 5 2.6-1.2-6.7"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  gantt: '<path d="M3 3v18h18"/><path d="M7 7h6M10 11h8M8 15h6"/>',
};
const iconSvg = (n, size, sw = 2) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ICONS.dot}</svg>`;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const warn = m => console.warn(`warning: ${m}`);

const CYAN = '#14D8F8', NAVY = '#011E48', BLUE = '#1F7BFF', BLUE2 = '#1662E0', TILE = '#03295F', EDGE = '#2B8CFF';

// ---- scene blocks: each draws the lesson's subject inside the central panel (absolute px) ----
const r1 = n => Math.round(n * 10) / 10;
const tile = (x, y, w, h, r = 16) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(r)}" fill="${TILE}" stroke="${EDGE}" stroke-width="4"/>`;
const bar = (x, y, w, h, c = BLUE) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(w, h))}" height="${r1(h)}" rx="${r1(h / 2)}" fill="${c}"/>`;
const checkCircle = (cx, cy, r) => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${CYAN}" stroke-width="${r1(Math.max(3, r * .2))}"/><path d="M${r1(cx - r * .45)} ${r1(cy + r * .02)}l${r1(r * .32)} ${r1(r * .32)}l${r1(r * .6)} ${r1(-r * .66)}" fill="none" stroke="${CYAN}" stroke-width="${r1(Math.max(3, r * .2))}" stroke-linecap="round" stroke-linejoin="round"/>`;
const checkBox = (x, y, s) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" rx="${r1(s * .18)}" fill="none" stroke="${CYAN}" stroke-width="${r1(Math.max(3, s * .12))}"/><path d="M${r1(x + s * .22)} ${r1(y + s * .52)}l${r1(s * .2)} ${r1(s * .2)}l${r1(s * .38)} ${r1(-s * .42)}" fill="none" stroke="${CYAN}" stroke-width="${r1(Math.max(3, s * .12))}" stroke-linecap="round" stroke-linejoin="round"/>`;
const glyph = (name, x, y, s, color = CYAN, sw = 2) => `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" overflow="visible">${ICONS[name] || ICONS.dot}</svg>`;
const buildingArt = (x, y, s) => {
  const bx = x + s * .24, by = y + s * .18, bw = s * .52, bh = s * .66;
  let win = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) win += `<rect x="${r1(bx + bw * (.14 + c * .27))}" y="${r1(by + bh * (.12 + r * .22))}" width="${r1(bw * .18)}" height="${r1(bh * .12)}" rx="1.5" fill="${TILE}"/>`;
  return `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" rx="3" fill="${BLUE}"/>${win}<rect x="${r1(bx + bw * .38)}" y="${r1(by + bh * .78)}" width="${r1(bw * .24)}" height="${r1(bh * .22)}" fill="${TILE}"/>`;
};
const houseArt = (x, y, w, h) => {
  const s = Math.min(w, h * 1.15) * .62, cx = x + w / 2, base = y + h * .84, bw = s, bh = s * .52;
  const roofY = base - bh - s * .42;
  return `<path d="M${r1(cx - bw * .62)} ${r1(base - bh)}L${r1(cx)} ${r1(roofY)}L${r1(cx + bw * .62)} ${r1(base - bh)}" fill="none" stroke="${CYAN}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>
<rect x="${r1(cx - bw / 2)}" y="${r1(base - bh)}" width="${r1(bw)}" height="${r1(bh)}" fill="${BLUE}" stroke="${CYAN}" stroke-width="4"/>
<rect x="${r1(cx - bw * .1)}" y="${r1(base - bh * .62)}" width="${r1(bw * .2)}" height="${r1(bh * .62)}" fill="${TILE}"/>
<rect x="${r1(cx - bw * .38)}" y="${r1(base - bh * .78)}" width="${r1(bw * .18)}" height="${r1(bh * .26)}" fill="${TILE}"/><rect x="${r1(cx + bw * .2)}" y="${r1(base - bh * .78)}" width="${r1(bw * .18)}" height="${r1(bh * .26)}" fill="${TILE}"/>
<path d="M${r1(x + w * .1)} ${r1(base)}H${r1(x + w * .9)}" stroke="${EDGE}" stroke-width="4" stroke-linecap="round"/>`;
};
const BLOCKS = {
  search: (x, y, w, h) => `${tile(x, y, w, h, h * .32)}<circle cx="${r1(x + h * .48)}" cy="${r1(y + h * .46)}" r="${r1(h * .19)}" fill="none" stroke="${CYAN}" stroke-width="5"/><path d="M${r1(x + h * .62)} ${r1(y + h * .6)}l${r1(h * .14)} ${r1(h * .14)}" stroke="${CYAN}" stroke-width="5" stroke-linecap="round"/>${bar(x + h * .95, y + h * .32, w * .42, h * .13, '#5FB7FF')}${bar(x + h * .95, y + h * .56, w * .26, h * .11, BLUE2)}`,
  listing: (x, y, w, h) => {
    const s = h - 24, bx = x + s + 36;
    return `${tile(x, y, w, h)}<rect x="${r1(x + 12)}" y="${r1(y + 12)}" width="${r1(s)}" height="${r1(s)}" rx="10" fill="#0A3E86" stroke="${EDGE}" stroke-width="3"/>${buildingArt(x + 12, y + 12, s)}${bar(bx, y + h * .26, w * .34, h * .12, '#5FB7FF')}${bar(bx, y + h * .47, w * .22, h * .1, BLUE2)}${bar(bx, y + h * .65, w * .28, h * .1, BLUE2)}${checkCircle(x + w - h * .42, y + h / 2, h * .2)}`;
  },
  house: (x, y, w, h) => `${tile(x, y, w, h)}${houseArt(x, y, w, h)}`,
  'house-sold': (x, y, w, h) => `${tile(x, y, w, h)}${houseArt(x, y, w, h)}<g transform="rotate(-10 ${r1(x + w * .74)} ${r1(y + h * .24)})"><rect x="${r1(x + w * .56)}" y="${r1(y + h * .13)}" width="${r1(w * .34)}" height="${r1(h * .2)}" rx="8" fill="${CYAN}"/><text x="${r1(x + w * .73)}" y="${r1(y + h * .27)}" text-anchor="middle" class="stxt" font-size="${r1(h * .13)}">SOLD</text></g>`,
  lines: (x, y, w, h, n = 3) => Array.from({ length: n }, (_, i) => bar(x, y + (h / n) * i + h / n * .3, w * [1, .74, .56, .82][i % 4], h / n * .3, i ? BLUE2 : '#5FB7FF')).join(''),
  calc: (x, y, w, h) => {
    let keys = '';
    const kx = x + w * .14, ky = y + h * .42, kw = w * .72, kh = h * .46;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) keys += `<rect x="${r1(kx + c * kw / 4 + 3)}" y="${r1(ky + r * kh / 3 + 3)}" width="${r1(kw / 4 - 6)}" height="${r1(kh / 3 - 6)}" rx="3" fill="${c === 3 ? CYAN : BLUE}"/>`;
    return `${tile(x, y, w, h)}<rect x="${r1(x + w * .14)}" y="${r1(y + h * .12)}" width="${r1(w * .72)}" height="${r1(h * .2)}" rx="5" fill="#0A3E86" stroke="${EDGE}" stroke-width="3"/>${keys}`;
  },
  bars: (x, y, w, h) => {
    const hs = [.38, .58, .8, 1], gap = w * .08, bw = (w - gap * 5) / 4, base = y + h * .94;
    return `${hs.map((k, i) => `<rect x="${r1(x + gap + i * (bw + gap))}" y="${r1(base - h * .84 * k)}" width="${r1(bw)}" height="${r1(h * .84 * k)}" rx="5" fill="url(#barG)"/>`).join('')}<path d="M${r1(x)} ${r1(base)}H${r1(x + w)}" stroke="${EDGE}" stroke-width="4" stroke-linecap="round"/>`;
  },
  checklist: (x, y, w, h, n = 3) => Array.from({ length: n }, (_, i) => {
    const rh = h / n, s = Math.min(rh * .62, 44), cy = y + rh * i + rh / 2;
    return `${checkBox(x, cy - s / 2, s)}${bar(x + s + 16, cy - s * .12, (w - s - 16) * [.9, .72, .82][i % 3], Math.max(8, s * .24), i ? BLUE2 : '#5FB7FF')}`;
  }).join(''),
  rows: (x, y, w, h, n = 3) => Array.from({ length: n }, (_, i) => {
    const rh = h / n, cy = y + rh * i + rh / 2, r = Math.min(rh * .28, 26);
    return `${checkCircle(x + r + 4, cy, r)}${bar(x + r * 2 + 26, cy - r * .5, (w - r * 2 - 26) * .78, r * .46, BLUE)}${bar(x + r * 2 + 26, cy + r * .22, (w - r * 2 - 26) * .55, r * .4, BLUE2)}`;
  }).join(''),
  doc: (x, y, w, h) => {
    const f = Math.min(w, h) * .2;
    return `<path d="M${r1(x)} ${r1(y + 14)}a14 14 0 0 1 14-14H${r1(x + w - f)}L${r1(x + w)} ${r1(y + f)}V${r1(y + h - 14)}a14 14 0 0 1-14 14H${r1(x + 14)}a14 14 0 0 1-14-14z" fill="${TILE}" stroke="${EDGE}" stroke-width="4"/><path d="M${r1(x + w - f)} ${r1(y)}V${r1(y + f)}H${r1(x + w)}" fill="none" stroke="${EDGE}" stroke-width="4"/>
${bar(x + w * .14, y + h * .1, w * .5, h * .045, '#5FB7FF')}${[.22, .3, .38, .46, .54].map((k, i) => bar(x + w * .14, y + h * k, w * [.72, .6, .68, .5, .64][i], h * .032, BLUE2)).join('')}
<path d="M${r1(x + w * .14)} ${r1(y + h * .76)}c${r1(w * .06)} ${r1(-h * .08)} ${r1(w * .12)} ${r1(-h * .08)} ${r1(w * .14)} 0s${r1(w * .08)} ${r1(h * .07)} ${r1(w * .14)} 0 ${r1(w * .1)} ${r1(-h * .05)} ${r1(w * .14)} 0" fill="none" stroke="${CYAN}" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
${bar(x + w * .14, y + h * .82, w * .42, 4, EDGE)}${checkCircle(x + w * .76, y + h * .8, Math.min(w, h) * .11)}`;
  },
  gantt: (x, y, w, h) => {
    const rows = [[.0, .42], [.22, .4], [.46, .3], [.62, .32]], top = y + h * .14, rh = (h * .8) / rows.length;
    return `${tile(x, y, w, h)}${rows.map(([s, l], i) => `${bar(x + w * .08, top + rh * i + rh * .3, w * .84, rh * .34, '#0A3E86')}${bar(x + w * .08 + w * .84 * s, top + rh * i + rh * .3, w * .84 * l, rh * .34, i === 3 ? CYAN : BLUE)}`).join('')}<path d="M${r1(x + w * .7)} ${r1(y + h * .1)}V${r1(y + h * .92)}" stroke="${CYAN}" stroke-width="3" stroke-dasharray="6 6"/>`;
  },
  donut: (x, y, w, h) => {
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * .3, c = 2 * Math.PI * r;
    const seg = (from, len, col) => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${col}" stroke-width="${r1(r * .42)}" stroke-dasharray="${r1(c * len - 6)} ${r1(c)}" stroke-dashoffset="${r1(-c * from)}" transform="rotate(-90 ${r1(cx)} ${r1(cy)})"/>`;
    return `${tile(x, y, w, h)}${seg(0, .46, CYAN)}${seg(.46, .32, BLUE)}${seg(.78, .22, '#0A57C8')}`;
  },
  coins: (x, y, w, h) => {
    const stacks = [3, 5, 7], cw = w * .26, gap = (w - cw * 3) / 4, ch = Math.min(h * .1, cw * .3), base = y + h * .92;
    let g = '';
    stacks.forEach((n, i) => { const cx = x + gap + i * (cw + gap) + cw / 2; for (let k = 0; k < n; k++) { const cy = base - k * ch * .95; g += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(cw / 2)}" ry="${r1(ch / 2)}" fill="${k === n - 1 ? CYAN : BLUE}" stroke="${TILE}" stroke-width="2"/>`; } });
    return g;
  },
  // the panel IS the document: text lines and a signature (CONTROL: "LOI / PURCHASE AGREEMENT")
  docbody: (x, y, w, h) => `${[0, 1, 2, 3, 4, 5].map(i => bar(x, y + h * (.04 + i * .12), w * [.82, .6, .86, .7, .5, .76][i], Math.max(8, h * .035), i % 2 ? BLUE2 : BLUE)).join('')}
<path d="M${r1(x + 4)} ${r1(y + h * .9)}c${r1(w * .05)} ${r1(-h * .14)} ${r1(w * .1)} ${r1(-h * .14)} ${r1(w * .08)} ${r1(-h * .02)}s${r1(-w * .05)} ${r1(h * .08)} ${r1(w * .02)} ${r1(h * .02)} ${r1(w * .08)} ${r1(-h * .06)} ${r1(w * .12)} ${r1(-h * .02)}" fill="none" stroke="${CYAN}" stroke-width="4" stroke-linecap="round"/>${bar(x + w * .2, y + h * .9, w * .3, 3, EDGE)}`,
  // rising bars with a sweeping arrow over them (EXIT: "FINAL OUTCOME")
  growth: (x, y, w, h) => {
    const n = 4, gap = w * .07, bw = (w * .78 - gap * (n - 1)) / n, base = y + h, x0 = x + w * .11;
    const bars = [.3, .45, .62, .82].map((k, i) => `<rect x="${r1(x0 + i * (bw + gap))}" y="${r1(base - h * .62 * k)}" width="${r1(bw)}" height="${r1(h * .62 * k)}" rx="4" fill="${i === 3 ? CYAN : BLUE}" ${i === 3 ? 'filter="url(#glow)"' : ''}/>`).join('');
    const ax = x + w * .02, ay = y + h * .66, bx = x + w * .94, by = y + h * .06;
    return `${bars}<path d="M${r1(ax)} ${r1(ay)}C${r1(x + w * .4)} ${r1(y + h * .5)} ${r1(x + w * .66)} ${r1(y + h * .3)} ${r1(bx)} ${r1(by)}" fill="none" stroke="${CYAN}" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/><path d="M${r1(bx - 26)} ${r1(by + 2)}L${r1(bx)} ${r1(by)}L${r1(bx - 8)} ${r1(by + 25)}" fill="none" stroke="${CYAN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  },
  // a small app window (the platform itself): title bar dots, sidebar, content lines and a mini chart
  app: (x, y, w, h) => {
    const tb = Math.min(h * .16, 30), sx = x + 14, sy = y + tb + 12, sw = w * .24, ch = h - tb - 26;
    const cx = sx + sw + 14, cw = x + w - 14 - cx;
    const dots = [0, 1, 2].map(i => `<circle cx="${r1(x + 18 + i * 16)}" cy="${r1(y + tb / 2 + 4)}" r="4.5" fill="${i ? EDGE : CYAN}"/>`).join('');
    const side = [0, 1, 2, 3].map(i => bar(sx + 10, sy + 12 + i * ch * .22, sw - 20, Math.max(7, ch * .07), i === 1 ? CYAN : BLUE2)).join('');
    const bh = ch * .5, bw = cw * .5;
    const chart = [.4, .62, .48, .85, 1].map((k, i) => `<rect x="${r1(cx + 6 + i * bw / 5)}" y="${r1(sy + ch - 4 - bh * .82 * k)}" width="${r1(bw / 5 - 8)}" height="${r1(bh * .82 * k)}" rx="3" fill="url(#barG)"/>`).join('');
    return `${tile(x, y, w, h)}<path d="M${r1(x + 2)} ${r1(y + tb + 4)}H${r1(x + w - 2)}" stroke="${EDGE}" stroke-width="3"/>${dots}
<rect x="${r1(sx)}" y="${r1(sy)}" width="${r1(sw)}" height="${r1(ch)}" rx="8" fill="#0A3E86"/>${side}
${bar(cx, sy + 6, cw * .62, Math.max(9, ch * .09), '#5FB7FF')}${bar(cx, sy + 6 + ch * .17, cw * .42, Math.max(7, ch * .07), BLUE2)}
${chart}${checkCircle(cx + cw * .78, sy + ch * .7, Math.min(cw * .14, ch * .2))}`;
  },
  trend: (x, y, w, h) => {
    const pts = [[.08, .78], [.28, .62], [.46, .68], [.66, .4], [.88, .2]].map(([a, b]) => [x + w * a, y + h * b]);
    return `${tile(x, y, w, h)}${[.3, .52, .74].map(k => `<path d="M${r1(x + w * .06)} ${r1(y + h * k)}H${r1(x + w * .94)}" stroke="#0A3E86" stroke-width="2"/>`).join('')}<polyline points="${pts.map(p => p.map(r1).join(',')).join(' ')}" fill="none" stroke="${CYAN}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)"/>${pts.map(([a, b]) => `<circle cx="${r1(a)}" cy="${r1(b)}" r="7" fill="${CYAN}"/>`).join('')}`;
  },
};
// one preset per lesson subject; the rings default to icons of the same subject (top-left, top-right, bottom-left, bottom-right, top)
// Each scene sets the panel content, its topic rings (TL, TR, BL, BR, top) AND its composition, so the whole right side
// changes with the content, like the client's Deal Path covers (measured 2026-11-23):
//   shape   panel proportions: portrait | square | wide | tall
//   title   a cyan heading inside the panel ("FINAL OUTCOME", ["LOI / PURCHASE", "AGREEMENT"]); underline: true/false
//   hero    a large object breaking out of a panel corner: { shape: shield | badge | circle, icon, at: br | bl | tr | tl }
//   rings   ring arrangement: corners | stagger | sides | arc
//   connector  elbow | dot (short line ending in a node) | circuit (a bus with a branch to every row)
//   ringStyle  solid (FIND / ASSESS) | outline (CONTROL / EXIT)
// A cover can override any of these with "composition": { ... }.
const SCENES = {
  checklist: { blocks: [['rows', .05, .0, .95, 1]], rings: ['target', 'flag', 'docsearch', 'users', 'orbit'],
    comp: { shape: 'portrait', rings: 'corners', connector: 'elbow', ringStyle: 'solid' } },
  find: { blocks: [['search', 0, 0, 1, .16], ['listing', 0, .22, 1, .24], ['listing', 0, .49, 1, .24], ['listing', 0, .76, 1, .24]], rings: ['pin', 'target', 'search', 'chart', 'building'],
    comp: { shape: 'portrait', rings: 'stagger', connector: 'circuit', ringStyle: 'solid', branches: [.6, .77, .88] } },
  assess: { blocks: [['house', 0, 0, .48, .38], ['lines', .55, .04, .45, .3], ['bars', 0, .46, .46, .54], ['calc', .54, .44, .46, .32], ['checklist', .54, .8, .46, .2, 2]], rings: ['houses', 'calculator', 'chart', 'risk', 'money'],
    comp: { shape: 'square', rings: 'corners', connector: 'dot', ringStyle: 'solid' } },
  control: { blocks: [['docbody', 0, 0, .78, 1]], rings: ['building', 'search', 'clipboard', 'clock', 'contract'],
    comp: { shape: 'portrait', title: ['LOI / PURCHASE', 'AGREEMENT'], hero: { shape: 'shield', icon: 'check', at: 'br' }, rings: 'sides', connector: 'dot', ringStyle: 'outline' } },
  fund: { blocks: [['donut', 0, 0, .44, .5], ['lines', .52, .08, .48, .34], ['coins', 0, .58, .44, .42], ['bars', .52, .54, .48, .46]], rings: ['bank', 'coins', 'chart', 'money', 'file'],
    comp: { shape: 'wide', title: 'SOURCES & USES', underline: true, rings: 'arc', connector: 'elbow', ringStyle: 'solid' } },
  deliver: { blocks: [['gantt', 0, 0, 1, .5], ['house', 0, .58, .42, .42], ['checklist', .5, .6, .5, .4]], rings: ['building', 'gantt', 'users', 'check', 'calendar'],
    comp: { shape: 'wide', title: 'PROJECT PLAN', rings: 'stagger', connector: 'circuit', ringStyle: 'outline', branches: [.38, .6, .84] } },
  exit: { blocks: [['growth', 0, 0, 1, .48], ['checklist', 0, .56, 1, .44, 3]], rings: ['moneybag', 'summit', 'doccheck', 'refresh', 'money'],
    comp: { shape: 'portrait', title: 'FINAL OUTCOME', underline: true, rings: 'sides', connector: 'dot', ringStyle: 'outline' } },
};
const sceneName = typeof spec.scene === 'string' ? spec.scene : null;
if (sceneName && !SCENES[sceneName]) { console.error(`unknown scene "${sceneName}" (have: ${Object.keys(SCENES).join(', ')}, or an array of blocks)`); process.exit(1); }
const scene = Array.isArray(spec.scene) ? { blocks: spec.scene, rings: SCENES.checklist.rings, comp: SCENES.checklist.comp } : SCENES[sceneName || 'checklist'];
const COMP = { ...scene.comp, ...(spec.composition || {}) };
if (Array.isArray(spec.scene) && !spec.composition) warn('a custom scene without "composition": set shape, rings, connector, title or hero so this cover does not look like its siblings');
if (!spec.scene) warn(`no "scene" given: the panel shows the generic checklist. Give each lesson its own scene (${Object.keys(SCENES).filter(k => k !== 'checklist').join(', ')}) or blocks.`);

function drawScene(x, y, w, h) {
  return scene.blocks.map(([type, bx, by, bw, bh, arg]) => {
    const X = x + bx * w, Y = y + by * h, W = bw * w, H = bh * h;
    if (type.startsWith('icon:')) { const s = Math.min(W, H) * .62; return `${tile(X, Y, W, H)}${glyph(type.slice(5), X + (W - s) / 2, Y + (H - s) / 2, s, CYAN, 1.8)}`; }
    if (!BLOCKS[type]) { warn(`unknown scene block "${type}" (have: ${Object.keys(BLOCKS).join(', ')}, icon:<name>)`); return ''; }
    return BLOCKS[type](X, Y, W, H, arg);
  }).join('\n');
}

// "corners" = the client's newer illustration (Deal Path ASSESS/FIND): an unlabelled panel, four rings at its corners
// with elbow connectors, and bold solid ring icons. Always on for dealpath; opt-in for launchpad.
const CORNERS = LAYOUT === 'dealpath' || spec.illustration === 'corners';
const nRings = CORNERS ? 4 : 5;
// launchpad rings keep their original order (top, top-left, top-right, bottom-left, bottom-right) so old cover.json
// files render unchanged; scene defaults are listed TL, TR, BL, BR, top and are reordered for it
const sr = scene.rings;
const rings = (spec.rings || (CORNERS ? sr : [sr[4], sr[0], sr[1], sr[2], sr[3]])).slice(0, nRings);
for (const n of [...rings, ...(spec.features || []).map(f => f.icon)]) if (n && !ICONS[n]) warn(`unknown icon "${n}" (have: ${Object.keys(ICONS).join(', ')})`);
if (spec.rings && spec.rings.length !== nRings) warn(`this cover has ${nRings} rings (${CORNERS ? 'top-left, top-right, bottom-left, bottom-right' : 'top, top-left, top-right, bottom-left, bottom-right'}); got ${spec.rings.length}`);

const DEFS = `<defs>
  <filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><feGaussianBlur stdDeviation="22"/></filter>
  <radialGradient id="ringIn" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#0A3E86"/><stop offset="1" stop-color="#021F4D"/></radialGradient>
  <linearGradient id="panelIn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#03275A"/><stop offset="1" stop-color="#011A40"/></linearGradient>
  <linearGradient id="heroIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B4FB0"/><stop offset="1" stop-color="#03204F"/></linearGradient>
  <linearGradient id="barG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${BLUE2}"/><stop offset="1" stop-color="${CYAN}"/></linearGradient>
</defs>`;
const ringSvg = ([x, y], k = 1) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(104 * k)}" fill="#0B4AA8" opacity=".35" filter="url(#soft)"/>
<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(80 * k)}" fill="url(#ringIn)" stroke="${CYAN}" stroke-width="${r1(9 * k)}" filter="url(#glow)"/>
<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(92 * k)}" fill="none" stroke="#1E6FD9" stroke-opacity=".55" stroke-width="3"/>`;
const panelSvg = (p, r = 28) => `<rect x="${p.x - 14}" y="${p.y - 14}" width="${p.w + 28}" height="${p.h + 28}" rx="${r + 8}" fill="none" stroke="#1E8FFF" stroke-opacity=".25" stroke-width="2"/>
<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${r}" fill="url(#panelIn)" stroke="#1E8BFF" stroke-width="10" filter="url(#glow)"/>
<rect x="${p.x + 16}" y="${p.y + 16}" width="${p.w - 32}" height="${p.h - 32}" rx="${r - 10}" fill="none" stroke="#2C7BE5" stroke-opacity=".45" stroke-width="2"/>`;
// bold, partly filled ring icons like the client's covers (solid bars, filled houses and pins); others are drawn heavier
const HOLE = '#021F4D';
const SOLID = {
  chart: '<rect x="3.5" y="13" width="4.2" height="7.5" rx="1" fill="currentColor" stroke="none"/><rect x="9.9" y="8.5" width="4.2" height="12" rx="1" fill="currentColor" stroke="none"/><rect x="16.3" y="3.5" width="4.2" height="17" rx="1" fill="currentColor" stroke="none"/>',
  houses: [0.4, 8.75, 17.1].map(x => `<path d="M${x} 10 ${x + 3.25} 4.6 ${x + 6.5} 10V17.2H${x}z" fill="currentColor" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><rect x="${x + 2.3}" y="12" width="1.9" height="2.6" fill="${'#021F4D'}" stroke="none"/>`).join('') + '<path d="M.8 20.8h5.8M9.1 20.8h5.8M17.4 20.8h5.8"/>',
  calculator: '<rect x="4.5" y="2" width="15" height="20" rx="2.2"/><rect x="7.5" y="5" width="9" height="3.6" rx=".6" fill="currentColor" stroke="none"/>' + [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${7.3 + c * 3.4}" y="${11 + r * 3.3}" width="2.4" height="2.2" rx=".4" fill="currentColor" stroke="none"/>`)).join(''),
  risk: '<path d="M12 .8 19 12.4H5z" fill="currentColor" stroke-linejoin="round" stroke-width="1.6"/><path d="M12 4.6v3.4M12 10.2h.01" stroke="' + HOLE + '" stroke-width="2.3"/><path d="M12 14.2v3M12 17.2 6.6 22M12 17.2l5.4 4.8" stroke-width="2.6"/><path d="M6.6 22h3.2M6.6 22v-3.2M17.4 22h-3.2M17.4 22v-3.2" stroke-width="2.6"/>',
  pin: '<path d="M12 22s-7.2-6.3-7.2-11.8a7.2 7.2 0 0 1 14.4 0C19.2 15.7 12 22 12 22z" fill="currentColor" stroke="none"/><circle cx="12" cy="10.2" r="2.8" fill="' + HOLE + '" stroke="none"/>',
  target: '<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>',
  flag: '<path d="M5 21.5V3"/><path d="M5 3.8h13.5l-3.2 4.6 3.2 4.6H5z" fill="currentColor" stroke-linejoin="round"/>',
  users: '<circle cx="9" cy="7.8" r="3.8" fill="currentColor" stroke="none"/><path d="M1.8 21c0-4.2 3.2-6.6 7.2-6.6s7.2 2.4 7.2 6.6z" fill="currentColor" stroke="none"/><circle cx="16.8" cy="7.6" r="2.9"/><path d="M18 14.1c2.6.6 4.4 2.8 4.4 6.4"/>',
  docsearch: '<path d="M13 2.5H6.2A2.2 2.2 0 0 0 4 4.7v14.6a2.2 2.2 0 0 0 2.2 2.2H10"/><path d="M13 2.5 19.5 9v1.6"/><path d="M13 2.5V9h6.5"/><circle cx="15.8" cy="15.8" r="3.4" fill="currentColor" fill-opacity=".35"/><path d="m18.3 18.3 3.2 3.2"/>',
  building: '<rect x="4.5" y="2.5" width="15" height="19" rx="1.2" fill="currentColor" stroke="none"/>' + [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${7 + c * 3.6}" y="${5 + r * 3.8}" width="2.2" height="2.2" fill="${'#021F4D'}" stroke="none"/>`)).join('') + '<rect x="10.6" y="16.5" width="2.8" height="5" fill="#021F4D" stroke="none"/>',
  money: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="3" fill="' + HOLE + '" stroke="none"/>',
  shield: '<path d="M12 2.5 20.5 5.8V12c0 5.2-3.7 8.4-8.5 9.5C7.2 20.4 3.5 17.2 3.5 12V5.8z" fill="currentColor" stroke="none"/><path d="m8.3 12 2.6 2.6 4.9-5.2" stroke="' + HOLE + '" stroke-width="2.4"/>',
};
const ringIcon = (n, size) => SOLID[n] && COMP.ringStyle !== 'outline'
  ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${SOLID[n]}</svg>`
  : iconSvg(n || 'dot', size, CORNERS ? (COMP.ringStyle === 'outline' ? 2.1 : 2.9) : 2.4);
const ringIconHtml = (ringPos, k = 1) => ringPos.map(([x, y], i) => { const sz = Math.round(88 * k); return `<div class="ri" style="left:${r1(x - sz / 2)}px;top:${r1(y - sz / 2)}px;width:${sz}px;height:${sz}px">${CORNERS ? ringIcon(rings[i], sz) : iconSvg(rings[i] || 'dot', sz, 2.4)}</div>`; }).join('');

// the composed illustration (corners family): a panel, four rings, connectors, an optional heading and hero object.
// Rings are placed from the panel's edges (measured from the client's covers, 2026-11-23), so they follow any panel
// shape: [gap from the panel side to the ring centre, y as a fraction of the panel height] for TL, TR, BL, BR.
const SHAPES = { portrait: [440, 528], square: [466, 500], wide: [500, 420], tall: [400, 560] };
const RING_SETS = {
  corners: [[100, -.01], [92, -.01], [112, .86], [100, .88]],      // ASSESS
  stagger: [[118, .07], [124, .07], [124, .82], [130, .66]],       // FIND
  sides: [[126, .05], [120, .03], [146, .76], [128, .76]],         // CONTROL / EXIT
  arc: [[132, -.1], [132, -.1], [150, .62], [150, .62]],
};
function compose(base) {
  const { C, k } = base;
  const [pw, ph] = (SHAPES[COMP.shape] || SHAPES.portrait).map(v => v * k);
  const panel = { x: C.x - pw / 2, y: C.y - ph / 2 - 8 * k, w: pw, h: ph };
  const ringPos = (RING_SETS[COMP.rings] || RING_SETS.corners).map(([gap, fy], i) => {
    const left = i % 2 === 0, x = left ? panel.x - gap * k : panel.x + pw + gap * k;
    return [Math.min(Math.max(x, 1000 + 96 * k), 1920 - 96 * k), panel.y + ph * fy];   // keep every ring in frame
  });
  const R = ringPos.reduce((a, [x, y]) => a + Math.hypot(x - C.x, y - C.y), 0) / 4 * .97;    // orbit through the rings
  // heading inside the panel
  const tl = COMP.title ? [].concat(COMP.title) : [];
  const th = tl.length ? (tl.length * 40 + (COMP.underline ? 34 : 16)) * k : 0;
  const longest = Math.max(0, ...tl.map(t => String(t).length));
  const tfs = Math.min(31 * k, (pw - 92 * k) / (Math.max(longest, 1) * .74));        // Montserrat 700 caps ~ .74 em each
  if (tl.length && tfs < 24 * k) warn(`panel heading "${tl.join(' ')}" is long; split it into two lines`);
  const titleSvg = tl.map((t, i) => `<text x="${r1(panel.x + 40 * k)}" y="${r1(panel.y + (62 + i * 40) * k)}" class="ptxt" font-size="${r1(tfs)}">${esc(t)}</text>`).join('')
    + (tl.length && COMP.underline ? `<rect x="${r1(panel.x + 40 * k)}" y="${r1(panel.y + (62 + (tl.length - 1) * 40 + 22) * k)}" width="${r1(118 * k)}" height="${r1(6 * k)}" rx="3" fill="${CYAN}" filter="url(#glow)"/>` : '');
  const inner = { x: panel.x + 40 * k, y: panel.y + (tl.length ? 40 * k + th + 18 * k : 38 * k), w: pw - 80 * k };
  inner.h = panel.y + ph - 38 * k - inner.y;
  // connectors
  const node = (x, y, r = 7.5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * k)}" fill="${CYAN}" filter="url(#glow)"/>`;
  const line = pts => `<polyline points="${pts.map(p => p.map(r1).join(',')).join(' ')}" fill="none" stroke="${CYAN}" stroke-width="${r1(4.5 * k)}" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)"/>`;
  const edge = ([x, y], [tx, ty]) => { const d = Math.hypot(tx - x, ty - y) || 1; return [x + (tx - x) / d * 90 * k, y + (ty - y) / d * 90 * k]; };
  let links = '';
  if (COMP.connector === 'circuit') {
    const br = (COMP.branches || [.35, .6, .85]).map(f => panel.y + ph * f), bus = panel.x - 34 * k;
    const top = Math.min(br[0], ringPos[0][1] + 120 * k), bot = br[br.length - 1];
    links += line([edge(ringPos[0], [bus, top]), [bus, top]]) + line([edge(ringPos[2], [bus, bot]), [bus, bot]]);
    links += line([[bus, top], [bus, bot]]) + br.map(y => line([[bus, y], [panel.x, y]]) + node(bus, y)).join('');
    const rr = [panel.y + ph * .2, panel.y + ph * .52];
    [1, 3].forEach((ri, n) => { const rx = panel.x + pw + 30 * k; links += line([edge(ringPos[ri], [rx, rr[n]]), [rx, rr[n]], [panel.x + pw, rr[n]]]) + node(rx, rr[n]); });
  } else if (COMP.connector === 'dot') {
    ringPos.forEach(([x, y], i) => {
      const left = i % 2 === 0, tx = left ? panel.x - 22 * k : panel.x + pw + 22 * k;
      const ty = Math.min(Math.max(y + (i < 2 ? 70 : -70) * k, panel.y + 50 * k), panel.y + ph - 50 * k);
      links += line([edge([x, y], [tx, ty]), [tx, ty]]) + node(tx, ty);
    });
  } else {
    const ay = [panel.y + ph * .15, panel.y + ph * .15, panel.y + ph * .85, panel.y + ph * .85];
    ringPos.forEach(([x, y], i) => {
      const left = i % 2 === 0, ax = left ? panel.x : panel.x + pw, mx = left ? ax - 26 * k : ax + 26 * k;
      links += line([edge([x, y], [mx, ay[i]]), [mx, ay[i]], [ax, ay[i]]]) + node(mx, ay[i]);
    });
  }
  // hero object breaking out of a panel corner
  let hero = '';
  if (COMP.hero) {
    const hs = 190 * k, at = COMP.hero.at || 'br';
    // mostly inside the panel, just breaking its edge (the client's CONTROL shield)
    const hx = at.endsWith('r') ? panel.x + pw - hs * .9 : panel.x + hs * .06,   // left heroes stay inside: the left rings sit there
      hy = at.startsWith('b') ? panel.y + ph - hs * .86 : panel.y - hs * .14;
    const shape = COMP.hero.shape === 'shield'
      ? '<path d="M12 1.6 21 5.2v6.6c0 5.6-3.9 9-9 10.4-5.1-1.4-9-4.8-9-10.4V5.2z" fill="url(#heroIn)" stroke="#14D8F8" stroke-width=".75" stroke-linejoin="round"/>'
      : COMP.hero.shape === 'badge'
        ? '<circle cx="12" cy="12" r="10.2" fill="url(#heroIn)" stroke="#14D8F8" stroke-width=".75"/><circle cx="12" cy="12" r="8.2" fill="none" stroke="#2B8CFF" stroke-width=".35" stroke-dasharray="1 .8"/>'
        : '<circle cx="12" cy="12" r="10.2" fill="url(#heroIn)" stroke="#14D8F8" stroke-width=".75"/>';
    const ic = COMP.hero.icon === 'check' || !COMP.hero.icon
      ? '<path d="m7.6 12.3 3 3 5.8-6.2" fill="none" stroke="#14D8F8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
      : `<g transform="translate(6.2 6.2) scale(.48)" fill="none" stroke="#14D8F8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[COMP.hero.icon] || ICONS.dot}</g>`;
    hero = `<circle cx="${r1(hx + hs / 2)}" cy="${r1(hy + hs / 2)}" r="${r1(hs * .5)}" fill="#0B6BE0" opacity=".35" filter="url(#soft)"/><svg x="${r1(hx)}" y="${r1(hy)}" width="${r1(hs)}" height="${r1(hs)}" viewBox="0 0 24 24" overflow="visible">${shape}${ic}</svg>`;
  }
  const svg = `<circle cx="${r1(C.x)}" cy="${r1(C.y)}" r="${r1(R)}" fill="none" stroke="#0FA8E6" stroke-width="3" stroke-dasharray="12 12" opacity=".8"/>
<rect x="${r1(panel.x - 34 * k)}" y="${r1(panel.y - 30 * k)}" width="${r1(pw + 68 * k)}" height="${r1(ph + 60 * k)}" rx="${r1(44 * k)}" fill="#0A3E86" fill-opacity=".12" stroke="#1E8FFF" stroke-opacity=".18" stroke-width="2"/>
${links}
${panelSvg(panel, 30 * k)}
${titleSvg}
${drawScene(inner.x, inner.y, inner.w, inner.h)}
${hero}
${ringPos.map(p => ringSvg(p, k)).join('\n')}`;
  return { svg, ringPos };
}
const BASE_LAUNCHPAD = { C: { x: 1404, y: 458 }, k: .9 };
const BASE_DEALPATH = { C: { x: 1456, y: 548 }, k: 1 };
const SWOOSH = `<svg class="sw" viewBox="0 0 1920 1080" width="1920" height="1080">
 <defs><linearGradient id="sw1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A4FC0" stop-opacity=".0"/><stop offset=".5" stop-color="#0A4FC0" stop-opacity=".28"/><stop offset="1" stop-color="#062F7A" stop-opacity=".05"/></linearGradient>
 <linearGradient id="sw2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0B5BD6" stop-opacity=".22"/><stop offset="1" stop-color="#0B5BD6" stop-opacity="0"/></linearGradient></defs>
 <path d="M800 840 C1050 760 1300 860 1520 800 C1700 750 1820 640 1920 600 L1920 1080 L1000 1080 Z" fill="url(#sw1)"/>
 <path d="M1240 1080 C1420 940 1640 900 1920 860 L1920 1080 Z" fill="url(#sw2)"/>
 <path d="M1500 0 C1640 120 1760 160 1920 170 L1920 0 Z" fill="#1366F0" opacity=".22"/>
</svg>`;
const BASE_CSS = `html,body{margin:0;background:${NAVY}}
#cover{position:relative;width:1920px;height:1080px;overflow:hidden;background:${NAVY}}
.bg{position:absolute;inset:0;background:
 radial-gradient(ellipse 42% 46% at 100% 0%, rgba(0,86,230,.95), rgba(0,86,230,0) 70%),
 radial-gradient(ellipse 40% 55% at 92% 72%, rgba(0,70,185,.9), rgba(0,62,160,0) 72%),
 radial-gradient(ellipse 55% 60% at 72% 45%, rgba(2,44,108,.9), rgba(2,44,108,0) 70%),
 radial-gradient(ellipse 50% 45% at 0% 100%, rgba(2,40,96,.8), rgba(2,40,96,0) 70%),
 linear-gradient(180deg,#01214F 0%,#011D46 60%,#011B42 100%)}
.sw,.ill{position:absolute;left:0;top:0}
.ri{position:absolute;width:88px;height:88px;color:${CYAN};filter:drop-shadow(0 0 8px rgba(20,216,248,.7))}
.ptitle{font:800 36px "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;letter-spacing:.06em;fill:#3EE2FF}
.ptxt{font-family:"Montserrat",sans-serif;font-weight:700;fill:#3EE2FF;letter-spacing:.02em}
.stxt{font-family:"Montserrat",sans-serif;font-weight:800;fill:#0A2A5C;letter-spacing:.04em}`;

// the approved Launchpad panel drawing (timeline + three checked rows), kept exactly for covers without a scene
const LAUNCHPAD_CHECKLIST = (() => {
  const rowsY = [437, 512, 588];
  return `<line x1="1262" y1="${rowsY[0]}" x2="1262" y2="650" stroke="${CYAN}" stroke-width="7" filter="url(#glow)"/>
${rowsY.map(y => `<circle cx="1262" cy="${y}" r="12" fill="${CYAN}" filter="url(#glow)"/>
<circle cx="1327" cy="${y}" r="26" fill="none" stroke="${CYAN}" stroke-width="5" filter="url(#glow)"/>
<path d="M1314 ${y + 1} l9 9 l17 -20" fill="none" stroke="${CYAN}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="1374" y="${y - 15}" width="150" height="13" rx="6.5" fill="#1F7BFF"/><rect x="1374" y="${y + 8}" width="112" height="11" rx="5.5" fill="#1662E0"/>`).join('\n')}
<circle cx="1262" cy="662" r="14" fill="#021E48" stroke="#1E7BFF" stroke-width="6"/>
<rect x="1300" y="648" width="188" height="12" rx="6" fill="#1F7BFF"/><rect x="1300" y="668" width="128" height="10" rx="5" fill="#1662E0"/>`;
})();

function launchpad() {
  const C = { x: 1390, y: 470 }, R = 372;
  const ringPos = [[1390, 150], [1082, 288], [1698, 288], [1062, 592], [1718, 592]];   // top, TL, TR, BL, BR
  const panel = { x: 1198, y: 282, w: 384, h: 436 };
  const feats = (spec.features || []).slice(0, 4);
  const [t1, t2] = spec.title || ['', ''];
  const links = [[1150, 330, 1198, 356], [1630, 330, 1582, 356], [1132, 556, 1198, 532], [1648, 556, 1582, 532], [1390, 236, 1390, 282]];
  const LP = CORNERS ? compose(BASE_LAUNCHPAD) : null;
  const svg = CORNERS ? `<svg class="ill" viewBox="0 0 1920 1080" width="1920" height="1080">${DEFS}\n${LP.svg}\n</svg>` : `<svg class="ill" viewBox="0 0 1920 1080" width="1920" height="1080">${DEFS}
<circle cx="${C.x}" cy="${C.y}" r="${R}" fill="none" stroke="#0FA8E6" stroke-width="3" stroke-dasharray="12 12" opacity=".85"/>
${links.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${CYAN}" stroke-width="5" filter="url(#glow)"/><circle cx="${(a + c) / 2}" cy="${(b + d) / 2}" r="8" fill="${CYAN}" filter="url(#glow)"/>`).join('\n')}
<line x1="1390" y1="718" x2="1390" y2="752" stroke="${CYAN}" stroke-width="5" filter="url(#glow)"/><circle cx="1390" cy="738" r="8" fill="${CYAN}" filter="url(#glow)"/>
${panelSvg(panel)}
<text x="${panel.x + panel.w / 2}" y="${panel.y + 70}" text-anchor="middle" class="ptitle">${esc(spec.panel || 'OPERATOR')}</text>
<rect x="${panel.x + 56}" y="${panel.y + 88}" width="${Math.min(panel.w - 112, 200)}" height="9" rx="4.5" fill="${CYAN}" filter="url(#glow)"/>
${scene === SCENES.checklist ? LAUNCHPAD_CHECKLIST : drawScene(panel.x + 34, panel.y + 124, panel.w - 68, panel.h - 156)}
${ringPos.map(p => ringSvg(p)).join('\n')}
</svg>`;
  for (const f of feats) if (String(f.line || '').length > 23 || String(f.title || '').length > 18) warn(`feature "${f.title}" may not fit its column (title <= 18, line <= 23 characters)`);
  const featHtml = feats.map((f, i) => `${i ? '<div class="fd"></div>' : ''}<div class="f"><i>${iconSvg(f.icon, 62, 2.2)}</i><div><b>${esc(f.title)}</b><span>${esc(f.line)}</span></div></div>`).join('');
  const css = `.brand{position:absolute;left:92px;top:44px;display:flex;align-items:center;gap:16px}
.brand img{height:74px;width:auto;display:block;filter:drop-shadow(0 6px 16px rgba(0,0,0,.35))}
.brand span{font:700 64px/1 "Outfit",sans-serif;font-family:"Outfit",sans-serif;color:#fff;letter-spacing:-.01em}
.series{position:absolute;left:97px;top:186px;font:700 36px/1 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;letter-spacing:.2em;color:#fff}
.pill{position:absolute;left:96px;top:250px;height:107px;padding:0 66px;border-radius:20px;background:${CYAN};display:flex;align-items:center;
 font:800 58px/1 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;color:#0A2A5C;letter-spacing:.01em;box-shadow:0 0 34px rgba(20,216,248,.28)}
.t{position:absolute;left:96px;top:382px;font:800 ${Number(spec.titleSize) || 118}px/1.02 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;letter-spacing:-.025em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.35)}
.t .c{color:${CYAN};text-shadow:0 0 26px rgba(20,216,248,.35)}
.d{position:absolute;left:106px;top:652px;width:830px;font:500 38px/1.32 "Inter",sans-serif;font-family:"Inter",sans-serif;color:#BBD9FA}
.feats{position:absolute;left:84px;right:56px;top:896px;height:100px;display:flex;align-items:center}
.f{flex:1;display:flex;align-items:center;gap:20px;min-width:0}
.f i{flex:none;color:${CYAN};display:grid;filter:drop-shadow(0 0 6px rgba(20,216,248,.55))}
.f b{display:block;font:700 31px/1.1 "Inter",sans-serif;font-family:"Inter",sans-serif;color:#fff;letter-spacing:-.01em;white-space:nowrap}
.f span{display:block;margin-top:8px;font:400 26px/1.2 "Inter",sans-serif;font-family:"Inter",sans-serif;color:#DCEBFF;white-space:nowrap}
.fd{flex:none;width:2px;height:88px;margin:0 30px;background:rgba(40,130,220,.75)}`;
  const body = `${svg}
${CORNERS ? ringIconHtml(LP.ringPos, BASE_LAUNCHPAD.k) : ringIconHtml(ringPos)}
<div class="brand"><img src="logo.png" alt=""><span>proptix.ai</span></div>
<div class="series">${esc(spec.series || 'OPERATOR LAUNCHPAD')}</div>
<div class="pill">${esc(spec.pill || 'LESSON 01')}</div>
<div class="t">${esc(t1)}<br><span class="c">${esc(t2)}</span></div>
<div class="d">${esc(spec.desc || '')}</div>
<div class="feats">${featHtml}</div>`;
  return { css, body, fit: '' };
}

function dealpath() {
  // measured from the client's Deal Path FIND / ASSESS covers (2026-11-23 screenshots)
  const DP = compose(BASE_DEALPATH), ringPos = DP.ringPos;
  const svg = `<svg class="ill" viewBox="0 0 1920 1080" width="1920" height="1080">${DEFS}\n${DP.svg}\n</svg>`;
  const lines = (spec.title || []).filter(Boolean);
  const white = Number.isInteger(spec.white) ? spec.white : 1;
  if (lines.length < 2 || lines.length > 3) warn(`dealpath titles are 2-3 lines (first line white, the rest cyan); got ${lines.length}`);
  if (String(spec.desc || '').length > 95) warn(`desc is ${String(spec.desc).length} characters; the Deal Path cover takes one short sentence (<= 95)`);
  if (/^lesson\b/i.test(spec.pill || '')) warn(`the dealpath pill holds the phase name ("FIND", "ASSESS"), not "${spec.pill}"`);
  const size = Number(spec.titleSize) || 110;
  const css = `.wm{position:absolute;left:90px;top:60px;font:700 46px/1 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;letter-spacing:.2em;color:#fff}
.wm b{font-weight:700;color:${CYAN}}
.rule{position:absolute;left:92px;top:166px;width:98px;height:5px;border-radius:3px;background:${CYAN}}
.series{position:absolute;left:92px;top:214px;font:700 34px/1 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;letter-spacing:.12em;color:#8DB3EA}
.pill{position:absolute;left:90px;top:288px;min-width:416px;height:118px;box-sizing:border-box;padding:0 56px;border-radius:16px;background:${CYAN};display:flex;align-items:center;justify-content:center;
 font:800 56px/1 "Montserrat",sans-serif;font-family:"Montserrat",sans-serif;color:#071F45;letter-spacing:.01em;box-shadow:0 0 30px rgba(20,216,248,.25)}
.col{position:absolute;left:90px;top:456px;width:960px}
.t{font:800 ${size}px/1.04 "Inter",sans-serif;font-family:"Inter",sans-serif;letter-spacing:-.035em;color:#fff;text-shadow:0 6px 24px rgba(0,0,0,.35)}
.t div{white-space:nowrap}.t span{display:inline-block}
.t .c{color:${CYAN};text-shadow:0 0 26px rgba(20,216,248,.3)}
.d{margin-top:38px;max-width:860px;font:500 42px/1.3 "Inter",sans-serif;font-family:"Inter",sans-serif;color:#D6E3F5}`;
  const body = `${svg}
${ringIconHtml(ringPos)}
<div class="wm">PROP<b>TIX</b></div><div class="rule"></div>
<div class="series">${esc(spec.series || 'OPERATOR DEAL PATH')}</div>
<div class="pill">${esc(spec.pill || 'FIND')}</div>
<div class="col"><div class="t">${lines.map((l, i) => `<div class="${i < white ? '' : 'c'}"><span>${esc(l)}</span></div>`).join('')}</div><div class="d">${esc(spec.desc || '')}</div></div>`;
  // shrink the title until every line clears the left rings (x <= 1000), so it never runs under the illustration
  const fit = `<script>(function(){var t=document.querySelector('.t');function fit(){var s=${size};t.style.fontSize=s+'px';
while(s>64&&[].some.call(t.querySelectorAll('span'),function(e){return e.getBoundingClientRect().right>1000})){s-=2;t.style.fontSize=s+'px'}
document.body.setAttribute('data-title-size',s)}fit();if(document.fonts)document.fonts.ready.then(fit)})();</script>`;
  return { css, body, fit };
}

const L = LAYOUT === 'dealpath' ? dealpath() : launchpad();
const html = `<!doctype html><html><head><meta charset="utf-8">
<style>
${BASE_CSS}
${L.css}
</style></head><body>
<div id="cover" data-composition-id="cover" data-start="0" data-duration="1" data-width="1920" data-height="1080">
<div class="bg"></div>
${SWOOSH}
${L.body}
</div>
${L.fit}
<script>window.__timelines = window.__timelines || {}; window.__timelines.cover = { duration: () => 1, seek(){}, pause(){}, play(){}, time: () => 0, progress(){ return 0; }, totalDuration: () => 1 };</script>
</body></html>`;

const dir = opt('--keep') ? resolve(opt('--keep')) : join(tmpdir(), `px5-cover-${process.pid}`);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.html'), html);
writeFileSync(join(dir, 'hyperframes.json'), JSON.stringify({ name: 'px5-cover' }));
copyFileSync(logo, join(dir, 'logo.png'));
const r = spawnSync('npx', ['hyperframes', 'snapshot', dir, '--at', '0.5', '--no-end', '--describe', 'false', '-o', join(dir, 'snap')],
  { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' }, encoding: 'utf8' });
const shot = join(dir, 'snap', 'frame-00-at-0.5s.png');
if (!existsSync(shot)) { console.error(r.stdout, r.stderr); process.exit(1); }
mkdirSync(dirname(out), { recursive: true });
copyFileSync(shot, out);
if (!opt('--keep')) rmSync(dir, { recursive: true, force: true });
console.log(`wrote ${out} (${LAYOUT}, scene ${sceneName || (Array.isArray(spec.scene) ? 'custom' : 'checklist')})`);
