#!/usr/bin/env node
// technology-tut-editing-style builder.
// Turns <project>/tut-plan.json (events in VOICE time) + rects + cursor-free plates into one HyperFrames page:
// a light page, persistent chrome (brand crumb + step rail), a step label row, the recording inside a framed
// viewport with a virtual camera, outline rings / click pulses on named elements, notes outside the app,
// 2-line script captions, a recap card, UI sound effects and an arranged bed, mixed to -16 LUFS.
// Every move is compiled to explicit start/end values, so the page holds one paused, seekable GSAP timeline.
//
//   node .claude/skills/technology-tut-editing-style/scripts/build-tut.mjs <project> [--dry]
//
// --dry prints the shot list, caption groups and warnings without writing anything.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS = resolve(HERE, '../..');                        // .claude/skills or .agents/skills
const KIT = resolve(SKILLS, '../..');
const SOUND = HERE; // own copy of the synthesized UI palette + bed (px-sfx, px-bed)
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const projArg = args.find(a => !a.startsWith('--'));
if (!projArg) { console.error('usage: build-tut.mjs <project> [--dry]'); process.exit(1); }
const P = resolve(projArg);
const die = m => { console.error(`build-tut: ${m}`); process.exit(1); };
const planPath = join(P, 'tut-plan.json');
if (!existsSync(planPath)) die(`missing ${planPath} (start from templates/tut-plan.example.json)`);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const warn = [];

// ------------------------------------------------------------------ settings
const OFF = plan.offset ?? 1.6;                                 // silent cold-open question before the voice
const RECAP = plan.recap.at;                                    // voice time the recap lands
const HOLD = plan.recap.hold ?? 4.3;
const D = +(OFF + RECAP + HOLD + 0.4).toFixed(2);
const T = v => +(v + OFF).toFixed(3);
const PW = plan.plateSize?.w ?? 1920, PH = plan.plateSize?.h ?? 984;
const FW = plan.frame?.w ?? 1340, FX = plan.frame?.x ?? Math.round((1920 - FW) / 2), FY = plan.frame?.y ?? 218;
const FR = { x: FX, y: FY, w: FW, h: Math.round(FW * PH / PW) };
if (FR.y + FR.h > 920) warn.push(`frame bottom ${FR.y + FR.h}px leaves too little room for a 2-line caption (keep it <= 920)`);
const S0 = FR.w / PW, SMAX = plan.maxZoom ?? 2.2;
const rectsPath = join(P, plan.rects ?? 'work/rects.json');
if (!existsSync(rectsPath)) die(`missing rects file ${rectsPath}`);
const R = JSON.parse(readFileSync(rectsPath, 'utf8'));
const PLATES = plan.plates;
for (const p of PLATES) if (!existsSync(join(P, plan.plateDir ?? 'assets/plates', `${p}.png`))) die(`missing plate ${p}.png`);
const rect = k => {
  if (Array.isArray(k)) return k;
  if (!R[k]) die(`unknown rect "${k}"`);
  return R[k].r ?? R[k];
};
function frame(r, { s = null, cy = null, cx = null, pad = 24 } = {}) {
  const [x0, y0, x1, y1] = rect(r);
  const w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  let sc = s ?? Math.min(FR.w / w, FR.h / h);
  sc = Math.max(S0, Math.min(SMAX, sc));
  const mx = cx ?? (x0 + x1) / 2, my = cy ?? (y0 + y1) / 2;
  let tx = FR.w / 2 - sc * mx, ty = FR.h / 2 - sc * my;
  tx = Math.min(0, Math.max(FR.w - sc * PW, tx));
  ty = Math.min(0, Math.max(FR.h - sc * PH, ty));
  return { x: +tx.toFixed(2), y: +ty.toFixed(2), s: +sc.toFixed(4) };
}
const view = f => [-f.x / f.s, -f.y / f.s, (FR.w - f.x) / f.s, (FR.h - f.y) / f.s];

