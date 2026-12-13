#!/usr/bin/env node
// Technology-tutorial: "The six STRIDE tabs" SaaS walkthrough.
// Proptix editing style (light page, chrome, step labels, caption pill, UI SFX, arranged bed) wrapped around
// cursor-free plates from the real screen recording. Every move is compiled to explicit times here, so the
// page holds one paused, seekable GSAP timeline. Edit this file and rebuild; never hand-edit index.html.
//   node work/build.mjs            (from the project folder)
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const P = resolve(HERE, '..');
const KIT = resolve(P, '../..');
const SKILL = join(KIT, '.claude/skills/proptix-editing-style');
const { renderStem, thin, wav } = await import(join(SKILL, 'scripts/px-sfx.mjs'));
const { renderBed } = await import(join(SKILL, 'scripts/px-bed.mjs'));

const OFF = 1.6;                 // cold-open question before the voice
const VO_DUR = 103.64;
const RECAP = 103.75;            // VO time the recap lands (after "much easier.")
const D = +(OFF + RECAP + 4.7).toFixed(2);
const T = v => +(v + OFF).toFixed(3);

// ------------------------------------------------------------------ geometry
const PW = 1920, PH = 984;                    // plate space (crop of the recording)
const FR = { x: 290, y: 218, w: 1340, h: 687 }; // app frame on the canvas
const S0 = FR.w / PW, SMAX = 2.2;
const R = JSON.parse(readFileSync(join(P, 'work/rects.json'), 'utf8'));
const rect = k => (typeof k === 'string' ? R[k].r : k);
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
const WIDE = [0, 0, PW, PH];

// ------------------------------------------------------------------ the edit (VO time)
const STEPS = [
  { l: 'S', name: 'Situation' }, { l: 'T', name: 'Target' }, { l: 'R', name: 'Real Estate' },
  { l: 'I', name: 'Investigation' }, { l: 'D', name: 'Deal Zone' }, { l: 'E', name: 'Execute' },
];
const TABS = ['tabS', 'tabT', 'tabR', 'tabI', 'tabD', 'tabE'];
const cams = [];   // { t, f, dur }
const plates = []; // { t, name }
const rings = [];  // { t, until, r, tone }
const clicks = []; // { t, r }
const heads = [];  // { t, kicker, title, letter, step }
const notes = [];  // { t, until, text, tone }
const rail = [];   // { t, states[6] }  idle | on | done | lit
const cam = (t, r, o = {}) => cams.push({ t, f: r === 'WIDE' ? frame(WIDE, { s: S0 }) : frame(r, o), dur: o.dur ?? 0.9, blur: !!o.blur });
const ring = (t, until, r, tone = 'blue') => rings.push({ t, until, r, tone });

// Cold open + intro: the six tabs spell STRIDE
plates.push({ t: -OFF, name: 'strategy' });
cam(-OFF, 'WIDE', { dur: 0 });
heads.push({ t: 0.0, kicker: 'The STRIDE framework', title: 'What does each tab do?', letter: '?' });
rail.push({ t: -OFF, states: Array(6).fill('idle') });
cam(0.55, 'nav', { pad: 0, dur: 1.1 });                       // "Across the top"
TABS.forEach((k, i) => ring(2.46 + i * 0.09, 3.5, k));          // "six tabs"
const LET = [5.62, 6.08, 6.58, 7.08, 7.68, 8.18];                // "S-T-R-I-D-E" spelled
TABS.forEach((k, i) => {
  ring(LET[i], i < 5 ? LET[i + 1] + 0.05 : 9.0, k);
  rail.push({ t: LET[i], states: STEPS.map((_, j) => (j < i ? 'on' : j === i ? 'lit' : 'idle')) });
});
rail.push({ t: 8.6, states: Array(6).fill('on') });
TABS.forEach((k, i) => ring(11.69 + i * 0.12, 15.6, k));        // "Each tab answers a different question"
rail.push({ t: 15.9, states: Array(6).fill('idle') });

