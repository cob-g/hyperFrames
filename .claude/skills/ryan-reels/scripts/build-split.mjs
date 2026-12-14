#!/usr/bin/env node
// ryan-reels split-stage builder: the DEFAULT reel layout (owner-approved 2026-12-14, Short 01 v4).
//   top    : the app recording full bleed (y 0-1000), shot with a virtual camera that frames what he names;
//            rings live inside the camera layer (recording coordinates), so they zoom with the app
//   seam   : a gold line at y 1000 that fills as the reel plays
//   middle : big word-pop captions (y ~1018-1142), 1-3 words, the spoken word on a gold box
//   bottom : his facecam, large (500 px circle, lime ring), over his own room blurred + navy tint; punch-ins on joins
// Full-frame moments: the hook (clips + title on his words, white-flash exit) and the payoff (a video opens out of
// the app's player). Panel beats: typebar, counter, list, ring, chips, pop, comment, endcard ("COMMENT <word>").
// Sound: the Ryan defaults (reference bubble pops on rising cards, no zips/risers/tick ladders, -5 dB, no music),
// voice-first -14 LUFS, true peak -2.5 dBTP.
//
//   node .claude/skills/ryan-reels/scripts/build-split.mjs <project> [--dry]
//
// Reads <project>/split-plan.json (see references/split-format.md); writes index.html (one paused GSAP timeline),
// assets/audio/mix.wav, work/audio/sfx.wav, work/cues.json (camera keys, sound cues, QA marks).
// Times are seconds on the cut OR spoken words: "Vidorra.io", "This#2" (2nd time said), "Vidorra#2>" (end of it),
// "First,-0.05" (offset). A phrase of several words matches them in a row.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const projArg = args.find(a => !a.startsWith('--'));
if (!projArg) { console.error('usage: build-split.mjs <project> [--dry]'); process.exit(1); }
const P = resolve(projArg);
const die = m => { console.error(`build-split: ${m}`); process.exit(1); };
const planPath = join(P, 'split-plan.json');
if (!existsSync(planPath)) die(`missing ${planPath} (prep-reel.mjs writes a starter; see .claude/skills/ryan-reels/templates/split-plan.example.json)`);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const W = 1080, H = 1920, FPS = 30;
const ACC = plan.accent ?? '#FCD444', ACC2 = plan.accent2 ?? '#D9A00F', RING = plan.ring ?? '#A4CC74';
const r3 = v => Math.round(v * 1000) / 1000;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const goldMark = s => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const warn = [];