// ------------------------------------------------------------------ events
const STEPS = plan.steps;                       // [{ letter, name }]
const N = STEPS.length;
const cams = [], plateEv = [], rings = [], clicks = [], heads = [], notes = [], rail = [];
const railState = (fn) => STEPS.map((_, j) => fn(j));
for (const e of plan.timeline) {
  const t = e.t;
  if (e.plate) plateEv.push({ t, name: e.plate });
  if (e.cam !== undefined) {
    const f = e.cam === 'WIDE' ? frame([0, 0, PW, PH], { s: S0 }) : frame(e.cam, e);
    cams.push({ t, f, dur: e.dur ?? 0.9, blur: !!e.blur, label: typeof e.cam === 'string' ? e.cam : JSON.stringify(e.cam) });
  }
  if (e.ring) rings.push({ t, until: e.until, r: e.ring, tone: e.tone ?? 'blue' });
  if (e.rings) e.rings.forEach((r, i) => {
    const ti = t + i * (e.stagger ?? 0.1);
    const until = e.chain ? (i < e.rings.length - 1 ? t + (i + 1) * (e.stagger ?? 0.1) + 0.05 : e.until) : e.until;
    rings.push({ t: ti, until, r, tone: e.tone ?? 'blue' });
    if (e.railWalk) rail.push({ t: ti, states: railState(j => (j < i ? 'on' : j === i ? (e.railWalk === 'cumulative' ? 'on' : 'lit') : 'idle')) });
  });
  if (e.at && e.rings) die('use "stagger" with "rings", not "at"');
  if (e.ringsAt) e.ringsAt.forEach((ti, i) => {          // rings on measured times (e.g. spelled letters)
    rings.push({ t: ti, until: i < e.ringsAt.length - 1 ? e.ringsAt[i + 1] + 0.05 : e.until, r: e.targets[i], tone: e.tone ?? 'blue' });
    if (e.railWalk) rail.push({ t: ti, states: railState(j => (j < i ? 'on' : j === i ? 'lit' : 'idle')) });
  });
  if (e.click) clicks.push({ t, r: e.click });
  if (e.step !== undefined) {
    const i = e.step;
    heads.push({ t, kicker: e.kicker ?? `Step ${i + 1} of ${N}`, title: STEPS[i].name, letter: STEPS[i].letter });
    rail.push({ t, states: railState(j => (j < i ? 'done' : j === i ? 'lit' : 'idle')) });
  }
  if (e.head) heads.push({ t, ...e.head });
  if (e.note) notes.push({ t, until: e.until, text: e.note, tone: e.tone ?? 'blue', icon: e.icon ?? 'dot' });
  if (e.rail) rail.push({ t, states: typeof e.rail === 'string' ? Array(N).fill(e.rail) : e.rail });
}
heads.push({ t: RECAP, kicker: 'Recap', title: plan.recap.title, letter: '✓' });
const sortT = a => a.sort((x, y) => x.t - y.t);
[cams, plateEv, rings, clicks, heads, notes, rail].forEach(sortT);
if (!plateEv.length || !cams.length) die('timeline needs at least one "plate" and one "cam" event (at t = -offset)');