// S: Situation
const stepHead = (t, i, extra = {}) => {
  heads.push({ t, kicker: `Step ${i + 1} of 6`, title: STEPS[i].name, letter: STEPS[i].l, ...extra });
  rail.push({ t, states: STEPS.map((_, j) => (j < i ? 'done' : j === i ? 'lit' : 'idle')) });
};
stepHead(16.5, 0);
ring(16.64, 18.25, 'tabS');
cam(18.1, [380, 140, 1100, 210]);                               // the Situation tab's step bar
ring(18.59, 19.6, 'stepSitu');
clicks.push({ t: 18.95, r: 'stepSitu' });
plates.push({ t: 19.1, name: 'snapshot' });
cam(19.5, [200, 480, 1000, 790]);                               // Your Current Situation
ring(20.6, 21.8, 'curSit');                                     // "your circumstances"
ring(21.82, 22.5, 'rowCap');                                    // "resources"
ring(22.5, 23.55, 'rowGoal');                                   // "goals"
cam(23.45, [190, 805, 1000, 984]);                              // "the kind of opportunities"
ring(23.85, 25.35, 'recs');
cam(25.3, [600, 140, 1520, 210], { cx: 1040 });                               // "It's the starting point"
ring(25.75, 26.95, 'stepSitu');
ring(27.0, 29.45, 'stepAfter');                                 // "everything that follows"

// T: Target
cam(29.45, 'nav', { pad: 0 });
stepHead(29.75, 1);
ring(29.99, 31.35, 'tabT');
clicks.push({ t: 30.5, r: 'tabT' });
plates.push({ t: 30.62, name: 'target' });
cam(31.55, [150, 120, 760, 230], { cy: 150 });                  // Your Target Suburbs
ring(33.29, 34.4, 'tgtTitle');                                  // "you use target"
cam(34.3, [280, 120, 1250, 260], { s: 1.45, cy: 200 });
ring(34.72, 38.0, 'tgtDesc2');                                  // "explore suburbs"
ring(35.95, 38.0, 'tgtDesc3');                                  // "your profile"
ring(36.75, 38.0, 'tgtDesc1');                                  // "and chosen strategy"
cam(38.0, [520, 512, 1400, 945], { pad: 0, cy: 738, dur: 0.7, blur: true });
notes.push({ t: 38.23, until: 41.0, text: 'Where should I be looking?', tone: 'blue', icon: 'q' });
cam(39.4, [700, 560, 1250, 900], { dur: 1.4 });                // "where should I be looking?"

// R: Real Estate
cam(40.8, 'nav', { pad: 0 });
stepHead(40.95, 2);
ring(41.13, 42.95, 'tabR');
cam(42.95, [312, 285, 1020, 345], { cy: 272 });                 // buttons on the Target page
notes.push({ t: 43.15, until: 51.0, text: 'Find properties in the suburbs you track', tone: 'blue', icon: 'pin' });
ring(44.99, 48.9, 'btnMy');                                     // "the suburbs you're tracking"
ring(48.97, 51.3, 'btnNext');                                   // "finding opportunities within it"

// I: Investigation
cam(51.1, 'nav', { pad: 0 });
stepHead(51.25, 3);
ring(51.44, 53.35, 'tabI');
clicks.push({ t: 52.2, r: 'tabI' });
plates.push({ t: 52.32, name: 'invest' });
cam(52.5, [150, 120, 720, 530]);
ring(54.19, 55.65, 'invLead');                                  // "look more closely"
ring(55.73, 64.1, 'invInput');                                  // "an individual property"
notes.push({ t: 59.31, until: 64.1, text: 'Test the numbers, not the listing', tone: 'blue', icon: 'calc' });

// D: Deal Zone
cam(64.1, 'nav', { pad: 0 });
stepHead(64.4, 4);
ring(64.65, 65.7, 'tabD');
clicks.push({ t: 65.25, r: 'tabD' });
plates.push({ t: 65.38, name: 'deal' });
cam(65.6, [150, 130, 930, 270], { cy: 200 });                   // the Deal Zone page
ring(70.28, 72.2, 'dealText');                                  // "once a property has progressed"
ring(72.3, 73.95, 'dealPipe');                                  // "through your pipeline"
cam(73.9, 'nav', { pad: 0 });
notes.push({ t: 74.12, until: 81.6, text: 'Some Deal Zone features are still in development', tone: 'amber', icon: 'warn' });
ring(74.44, 81.0, 'tabD', 'amber');
cam(77.1, [1150, 14, 1460, 86], { dur: 2.2, cx: 1225 });                // "use the tools currently available": push in on the tab