// ------------------------------------------------------------------ words + spoken times
const trPath = join(P, plan.transcript ?? 'assets/transcript.json');
if (!existsSync(trPath)) die(`missing transcript ${trPath}`);
const trRaw = JSON.parse(readFileSync(trPath, 'utf8'));
const words = (Array.isArray(trRaw) ? trRaw : trRaw.words).map(w => ({ text: String(w.text ?? w.word).trim(), start: +w.start, end: +w.end })).filter(w => w.text);
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
const WN = words.map(w => nrm(w.text));
const said = (t, span = 0.5) => words.filter(w => w.end > t - span && w.start < t + span).map(w => w.text).join(' ');
function phraseIdx(phrase, nth = 1) {
  const toks = String(phrase).split(/\s+/).map(nrm).filter(Boolean);
  if (!toks.length) return -1;
  let seen = 0;
  for (let i = 0; i + toks.length <= WN.length; i++) {
    if (toks.every((t, k) => WN[i + k] === t) && ++seen === nth) return i;
  }
  return -1;
}
// v: number | "phrase[#n][>][+-off]"
function tm(v, where = '') {
  if (v == null) die(`${where}: time missing`);
  if (typeof v === 'number') return v;
  const m = String(v).match(/^(.*?)(#\d+)?(>)?([+-]\d*\.?\d+)?$/);
  const phrase = m[1].trim(), nth = m[2] ? +m[2].slice(1) : 1, useEnd = !!m[3], off = m[4] ? +m[4] : 0;
  const i = phraseIdx(phrase, nth);
  if (i < 0) die(`${where}: "${phrase}"${nth > 1 ? ` #${nth}` : ''} is not in the transcript (words are matched whole, punctuation ignored)`);
  const n = phrase.split(/\s+/).filter(s => nrm(s)).length;
  return r3((useEnd ? words[i + n - 1].end : words[i].start) + off);
}
// the start time of every word of a spoken phrase, in order
function wordTimes(phrase, count, where) {
  const m = String(phrase).match(/^(.*?)(#\d+)?$/);
  const i = phraseIdx(m[1], m[2] ? +m[2].slice(1) : 1);
  if (i < 0) die(`${where}: "${phrase}" is not in the transcript`);
  const n = m[1].split(/\s+/).filter(s => nrm(s)).length;
  if (count != null && count !== n) die(`${where}: ${count} words shown but "${phrase}" is ${n} spoken words`);
  return words.slice(i, i + n).map(w => w.start);
}
const D = r3(plan.duration ?? words[words.length - 1].end + 3);

// ------------------------------------------------------------------ timeline ops, sound cues, QA marks
const ops = [], cues = [], marks = [];
const add = (sel, t, dur, from, to, ease = 'power3.out') => ops.push({ sel, t: r3(t), dur: r3(dur), from, to, ease });
const set = (sel, t, vars) => ops.push({ sel, t: r3(t), set: vars });
const cue = (t, kind, o = {}) => cues.push({ t: r3(t), kind, ...o });
const mark = (t, what) => marks.push({ t: r3(t), what });
const focusIn = (sel, t, { y = 18, s = 0.96, blur = 10, dur = 0.45, x = 0 } = {}) =>
  add(sel, t, dur, { opacity: 0, x, y, scale: s, filter: `blur(${blur}px)` }, { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' });
// rise and settle: up from below, past the spot by `over`, back down (the Classic card motion; no bounce ease)
function riseIn(sel, t, { from = 140, over = 16, rise = 0.36, settle = 0.3 } = {}) {
  add(sel, t, rise, { opacity: 0, y: from }, { opacity: 1, y: -over }, 'power2.out');
  add(sel, t + rise, settle, { y: -over }, { y: 0 }, 'sine.inOut');
}
const fadeOut = (sel, t, dur = 0.25) => add(sel, t, dur, { opacity: 1 }, { opacity: 0 }, 'power1.in');
// takeovers leave on the gold light: blur-out + a gold streak across the panel
const goldOut = (sel, t, sound = true) => {
  add(sel, t, 0.36, { opacity: 1, scale: 1, filter: 'blur(0px)' }, { opacity: 0, scale: 1.04, filter: 'blur(8px)' }, 'power2.in');
  add('#streak', t - 0.08, 0.55, { x: -700, opacity: 1 }, { x: 1500, opacity: 1 }, 'power2.inOut');
  set('#streak', t + 0.5, { opacity: 0 });
  if (sound) cue(t, 'out', { what: `${sel} leaves on the gold light` });
};

// ------------------------------------------------------------------ virtual camera on the app recording
// A shot is a source point (cx, cy) that lands at panel (540, FY), at zoom k. The panel is 1080 x PANEL_H.
const PANEL_H = 1000, FY = 600;
const SCR = plan.screen ?? {};
const [SW, SH] = SCR.size ?? [1920, 1200];
const KO = SCR.keepOut ?? {};
const camXY = (cx, cy, k) => ({ x: r3(540 - cx * k), y: r3(FY - cy * k), scale: k });
function checkCam(t, cx, cy, k) {
  const { x, y } = camXY(cx, cy, k);
  const x0 = -x / k, x1 = (W - x) / k, y0 = -y / k, y1 = (PANEL_H - y) / k;
  if (KO.bottom != null && y1 > KO.bottom) warn.push(`camera ${r3(t)}s shows y ${y1.toFixed(0)} (burned captions from ~${KO.bottom})`);
  for (const [rx0, ry0, rx1, ry1, name = 'his old bubble'] of KO.rects ?? []) {
    if (x1 > rx0 && x0 < rx1 && y1 > ry0 && y0 < ry1) warn.push(`camera ${r3(t)}s shows ${name} (view x ${x0.toFixed(0)}-${x1.toFixed(0)}, y ${y0.toFixed(0)}-${y1.toFixed(0)})`);
  }
  if (x0 < -40 || y0 < -170 || x1 > SW + 40 || (SCR.window && (y0 < -30 || y1 > SH + 30))) warn.push(`camera ${r3(t)}s shows a lot of blank page (x ${x0.toFixed(0)}-${x1.toFixed(0)}, y ${y0.toFixed(0)}-${y1.toFixed(0)} of ${SW}x${SH})`);   // a window cropped from a desktop: nothing above or below it
}
let camState = null;
const camKeys = [];
for (const [n, c] of (plan.camera ?? []).entries()) {
  const t = tm(c.at, `camera[${n}]`);
  if (c.cut) {
    const [cx, cy, k] = c.cut;
    checkCam(t, cx, cy, k);
    set('#cam', t, camXY(cx, cy, k));
    camKeys.push({ t, cx, cy, k, cut: true, from: { cx, cy, k } });
    camState = { cx, cy, k };
    mark(t, `camera cut to ${cx},${cy} x${k}`);
  } else if (c.to) {
    if (!camState) die(`camera[${n}]: a move needs a cut before it`);
    const [cx, cy, k] = c.to, dur = c.dur ?? 0.6, a = camState;
    checkCam(t + dur, cx, cy, k);
    checkCam(t + dur / 2, (a.cx + cx) / 2, (a.cy + cy) / 2, (a.k + k) / 2);
    add('#cam', t, dur, camXY(a.cx, a.cy, a.k), camXY(cx, cy, k), c.ease ?? 'power3.inOut');
    camKeys.push({ t, dur, cx, cy, k, from: { ...a } });
    camState = { cx, cy, k };
  } else die(`camera[${n}]: give "cut": [cx, cy, k] or "to": [cx, cy, k] + "dur"`);
}
for (let i = 1; i < camKeys.length; i++) if (camKeys[i].t < camKeys[i - 1].t - 1e-6) warn.push(`camera keys out of order at ${camKeys[i].t}s`);
// where the camera is at time t (a move counts as arrived once it has started: overlays land with it)
function camAt(t) {
  let s = null;
  for (const c of camKeys) if (c.t <= t + 1e-6) s = c;
  if (!s) die(`no camera shot before ${t}s`);
  return { cx: s.cx, cy: s.cy, k: s.k };
}
const toPanel = (x, y, at) => { const c = camAt(at); return { x: 540 + (x - c.cx) * c.k, y: FY + (y - c.cy) * c.k }; };

// ------------------------------------------------------------------ icons (line glyphs, 24 grid)
const ICON = {
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  camera: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.6-.4 5 1.6 5 4.8"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 12a3 3 0 0 0 6 0"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
  send: '<path d="M4 12l16-8-6 17-3-7z"/><path d="M11 14l9-10"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  bubble: '<path d="M4 5h16v11H9l-5 4z"/>',
  spark: '<path d="M12 3l2.1 5.4 5.4 2.1-5.4 2.1L12 18l-2.1-5.4-5.4-2.1 5.4-2.1z"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  dollar: '<path d="M12 3v18"/><path d="M17 7.5c-.8-1.6-2.6-2.5-5-2.5-2.8 0-4.5 1.4-4.5 3.4 0 4.6 9.8 2.4 9.8 7.2 0 2-1.9 3.4-5 3.4-2.6 0-4.6-1-5.3-2.8"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
};
const ic = (n, cls = 'ic') => { if (!ICON[n]) die(`unknown icon "${n}" (${Object.keys(ICON).join(', ')})`); return `<svg class="${cls}" viewBox="0 0 24 24">${ICON[n]}</svg>`; };

// ================================================================== BEATS
const html = [];    // panel overlays (inside #panel, above the camera)
const camHtml = []; // rings in recording coordinates (inside #cam)
const ffHtml = [];  // full-frame layers
const used = new Set();
// rendered width (em) of an Inter 900 caps line with the titles' -0.02em tracking: per-letter widths, fitted to
// measured renders ("2 MINUTES" 178 px = 947, "IT CAN BE" 120 px = 560, "IN PROBABLY ABOUT" 84 px = 851; within 2 %)
const CAPW = { A: .74, B: .70, C: .72, D: .74, E: .60, F: .58, G: .76, H: .76, I: .31, J: .58, K: .72, L: .56, M: .92, N: .76, O: .78,
  P: .68, Q: .78, R: .70, S: .66, T: .64, U: .74, V: .72, W: 1.02, X: .72, Y: .70, Z: .64 };
function capsEm(text) {
  let em = 0;
  for (const ch of String(text).replace(/\*/g, '').toUpperCase()) em += ch === ' ' ? 0.22 : 0.95 * (CAPW[ch] ?? (/[0-9$]/.test(ch) ? 0.66 : 0.34));
  return em;
}
const ONCE = new Set(['hook', 'typebar', 'counter', 'list', 'chips', 'pop', 'payoff', 'comment', 'endcard', 'note', 'pick']);
const hide = [];     // caption-hidden ranges
const takeovers = [];
let HOOK_END = null, END_IN = null, ringN = 0, cmtIds = null;
const beats = plan.beats ?? [];

const B = {
  // ---------- full-frame hook: clips swap on his words, the title lands word by word, white flash into the split
  hook(b, where) {
    const end = HOOK_END = r3(tm(b.end, `${where}.end`));
    const clips = b.clips ?? [];
    if (!clips.length) die(`${where}: hook needs clips`);
    const swaps = clips.map((c, i) => (i === 0 ? 0 : r3(tm(c.at, `${where}.clips[${i}].at`))));
    const vids = clips.map((c, i) => {
      if (!existsSync(join(P, c.src))) die(`${where}: missing ${c.src}`);
      const a = swaps[i], e = i < clips.length - 1 ? swaps[i + 1] + 0.36 : end + 0.1;   // each clip plays on under the next one's pop-in
      return `<div id="hk${i}" class="hkl" style="z-index:${i + 1}"><video id="hv${i}" src="${c.src}" muted playsinline data-start="${a}" data-duration="${r3(e - a)}" data-track-index="${i < 3 ? 4 + i : 10 + i}" data-media-start="${c.mediaStart ?? 0}"></video></div>`;
    }).join('');
    swaps.forEach((a, i) => {
      if (i === 0) { add('#hk0', 0, 1.0, { scale: 1.08 }, { scale: 1 }, 'power2.out'); return; }
      // the next clip POPS DOWN: lands oversized and over-bright, then settles (the Classic hook swap)
      add(`#hk${i}`, a, 0.34, { opacity: 0, scale: 1.22, filter: 'brightness(1.9)' }, { opacity: 1, scale: 1, filter: 'brightness(1)' }, 'power3.out');
      cue(a, 'shutter', { what: `hook swap ${i}` });
      mark(a, `hook swap ${i}`);
    });
    let small = '';
    if (b.small) {
      const shown = String(b.small).split(/\s+/), ts = wordTimes(b.smallSay ?? b.small, shown.length, `${where}.small`);
      small = `<div class="hkS">${shown.map((s, i) => `<span id="hs${i}">${esc(s.toUpperCase())}</span>`).join(' ')}</div>`;
      ts.forEach((t, i) => add(`#hs${i}`, t - 0.02, 0.16, { opacity: 0, y: 10 }, { opacity: 1, y: 0 }, 'power2.out'));
    }
    let n = 0;
    const lines = (b.lines ?? []).map((ln, li) => {
      const toks = String(ln.text).split(/\s+/), ts = wordTimes(ln.say, toks.length, `${where}.lines[${li}]`);
      const spans = toks.map((tk, k) => {
        const gold = /^\*.+\*$/.test(tk), id = `hw${n++}`;
        add(`#${id}`, ts[k] - 0.03, 0.3, { opacity: 0, scale: 1.25, filter: 'blur(12px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)' }, 'power3.out');
        if (gold) cue(ts[k], 'pop', { i: 4, what: `${tk} lands gold` });
        return `<span id="${id}"${gold ? ' class="goldT"' : ''}>${esc(tk.replace(/^\*|\*$/g, ''))}</span>`;
      });
      const st = ln.size ? ` style="font-size:${ln.size}px;margin-top:8px"` : '';
      { const px = capsEm(ln.text) * (ln.size ?? 178); if (px > 1040) warn.push(`${where}.lines[${li}] "${ln.text}" is about ${px.toFixed(0)} px wide: give it "size" ${Math.floor(1000 / capsEm(ln.text))} or less`); }
      return `<div class="hkL"${st}>${spans.join(' ')}</div>`;
    });
    ffHtml.push(`<div id="hook">${vids}<div class="hkshade"></div>
${b.kicker ? `<div id="hkKick" class="kchip">${ic(b.kickerIcon ?? 'spark')}${esc(b.kicker)}</div>` : ''}
<div id="hkT">
  ${small}
  ${lines.join('\n  ')}
</div></div>`);
    if (b.kicker) set('#hkKick', 0, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' });   // readable on the very first frame
    add('#flash', end - 0.14, 0.14, { opacity: 0 }, { opacity: 1 }, 'power2.in');
    set('#hook', end, { opacity: 0 });
    add('#flash', end, 0.36, { opacity: 1 }, { opacity: 0 }, 'power2.out');
    cue(end, 'flash', { what: 'hook -> split (white flash)' });
    mark(end, 'hook -> split (white flash)');
    hide.push([0, end]);
  },

  // ---------- an address / search bar types a word, a gold button lands under it and ticks
  typebar(b, where) {
    const t0 = tm(b.at, `${where}.at`), text = String(b.text), btn = b.button;
    html.push(`<div id="addr" class="glass"${b.top ? ` style="top:${b.top}px"` : ''}><span class="lk">${ic(b.icon ?? 'lock')}</span><span class="url">${[...text].map((c, i) => `<i id="u${i}">${esc(c)}</i>`).join('')}<b id="caret"></b></span><span class="go">${ic('arrow')}</span></div>
${btn ? `<div id="signup"${btn.top ? ` style="top:${btn.top}px"` : ''}><span>${esc(btn.text)}</span><span class="si">${ic(btn.icon ?? 'arrow')}</span><span id="sck" class="si ck">${ic('check')}</span></div>` : ''}`);
    if (text.length > 16) warn.push(`${where}: "${text}" is long for the bar (16 characters fit at 58 px)`);
    riseIn('#addr', t0 - 0.28, { from: 90, over: 10 });
    cue(t0 - 0.2, 'bubble', { i: 0, what: 'bar rises' });
    mark(t0 - 0.28, 'typebar in');
    [...text].forEach((c, i) => set(`#u${i}`, t0 + 0.02 + i * 0.045, { opacity: 1 }));
    set('#caret', t0 - 0.28, { opacity: 1 });
    for (let k = 0; k < 6; k++) set('#caret', t0 + 0.6 + k * 0.5, { opacity: k % 2 ? 1 : 0 });
    if (btn) {
      const ts = tm(btn.at, `${where}.button.at`);
      focusIn('#signup', ts - 0.06, { y: 24, s: 0.92 });
      cue(ts, 'pop', { i: 2, what: 'button' });
      if (btn.check) {
        const tp = tm(btn.check, `${where}.button.check`);
        add('#signup', tp, 0.12, { scale: 1 }, { scale: 0.95 }, 'power2.out');
        add('#signup', tp + 0.12, 0.25, { scale: 0.95 }, { scale: 1 }, 'power2.out');
        set('#signup .si:not(.ck)', tp + 0.06, { opacity: 0 });
        add('#sck', tp + 0.06, 0.22, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 });
        cue(tp + 0.06, 'check', { what: 'button ticked' });
      }
    }
    const out = tm(b.out, `${where}.out`);
    fadeOut('#addr', out, 0.2); if (btn) fadeOut('#signup', out, 0.2);
    mark(out, 'typebar out');
  },

  // ---------- panel takeover: a number rolls to what he says, a word, compare bars, a tag; gold-light exit
  counter(b, where) {
    const tin = tm(b.in, `${where}.in`), tc = tm(b.countAt, `${where}.countAt`), tl = tm(b.landAt ?? b.countAt, `${where}.landAt`);
    const pre = b.prefix ?? '', suf = b.suffix ?? '', from = b.from ?? 0, to = b.to, dec = b.decimals ?? 0;
    if (to == null) die(`${where}: counter needs "to" (the number he says)`);
    const fmt = v => `${pre}${dec ? (+v).toFixed(dec) : Math.abs(to) >= 1000 ? Math.round(v).toLocaleString('en-US') : Math.round(v)}${suf}`;
    const len = fmt(to).length, size = Math.min(270, Math.floor(980 / (0.6 * len)));
    const bars = b.bars ?? [];
    const tagged = bars.findIndex(r => r.tag);
    html.push(`<div id="ctr" class="ptk"><div class="ptkGlow"></div>
${b.kicker ? `<div id="ctrK" class="kick" style="top:250px">${goldMark(b.kicker)}</div>` : ''}
<div id="ctrN" class="heroNum"${size !== 270 ? ` style="font-size:${size}px;top:${300 + (270 - size) / 2}px"` : ''}><span class="nv">${esc(fmt(from))}</span></div>
${b.word ? `<div id="ctrC">${esc(b.word.text)}</div>` : ''}
${bars.length ? `<div id="bars">
${bars.map((r, k) => `  <div class="brow" id="br${k}"><span class="bl${r.tone === 'gold' ? ' gl' : ''}">${esc(r.label)}</span><span class="btrack"><i id="bf${k}" class="bfill ${r.tone === 'gold' ? 'gold' : 'grey'}" style="width:${r.value}%"></i>${r.tag ? `<b id="btag" style="left:calc(${r.value}% + 18px)">${esc(r.tag)}</b>` : ''}</span></div>`).join('\n')}
</div>` : ''}</div>`);
    add('#ctr', tin, 0.42, { y: 1000 }, { y: 0 }, 'power3.out');
    set('#ctr', tin, { opacity: 1 });
    cue(tin + 0.05, 'whoosh', { what: 'counter panel slides up' });
    mark(tin, 'counter in');
    if (b.kicker) focusIn('#ctrK', tin + 0.25);
    focusIn('#ctrN', tin + 0.3, { y: 30, s: 0.9 });
    const steps = Math.max(1, Math.round((tl - tc) * FPS));
    for (let k = 0; k <= steps; k++) {
      const p = k / steps, v = from + (to - from) * (1 - Math.pow(1 - p, 3));
      set('#ctrN .nv', tc + p * (tl - tc), { innerText: k === steps ? fmt(to) : fmt(v) });
    }
    cue(tc, 'whoosh', { gain: -3, what: 'counter rolls' });
    cue(tl, 'bubble', { i: 1, what: `${fmt(to)} lands` });
    add('#ctrN', tl, 0.4, { scale: 1.06 }, { scale: 1 }, 'power2.out');
    if (b.word) focusIn('#ctrC', tm(b.word.at, `${where}.word.at`) - 0.04, { y: 20 });
    bars.forEach((r, k) => {
      const t = tm(r.at, `${where}.bars[${k}].at`);
      focusIn(`#br${k}`, t - 0.1, { y: 16, blur: 6 });
      add(`#bf${k}`, t, 0.42, { scaleX: 0 }, { scaleX: 1 }, 'power2.out');
      if (k === tagged) {
        add('#btag', t + 0.4, 0.3, { opacity: 0, x: -14, scale: 0.8 }, { opacity: 1, x: 0, scale: 1 });
        cue(t + 0.42, 'pop', { i: 5, what: `${r.tag} tag` });
      }
    });
    const out = tm(b.out, `${where}.out`);
    goldOut('#ctr', out);
    mark(out, 'counter out (gold light)');
    takeovers.push({ what: 'counter', a: tin, b: out });
  },

  // ---------- a dark card over the dimmed app: rows rise on their words (toggles flip to gold + a status)
  list(b, where) {
    const rows = b.rows ?? [];
    if (!rows.length || rows.length > 4) die(`${where}: list needs 1-4 rows`);
    // the card holds 50 px padding + the kicker (70) + the rows: 3 rows of 150 fit the default box; 4 need a taller one
    const [lx, ly, lw, lh] = b.box ?? (rows.length > 3 ? [90, 190, 900, 740] : [90, 290, 900, 610]);
    const rowH = Math.min(150, Math.floor((lh - 160) / rows.length));
    if (rowH < 112) warn.push(`${where}: ${rows.length} rows need a box about ${160 + rows.length * 112} px tall or more (box height ${lh} leaves ${rowH} px a row; rows spill out of the card)`);
    html.push(`<div id="dim1" class="pdim"></div>
<div id="con" class="glassCard" style="left:${lx}px;top:${ly}px;width:${lw}px;height:${lh}px"><div class="cardK">${ic(b.icon ?? 'link')}${esc(b.kicker ?? '')}</div>
${rows.map((r, k) => `<div class="crow" id="cr${k}"${rowH !== 150 ? ` style="height:${rowH}px"` : ''}><span class="ctile">${ic(r.icon ?? 'check')}</span><span class="cname">${esc(r.label)}</span>${b.toggle !== false ? `<span class="cstat" id="cs${k}">${esc(b.status ?? 'Connected')}</span><span class="tog" id="tg${k}"><i></i></span>` : ''}</div>`).join('\n')}
</div>`);
    const room = lw - 100 - 96 - 28 - (b.toggle !== false ? 28 + 120 + (String(b.status ?? 'Connected').length * 0.78 * 28 + 28) : 0);
    rows.forEach((r, k) => { const est = String(r.label).length * 0.6 * 54; if (est > room) warn.push(`${where}.rows[${k}] "${r.label}" is about ${est.toFixed(0)} px for ${room.toFixed(0)} px of row (shorten it${b.toggle !== false ? ', or set "toggle": false' : ''})`); });
    const tc = tm(b.in, `${where}.in`);
    add('#dim1', tc - 0.3, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    riseIn('#con', tc - 0.25, { from: 160, over: 14 });
    cue(tc - 0.18, 'whoosh', { gain: -2, what: 'list card' });
    mark(tc - 0.25, 'list in');
    rows.forEach((r, k) => {
      const t = tm(r.at, `${where}.rows[${k}].at`);
      riseIn(`#cr${k}`, t - 0.22, { from: 60, over: 8, rise: 0.28, settle: 0.24 });
      cue(t - 0.08, 'bubble', { i: k, what: `${r.label} row` });
      if (b.toggle !== false) {
        add(`#tg${k} i`, t + 0.12, 0.26, { x: 0 }, { x: 52 }, 'power2.inOut');
        add(`#tg${k}`, t + 0.12, 0.26, { backgroundColor: 'rgba(255,255,255,0.16)' }, { backgroundColor: ACC }, 'power2.inOut');
        focusIn(`#cs${k}`, t + 0.24, { y: 0, x: 12, blur: 4, dur: 0.3 });
      }
    });
    const out = tm(b.out, `${where}.out`);
    add('#con', out, 0.3, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.96 }, 'power2.in');
    fadeOut('#dim1', out + 0.05, 0.3);
    cue(out, 'out', { what: 'list card leaves' });
    mark(out, 'list out');
  },

  // ---------- a gold ring on the app, in recording coordinates (zooms with the camera, can follow a page scroll)
  ring(b, where) {
    const id = `rg${++ringN}`, [x, y, w, h] = b.rect ?? die(`${where}: ring needs "rect": [x, y, w, h] in recording px`);
    camHtml.push(`<div id="${id}" class="ring" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px${b.radius != null ? `;border-radius:${b.radius}px` : ''}"></div>`);
    const t = tm(b.at, `${where}.at`);
    add(`#${id}`, t, b.dur ?? 0.3, { opacity: 0, scale: b.pop ?? 1.12 }, { opacity: 1, scale: 1 }, 'power3.out');
    cue(t + 0.04, b.sound ?? 'draw', { ...(b.gain ? { gain: b.gain } : {}), what: `ring ${id}` });
    for (const [k, m] of (b.moves ?? []).entries()) {
      const mt = tm(m.at, `${where}.moves[${k}].at`);
      add(`#${id}`, mt, m.dur ?? 0.2, { x: m.fromX ?? 0, y: m.fromY ?? 0 }, { x: m.dx ?? 0, y: m.dy ?? 0 }, 'sine.inOut');
    }
    fadeOut(`#${id}`, tm(b.out, `${where}.out`), b.outDur ?? 0.2);
  },

  // ---------- a small dark card: a kicker, then chips on their words
  chips(b, where) {
    const [lx, ly, lw, lh] = b.box ?? [110, 752, 860, 214];
    const tones = { gold: 'goldc', dark: 'darkc', outline: 'goldo' };
    html.push(`<div id="same" style="left:${lx}px;top:${ly}px;width:${lw}px;height:${lh}px"><div class="sk">${esc(b.kicker ?? '')}</div><div class="srow">${(b.chips ?? []).map((c, k) => `<span id="sc${k}" class="chip ${tones[c.tone ?? (k ? 'dark' : 'gold')]}">${esc(c.text)}</span>`).join('')}</div></div>`);
    { const cs = b.chips ?? [], px = cs.reduce((w, c) => w + capsEm(c.text) * 42 + String(c.text).length * 0.04 * 42 + 80, 0) + 22 * Math.max(0, cs.length - 1);
      if (px > lw - 40) warn.push(`${where}: the chips are about ${px.toFixed(0)} px in one row for a ${lw} px card (shorter words, fewer chips, or a wider "box")`); }
    const t = tm(b.at, `${where}.at`);
    focusIn('#same .sk', t, { y: 10, blur: 6, dur: 0.3 });
    set('#same', t, { opacity: 1 });
    mark(t, 'chips in');
    (b.chips ?? []).forEach((c, k) => {
      const tc = tm(c.at, `${where}.chips[${k}].at`);
      add(`#sc${k}`, tc - 0.04, 0.32, { opacity: 0, y: 20, scale: 0.85 }, { opacity: 1, y: 0, scale: 1 });
      cue(tc, 'pop', { i: [3, 5, 6, 7][k % 4], what: `${c.text} chip` });
    });
    const out = tm(b.out, `${where}.out`);
    fadeOut('#same', out, 0.2);
    mark(out, 'chips out');
  },

  // ---------- a value lifts out of the app (from where it sits on screen) into a big white card, a label under it
  pop(b, where) {
    const t = tm(b.at, `${where}.at`);
    const [fx, fy] = b.from ?? die(`${where}: pop needs "from": [x, y], the value's centre in recording px`);
    const src = toPanel(fx, fy, t);
    html.push(`<div id="dim2" class="pdim"></div>
<div id="pop">${b.kicker ? `<div id="popK" class="kick">${esc(b.kicker)}</div>` : ''}
<div id="popCard"><span class="ychip">${b.icon ? ic(b.icon) : ''}${esc(b.value)}</span>${b.sub ? `<span class="sold">${esc(b.sub)}</span>` : ''}</div>
${b.label ? `<div id="popPer" class="chip goldo">${esc(b.label.text)}</div>` : ''}</div>`);
    add('#dim2', t, 0.3, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    set('#pop', t, { opacity: 1 });
    add('#popCard', t + 0.03, 0.55, { opacity: 0, x: src.x - 540, y: src.y - 470, scale: 0.42 }, { opacity: 1, x: 0, y: 0, scale: 1 }, 'power3.out');
    cue(t + 0.13, b.sound ?? 'cash', { what: `${b.value} pops out of the app` });
    mark(t, 'pop in');
    if (b.kicker) focusIn('#popK', t + 0.25, { y: 14 });
    if (b.label) {
      const tl = tm(b.label.at, `${where}.label.at`);
      add('#popPer', tl - 0.05, 0.32, { opacity: 0, y: 18, scale: 0.88 }, { opacity: 1, y: 0, scale: 1 });
      cue(tl, 'pop', { i: 6, what: 'label chip' });
    }
    const out = tm(b.out, `${where}.out`);
    add('#pop', out, 0.3, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.97 }, 'power2.in');
    fadeOut('#dim2', out + 0.05, 0.3);
    cue(out, 'out', { what: 'pop-out leaves' });
    mark(out, 'pop out');
  },

  // ---------- full-frame payoff: a video opens out of the app's player to the whole frame, a title on his words
  payoff(b, where) {
    const tin = tm(b.in, `${where}.in`), out = tm(b.out, `${where}.out`);
    if (!existsSync(join(P, b.media ?? ''))) die(`${where}: missing media ${b.media}`);
    const [x0, y0, x1, y1] = b.player ?? die(`${where}: payoff needs "player": [x0, y0, x1, y1] in recording px`);
    const a = toPanel(x0, y0, tin), z = toPanel(x1, y1, tin);
    const ins = `inset(${a.y.toFixed(0)}px ${(W - z.x).toFixed(0)}px ${(H - z.y).toFixed(0)}px ${a.x.toFixed(0)}px round 22px)`;
    const lines = b.lines ?? [];
    ffHtml.push(`<div id="flaw"><video id="aiv" src="${b.media}" muted playsinline data-start="${tin}" data-duration="${r3(out - tin + 0.3)}" data-track-index="7" data-media-start="${b.mediaStart ?? 0}"></video><div class="flshade"></div>
${b.kicker ? `<div id="flK" class="kchip" style="top:150px">${ic(b.kickerIcon ?? 'spark')}${esc(b.kicker)}</div>` : ''}
<div id="flT">${lines.map((l, k) => `<div id="fl${k}"${l.gold ? ' class="goldT"' : ''}${l.size ? ` style="font-size:${l.size}px"` : ''}>${esc(l.text)}</div>`).join('')}</div></div>`);
    set('#flaw', tin, { opacity: 1 });
    add('#flaw', tin, 0.32, { clipPath: ins }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, 'power3.inOut');
    cue(tin, 'whoosh', { what: 'payoff opens to full frame' });
    mark(tin, 'payoff opens out of the player');
    if (b.kicker) focusIn('#flK', tin + 0.3, { y: 12 });
    lines.forEach((l, k) => {
      const t = tm(l.at, `${where}.lines[${k}].at`);
      add(`#fl${k}`, t - 0.03, 0.32, { opacity: 0, scale: 1.2, filter: 'blur(12px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)' });
      if (k === lines.length - 1) cue(t, b.sound ?? 'chime', { what: `${l.text} lands` });
      { const px = capsEm(l.text) * (l.size ?? (k ? 150 : 168)); if (px > 1040) warn.push(`${where}.lines[${k}] "${l.text}" is about ${px.toFixed(0)} px wide: give it "size" ${Math.floor(1000 / capsEm(l.text))} or less`); }
    });
    goldOut('#flaw', out);
    mark(out, 'payoff out (gold light)');
    if (b.captions) { set('#caps', tin, { zIndex: 25 }); set('#caps', out + 0.36, { zIndex: 8 }); }   // her own words, captioned over the result
    else hide.push([tin, out + 0.25]);
    takeovers.push({ what: 'payoff', a: tin, b: out, long: b.long === true && b.captions === true });   // long: only with captions on (her words stay readable)
  },

  // ---------- the CTA: a comment box rises, his word types in and sends; the rewards rise on their words
  comment(b, where) {
    const tcm = tm(b.at, `${where}.at`), tv = tm(b.typeAt ?? b.word, `${where}.typeAt`), word = String(b.word);
    const rw = b.rewards ?? [];
    if (rw.length > 2) die(`${where}: at most 2 rewards`);
    const lefts = rw.length === 2 ? [70, 560] : [315];
    html.push(`<div id="dim3" class="pdim"></div>
<div id="cmt"><span class="av">${ic('user')}</span><span class="ctext"><span id="cph">Add a comment…</span><span id="ctyped">${[...word].map((c, i) => `<i id="cv${i}">${esc(c)}</i>`).join('')}<b id="ccaret"></b></span></span><span id="csend">${ic('send')}</span><span id="csent">${ic('check')}</span></div>
${b.note ? `<div id="getK" class="kick">${esc(b.note.text)}</div>` : ''}
${rw.map((r, k) => (r.kind === 'ticket'
      ? `<div id="rw${k}" class="ticket" style="left:${lefts[k]}px"><span class="tk1">${esc(r.big)}</span><span class="tk2">${esc(r.small ?? '')}</span></div>`
      : `<div id="rw${k}" class="rcard" style="left:${lefts[k]}px"><span class="rtile">${ic(r.icon ?? 'doc')}</span><span class="rtx">${(r.lines ?? []).map(l => `<b>${esc(l)}</b>`).join('')}</span></div>`)).join('\n')}`);
    if (word.length > 14) warn.push(`${where}: "${word}" is long for the comment box`);
    add('#dim3', tm(b.dimAt ?? tcm - 0.6, `${where}.dimAt`), 0.4, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    riseIn('#cmt', tcm - 0.24, { from: 120, over: 12 });
    cue(tcm - 0.14, 'bubble', { i: 2, what: 'comment box rises' });
    mark(tcm - 0.24, 'comment in');
    set('#ccaret', tcm, { opacity: 1 });
    set('#cph', tv - 0.02, { opacity: 0 });
    [...word].forEach((c, i) => set(`#cv${i}`, tv + i * 0.05, { opacity: 1 }));
    const tsend = tv + word.length * 0.05 + 0.25;
    set('#ccaret', tsend - 0.05, { opacity: 0 });
    add('#csend', tsend, 0.2, { backgroundColor: 'rgba(255,255,255,0.12)', scale: 1 }, { backgroundColor: ACC, scale: 1.12 }, 'power2.out');
    add('#csend', tsend + 0.2, 0.2, { scale: 1.12, opacity: 1 }, { scale: 1, opacity: 0 }, 'power2.in');
    add('#csent', tsend + 0.3, 0.25, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }, 'power3.out');
    add('#cmt', tsend + 0.3, 0.3, { borderColor: 'rgba(255,255,255,0.18)' }, { borderColor: ACC }, 'power1.out');
    cue(tsend, 'pop', { i: 7, what: 'comment sent' });
    if (b.note) focusIn('#getK', tm(b.note.at, `${where}.note.at`) - 0.08, { y: 12 });
    rw.forEach((r, k) => {
      const t = tm(r.at, `${where}.rewards[${k}].at`);
      riseIn(`#rw${k}`, t - 0.22, { from: 150, over: 14 });
      cue(t - 0.1, 'bubble', { i: k, what: `reward ${k + 1}` });
    });
    cmtIds = ['#cmt', ...(b.note ? ['#getK'] : []), ...rw.map((_, k) => `#rw${k}`)];
  },

  // ---------- a one-line note card rising over the lower panel: a gold icon tile, a title, a sub line
  note(b, where) {
    const t = tm(b.at, `${where}.at`), top = b.top ?? 700;
    html.push(`<div id="note" class="glassCard" style="left:70px;top:${top}px;width:940px;height:200px">${b.kicker ? `<div id="noteK" data-qa-outside>${esc(b.kicker)}</div>` : ''}<span class="rtile">${ic(b.icon ?? 'check')}</span><span class="ntx"><b id="noteT">${goldMark(b.title)}</b>${b.sub ? `<i id="noteS">${esc(b.sub)}</i>` : ''}</span></div>`);
    if (String(b.title).replace(/\*/g, '').length > 22) warn.push(`${where}: "${b.title}" is long for the note card (22 characters fit at 60 px)`);
    riseIn('#note', t - 0.22, { from: 140, over: 12 });
    cue(t - 0.12, 'bubble', { i: 1, what: 'note card rises' });
    mark(t - 0.22, 'note in');
    if (b.titleAt != null) {   // the card and kicker first, the title on its own word
      const tt = tm(b.titleAt, `${where}.titleAt`);
      if (tt < t) warn.push(`${where}: titleAt (${r3(tt)} s) is before the card (${r3(t)} s)`);
      focusIn('#noteT', tt - 0.04, { y: 10, blur: 8, dur: 0.3 });
      cue(tt, 'pop', { i: 2, gain: -2, what: 'note title lands' });
    }
    if (b.sub) focusIn('#noteS', tm(b.subAt ?? b.titleAt ?? b.at, `${where}.subAt`) + 0.1, { y: 8, blur: 6, dur: 0.3 });
    const out = tm(b.out, `${where}.out`);
    add('#note', out, 0.28, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.96 }, 'power2.in');
    cue(out, 'out', { what: 'note leaves' });
    mark(out, 'note out');
  },

  // ---------- many faces -> one: tiles pop in on his words, then one comes forward, ringed, with a label (navy takeover)
  pick(b, where) {
    const tin = tm(b.in, `${where}.in`), items = b.items ?? [], k = b.pick ?? 0;
    if (items.length < 2 || items.length > 8) die(`${where}: pick needs 2-8 items`);
    items.forEach((it, i) => { if (!existsSync(join(P, it.src))) die(`${where}: missing ${it.src}`); });
    const per = items.length > 4 ? Math.ceil(items.length / 2) : items.length, tw = 200, th = 266, gap = 30;
    const rows = Math.ceil(items.length / per), top0 = rows > 1 ? 300 : 420;
    const pos = items.map((_, i) => { const r = Math.floor(i / per), c = i % per, n = Math.min(per, items.length - r * per), x0 = (W - (n * tw + (n - 1) * gap)) / 2; return { x: x0 + c * (tw + gap), y: top0 + r * (th + gap) }; });
    html.push(`<div id="pick" class="ptk"><div class="ptkGlow"></div>
${b.kicker ? `<div id="pickK" class="kick" style="top:210px">${goldMark(b.kicker)}</div>` : ''}
${items.map((it, i) => `<div id="pk${i}" class="ptile" style="left:${pos[i].x}px;top:${pos[i].y}px"><img src="${it.src}" alt=""></div>`).join('\n')}
${b.label ? `<div id="pickL" class="chip goldc">${esc(b.label.text)}</div>` : ''}
</div>`);
    add('#pick', tin, 0.42, { y: 1000 }, { y: 0 }, 'power3.out');
    set('#pick', tin, { opacity: 1 });
    cue(tin + 0.05, 'whoosh', { what: 'pick panel slides up' });
    mark(tin, 'pick in');
    if (b.kicker) focusIn('#pickK', tin + 0.25);
    const tp0 = tm(b.pickAt, `${where}.pickAt`);
    const step = Math.min(0.12, Math.max(0.04, (tp0 - 0.3 - 0.36 - tin - 0.3) / Math.max(1, items.length - 1)));   // all in before the pick
    if (tin + 0.3 + (items.length - 1) * step + 0.36 > tp0 - 0.25) warn.push(`${where}: the tiles are still landing at the pick (${r3(tp0)} s): start the panel earlier or pick later`);
    items.forEach((it, i) => {
      const t = it.at != null ? tm(it.at, `${where}.items[${i}].at`) : tin + 0.3 + i * step;
      if (t + 0.36 > tp0) warn.push(`${where}.items[${i}] lands at ${r3(t + 0.36)} s, after the pick (${r3(tp0)} s)`);
      add(`#pk${i}`, t, 0.36, { opacity: 0, scale: 0.7, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)' }, 'power3.out');
      if (it.at != null || i % 2 === 0) cue(t + 0.02, 'bubble', { i: i % 3, gain: -3, what: `tile ${i + 1}` });
    });
    const tp = tm(b.pickAt, `${where}.pickAt`), big = b.scale ?? 1.75, p = pos[k];
    const dx = W / 2 - (p.x + tw / 2), dy = (b.pickY ?? 500) - (p.y + th / 2);
    items.forEach((_, i) => { if (i !== k) add(`#pk${i}`, tp, 0.45, { opacity: 1, scale: 1, filter: 'blur(0px)' }, { opacity: 0.16, scale: 0.88, filter: 'blur(6px)' }, 'power2.out'); });
    add(`#pk${k}`, tp, 0.6, { x: 0, y: 0, scale: 1, zIndex: 2 }, { x: dx, y: dy, scale: big, zIndex: 2 }, 'power3.inOut');
    add(`#pk${k}`, tp + 0.35, 0.3, { boxShadow: '0 0 0 0px rgba(0,0,0,0)' }, { boxShadow: `0 0 0 5px ${ACC}, 0 0 40px rgba(${hexA(ACC)},0.6)` }, 'power2.out');
    if (b.swap) {   // a sharper picture of the picked face for its close-up
      html[html.length - 1] = html[html.length - 1].replace(`<div id="pk${k}" class="ptile" style="left:${p.x}px;top:${p.y}px"><img src="${items[k].src}" alt=""></div>`,
        `<div id="pk${k}" class="ptile" style="left:${p.x}px;top:${p.y}px"><img src="${items[k].src}" alt=""><img id="pkHi" src="${b.swap}" alt=""></div>`);
      if (!existsSync(join(P, b.swap))) die(`${where}: missing swap ${b.swap}`);
      add('#pkHi', tp + 0.25, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.inOut');
    }
    cue(tp + 0.1, 'whoosh', { gain: -4, what: 'the pick comes forward' });
    mark(tp, 'pick: one comes forward');
    if (b.label) {
      const tl = tm(b.label.at, `${where}.label.at`);
      add('#pickL', tl - 0.04, 0.32, { opacity: 0, y: 20, scale: 0.85 }, { opacity: 1, y: 0, scale: 1 });
      cue(tl, 'land', { what: `${b.label.text} label` });
      set('#pickL', 0, { top: (b.pickY ?? 500) + th * big / 2 + 36 });
    }
    const out = tm(b.out, `${where}.out`);
    goldOut('#pick', out);
    mark(out, 'pick out (gold light)');
    takeovers.push({ what: 'pick', a: tin, b: out });
  },

  // ---------- end card: "COMMENT" + his word in a gold speech bubble; the face stays
  endcard(b, where) {
    END_IN = r3(tm(b.at, `${where}.at`));
    const word = String(b.word ?? ''), size = Math.min(168, Math.floor(780 / (0.66 * Math.max(1, word.length))));
    html.push(`<div id="end" class="ptk"><div class="ptkGlow"></div>
<div id="enK">${esc(b.kicker ?? 'COMMENT')}</div>
<div id="enB"><span class="goldT"${size !== 168 ? ` style="font-size:${size}px"` : ''}>${esc(word)}</span>${b.tail === false ? '' : '<svg class="tail" viewBox="0 0 60 40"><path d="M0 0h60L14 40z"/></svg>'}</div>
${b.sub ? `<div id="enS">${esc(b.sub)}</div>` : ''}
</div>`);
    if (cmtIds) { cmtIds.forEach(s => goldOut(s, END_IN - 0.02, false)); fadeOut('#dim3', END_IN + 0.1, 0.3); }
    add('#end', END_IN + 0.08, 0.42, { y: 1000 }, { y: 0 }, 'power3.out');
    set('#end', END_IN + 0.08, { opacity: 1 });
    focusIn('#enK', END_IN + 0.3, { y: 16 });
    add('#enB', END_IN + 0.42, 0.45, { opacity: 0, scale: 0.86, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)' });
    if (b.sub) focusIn('#enS', END_IN + 0.75, { y: 14 });
    cue(END_IN + 0.12, 'whoosh', { gain: -2, what: 'end card slides up' });
    cue(END_IN + 0.46, 'land', { what: `${b.kicker ?? 'COMMENT'} ${word} lands` });
    mark(END_IN + 0.08, 'end card in');
    hide.push([END_IN, D]);
  },
};

for (const [n, b] of beats.entries()) {
  const where = `beats[${n}] ${b.type}`;
  if (!B[b.type]) die(`${where}: unknown beat type (${Object.keys(B).join(', ')})`);
  if (ONCE.has(b.type) && used.has(b.type)) die(`${where}: each format once per reel (Ryan rule); "${b.type}" is already used`);
  used.add(b.type);
  B[b.type](b, where);
}
if (!used.has('hook')) warn.push('no hook: the reel should open on a designed full-frame hook at 0 s');
if (!used.has('endcard')) warn.push('no end card: the reel ends on "COMMENT <word>" (or the plan\'s end card)');
if (END_IN != null && D - END_IN < 2.3) warn.push(`the end card holds ${r3(D - END_IN)} s (want >= 2.3 s): raise "hold" in work/reel.json`);
for (const t of takeovers) if (t.b - t.a > 6.5 && !t.long) warn.push(`${t.what} takeover runs ${r3(t.b - t.a)} s (keep under ~6.5 s; a payoff that is the whole result speaking can set "long": true)`);
{ // a designed moment at least every ~12 s
  const ts = [0, ...marks.map(m => m.t).filter(t => t > 0), D].sort((a, b) => a - b);
  for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 12) warn.push(`nothing designed between ${r3(ts[i - 1])} and ${r3(ts[i])} s (a beat or a camera move every ~12 s)`);
}

// ================================================================== FACE: punch-ins on his jump cuts
const FACE = plan.face ?? {};
{
  let joins = FACE.joins ?? 'auto';
  if (joins === 'auto') {
    const cm = join(P, 'work/cutmap.json');
    joins = existsSync(cm) ? (JSON.parse(readFileSync(cm, 'utf8')).joins ?? []) : [];
    if (!existsSync(cm)) warn.push('face.joins "auto" but work/cutmap.json is missing: no punch-ins');
  }
  let big = false;
  set('#faceIn', 0, { scale: 1 });
  joins.filter(j => j > (HOOK_END ?? -1) + 0.1 && j < D).forEach(j =>   // joins under the hook: the face is not on screen yet
    { big = !big; set('#faceIn', j, { scale: big ? (FACE.punch ?? 1.13) : 1 }); });
}
add('#seamFill', 0, D, { scaleX: 0 }, { scaleX: 1 }, 'none');   // the seam fills like a progress line

// ================================================================== CAPTIONS: 1-3 words, the spoken word on a gold box
const CAP = plan.captions ?? {};
const FIX = Object.fromEntries(Object.entries(CAP.fix ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
const KEYW = new Set((CAP.keywords ?? []).map(nrm));
const MAXC = CAP.maxChars ?? 16;
const inHide = t => hide.some(([a, b]) => t >= a - 0.05 && t < b);
let capHtml = '';
{
  let wi = CAP.from ? phraseIdx(CAP.from) : words.findIndex(w => w.start >= (HOOK_END ?? 0) - 0.1);
  if (wi < 0) die(`captions.from "${CAP.from}" is not in the transcript`);
  const stop = END_IN ?? D;
  let groups;
  if (Array.isArray(CAP.chunks)) {
    groups = CAP.chunks.map(c => {
      const skip = c.startsWith('~'), ch = c.replace(/^~/, '');
      const n = ch.split(' ').length, g = words.slice(wi, wi + n);
      g.skip = skip;
      const got = g.map(w => w.text).join(' ');
      if (nrm(got) !== nrm(ch)) die(`caption chunk "${ch}" does not match the words "${got}"`);
      wi += n; return g;
    });
  } else {  // auto: up to 3 words / maxChars, break after punctuation and at pauses
    groups = []; let cur = [];
    const flush = () => { if (cur.length) groups.push(cur); cur = []; };
    for (; wi < words.length && words[wi].start < stop - 0.05; wi++) {
      const w = words[wi], len = [...cur, w].map(x => x.text).join(' ').length;
      if (cur.length && (cur.length >= (CAP.maxWords ?? 3) || len > MAXC || w.start - cur[cur.length - 1].end > 0.35)) flush();
      cur.push(w);
      if (/[.?!,;:]$/.test(w.text)) flush();
    }
    flush();
    groups.forEach(g => { g.skip = inHide(g[0].start); });
  }
  groups.forEach((g, i) => {
    if (g.skip) return;
    const id = `cp${i}`;
    let toks = g.map(w => ({ ...w, text: FIX[w.text.toLowerCase()] ?? w.text }));
    toks = toks.reduce((a, w) => { if (w.text === '%' && a.length) { a[a.length - 1] = { ...a[a.length - 1], text: a[a.length - 1].text + '%', end: w.end }; } else a.push(w); return a; }, []);
    const t0 = toks[0].start - 0.05;
    const nextG = groups.slice(i + 1).find(x => !x.skip) ?? null, next = groups[i + 1] ? groups[i + 1][0].start - 0.05 : stop;
    const t1 = Math.min(nextG ? next : stop, toks[toks.length - 1].end + 0.55);
    add(`#${id}`, t0, 0.12, { opacity: 0, scale: 0.86, y: 10 }, { opacity: 1, scale: 1, y: 0 }, 'power3.out');
    set(`#${id}`, t1, { opacity: 0 });
    toks.forEach((w, k) => {
      const on = w.start - 0.02, off = toks[k + 1] ? toks[k + 1].start - 0.02 : t1;
      add(`#${id}-${k} .hl`, on, 0.1, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }, 'power2.out');
      set(`#${id}-${k}`, on, { color: '#120d00' });
      if (off < t1) { set(`#${id}-${k} .hl`, off, { opacity: 0 }); set(`#${id}-${k}`, off, { color: KEYW.has(nrm(w.text)) ? ACC : '#ffffff' }); }
    });
    const len = toks.map(w => w.text).join(' ').length;
    if (len > MAXC) warn.push(`caption "${toks.map(w => w.text).join(' ')}" is ${len} chars (max ${MAXC} at 78 px)`);
    capHtml += `<div id="${id}" class="cap">${toks.map((w, k) => `<span id="${id}-${k}" class="w${KEYW.has(nrm(w.text)) ? ' k' : ''}"><i class="hl"></i>${esc(w.text.toUpperCase())}</span>`).join('')}</div>\n`;
  });
  hide.forEach(([a, b]) => { if (a > 0) add('#caps', a, 0.1, { opacity: 1 }, { opacity: 0 }, 'none'); else set('#caps', 0, { opacity: 0 }); if (b < D) add('#caps', b, 0.15, { opacity: 0 }, { opacity: 1 }, 'none'); });
}

// ================================================================== CSS
function hexA(h) { const x = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)).join(','); }
const FD = FACE.d ?? 500, FZ = FACE.zoom ?? 1.1667, FTOP = FACE.top ?? 1150, FIN = r3(FD * FZ), FOFF = r3(-(FIN - FD) / 2);
const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #04060b; }
body { font-family: 'Inter', sans-serif; color: #fff; -webkit-font-smoothing: antialiased; }
#main { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #04060b; }
svg.ic { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.goldT { background: linear-gradient(180deg, #fff6cf 0%, ${ACC} 62%, ${ACC2} 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.heroNum { background: linear-gradient(180deg, #ffffff 0%, #fff1b8 40%, ${ACC} 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.kick { position: absolute; left: 0; right: 0; text-align: center; font-weight: 800; font-size: 30px; letter-spacing: 0.3em; text-transform: uppercase; color: ${ACC}; opacity: 0; }
.kick em { font-style: normal; color: rgba(255,255,255,0.55); letter-spacing: 0.2em; }

/* ---------- lower stage: his room, blurred, under a navy tint; the face circle ---------- */
#lower { position: absolute; left: 0; top: ${PANEL_H}px; width: ${W}px; height: ${H - PANEL_H}px; overflow: hidden; z-index: 1; }
#cambg { position: absolute; left: 0; top: -4px; width: ${W}px; height: 928px; object-fit: cover; }
#lowerTint { position: absolute; inset: 0;
  background: radial-gradient(560px 460px at 50% 47%, rgba(${hexA(ACC)}, 0.10), rgba(${hexA(ACC)}, 0) 70%),
              linear-gradient(180deg, rgba(5,8,18,0.86) 0%, rgba(5,8,18,0.62) 30%, rgba(5,8,18,0.66) 70%, rgba(5,8,18,0.92) 100%); }
#face { position: absolute; left: ${(W - FD) / 2}px; top: ${FTOP}px; width: ${FD}px; height: ${FD}px; border-radius: 50%; overflow: hidden; z-index: 7; background: #1b1d24;
  box-shadow: 0 0 0 8px ${RING}, 0 0 0 11px rgba(0,0,0,0.35), 0 30px 80px rgba(0,0,0,0.55), 0 0 70px rgba(${hexA(RING)},0.22); }
#faceIn { position: absolute; inset: 0; transform-origin: 50% 40%; }
#camv { position: absolute; left: ${FOFF}px; top: ${FOFF}px; width: ${FIN}px; height: ${FIN}px; }

/* ---------- the app panel ---------- */
#panel { position: absolute; left: 0; top: 0; width: ${W}px; height: ${PANEL_H}px; overflow: hidden; background: #ffffff; z-index: 2; }
#cam { position: absolute; left: 0; top: 0; width: ${SW}px; height: ${SH}px; transform-origin: 0 0; }
#scrv { position: absolute; left: 0; top: 0; width: ${SW}px; height: ${SH}px; }
#ptop { position: absolute; left: 0; right: 0; top: 0; height: 190px; z-index: 3; background: linear-gradient(180deg, rgba(4,6,11,0.16), rgba(4,6,11,0)); }
#pbot { position: absolute; left: 0; right: 0; bottom: 0; height: 110px; z-index: 3; background: linear-gradient(0deg, rgba(4,6,11,0.30), rgba(4,6,11,0)); }
.ring { position: absolute; opacity: 0; border-radius: 20px; border: 5px solid ${ACC};
  box-shadow: 0 0 0 3px rgba(20,14,0,0.18), 0 0 26px rgba(${hexA(ACC)},0.75), inset 0 0 18px rgba(${hexA(ACC)},0.25); }
.pdim { position: absolute; inset: 0; z-index: 4; opacity: 0; background: radial-gradient(900px 700px at 50% 48%, rgba(8,12,26,0.62), rgba(5,8,18,0.86)); }
#seam { position: absolute; left: 0; top: ${PANEL_H - 3}px; width: ${W}px; height: 7px; z-index: 6; background: rgba(${hexA(ACC)}, 0.22); }
#seamFill { position: absolute; left: 0; top: 0; width: 100%; height: 100%; transform-origin: 0 50%;
  background: linear-gradient(90deg, ${ACC2}, ${ACC} 60%, #fff3c4); box-shadow: 0 0 16px rgba(${hexA(ACC)},0.8); }
#streak { position: absolute; z-index: 9; left: 0; top: -200px; width: 260px; height: 1500px; opacity: 0; transform: rotate(18deg);
  background: linear-gradient(90deg, rgba(${hexA(ACC)},0), rgba(255,236,160,0.55) 45%, rgba(255,255,255,0.7) 50%, rgba(255,236,160,0.55) 55%, rgba(${hexA(ACC)},0)); }

/* panel takeovers (navy) */
.ptk { position: absolute; inset: 0; z-index: 6; opacity: 0; overflow: hidden;
  background: radial-gradient(900px 620px at 50% 30%, rgba(26,40,86,0.95), rgba(6,9,20,1) 75%); border-top: 4px solid ${ACC}; }
.ptkGlow { position: absolute; left: 240px; top: 230px; width: 600px; height: 400px; border-radius: 50%; background: rgba(${hexA(ACC)},0.08); box-shadow: 0 0 200px 120px rgba(${hexA(ACC)},0.10); }

/* typebar */
.glass { background: rgba(9,13,28,0.94); border: 2px solid rgba(${hexA(ACC)},0.55); box-shadow: 0 24px 60px rgba(5,8,18,0.45), 0 0 0 8px rgba(9,13,28,0.08); }
#addr { position: absolute; z-index: 7; left: 130px; top: 330px; width: 820px; height: 112px; border-radius: 56px; opacity: 0; display: flex; align-items: center; padding: 0 18px 0 34px; gap: 22px; }
#addr .lk svg { width: 40px; height: 40px; color: ${ACC}; }
#addr .url { flex: 1; font-size: 58px; font-weight: 800; letter-spacing: -0.01em; color: #fff; display: flex; align-items: center; }
#addr .url i { font-style: normal; opacity: 0; white-space: pre; }   /* pre: a typed space keeps its width in the flex row */
#caret { display: inline-block; width: 5px; height: 58px; margin-left: 6px; background: ${ACC}; opacity: 0; }
#addr .go { width: 80px; height: 80px; border-radius: 50%; background: ${ACC}; display: flex; align-items: center; justify-content: center; color: #1b1300; }
#addr .go svg { width: 42px; height: 42px; stroke-width: 2.6; }
#signup { position: absolute; z-index: 7; left: 0; right: 0; margin: 0 auto; top: 476px; width: 620px; height: 104px; border-radius: 52px; opacity: 0;
  background: linear-gradient(180deg, #ffe37a, ${ACC} 60%, ${ACC2}); color: #1b1300; display: flex; align-items: center; justify-content: center; gap: 18px;
  font-size: 44px; font-weight: 800; box-shadow: 0 18px 44px rgba(${hexA(ACC)},0.45), 0 10px 30px rgba(0,0,0,0.25); }
#signup .si { width: 46px; height: 46px; display: flex; } #signup .si svg { width: 46px; height: 46px; stroke-width: 2.8; }
#signup .ck { position: absolute; right: 60px; opacity: 0; }

/* counter */
#ctrN { position: absolute; left: 0; right: 0; top: 300px; text-align: center; font-size: 270px; font-weight: 900; line-height: 1; letter-spacing: -0.03em; opacity: 0; }
#ctrC { position: absolute; left: 0; right: 0; top: 590px; text-align: center; font-size: 84px; font-weight: 900; letter-spacing: 0.06em; color: #fff; opacity: 0; }
#bars { position: absolute; left: 80px; right: 80px; top: 740px; }
.brow { display: flex; align-items: center; gap: 26px; height: 74px; margin-bottom: 18px; opacity: 0; }
.bl { width: 250px; font-size: 40px; font-weight: 800; color: rgba(255,255,255,0.72); text-align: right; }
.bl.gl { color: ${ACC}; }
.btrack { position: relative; flex: 1; height: 50px; border-radius: 25px; background: rgba(255,255,255,0.07); }
.bfill { position: absolute; left: 0; top: 0; height: 100%; border-radius: 25px; transform-origin: 0 50%; }
.bfill.grey { background: linear-gradient(180deg, #8a91a6, #5d6477); }
.bfill.gold { background: linear-gradient(180deg, #ffe37a, ${ACC} 60%, ${ACC2}); box-shadow: 0 0 26px rgba(${hexA(ACC)},0.45); }
#btag { position: absolute; top: 50%; margin-top: -30px; height: 60px; padding: 0 22px; border-radius: 30px; background: #fff; color: #0b1022; font-size: 36px; font-weight: 900; display: flex; align-items: center; opacity: 0; white-space: nowrap; }

/* list card */
.glassCard { position: absolute; z-index: 7; background: linear-gradient(180deg, rgba(20,26,48,0.96), rgba(9,12,26,0.97)); border: 2px solid rgba(255,255,255,0.10); border-radius: 40px;
  box-shadow: 0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(${hexA(ACC)},0.18), 0 0 80px rgba(${hexA(ACC)},0.10); }
#con { opacity: 0; padding: 50px 50px 0; }
.cardK { display: flex; align-items: center; gap: 16px; font-size: 30px; font-weight: 800; letter-spacing: 0.24em; text-transform: uppercase; color: ${ACC}; margin-bottom: 34px; }
.cardK svg { width: 36px; height: 36px; }
.crow { display: flex; align-items: center; gap: 28px; height: 150px; border-top: 2px solid rgba(255,255,255,0.07); opacity: 0; }
.ctile { width: 96px; height: 96px; border-radius: 26px; background: linear-gradient(180deg, #262a38, #161923); border: 2px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; color: ${ACC}; }
.ctile svg { width: 50px; height: 50px; }
.cname { flex: 1; font-size: 54px; font-weight: 800; color: #fff; white-space: nowrap; }
.cstat { font-size: 28px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: ${RING}; opacity: 0; }
.tog { position: relative; width: 120px; height: 68px; border-radius: 34px; background: rgba(255,255,255,0.16); }
.tog i { position: absolute; left: 8px; top: 8px; width: 52px; height: 52px; border-radius: 50%; background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.35); }

/* chips card */
#same { position: absolute; z-index: 7; opacity: 0; text-align: center; padding-top: 28px; border-radius: 36px;
  background: linear-gradient(180deg, rgba(20,26,48,0.96), rgba(9,12,26,0.97)); border: 2px solid rgba(255,255,255,0.10); box-shadow: 0 30px 80px rgba(0,0,0,0.45); }
#same .sk { font-size: 28px; font-weight: 800; letter-spacing: 0.26em; text-transform: uppercase; color: ${ACC}; opacity: 0; margin-bottom: 22px; }
.srow { display: flex; justify-content: center; gap: 22px; }
.chip { display: inline-flex; align-items: center; gap: 12px; height: 84px; padding: 0 40px; border-radius: 42px; font-size: 42px; font-weight: 900; letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; opacity: 0; }
.chip.goldc { background: linear-gradient(180deg, #ffe37a, ${ACC} 60%, ${ACC2}); color: #1b1300; box-shadow: 0 14px 36px rgba(${hexA(ACC)},0.45); }
.chip.darkc { background: rgba(9,13,28,0.95); color: #fff; border: 2px solid rgba(${hexA(ACC)},0.6); box-shadow: 0 14px 36px rgba(0,0,0,0.35); }
.chip.goldo { background: rgba(9,13,28,0.85); color: ${ACC}; border: 3px solid ${ACC}; }

/* pop-out */
#pop { position: absolute; z-index: 7; inset: 0; opacity: 0; }
#popK { top: 300px; font-size: 34px; }
#popCard { position: absolute; left: 90px; top: 380px; width: 900px; height: 180px; border-radius: 36px; background: #fff; display: flex; align-items: center; gap: 30px; padding: 0 44px; opacity: 0;
  box-shadow: 0 0 0 4px ${ACC}, 0 40px 90px rgba(0,0,0,0.5), 0 0 90px rgba(${hexA(ACC)},0.45); }
.ychip { display: inline-flex; align-items: center; gap: 16px; height: 112px; padding: 0 34px; border-radius: 22px; background: #FFD43B; color: #1a1400; font-size: 76px; font-weight: 800; letter-spacing: -0.01em; white-space: nowrap; }
.ychip svg { width: 60px; height: 60px; stroke-width: 2.2; }
.sold { font-size: 52px; font-weight: 600; color: #7a7f8c; white-space: nowrap; }
#popPer { position: absolute; left: 0; right: 0; margin: 0 auto; width: max-content; top: 620px; }

/* comment CTA */
#cmt { position: absolute; z-index: 7; left: 70px; top: 250px; width: 940px; height: 140px; border-radius: 70px; opacity: 0; display: flex; align-items: center; gap: 24px; padding: 0 20px 0 22px;
  background: rgba(14,18,34,0.97); border: 3px solid rgba(255,255,255,0.18); box-shadow: 0 30px 80px rgba(0,0,0,0.5); }
#cmt .av { width: 96px; height: 96px; border-radius: 50%; background: linear-gradient(180deg, #2c3142, #1a1d28); display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.6); flex: none; }
#cmt .av svg { width: 54px; height: 54px; }
.ctext { position: relative; flex: 1; height: 100px; display: flex; align-items: center; font-size: 58px; }
#cph { position: absolute; left: 0; color: rgba(255,255,255,0.38); font-weight: 600; }
#ctyped { display: flex; align-items: center; font-weight: 900; color: #fff; }
#ctyped i { font-style: normal; opacity: 0; }
#ccaret { display: inline-block; width: 5px; height: 60px; margin-left: 6px; background: ${ACC}; opacity: 0; }
#csend, #csent { position: absolute; right: 22px; top: 50%; margin-top: -48px; width: 96px; height: 96px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
#csend { background: rgba(255,255,255,0.12); color: #fff; } #csend svg { width: 48px; height: 48px; }
#csent { background: ${ACC}; color: #1b1300; opacity: 0; } #csent svg { width: 52px; height: 52px; stroke-width: 3; }
#getK { top: 430px; left: 0; right: 0; margin: 0 auto; width: max-content; height: 62px; line-height: 62px; padding: 0 30px; border-radius: 31px; font-size: 28px; background: rgba(9,13,28,0.94); border: 2px solid rgba(${hexA(ACC)},0.45); }
.rcard { position: absolute; z-index: 7; top: 520px; width: 450px; height: 300px; border-radius: 36px; opacity: 0; display: flex; flex-direction: column; justify-content: center; gap: 22px; padding: 0 44px;
  background: linear-gradient(180deg, rgba(24,30,54,0.98), rgba(10,13,28,0.98)); border: 2px solid rgba(255,255,255,0.12); box-shadow: 0 30px 80px rgba(0,0,0,0.5); }
.rtile { width: 92px; height: 92px; border-radius: 24px; background: linear-gradient(180deg, #ffe37a, ${ACC} 60%, ${ACC2}); color: #1b1300; display: flex; align-items: center; justify-content: center; }
.rtile svg { width: 52px; height: 52px; stroke-width: 2.4; }
.rtx { display: flex; flex-direction: column; font-size: 62px; font-weight: 900; line-height: 1.0; text-transform: uppercase; }
.ticket { position: absolute; z-index: 7; top: 520px; width: 450px; height: 300px; border-radius: 36px; opacity: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 14px;
  background: linear-gradient(180deg, #ffe680, ${ACC} 55%, ${ACC2}); color: #1b1300; box-shadow: 0 30px 80px rgba(0,0,0,0.45), 0 0 60px rgba(${hexA(ACC)},0.35);
  -webkit-mask: radial-gradient(circle 30px at 0 50%, transparent 29px, #000 30px) left / 51% 100% no-repeat, radial-gradient(circle 30px at 100% 50%, transparent 29px, #000 30px) right / 51% 100% no-repeat; }
.tk1 { font-size: 88px; font-weight: 900; letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
.tk2 { font-size: 30px; font-weight: 800; letter-spacing: 0.22em; text-transform: uppercase; border-top: 3px dashed rgba(27,19,0,0.4); padding-top: 18px; }

/* end card */
#enK { position: absolute; left: 0; right: 0; top: 300px; text-align: center; font-size: 104px; font-weight: 900; letter-spacing: 0.04em; color: #fff; opacity: 0; }
#enB { position: absolute; left: 110px; top: 440px; width: 860px; height: 250px; border-radius: 48px; opacity: 0; display: flex; align-items: center; justify-content: center;
  border: 5px solid ${ACC}; background: rgba(${hexA(ACC)},0.08); box-shadow: 0 0 60px rgba(${hexA(ACC)},0.35), inset 0 0 40px rgba(${hexA(ACC)},0.12); }
#enB span { font-size: 168px; font-weight: 900; letter-spacing: -0.01em; line-height: 1; white-space: nowrap; }
#enB .tail { position: absolute; left: 120px; bottom: -42px; width: 66px; height: 44px; fill: ${ACC}; }

/* note card */
#note { opacity: 0; display: flex; align-items: center; gap: 30px; padding: 0 44px; }
#noteK { position: absolute; left: 30px; top: -66px; padding: 10px 22px; border-radius: 30px; background: rgba(9,13,28,0.94); border: 2px solid rgba(${hexA(ACC)},0.45); font-size: 26px; font-weight: 800; letter-spacing: 0.24em; text-transform: uppercase; color: ${ACC}; white-space: nowrap; }   /* a chip: it sits over the app, often white */
.ntx { display: flex; flex-direction: column; gap: 6px; }
#noteT { font-size: 60px; font-weight: 900; line-height: 1.0; color: #fff; white-space: nowrap; letter-spacing: -0.01em; }
#noteT em { font-style: normal; color: ${ACC}; }
#noteS { font-style: normal; font-size: 32px; font-weight: 700; color: rgba(255,255,255,0.62); white-space: nowrap; opacity: 0; }
#enS { position: absolute; left: 0; right: 0; top: 750px; text-align: center; font-size: 42px; font-weight: 800; color: rgba(255,255,255,0.78); opacity: 0; letter-spacing: 0.02em; }

/* pick: faces -> one */
.ptile { position: absolute; width: 200px; height: 266px; border-radius: 24px; overflow: hidden; opacity: 0; background: #1b1d24; box-shadow: 0 18px 44px rgba(0,0,0,0.45); border: 2px solid rgba(255,255,255,0.10); }
.ptile img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
#pkHi { opacity: 0; }
#pickL { position: absolute; left: 0; right: 0; margin: 0 auto; width: max-content; top: 780px; z-index: 3; }

/* captions */
#caps { position: absolute; left: 0; top: ${PANEL_H + 18}px; width: ${W}px; height: 124px; z-index: 8; }
.cap { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 14px; opacity: 0; white-space: nowrap; }
.cap .w { position: relative; display: inline-block; padding: 8px 14px 6px; font-size: 78px; font-weight: 900; line-height: 1; letter-spacing: -0.01em; color: #fff;
  text-shadow: 0 4px 0 rgba(0,0,0,0.45), 0 8px 26px rgba(0,0,0,0.6); }
.cap .w.k { color: ${ACC}; }
.cap .w .hl { position: absolute; inset: 0; z-index: -1; border-radius: 16px; background: linear-gradient(180deg, #ffe37a, ${ACC} 65%, ${ACC2}); opacity: 0; box-shadow: 0 8px 24px rgba(0,0,0,0.35); }
.cap .w { isolation: isolate; }

/* full frame: hook + payoff */
#hook { position: absolute; inset: 0; z-index: 20; background: #000; }
.hkl { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 0%; }   /* scale from the top edge: footage cut from an app's player is often cropped at the forehead */
.hkl video { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; object-fit: cover; }
.hkshade { position: absolute; inset: 0; z-index: 5; background: linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 40%, rgba(3,5,12,0.78) 66%, rgba(3,5,12,0.9) 100%); }
.kchip { position: absolute; z-index: 6; left: 0; right: 0; margin: 0 auto; width: max-content; top: 872px; height: 66px; padding: 0 30px; border-radius: 33px; display: flex; align-items: center; gap: 12px;
  background: rgba(9,13,28,0.78); border: 2px solid rgba(${hexA(ACC)},0.6); color: ${ACC}; font-size: 28px; font-weight: 800; letter-spacing: 0.22em; text-transform: uppercase; opacity: 0; }
.kchip svg { width: 30px; height: 30px; }
#hkT { position: absolute; z-index: 6; left: 0; right: 0; top: 960px; text-align: center; }
.hkS { color: rgba(255,255,255,0.92); margin-bottom: 18px; text-shadow: 0 4px 18px rgba(0,0,0,0.5); font-size: 46px; font-weight: 800; letter-spacing: 0.14em; }
.hkS span { display: inline-block; opacity: 0; }
.hkL { color: #fff; text-shadow: 0 10px 40px rgba(0,0,0,0.45); white-space: nowrap; font-size: 178px; font-weight: 900; line-height: 0.98; letter-spacing: -0.02em; }
.hkL span { display: inline-block; opacity: 0; }
#flaw { position: absolute; inset: 0; z-index: 20; opacity: 0; background: #000; }
#aiv { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; object-fit: cover; }
.flshade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(3,5,12,0.75) 75%, rgba(3,5,12,0.9) 100%); }
#flT { position: absolute; left: 0; right: 0; top: 1130px; text-align: center; }
#flT > div { opacity: 0; white-space: nowrap; font-size: 150px; font-weight: 900; line-height: 1.02; letter-spacing: -0.02em; }
#flT > div:first-child { font-size: 168px; }
#flT > div:not(.goldT) { color: #fff; text-shadow: 0 10px 40px rgba(0,0,0,0.5); }
#flash { position: absolute; inset: 0; z-index: 30; background: #fff8ea; opacity: 0; pointer-events: none; }
`;

// ================================================================== document
const media = (k, d) => { const v = k ?? d; if (!existsSync(join(P, v))) die(`missing media ${v}`); return v; };
const SCRV = media(SCR.src, 'assets/media/screen.mp4'), CAMV = media(FACE.src, 'assets/media/cam.mp4'), CAMBG = media(FACE.bg, 'assets/media/cam-bg.mp4');
const firstOp = new Map();
for (const o of ops.slice().sort((a, b) => a.t - b.t)) if (!firstOp.has(o.sel)) firstOp.set(o.sel, o);
const init = [...firstOp.values()].filter(o => o.from && !o.sel.includes('.nv')).map(o => { const { filter, clipPath, ...rest } = o.from; return { sel: o.sel, t: 0, set: { ...rest, ...(clipPath ? { clipPath } : {}) } }; }).filter(o => Object.keys(o.set).length);
const allOps = [...init, ...ops].sort((a, b) => a.t - b.t);
const doc = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=${W}, height=${H}">
<title>${esc(plan.title ?? 'Ryan reel')}</title>
<style>${css}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="${FPS}" data-width="${W}" data-height="${H}">
<div id="lower"><video id="cambg" src="${CAMBG}" muted playsinline data-start="0" data-duration="${D}" data-track-index="3" data-media-start="0"></video><div id="lowerTint"></div></div>
<div id="panel">
<div id="cam"><video id="scrv" src="${SCRV}" muted playsinline data-start="0" data-duration="${D}" data-track-index="1" data-media-start="0"></video>
${camHtml.join('\n')}
</div>
<div id="ptop"></div><div id="pbot"></div>
${html.join('\n')}
<div id="streak"></div>
</div>
<div id="seam"><i id="seamFill"></i></div>
<div id="face"><div id="faceIn"><video id="camv" src="${CAMV}" muted playsinline data-start="0" data-duration="${D}" data-track-index="2" data-media-start="0"></video></div></div>
<div id="caps">
${capHtml}</div>
${ffHtml.join('\n')}
<div id="flash"></div>
<audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="${D}" data-track-index="9" data-volume="1"></audio>
</div>
<script src="assets/gsap.min.js"></script>
<script>
(function () {
  var OPS = ${JSON.stringify(allOps)};
  var tl = gsap.timeline({ paused: true });
  OPS.forEach(function (o) {
    if (o.set) { tl.set(o.sel, o.set, o.t); return; }
    var to = Object.assign({}, o.to, { duration: o.dur, ease: o.ease, immediateRender: false });
    tl.fromTo(o.sel, Object.assign({}, o.from), to, o.t);
  });
  tl.set({}, {}, ${D});
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
</script>
</body></html>
`;

console.log(`split stage: ${D} s, ${beats.length} beats (${[...used].join(', ')}), camera keys ${camKeys.length}, ops ${allOps.length}, cues ${cues.length}`);
if (DRY) {
  console.log('\nbeats, camera and marks on his words:');
  for (const m of marks.slice().sort((a, b) => a.t - b.t)) console.log(`  ${m.t.toFixed(2).padStart(6)}  ${m.what.padEnd(40)} "${said(m.t)}"`);
}
if (warn.length) console.log('\nwarnings:\n  ' + warn.join('\n  ')); else console.log('no warnings');
if (DRY) process.exit(0);
writeFileSync(join(P, 'index.html'), doc);
const gsapLocal = join(P, 'assets', 'gsap.min.js');
if (!existsSync(gsapLocal)) {
  const g = join(KIT, 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  if (!existsSync(g)) die('assets/gsap.min.js is missing and node_modules/gsap is not installed');
  copyFileSync(g, gsapLocal);
}

// ================================================================== audio: voice + one sound per element, -14 LUFS
const { renderStem, thin, wav, useReferenceBubbles } = await import(join(HERE, 'ryan-sfx.mjs'));
const REF = [1, 2, 3].map(n => `ref-bubble-${n}.wav`);
if (!REF.every(f => existsSync(join(P, 'assets/sfx', f)))) {
  const cache = join(KIT, 'raw-media', 'ryan-ref');
  if (REF.every(f => existsSync(join(cache, f)))) { mkdirSync(join(P, 'assets/sfx'), { recursive: true }); REF.forEach(f => copyFileSync(join(cache, f), join(P, 'assets/sfx', f))); }
}
if (REF.every(f => existsSync(join(P, 'assets/sfx', f)))) useReferenceBubbles(REF.map(f => join(P, 'assets/sfx', f)));
else console.log('warning: the reference bubble pops are missing (assets/sfx/ref-bubble-1..3.wav, raw-media/ryan-ref/): using the synthesized bubble');
const cueList = thin(cues);
const stem = renderStem(cueList, D, { level: plan.sfxLevel ?? -5 });
mkdirSync(join(P, 'work/audio'), { recursive: true });
wav(join(P, 'work/audio/sfx.wav'), stem.L, stem.R);
const voicePath = join(P, plan.voice ?? 'assets/audio/voice.wav');
if (!existsSync(voicePath)) die(`missing voice ${voicePath}`);
const voiceChain = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,apad,atrim=0:${D}`;
const filter = `${voiceChain},asplit=2[v][vk2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.08:ratio=2:attack=4:release=160[s];[v][s]amix=inputs=2:duration=first:normalize=0[m];[m]anull[o]`;
const premix = join(P, 'work/audio/premix.wav'), mixOut = join(P, 'assets/audio/mix.wav');
mkdirSync(join(P, 'assets/audio'), { recursive: true });
const mx = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', voicePath, '-i', join(P, 'work/audio/sfx.wav'), '-filter_complex', filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', premix], { encoding: 'utf8' });
if (mx.status !== 0) die(mx.stderr);
const measure = f => {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const num = re => +(((e.match(re) || []).pop() || 'x -70').match(/-?[\d.]+/)[0]);
  return { I: num(/I:\s+(-?[\d.]+) LUFS/g), TP: num(/Peak:\s+(-?[\d.]+) dBFS/g) };
};
const LUFS = -14, LIM = Math.pow(10, -2.5 / 20).toFixed(3);
let gain = LUFS - measure(premix).I, got = null;
for (let pass = 0; pass < 3; pass++) {
  const ln = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', premix, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${LIM}:attack=2:release=50:level=false,aresample=48000`, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', mixOut], { encoding: 'utf8' });
  if (ln.status !== 0) die(ln.stderr);
  got = measure(mixOut);
  if (Math.abs(got.I - LUFS) < 0.3) break;
  gain += LUFS - got.I;
}
writeFileSync(join(P, 'work/cues.json'), JSON.stringify({ duration: D, camera: camKeys, marks: marks.sort((a, b) => a.t - b.t), sfx: stem.placed }, null, 1) + '\n');
console.log(`built index.html ${D}s; mix ${got.I} LUFS, true peak ${got.TP} dBTP; sfx ${cueList.length}/${cues.length}`);