// ------------------------------------------------------------------ captions (script text, aligned timing)
const trPath = join(P, plan.transcript ?? 'assets/transcript.json');
if (!existsSync(trPath)) die(`missing transcript ${trPath}`);
const tr = JSON.parse(readFileSync(trPath, 'utf8'));
const words = (Array.isArray(tr) ? tr : tr.words).map(w => ({ ...w }));
const cap = plan.captions ?? {};
const FIX = cap.fixes ?? {};
const ONSET = cap.onsets ?? {};                      // { "16.89": 16.64 } measured voice onsets
words.forEach((w, i) => {
  const k = w.start.toFixed(2);
  if (ONSET[k] != null) w.start = ONSET[k];
  const ctx = `${words[i - 1]?.text ?? ''} ${w.text}`;
  w.text = (cap.contextFixes ?? {})[ctx] ?? FIX[w.text] ?? w.text;
});
const kw = (cap.keywords ?? []).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const KEYS = kw.length ? new RegExp(`^(${kw.join('|')})[.,:?!]?$`) : null;
const MAXC = cap.maxChars ?? 88;
const groups = [];
{
  const sentences = []; let cur = [];
  for (const w of words) { cur.push(w); if (/[.?!]$/.test(w.text)) { sentences.push(cur); cur = []; } }
  if (cur.length) sentences.push(cur);
  const len = g => g.map(x => x.text).join(' ').length;
  const split = g => {
    if (len(g) <= MAXC || g.length < 4) { groups.push(g); return; }
    const half = len(g) / 2; let best = -1, bestScore = 1e9;
    for (let i = 1; i < g.length; i++) {
      const left = len(g.slice(0, i)), comma = /,$/.test(g[i - 1].text);
      const score = Math.abs(left - half) - (comma ? 22 : 0)
        + (/^(the|a|an|to|of|your|my|our|this|that)$/i.test(g[i - 1].text) ? 30 : 0)
        - (/^(because|once|and|so|rather|that|where|when|but|then|which)$/i.test(g[i].text) ? 20 : 0);
      if (left >= 18 && len(g.slice(i)) >= 18 && score < bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) { groups.push(g); return; }
    split(g.slice(0, best)); split(g.slice(best));
  };
  sentences.forEach(split);
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const caps = groups.map((g, i) => {
  const start = g[0].start - 0.08, lastEnd = g[g.length - 1].end;
  const next = groups[i + 1] ? groups[i + 1][0].start - 0.1 : lastEnd + 0.8;
  const html = g.map(w => (KEYS && KEYS.test(w.text) ? `<span class="k">${esc(w.text)}</span>` : esc(w.text))).join(' ');
  return { t: T(start), out: T(Math.min(next, lastEnd + 0.7)), html, text: g.map(w => w.text).join(' ') };
});
const voiceEnd = words[words.length - 1].end;
if (RECAP < voiceEnd) warn.push(`recap.at ${RECAP} is before the last word ends (${voiceEnd.toFixed(2)}): it would cut on the last word`);

// ------------------------------------------------------------------ checks
function camAt(t) { let c = cams[0]; for (const k of cams) if (k.t <= t + 0.6) c = k; return c.f; }
for (const g of rings) {
  const [x0, y0, x1, y1] = rect(g.r), v = view(camAt(g.t));
  if (x0 < v[0] - 4 || y0 < v[1] - 4 || x1 > v[2] + 4 || y1 > v[3] + 4) warn.push(`ring ${g.r} at ${g.t} is partly outside the camera view`);
  if (g.until <= g.t) warn.push(`ring ${g.r} at ${g.t} ends before it starts`);
  const px = (y1 - y0) * camAt(g.t).s;
  if (px < 28) warn.push(`ring ${g.r} at ${g.t}: element only ${px.toFixed(0)} px tall on screen (phone test wants ~40)`);
}
for (const r of plan.avoid ?? []) {              // regions that must never be on screen once the camera settles
  for (let i = 0; i < cams.length; i++) {
    const v = view(cams[i].f), [x0, y0, x1, y1] = r.r;
    const tEnd = cams[i + 1]?.t ?? RECAP;
    const platesHere = plateEv.filter(p => p.t <= cams[i].t + cams[i].dur).map(p => p.name);
    const plateNow = platesHere[platesHere.length - 1];
    if (r.plate && r.plate !== plateNow) continue;
    if (r.ignoreWide && cams[i].label === 'WIDE') continue;
    if (x0 < v[2] && x1 > v[0] && y0 < v[3] && y1 > v[1]) warn.push(`camera at ${cams[i].t} (${cams[i].label}) shows avoided region "${r.why}" until ${tEnd}`);
  }
}
const ev = sortT([...cams.map(c => ({ t: c.t })), ...rings.map(g => ({ t: g.t })), ...heads.map(h => ({ t: h.t })), ...notes.map(n => ({ t: n.t }))]).map(e => e.t);
const holds = [];
for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > 5.5) holds.push(`${ev[i - 1].toFixed(1)}-${ev[i].toFixed(1)}`);
if (holds.length) warn.push(`picture holds > 5.5 s (voice time): ${holds.join(', ')}`);
const longCap = caps.filter(c => c.text.length > MAXC + 10);
if (longCap.length) warn.push(`${longCap.length} caption(s) longer than ${MAXC + 10} chars may wrap to 3 lines`);

if (DRY) {
  console.log(`duration ${D}s  (offset ${OFF}s, recap at voice ${RECAP}s, hold ${HOLD}s)  frame ${FR.w}x${FR.h} at ${FR.x},${FR.y}`);
  console.log('\nHEADS'); heads.forEach(h => console.log(`  ${h.t.toFixed(2).padStart(7)}  ${h.letter}  ${h.kicker} / ${h.title}`));
  console.log('\nCAMERA'); cams.forEach(c => console.log(`  ${c.t.toFixed(2).padStart(7)}  s=${c.f.s.toFixed(2)}  ${c.label}${c.blur ? '  (blur)' : ''}`));
  console.log(`\nRINGS ${rings.length}  CLICKS ${clicks.length}  NOTES ${notes.length}  CAPTIONS ${caps.length}`);
  caps.forEach(c => console.log(`  ${(c.t - OFF).toFixed(2).padStart(7)}  ${c.text}`));
  console.log(warn.length ? `\nWARNINGS\n  ${warn.join('\n  ')}` : '\nno warnings');
  process.exit(0);
}

// ------------------------------------------------------------------ html
const ICON = {
  dot: '<circle cx="12" cy="12" r="4"/>',
  q: '<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r=".6"/>',
  pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  calc: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
  warn: '<path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  no: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  click: '<path d="M9 3v3M3 9h3M5 5l2 2M12 11l8 3-3.5 1.5L15 19z"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k] ?? ICON.dot}</svg>`;
const TONE = { blue: '#1D6DE8', green: '#1BA571', amber: '#E08A00', rose: '#DE4468' };
const HALO = { blue: 'rgba(29,109,232,.20)', green: 'rgba(27,165,113,.22)', amber: 'rgba(237,154,18,.24)', rose: 'rgba(222,68,104,.22)' };
const ringEls = rings.map((g, i) => {
  const [x0, y0, x1, y1] = rect(g.r), s = camAt(g.t).s, p = 7 / s;
  return `<div id="rg${i}" class="ring" style="left:${(x0 - p).toFixed(1)}px;top:${(y0 - p).toFixed(1)}px;width:${(x1 - x0 + 2 * p).toFixed(1)}px;height:${(y1 - y0 + 2 * p).toFixed(1)}px;border:${(3 / s).toFixed(2)}px solid ${TONE[g.tone]};border-radius:${(10 / s).toFixed(1)}px;box-shadow:0 0 0 ${(5 / s).toFixed(2)}px ${HALO[g.tone]}"></div>`;
}).join('\n');
const clickEls = clicks.map((c, i) => {
  const [x0, y0, x1, y1] = rect(c.r), s = camAt(c.t).s, d = 54 / s;
  return `<div id="ck${i}" class="click" style="left:${((x0 + x1) / 2 - d / 2).toFixed(1)}px;top:${((y0 + y1) / 2 - d / 2).toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-width:${(3 / s).toFixed(2)}px"></div>`;
}).join('\n');
const headEls = heads.map((h, i) => `<div id="hd${i}" class="head"><div class="badge">${esc(h.letter)}</div><div class="htext"><div class="kick">${esc(h.kicker)}</div><div class="title">${esc(h.title)}</div></div></div>`).join('\n');
const noteEls = notes.map((n, i) => `<div id="nt${i}" class="note n-${n.tone}"><span class="ni">${svg(n.icon)}</span><span>${esc(n.text)}</span></div>`).join('\n');
const railEls = plan.rail === false ? '' : STEPS.map((s, i) => `<div class="chip" id="chip${i}"><span>${esc(s.letter)}</span></div>`).join('');
const capEls = caps.map((c, i) => `<div id="cap${i}" class="cap"><div class="capin">${c.html}</div></div>`).join('\n');

// ------------------------------------------------------------------ timeline ops
const ops = [];
const add = (sel, t, dur, from, to, ease = 'power2.out') => ops.push({ sel, t: +t.toFixed(3), dur, from, to, ease });
const set = (sel, t, v) => ops.push({ sel, t: +t.toFixed(3), set: v });
const sfx = [];
const cue = (t, kind, x = 960, extra = {}) => sfx.push({ t: +t.toFixed(3), kind, x, ...extra });
const COLD = plan.cold ?? null;
const coldDur = COLD ? Math.max(OFF + 0.6, 1.2) : 0;
if (COLD) {
  add('#cold', 0.05, 0.55, { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  add('#cold', OFF - 0.15, 0.45, { opacity: 1, y: 0, filter: 'blur(0px)' }, { opacity: 0, y: -14, filter: 'blur(8px)' }, 'power1.in');
  cue(0.12, 'swell'); cue(0.3, 'land');
}
add('#frame', Math.max(0, OFF - 0.05), 0.7, { opacity: 0, y: 26, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
add('#chrome', Math.max(0, OFF - 0.1), 0.5, { opacity: 0 }, { opacity: 1 });
cue(OFF, 'whoosh');
// camera
set('#world', 0, { x: cams[0].f.x, y: cams[0].f.y, scale: cams[0].f.s });
let prev = cams[0].f;
for (let i = 1; i < cams.length; i++) {
  const c = cams[i], t0 = T(c.t);
  add('#world', t0, c.dur, { x: prev.x, y: prev.y, scale: prev.s }, { x: c.f.x, y: c.f.y, scale: c.f.s }, 'power2.inOut');
  if (c.blur) {
    add('#world', t0, c.dur / 2, { filter: 'blur(0px)' }, { filter: 'blur(7px)' }, 'power1.in');
    add('#world', t0 + c.dur / 2, c.dur / 2, { filter: 'blur(7px)' }, { filter: 'blur(0px)' }, 'power1.out');
  }
  if (Math.hypot(c.f.x - prev.x, c.f.y - prev.y) + Math.abs(c.f.s - prev.s) * 600 > 120) cue(t0 + 0.12, 'glide');
  prev = c.f;
}
// plates (0.28 s dissolve = the page change after a click)
set('.plate', 0, { opacity: 0 });
set(`#pl-${plateEv[0].name}`, 0, { opacity: 1 });
for (let i = 1; i < plateEv.length; i++) {
  const a = plateEv[i - 1].name, b = plateEv[i].name, t0 = T(plateEv[i].t);
  add(`#pl-${b}`, t0, 0.28, { opacity: 0 }, { opacity: 1 }, 'none');
  set(`#pl-${a}`, t0 + 0.3, { opacity: 0 });
}
rings.forEach((g, i) => {
  add(`#rg${i}`, T(g.t) - 0.05, 0.26, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1 });
  add(`#rg${i}`, T(g.until), 0.25, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1 }, 'power1.in');
});
{ let last = -9, k = 0; rings.forEach(g => { k = g.t - last < 0.5 ? k + 1 : 0; last = g.t; cue(T(g.t), g.tone === 'amber' ? 'tick' : 'pop', 960, { i: k % 5 }); }); }
clicks.forEach((c, i) => { add(`#ck${i}`, T(c.t), 0.5, { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 1.7 }); cue(T(c.t), 'click'); });
heads.forEach((h, i) => {
  const t0 = T(h.t), t1 = i + 1 < heads.length ? T(heads[i + 1].t) : D + 1;
  add(`#hd${i} .badge`, t0, 0.42, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }, 'back.out(1.6)');
  add(`#hd${i} .kick`, t0 + 0.05, 0.4, { opacity: 0, x: -14, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#hd${i} .title`, h.titleAt ? T(h.titleAt) : t0 + 0.12, 0.45, { opacity: 0, y: 14, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  if (t1 < D) add(`#hd${i}`, t1 - 0.3, 0.3, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }, 'power1.in');
  if (i > 0) cue(t0, 'swish', 300);
});
notes.forEach((n, i) => {
  add(`#nt${i}`, T(n.t) - 0.05, 0.4, { opacity: 0, x: 20, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#nt${i}`, T(n.until), 0.3, { opacity: 1, x: 0, filter: 'blur(0px)' }, { opacity: 0, x: 0, filter: 'blur(6px)' }, 'power1.in');
  cue(T(n.t), n.tone === 'rose' ? 'deny' : 'pop', 1500, { i: 3 });
});
const CHIP = { idle: { backgroundColor: '#FFFFFF', color: '#7B8EAE', borderColor: '#C0CFE9' },
  on: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  done: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  lit: { backgroundColor: '#1D6DE8', color: '#FFFFFF', borderColor: '#1D6DE8' } };
if (plan.rail !== false) {
  let rp = Array(N).fill('idle');
  rail.forEach(r => {
    r.states.forEach((st, j) => {
      if (st === rp[j]) return;
      const t0 = Math.max(0, T(r.t) - 0.04);
      add(`#chip${j}`, t0, 0.22, { ...CHIP[rp[j]] }, { ...CHIP[st] }, 'power1.out');
      if (st === 'lit') add(`#chip${j}`, t0, 0.3, { scale: 1.14 }, { scale: 1 });
    });
    rp = r.states;
  });
}
caps.forEach((c, i) => {
  add(`#cap${i}`, c.t, 0.16, { opacity: 0, y: 6 }, { opacity: 1, y: 0 });
  add(`#cap${i}`, c.out, 0.12, { opacity: 1, y: 0 }, { opacity: 0, y: 0 }, 'none');
});
const tR = T(RECAP);
add('#world', tR - 0.05, 0.45, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(10px)' }, 'power1.in');
add('#recap', tR + 0.15, 0.5, { opacity: 0, y: 20, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
cue(tR + 0.2, 'land');
plan.recap.lines.forEach((_, i) => {
  const t0 = tR + 0.55 + i * 0.42;
  add(`#rl${i}`, t0, 0.4, { opacity: 0, x: -16, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#rl${i} .ck`, t0 + 0.1, 0.35, { scale: 0 }, { scale: 1 }, 'back.out(2)');
  cue(t0 + 0.12, 'check', 700, { i });
});
if (plan.recap.next) { const tn = tR + 0.69 + plan.recap.lines.length * 0.42; add('#next', tn, 0.45, { opacity: 0, y: 12 }, { opacity: 1, y: 0 }); cue(tn + 0.05, 'resolve'); }

// ------------------------------------------------------------------ page
const brand = plan.brand ?? {};
const recapHtml = `<div id="recap">${plan.recap.lines.map((l, i) => `<div class="rl" id="rl${i}"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>${l}</span></div>`).join('')}${plan.recap.next ? `<div id="next"><span>${esc(plan.recap.next)}</span><span class="arr">→</span></div>` : ''}</div>`;
const css = readFileSync(join(HERE, '..', 'assets', 'tut-kit.css'), 'utf8')
  .replaceAll('__FX__', FR.x).replaceAll('__FY__', FR.y).replaceAll('__FW__', FR.w).replaceAll('__FH__', FR.h)
  .replaceAll('__PW__', PW).replaceAll('__PH__', PH).replaceAll('__MX__', FR.x).replaceAll('__CAPW__', FR.w);
const plateDir = plan.plateDir ?? 'assets/plates';
const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=1920, height=1080">
<title>${esc(plan.title ?? 'Tutorial')}</title>
<style>${css}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="30" data-width="1920" data-height="1080">
<div id="bg" class="clip" data-start="0" data-duration="${D}" data-track-index="0"></div>
<div id="chrome" class="clip" data-start="0" data-duration="${D}" data-track-index="1" style="opacity:0">
  <div class="crumb"><span class="bar"></span><span class="brand">${esc(brand.name ?? '')}</span>${brand.series ? `<span class="series">· ${esc(brand.series)}</span>` : ''}</div>
  <div id="rail">${railEls}</div>
${headEls}
${noteEls}
</div>
<div id="frame" class="clip" data-start="0" data-duration="${D}" data-track-index="2" style="opacity:0">
  <div id="vp"><div id="world">
${PLATES.map(p => `    <img id="pl-${p}" class="plate" src="${plateDir}/${p}.png" alt="">`).join('\n')}
${ringEls}
${clickEls}
  </div>${recapHtml}</div>
</div>
${COLD ? `<div id="cold" class="clip" data-start="0" data-duration="${coldDur.toFixed(2)}" data-track-index="3"><div class="ck2">${esc(COLD.kicker ?? '')}</div><div class="q">${COLD.question}</div></div>` : ''}
<div id="caps" class="clip" data-start="0" data-duration="${D}" data-track-index="4">
${capEls}
</div>
<audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="${D}" data-track-index="8" data-volume="1"></audio>
</div>
<script src="assets/gsap.min.js"></script>
<script>
(function () {
  var OPS = ${JSON.stringify(ops)};
  var tl = gsap.timeline({ paused: true });
  OPS.forEach(function (o) {
    if (o.set) { tl.set(o.sel, o.set, o.t); return; }
    var to = Object.assign({}, o.to, { duration: o.dur, ease: o.ease, immediateRender: false, autoRound: false });
    tl.fromTo(o.sel, Object.assign({}, o.from, { autoRound: false }), to, o.t);
  });
  tl.set({}, {}, ${D});
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
</script>
</body></html>
`;
writeFileSync(join(P, 'index.html'), html);
const gsapLocal = join(P, 'assets', 'gsap.min.js');
if (!existsSync(gsapLocal)) {
  const g = join(KIT, 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  if (!existsSync(g)) die('assets/gsap.min.js is missing and node_modules/gsap is not installed (npm ci in the kit root)');
  copyFileSync(g, gsapLocal);
}

// ------------------------------------------------------------------ audio
const { renderStem, thin, wav } = await import(join(SOUND, 'px-sfx.mjs'));
const { renderBed } = await import(join(SOUND, 'px-bed.mjs'));
mkdirSync(join(P, 'work', 'audio'), { recursive: true });
mkdirSync(join(P, 'assets', 'audio'), { recursive: true });
const sfxCfg = plan.sfx ?? {};
const cueList = sfxCfg.enabled === false ? [] : thin(sfx.filter(c => !(sfxCfg.mute ?? []).includes(c.kind)));
const stem = renderStem(cueList, D, { level: sfxCfg.level ?? -1 });
wav(join(P, 'work', 'audio', 'sfx.wav'), stem.L, stem.R);
const starts = heads.slice(1, -1).map(h => ({ t: T(h.t), statement: !!h.statement || /^(the key idea|key idea|good news)/i.test(h.kicker) }));
const sections = [{ start: 0, type: 'hero' }, ...starts.map(s => ({ start: s.t, type: s.statement ? 'statement' : 'lesson', pauseFrom: s.t - 0.9 })), { start: tR, type: 'outro', pauseFrom: tR - 0.6 }];
const music = plan.music ?? {};
const bedPath = music.src ? resolve(P, music.src) : join(P, 'work', 'audio', 'bed.wav');
if (!music.src) { const bed = renderBed({ duration: D, bpm: music.bpm ?? 92, sections, endAt: tR + 1.9 }); wav(bedPath, bed.L, bed.R); }
const vd = Math.round(OFF * 1000);
const voiceSrc = join(P, plan.voice ?? 'assets/audio/vo.wav');
if (!existsSync(voiceSrc)) die(`missing voice ${voiceSrc}`);
const filter = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,adelay=${vd}|${vd},apad,atrim=0:${D},asplit=3[v][vk1][vk2];` +
  `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${music.gainDb ?? -15}dB,atrim=0:${D},afade=t=out:st=${(D - 1.6).toFixed(2)}:d=1.6[b0];[b0][vk1]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=450:knee=4[b];` +
  `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.06:ratio=2.5:attack=4:release=180:knee=4[s];` +
  `[v][b][s]amix=inputs=3:duration=first:normalize=0[m];[m]loudnorm=I=-16:TP=-1.5:LRA=11[o]`;
const mix = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', voiceSrc, ...(music.src ? ['-stream_loop', '-1'] : []), '-i', bedPath, '-i', join(P, 'work', 'audio', 'sfx.wav'),
  '-filter_complex', filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(P, 'assets', 'audio', 'mix.wav')], { encoding: 'utf8' });
if (mix.status !== 0) die(`ffmpeg mix failed:\n${String(mix.stderr).slice(-1200)}`);

writeFileSync(join(P, 'work', 'cues.json'), JSON.stringify({
  duration: D, offset: OFF, frame: FR,
  heads: heads.map(h => ({ t: T(h.t), title: h.title })),
  cams: cams.map(c => ({ t: T(c.t), label: c.label, ...c.f })),
  rings: rings.map(g => ({ t: T(g.t), until: T(g.until), r: g.r })),
  clicks: clicks.map(c => ({ t: T(c.t), r: c.r })),
  captions: caps.map(c => ({ t: c.t, out: c.out, text: c.text })),
  sfx: stem.placed,
}, null, 1) + '\n');
console.log(`built index.html  ${D}s  cams=${cams.length} rings=${rings.length} clicks=${clicks.length} captions=${caps.length} sfx=${cueList.length}`);
console.log(warn.length ? `warnings:\n  ${warn.join('\n  ')}` : 'no warnings');