// E: Execute
stepHead(82.05, 5);
cam(82.0, [1100, 14, 1520, 86], { dur: 1.0, cx: 1222 });
ring(83.1, 88.6, 'tabE', 'amber');
notes.push({ t: 85.16, until: 89.2, text: 'Coming later: nothing to do here yet', tone: 'amber', icon: 'clock' });

// The key idea: left to right
cam(89.2, 'nav', { pad: 0 });
heads.push({ t: 89.45, kicker: 'The key idea', title: 'Move from left to right', titleAt: 91.15, letter: '→' });
rail.push({ t: 89.45, states: Array(6).fill('idle') });
TABS.forEach((k, i) => {
  ring(91.22 + i * 0.2, 93.0, k);
  rail.push({ t: 91.22 + i * 0.2, states: STEPS.map((_, j) => (j <= i ? 'on' : 'idle')) });
});
notes.push({ t: 93.9, until: 95.6, text: 'You can’t skip straight to the end', tone: 'rose', icon: 'no' });
notes.push({ t: 95.7, until: 99.7, text: 'Later stages build on earlier ones', tone: 'blue', icon: 'link' });
ring(96.6, 99.7, 'tabS', 'green'); ring(96.75, 99.7, 'tabT', 'green');  // "information you've created earlier"
cam(99.8, 'WIDE', { dur: 1.6 });                                // "Once you understand the sequence"
rail.push({ t: 99.82, states: Array(6).fill('done') });

// Recap
heads.push({ t: RECAP, kicker: 'Recap', title: 'Navigating Proptix', letter: '✓' });
const RECAP_LINES = [
  'Six tabs spell <b>STRIDE</b>',
  'Each tab answers a different question',
  'Move left to right: later stages need earlier ones',
];
const NEXT = 'Up next: Lesson 0.3';

// ------------------------------------------------------------------ captions (script text, aligned timing)
const tr = JSON.parse(readFileSync(join(P, 'assets/transcript.json'), 'utf8'));
const words = (Array.isArray(tr) ? tr : tr.words).map(w => ({ ...w }));
const FIX = { 'PropTix,': 'Proptix,', PropTix: 'Proptix', PropDix: 'Proptix', 'Stride,': 'STRIDE,', Sis: 'S is', Tis: 'T is', Ris: 'R is', Dis: 'D is', Eis: 'E is',
  'situation.': 'Situation.', 'target.': 'Target.', 'investigation.': 'Investigation.', 'execute.': 'Execute.', 'zone.': 'Zone.', zone: 'Zone', deal: 'Deal', real: 'Real', 'estate.': 'Estate.' };
// Measured voice onsets where the aligner placed a letter late (letters start with a vowel or a hiss).
const ONSET = { 16.89: 16.64, 41.33: 41.13, 51.67: 51.44 };
words.forEach((w, i) => {
  if (ONSET[w.start.toFixed(2)]) w.start = ONSET[w.start.toFixed(2)];
  w.text = FIX[w.text] ?? w.text;
  if (w.text === 'target' && words[i - 1]?.text === 'use') w.text = 'Target';
});
const KEYS = /^(Proptix|STRIDE|S-T-R-I-D-E|Situation|Target|Real|Estate|Investigation|Deal|Zone|Execute)[.,:?]?$/;
const groups = [];
{
  const sentences = []; let cur = [];
  for (const w of words) { cur.push(w); if (/[.?!]$/.test(w.text)) { sentences.push(cur); cur = []; } }
  if (cur.length) sentences.push(cur);
  const len = g => g.map(x => x.text).join(' ').length;
  const split = g => {
    if (len(g) <= 88 || g.length < 4) { groups.push(g); return; }
    const half = len(g) / 2; let best = -1, bestScore = 1e9;
    for (let i = 1; i < g.length; i++) {
      const left = len(g.slice(0, i)), comma = /,$/.test(g[i - 1].text);
      const score = Math.abs(left - half) - (comma ? 22 : 0) + (/^(the|a|an|to|of|your|an|individual)$/i.test(g[i - 1].text) ? 30 : 0) - (/^(because|once|and|so|rather|that|where)$/i.test(g[i].text) ? 20 : 0);
      if (left >= 18 && len(g.slice(i)) >= 18 && score < bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) { groups.push(g); return; }
    split(g.slice(0, best)); split(g.slice(best));
  };
  sentences.forEach(split);
}
// Short tab sentences ("S is Situation.") read better joined with the next clause when it is short.
const caps = groups.map((g, i) => {
  const start = g[0].start - 0.08, lastEnd = g[g.length - 1].end;
  const next = groups[i + 1] ? groups[i + 1][0].start - 0.1 : lastEnd + 0.8;
  const html = g.map(w => (KEYS.test(w.text) ? `<span class="k">${w.text}</span>` : w.text)).join(' ');
  return { t: T(start), out: T(Math.min(next, lastEnd + 0.7)), html, text: g.map(w => w.text).join(' ') };
});

// ------------------------------------------------------------------ html
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ICON = {
  q: '<path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r=".6"/>',
  pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  calc: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',
  warn: '<path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  no: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const PLATES = ['strategy', 'snapshot', 'target', 'invest', 'deal'];
const TONE = { blue: '#1D6DE8', green: '#1BA571', amber: '#E08A00', rose: '#DE4468' };
const TONE_HALO = { blue: 'rgba(29,109,232,.20)', green: 'rgba(27,165,113,.22)', amber: 'rgba(237,154,18,.24)', rose: 'rgba(222,68,104,.22)' };

// camera scale at time t (VO time) after moves settle, for ring stroke widths
function camAt(t) { let c = cams[0]; for (const k of cams) if (k.t <= t + 0.6) c = k; return c.f; }

const ringEls = rings.map((g, i) => {
  const [x0, y0, x1, y1] = rect(g.r), s = camAt(g.t).s, p = 7 / s;
  const bw = (3 / s).toFixed(2), halo = (5 / s).toFixed(2), rad = (10 / s).toFixed(1);
  return `<div id="rg${i}" class="ring" style="left:${(x0 - p).toFixed(1)}px;top:${(y0 - p).toFixed(1)}px;width:${(x1 - x0 + 2 * p).toFixed(1)}px;height:${(y1 - y0 + 2 * p).toFixed(1)}px;border:${bw}px solid ${TONE[g.tone]};border-radius:${rad}px;box-shadow:0 0 0 ${halo}px ${TONE_HALO[g.tone]}"></div>`;
}).join('\n');
const clickEls = clicks.map((c, i) => {
  const [x0, y0, x1, y1] = rect(c.r), s = camAt(c.t).s, d = 54 / s;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<div id="ck${i}" class="click" style="left:${(cx - d / 2).toFixed(1)}px;top:${(cy - d / 2).toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-width:${(3 / s).toFixed(2)}px"></div>`;
}).join('\n');
const headEls = heads.map((h, i) => `<div id="hd${i}" class="head"><div class="badge">${esc(h.letter)}</div><div class="htext"><div class="kick">${esc(h.kicker)}</div><div class="title">${esc(h.title)}</div></div></div>`).join('\n');
const noteEls = notes.map((n, i) => `<div id="nt${i}" class="note n-${n.tone}"><span class="ni">${svg(n.icon)}</span><span>${esc(n.text)}</span></div>`).join('\n');
const railEls = STEPS.map((s, i) => `<div class="chip" id="chip${i}"><span>${s.l}</span></div>`).join('');
const capEls = caps.map((c, i) => `<div id="cap${i}" class="cap"><div class="capin">${c.html}</div></div>`).join('\n');

// ------------------------------------------------------------------ timeline ops
const ops = [];
const add = (sel, t, dur, from, to, ease = 'power2.out') => ops.push({ sel, t: +t.toFixed(3), dur, from, to, ease });
const set = (sel, t, v) => ops.push({ sel, t: +t.toFixed(3), set: v });
const sfx = [];
const cue = (t, kind, x = 960, extra = {}) => sfx.push({ t: +t.toFixed(3), kind, x, ...extra });

// cold open
add('#cold', 0.05, 0.55, { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
add('#cold', 1.45, 0.45, { opacity: 1, y: 0, filter: 'blur(0px)' }, { opacity: 0, y: -14, filter: 'blur(8px)' }, 'power1.in');
cue(0.12, 'swell'); cue(0.3, 'land');
add('#frame', 1.55, 0.7, { opacity: 0, y: 26, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
add('#chrome', 1.5, 0.5, { opacity: 0 }, { opacity: 1 });
cue(1.6, 'whoosh');

// camera
cams.sort((a, b) => a.t - b.t);
set('#world', 0, { x: cams[0].f.x, y: cams[0].f.y, scale: cams[0].f.s });
let prev = cams[0].f;
for (let i = 1; i < cams.length; i++) {
  const c = cams[i], t0 = T(c.t);
  add('#world', t0, c.dur, { x: prev.x, y: prev.y, scale: prev.s }, { x: c.f.x, y: c.f.y, scale: c.f.s }, 'power2.inOut');
  if (c.blur) {
    add('#world', t0, c.dur / 2, { filter: 'blur(0px)' }, { filter: 'blur(7px)' }, 'power1.in');
    add('#world', t0 + c.dur / 2, c.dur / 2, { filter: 'blur(7px)' }, { filter: 'blur(0px)' }, 'power1.out');
  }
  const dist = Math.hypot(c.f.x - prev.x, c.f.y - prev.y) + Math.abs(c.f.s - prev.s) * 600;
  if (dist > 120) cue(t0 + 0.12, 'glide', 960);
  prev = c.f;
}
// plates (crossfade)
set('.plate', 0, { opacity: 0 });
set(`#pl-${plates[0].name}`, 0, { opacity: 1 });
for (let i = 1; i < plates.length; i++) {
  const a = plates[i - 1].name, b = plates[i].name, t0 = T(plates[i].t);
  add(`#pl-${b}`, t0, 0.28, { opacity: 0 }, { opacity: 1 }, 'none');
  set(`#pl-${a}`, t0 + 0.3, { opacity: 0 });
}
// rings
rings.forEach((g, i) => {
  add(`#rg${i}`, T(g.t) - 0.05, 0.26, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1 });
  add(`#rg${i}`, T(g.until), 0.25, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1 }, 'power1.in');
});
// ring sounds: one pop per ring (thinned later), pitch climbs within a burst
{ let last = -9, k = 0; rings.forEach(g => { k = g.t - last < 0.5 ? k + 1 : 0; last = g.t; cue(T(g.t), g.tone === 'amber' ? 'tick' : 'pop', 960, { i: k % 5 }); }); }
// clicks
clicks.forEach((c, i) => {
  add(`#ck${i}`, T(c.t), 0.5, { opacity: 0.95, scale: 0.35 }, { opacity: 0, scale: 1.7 }, 'power2.out');
  cue(T(c.t), 'click');
});
// header
heads.forEach((h, i) => {
  const t0 = T(h.t), t1 = i + 1 < heads.length ? T(heads[i + 1].t) : D + 1;
  add(`#hd${i} .badge`, t0, 0.42, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }, 'back.out(1.6)');
  add(`#hd${i} .kick`, t0 + 0.05, 0.4, { opacity: 0, x: -14, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  const ta = h.titleAt ? T(h.titleAt) : t0 + 0.12;
  add(`#hd${i} .title`, ta, 0.45, { opacity: 0, y: 14, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  if (t1 < D) add(`#hd${i}`, t1 - 0.3, 0.3, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }, 'power1.in');
  if (i > 0) cue(t0, 'swish', 300);
});
// notes
notes.forEach((n, i) => {
  add(`#nt${i}`, T(n.t) - 0.05, 0.4, { opacity: 0, x: 20, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#nt${i}`, T(n.until), 0.3, { opacity: 1, x: 0, filter: 'blur(0px)' }, { opacity: 0, x: 0, filter: 'blur(6px)' }, 'power1.in');
  cue(T(n.t), n.tone === 'rose' ? 'deny' : 'pop', 1500, { i: 3 });
});
// rail
const CHIP = { idle: { backgroundColor: '#FFFFFF', color: '#7B8EAE', borderColor: '#C0CFE9' },
  on: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  done: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  lit: { backgroundColor: '#1D6DE8', color: '#FFFFFF', borderColor: '#1D6DE8' } };
rail.sort((a, b) => a.t - b.t);
let railPrev = Array(6).fill('idle');
rail.forEach(r => {
  r.states.forEach((st, j) => {
    if (st === railPrev[j]) return;
    add(`#chip${j}`, Math.max(0, T(r.t) - 0.04), 0.22, { ...CHIP[railPrev[j]] }, { ...CHIP[st] }, 'power1.out');
    if (st === 'lit') add(`#chip${j}`, Math.max(0, T(r.t) - 0.04), 0.3, { scale: 1.14 }, { scale: 1 }, 'power2.out');
  });
  railPrev = r.states;
});
// captions
caps.forEach((c, i) => {
  add(`#cap${i}`, c.t, 0.16, { opacity: 0, y: 6 }, { opacity: 1, y: 0 });
  add(`#cap${i}`, c.out, 0.12, { opacity: 1, y: 0 }, { opacity: 0, y: 0 }, 'none');
});
// recap
const tR = T(RECAP);
add('#world', tR - 0.05, 0.45, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(10px)' }, 'power1.in');
add('#recap', tR + 0.15, 0.5, { opacity: 0, y: 20, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
cue(tR + 0.2, 'land');
RECAP_LINES.forEach((_, i) => {
  const t0 = tR + 0.55 + i * 0.42;
  add(`#rl${i}`, t0, 0.4, { opacity: 0, x: -16, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#rl${i} .ck`, t0 + 0.1, 0.35, { scale: 0 }, { scale: 1 }, 'back.out(2)');
  cue(t0 + 0.12, 'check', 700, { i });
});
add('#next', tR + 1.95, 0.45, { opacity: 0, y: 12 }, { opacity: 1, y: 0 });
cue(tR + 2.0, 'resolve');
add('#rail', tR - 0.1, 0.3, { opacity: 1 }, { opacity: 1 });
set('#world', D - 0.01, {});

// ------------------------------------------------------------------ write page
const recapHtml = `<div id="recap">${RECAP_LINES.map((l, i) => `<div class="rl" id="rl${i}"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>${l}</span></div>`).join('')}<div id="next"><span>${esc(NEXT)}</span><span class="arr">→</span></div></div>`;

const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1920px; height: 1080px; background: #F4F8FE; overflow: hidden; }
#main { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #F4F8FE; font-family: "Inter", sans-serif; color: #0B1F3B; -webkit-font-smoothing: antialiased; }
#bg { position: absolute; inset: 0; background: radial-gradient(1200px 600px at 50% 0%, #FFFFFF 0%, rgba(255,255,255,0) 70%), #F4F8FE; }
#chrome { position: absolute; inset: 0; }
.crumb { position: absolute; left: 290px; top: 44px; display: flex; align-items: center; gap: 14px; font-family: "Inter", sans-serif; font-weight: 700; font-size: 24px; letter-spacing: .02em; }
.crumb .bar { width: 6px; height: 30px; border-radius: 3px; background: #1D6DE8; }
.crumb .brand { color: #0B2644; } .crumb .series { color: #1556C4; font-weight: 600; }
#rail { position: absolute; right: 290px; top: 34px; display: flex; gap: 12px; }
.chip { width: 50px; height: 50px; border-radius: 12px; border: 2px solid #C0CFE9; background: #FFFFFF; color: #7B8EAE; display: flex; align-items: center; justify-content: center; font-family: "Poppins", sans-serif; font-weight: 700; font-size: 25px; }
.head { position: absolute; left: 290px; top: 108px; height: 84px; display: flex; align-items: center; gap: 20px; }
.badge { width: 76px; height: 76px; border-radius: 18px; background: #04213D; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-family: "Poppins", sans-serif; font-weight: 700; font-size: 42px; opacity: 0; }
.htext { display: flex; flex-direction: column; gap: 2px; }
.kick { font-family: "Inter", sans-serif; font-weight: 700; font-size: 20px; letter-spacing: .16em; text-transform: uppercase; color: #1556C4; opacity: 0; }
.title { font-family: "Poppins", sans-serif; font-weight: 700; font-size: 50px; line-height: 1.08; letter-spacing: -.02em; color: #0B1F3B; opacity: 0; }
.note { position: absolute; right: 290px; top: 124px; height: 56px; padding: 0 24px 0 16px; border-radius: 28px; display: flex; align-items: center; gap: 12px; font-family: "Inter", sans-serif; font-weight: 600; font-size: 25px; opacity: 0; border: 2px solid; background: #FFFFFF; }
.note .ni { width: 30px; height: 30px; display: inline-flex; } .note .ni svg { width: 30px; height: 30px; }
.n-blue { color: #1556C4; border-color: #BCD3F7; } .n-amber { color: #8F5508; border-color: #F3C77E; background: #FEF6E8; }
.n-rose { color: #B42645; border-color: #F2B3C2; background: #FDEFF2; } .n-green { color: #13875A; border-color: #A9DEC6; }
#frame { position: absolute; left: ${FR.x}px; top: ${FR.y}px; width: ${FR.w}px; height: ${FR.h}px; border-radius: 18px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(11,31,59,.06), 0 18px 48px rgba(11,31,59,.12); outline: 1px solid #DCE5F1; overflow: hidden; }
#vp { position: absolute; inset: 0; overflow: hidden; border-radius: 18px; }
#world { position: absolute; left: 0; top: 0; width: ${PW}px; height: ${PH}px; transform-origin: 0 0; }
.plate { position: absolute; left: 0; top: 0; width: ${PW}px; height: ${PH}px; }
.ring { position: absolute; opacity: 0; pointer-events: none; }
.click { position: absolute; border-radius: 50%; border-style: solid; border-color: #1D6DE8; opacity: 0; }
#recap { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; padding: 0 100px; gap: 26px; opacity: 0; background: #FFFFFF; }
#recap .rk { font-family: "Inter", sans-serif; font-weight: 700; font-size: 22px; letter-spacing: .16em; text-transform: uppercase; color: #1556C4; }
#recap .rl { display: flex; align-items: center; gap: 22px; font-family: "Poppins", sans-serif; font-weight: 600; font-size: 40px; line-height: 1.2; color: #0B1F3B; opacity: 0; }
#recap .rl b { color: #1D6DE8; font-weight: 700; }
#recap .ck { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 50%; background: #1BA571; display: inline-flex; align-items: center; justify-content: center; }
#recap .ck svg { width: 30px; height: 30px; }
#next { margin-top: 18px; align-self: flex-start; display: inline-flex; align-items: center; gap: 16px; padding: 18px 30px; border-radius: 16px; background: #04213D; color: #FFFFFF; font-family: "Inter", sans-serif; font-weight: 700; font-size: 32px; opacity: 0; }
#next .arr { color: #7ED8FF; }
#cold { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; opacity: 0; }
#cold .ck2 { font-family: "Inter", sans-serif; font-weight: 700; font-size: 26px; letter-spacing: .16em; text-transform: uppercase; color: #1556C4; }
#cold .q { font-family: "Poppins", sans-serif; font-weight: 700; font-size: 84px; line-height: 1.1; letter-spacing: -.02em; text-align: center; color: #0B1F3B; max-width: 1400px; }
#cold .q em { font-style: normal; color: #1D6DE8; }
#caps { position: absolute; inset: 0; pointer-events: none; }
.cap { position: absolute; left: 0; right: 0; bottom: 26px; display: flex; justify-content: center; opacity: 0; }
.capin { max-width: 1340px; padding: 12px 30px 14px; border-radius: 16px; background: #1A334D; color: #FFFFFF; font-family: "Inter", sans-serif; font-weight: 600; font-size: 38px; line-height: 1.28; text-align: center; text-wrap: balance; }
.capin .k { color: #7ED8FF; }
`;

const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=1920, height=1080">
<title>Proptix · The six STRIDE tabs</title>
<style>${css}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="30" data-width="1920" data-height="1080">
<div id="bg" class="clip" data-start="0" data-duration="${D}" data-track-index="0"></div>
<div id="chrome" class="clip" data-start="0" data-duration="${D}" data-track-index="1" style="opacity:0">
  <div class="crumb"><span class="bar"></span><span class="brand">Proptix</span><span class="series">· Platform tour</span></div>
  <div id="rail">${railEls}</div>
${headEls}
${noteEls}
</div>
<div id="frame" class="clip" data-start="0" data-duration="${D}" data-track-index="2" style="opacity:0">
  <div id="vp"><div id="world">
${PLATES.map(p => `    <img id="pl-${p}" class="plate" src="assets/plates/${p}.png" alt="">`).join('\n')}
${ringEls}
${clickEls}
  </div>${recapHtml}</div>
</div>
<div id="cold" class="clip" data-start="0" data-duration="2.2" data-track-index="3"><div class="ck2">Proptix platform tour</div><div class="q">Six tabs across the top.<br>What does <em>each one</em> do?</div></div>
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

// gsap
const gsapLocal = join(P, 'assets/gsap.min.js');
if (!existsSync(gsapLocal)) copyFileSync(join(KIT, 'node_modules/gsap/dist/gsap.min.js'), gsapLocal);

// ------------------------------------------------------------------ audio
mkdirSync(join(P, 'work/audio'), { recursive: true });
const cueList = thin(sfx);
const stem = renderStem(cueList, D, { level: -1 });
wav(join(P, 'work/audio/sfx.wav'), stem.L, stem.R);
const lessonStarts = heads.slice(1).map(h => T(h.t));
const sections = [{ start: 0, type: 'hero' }, ...lessonStarts.slice(0, -1).map((s, i) => ({ start: s, type: i === lessonStarts.length - 2 ? 'statement' : 'lesson', pauseFrom: s - 0.9 })), { start: tR, type: 'outro', pauseFrom: tR - 0.6 }];
const bed = renderBed({ duration: D, bpm: 92, sections, endAt: tR + 1.9 });
wav(join(P, 'work/audio/bed.wav'), bed.L, bed.R);
const vd = Math.round(OFF * 1000);
const filter = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,adelay=${vd}|${vd},apad,atrim=0:${D},asplit=3[v][vk1][vk2];` +
  `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-15dB,atrim=0:${D},afade=t=out:st=${(D - 1.6).toFixed(2)}:d=1.6[b0];[b0][vk1]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=450:knee=4[b];` +
  `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.06:ratio=2.5:attack=4:release=180:knee=4[s];` +
  `[v][b][s]amix=inputs=3:duration=first:normalize=0[m];[m]loudnorm=I=-16:TP=-1.5:LRA=11[o]`;
const mix = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(P, 'assets/audio/vo.wav'), '-i', join(P, 'work/audio/bed.wav'), '-i', join(P, 'work/audio/sfx.wav'),
  '-filter_complex', filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(P, 'assets/audio/mix.wav')], { encoding: 'utf8' });
if (mix.status !== 0) { console.error(mix.stderr); process.exit(1); }

writeFileSync(join(P, 'work/cues.json'), JSON.stringify({
  duration: D, offset: OFF,
  heads: heads.map(h => ({ t: T(h.t), title: h.title })),
  cams: cams.map(c => ({ t: T(c.t), ...c.f })),
  rings: rings.map(g => ({ t: T(g.t), until: T(g.until), r: g.r })),
  captions: caps.map(c => ({ t: c.t, out: c.out, text: c.text })),
  sfx: stem.placed,
}, null, 1));
console.log(`built index.html  D=${D}s  cams=${cams.length} rings=${rings.length} caps=${caps.length} sfx=${cueList.length}/${sfx.length}`);
console.log('longest caption:', Math.max(...caps.map(c => c.text.length)), 'chars');
let gaps = []; const ev = [...cams.map(c => T(c.t)), ...rings.map(g => T(g.t)), ...heads.map(h => T(h.t)), ...notes.map(n => T(n.t))].sort((a, b) => a - b);
for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > 5.5) gaps.push(`${ev[i - 1].toFixed(1)}→${ev[i].toFixed(1)}`);
console.log('picture holds > 5.5 s:', gaps.join(' ') || 'none');
