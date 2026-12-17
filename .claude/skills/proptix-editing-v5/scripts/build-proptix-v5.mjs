#!/usr/bin/env node
// Proptix editing style builder: px-plan.json + a word-level transcript -> a HyperFrames index.html.
//
//   node .claude/skills/proptix-editing-v5/scripts/build-proptix-v5.mjs <project> [--plan px-plan.json] [--dry]
//
// Resolves every spoken anchor to seconds, lays out the chrome, chapters, beats and captions in the
// Proptix design system, and compiles every move into explicit fromTo ops that px-kit.js turns into
// one paused GSAP timeline. Writes index.html (with the kit CSS inlined), DESIGN.md, px/ (px-kit.js, cues.json, audio/mix.wav)
// and assets/gsap.min.js, then prints the chapter table and any warnings. --dry prints the table only.
// The plan format is in ../references/plan-format.md.

import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { renderStem, thin, wav, KINDS } from './px-sfx.mjs';
import { renderBed } from './px-bed.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = resolve(HERE, '..');
const KIT_ROOT = resolve(SKILL, '../../..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
if (args.includes('--help')) {
  console.log('Usage: node build-proptix-v5.mjs <project> [--plan px-plan.json] [--dry]');
  process.exit(0);
}
const project = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--plan') || '.');
const planPath = resolve(project, opt('--plan', 'px-plan.json'));
const DRY = args.includes('--dry');
const warnings = [];
const warn = m => warnings.push(m);
const die = m => { console.error(`build-proptix-v5: ${m}`); process.exit(1); };
if (!existsSync(planPath)) die(`missing ${planPath}. Copy templates/px-plan.example.json and edit it.`);
const userPlan = JSON.parse(readFileSync(planPath, 'utf8'));
// ------------------------------------------------------------------ v5 defaults
// proptix-editing-v5: the client-approved "v5" finish is the default. A plan only needs its content (brand,
// voice, captions.script, cover.still, chapters); any field it sets still overrides the value below.
const V5 = {
  fps: 30,
  theme: 'tutorial',          // step bar, step badges, Outfit headlines, bordered cards, key takeaways, summary + up next
  motion: 'simple',           // no blur, no overshoot, headlines rise as one line
  layout: 'airy',             // breathable spacing
  palette: { bg: '#001D43', secondary: '#003877', primary: '#008AFA', accent: '#00B0F3', heading: '#F8FCFF', desc: '#B8D0E8' },
  sfx: { level: 0, mute: ['glide'], gain: { hit: -10, resolve: -8, complete: -8, land: -9, wipe: -4, check: -10, pop: -9, rise: -4, tick: -3, swish: -3, click: -2 } },
  captions: { maxChars: 42, style: 'navy' },   // the original centred navy pill, #1A334D
  cover: { hold: 5, live: true, captions: false }, // silent 5 s still, dissolves into chapter 1 on its phrase
};
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = isObj(v) && isObj(a[k]) ? merge(a[k], v) : v; return o; };
const plan = merge(V5, userPlan);
if (userPlan.cover === false) delete plan.cover;
else if (!plan.cover.still && !plan.cover.title) die('v5 opens on the client cover still: set cover.still (a 1920x1080 image), or "cover": false to open without one.');
if (plan.music) warn('v5 has no music bed (the client asked to remove it); "music" is set in the plan, so a bed will play');
const r3 = x => Math.round(x * 1000) / 1000;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = (s, cls = 'px-acc') => esc(s).replace(/\*([^*]+)\*/g, `<span class="${cls}">$1</span>`);
const HUES = ['blue', 'green', 'amber', 'violet', 'rose'];
const hue = h => (HUES.includes(h) ? h : 'blue');

// ------------------------------------------------------------------ brand
const BRAND = { name: 'PROPTIX', series: 'OPERATOR LAUNCH', ...(plan.brand || {}) };
// Optional client palette ({ bg, secondary, primary, accent, heading, desc }). It recolours the hook (hero) to
// the client's opening look and sets the navy of every dark surface to `bg`. Absent: the kit's own colours.
const PAL = plan.palette || null;
const COLORS = { canvas: '#F4F8FE', navy: (PAL && PAL.bg) || '#04213D' };
// Optional finish settings (see references/plan-format.md). Absent: the approved v2 behaviour.
const SIMPLE = plan.motion === 'simple'; // no blur, no overshoot, headlines rise as one line
const AIRY = plan.layout === 'airy';     // more room under the chrome, between rows, cards and beats
// theme "tutorial": the same editing, dressed as a professional course (step bar, step badges, lower-third
// captions, bordered cards, selected-row focus, key-takeaway boxes, a device hero, a summary + up-next outro).
const TUT = plan.theme === 'tutorial';
const CAP_PILL = !!(plan.captions && plan.captions.style === 'pill'); // centred dark pill instead of the lower third
const CAP_NAVY = !!(plan.captions && plan.captions.style === 'navy'); // the original centred navy pill (#1A334D), in the tutorial theme too
// brand.logo: a persistent lockup (mark + live name) top left that reads on light and dark pages (tutorial theme).
const LOGO = TUT && plan.brand && plan.brand.logo ? plan.brand.logo : null;
const crumbInner = () => (LOGO ? `<span class="px-crumb-series">${esc(BRAND.series)}</span>`
  : `<span class="px-crumb-brand">${esc(BRAND.name)}</span><span class="px-crumb-series">/ ${esc(BRAND.series)}</span>`);

// ------------------------------------------------------------------ icons (24x24 line icons, original paths)
const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-5.8 6.5-5.8s6.5 2.2 6.5 5.8"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6c2.2.7 3.5 2.6 3.5 5.4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8.5 16v-4M12.5 16V8M16.5 16v-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
  send: '<path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/>',
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 9.5V20h14V9.5"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  docsearch: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M13 3l6 6v2"/><circle cx="16" cy="16" r="3"/><path d="m18.2 18.2 2.8 2.8"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.6.6.8 1.4.8 2.4h6c0-1 .2-1.8.8-2.4A6 6 0 0 0 12 3z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  alert: '<path d="M12 3 22 20H2z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.7v.4M12 17.3h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  play: '<path d="M9 7.5v9l7.5-4.5z" fill="currentColor"/>',
  shield: '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  dot: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
};
const icon = name => {
  if (name && !ICONS[name]) warn(`unknown icon "${name}"; using "dot" (known: ${Object.keys(ICONS).join(', ')})`);
  return `<svg class="px-svg" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.dot}</svg>`;
};
const CURSOR_SVG = '<svg viewBox="0 0 24 30"><path d="M3 2v22l6-5.5 4 8.5 3.5-1.5-3.9-8.5H20z" fill="#fff" stroke="#0B1F3B" stroke-width="1.6" stroke-linejoin="round"/></svg>';

// ------------------------------------------------------------------ transcript and anchors
// Number words normalise to digits, so "Lesson Two" matches a transcript's "Lesson 2" and "ninety-day" matches "90 day".
const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const norm = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[a-z]+/g, w => (w in NUMW ? String(NUMW[w]) : w)).replace(/[^a-z0-9]+/g, '');
const voice = plan.voice || {};
const trPath = resolve(project, voice.transcript || 'assets/transcript.json');
if (!existsSync(trPath)) die(`missing transcript ${trPath}. Transcribe the voice first (see SKILL.md step 2).`);
const raw = JSON.parse(readFileSync(trPath, 'utf8'));
let W = Array.isArray(raw) ? raw : Array.isArray(raw.words) ? raw.words : (raw.segments || []).flatMap(s => s.words || []);
const fixes = (plan.captions && plan.captions.fixes) || {};
W = W.map(w => ({ t: String(w.word ?? w.text ?? '').trim(), s: Number(w.start), e: Number(w.end) }))
  .filter(w => w.t && Number.isFinite(w.s));
// A static cover (plan.cover) holds before the film: everything spoken or timed starts LEAD seconds later.
const COVER = plan.cover || null;
// cover.live: the voice plays over the still from 0 s (no lead-in); the still holds `hold` s, then comes alive
// (its outcome card builds on the spoken words) and clears into the first chapter. Use it instead of a hero.
const LIVE = !!(COVER && COVER.live);
const LEAD = COVER && !LIVE ? Number(COVER.hold ?? 5) : 0;
for (const w of W) {
  w.s += LEAD; w.e += LEAD;
  if (!Number.isFinite(w.e) || w.e < w.s) w.e = w.s + 0.2;
  for (const [from, to] of Object.entries(fixes)) if (w.t.replace(/[^\w’'-]/g, '') === from) w.t = w.t.replace(from, to);
  w.n = norm(w.t);
}
if (!W.length) die('the transcript has no words');
// Captions from the script: the transcript only supplies timing. Script and transcript words are aligned
// (equal, substituted, 1:2 and 2:1 merges); script words the ASR dropped are timed between their neighbours.
const scriptSrc = plan.captions && plan.captions.script;
if (scriptSrc) {
  const files = Array.isArray(scriptSrc) ? scriptSrc : [scriptSrc];
  const text = files.map(f => { const fp = resolve(project, f); if (!existsSync(fp)) die(`captions.script: missing ${f}`); return readFileSync(fp, 'utf8'); }).join(' ');
  const S = text.split(/\s+/).filter(Boolean).map(t => ({ t, n: norm(t) })).filter(x => x.n);
  const T = W;
  const ns = S.length, nt = T.length;
  const sc = new Float64Array((ns + 1) * (nt + 1)).fill(-1e9), mv = new Int8Array((ns + 1) * (nt + 1));
  const ix = (i, j) => i * (nt + 1) + j;
  sc[0] = 0;
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nt; j++) {
    const here = sc[ix(i, j)];
    if (here <= -1e8) continue;
    const relax = (ii, jj, v, m) => { if (ii <= ns && jj <= nt && here + v > sc[ix(ii, jj)]) { sc[ix(ii, jj)] = here + v; mv[ix(ii, jj)] = m; } };
    if (i < ns && j < nt) relax(i + 1, j + 1, S[i].n === T[j].n ? 2 : -1, 1);
    if (i < ns) relax(i + 1, j, -1, 2);
    if (j < nt) relax(i, j + 1, -1, 3);
    if (i < ns && j + 1 < nt && S[i].n === T[j].n + T[j + 1].n) relax(i + 1, j + 2, 2, 4);
    if (i + 1 < ns && j < nt && S[i].n + S[i + 1].n === T[j].n) relax(i + 2, j + 1, 2, 5);
  }
  const map = new Array(ns).fill(null);
  let i = ns, j = nt, same = 0, subst = 0;
  while (i > 0 || j > 0) {
    const m = mv[ix(i, j)];
    if (m === 1) { map[i - 1] = [j - 1, j - 1]; if (S[i - 1].n === T[j - 1].n) same++; else subst++; i--; j--; }
    else if (m === 2) i--;
    else if (m === 3) j--;
    else if (m === 4) { map[i - 1] = [j - 2, j - 1]; same++; i--; j -= 2; }
    else if (m === 5) { map[i - 1] = [j - 1, j - 1]; map[i - 2] = [j - 1, j - 1]; same += 2; i -= 2; j--; }
    else break;
  }
  const out = S.map((w, k) => ({ t: w.t, n: w.n, s: map[k] ? T[map[k][0]].s : null, e: map[k] ? T[map[k][1]].e : null }));
  for (let k = 0; k < out.length; k++) {
    if (out[k].s != null) continue;
    let a = k; while (a < out.length && out[a].s == null) a++;
    const from = k > 0 ? out[k - 1].e : 0, to = a < out.length ? out[a].s : from + 0.4 * (a - k);
    const step = (to - from) / (a - k);
    for (let q = k; q < a; q++) { out[q].s = from + (q - k) * step; out[q].e = from + (q - k + 1) * step; }
  }
  for (let k = 0; k < out.length; k++) if (out[k].e < out[k].s) out[k].e = out[k].s + 0.1;
  const dropped = S.length - same - subst;
  console.log(`captions from script: ${S.length} words; ${same} match the transcript, ${subst} substituted, ${dropped} timed between neighbours`);
  if (same < S.length * 0.8) warn(`only ${same}/${S.length} script words match the transcript; check captions.script is the narration that was recorded`);
  W = out;
}
let BIG = '';
const OFF = W.map(w => { const o = BIG.length; BIG += w.n; return o; });

// Find a phrase at or after fromT. "phrase#2" picks the second occurrence. Returns {i, s, e}.
function findPhrase(spec, fromT) {
  const m = String(spec).match(/^(.*?)(?:#(\d+))?$/);
  const needle = norm(m[1]);
  let nth = Number(m[2] || 1);
  if (!needle) return null;
  const i0 = W.findIndex(w => w.s >= fromT);
  if (i0 < 0) return null;
  let pos = OFF[i0];
  for (;;) {
    const k = BIG.indexOf(needle, pos);
    if (k < 0) return null;
    const i = OFF.indexOf(k);
    if (i >= 0 && --nth === 0) {
      let j = i, len = 0;
      while (j < W.length && (len += W[j].n.length) < needle.length) j++;
      return { i, s: W[i].s, e: W[Math.min(j, W.length - 1)].e };
    }
    pos = k + 1;
  }
}
let scopeT = 0;
let scopeLabel = 'start';
// Anchor checks (owner, Operator Deal Path Lesson 02: the "Indicative" chip popped at 1:33 on "facts from
// indicative opinions" instead of its own line at 1:50). An anchor fires on the FIRST time its phrase is
// spoken in the chapter, so (1) warn when the phrase is said again before the chapter ends, and (2) warn when
// the items of one beat (chip 0, 1, 2 ...) pop out of their listed order.
let CH_READY = false;                 // chapter start times known (after the first pass)
const ANCH = new Map();               // "ch04-b3 chip" -> [{ i, t, spec }]
function scopeEnd() {
  if (!CH_READY) return null;
  let e = Infinity;
  for (const ch of chapters) if (ch.v0 != null && ch.v0 > scopeT + 0.5 && ch.v0 < e) e = ch.v0;
  return e;
}
// Resolve an anchor (phrase or seconds) inside the current chapter's scope.
function at(spec, label, fallback = null) {
  // A plain-string field read as \`.at\` yields String.prototype.at: treat it as "no anchor".
  if (spec == null || spec === '' || typeof spec === 'function') return fallback;
  if (typeof spec === 'number') return spec + LEAD;
  const hit = findPhrase(spec, scopeT);
  if (!hit) {
    const any = findPhrase(spec, 0);
    die(any ? `anchor "${spec}" (${label}) is spoken at ${r3(any.s)}s, before ${scopeLabel} at ${r3(scopeT)}s. Move it to the right chapter or add "#2".`
      : `anchor "${spec}" (${label}) is not in the transcript. Copy the words exactly as transcribed.`);
  }
  if (!/#\d+$/.test(String(spec))) {
    const end = scopeEnd();
    const again = end != null ? findPhrase(`${spec}#2`, scopeT) : null;
    if (again && again.s < end) warn(`anchor "${spec}" (${label}) is said more than once in its chapter (${r3(hit.s)} s and ${r3(again.s)} s) and fires on the first; if the later one is meant, use a longer phrase that starts on the word, or "${spec}#2"`);
  }
  const m = /^(.*\S) (\d+)$/.exec(label);
  if (m) { if (!ANCH.has(m[1])) ANCH.set(m[1], []); ANCH.get(m[1]).push({ i: +m[2], t: hit.s, spec }); }
  return hit.s;
}
// The anchor of a field that may be an object with "at" or a bare phrase/number.
const A = x => (x && typeof x === 'object' && !Array.isArray(x) ? x.at : x);
const endOf = (spec, fallback) => {
  if (typeof spec === 'number') return spec + LEAD;
  const hit = spec ? findPhrase(spec, scopeT) : null;
  return hit ? hit.e : fallback;
};

// ------------------------------------------------------------------ ops with explicit state
const ops = [];
let ord = 0;
const ST = new Map();
const BUSY = new Map();
const BASE = { opacity: 1, x: 0, y: 0, scale: 1, blur: 0 };
const PRE = { opacity: 0, y: 14, blur: 8 };
const reg = (sel, init) => ST.set(sel, { ...BASE, ...init });
const st = sel => { if (!ST.has(sel)) ST.set(sel, { ...BASE }); return ST.get(sel); };
const cssv = p => Object.fromEntries(Object.entries(p).map(([k, v]) => (k === 'blur' ? ['filter', `blur(${r3(v)}px)`] : [k, typeof v === 'number' ? r3(v) : v])));
function tw(sel, to, t, d = 0.45, ease = 'power2.out', extra = {}) {
  const s = st(sel);
  const from = {};
  for (const k of Object.keys(to)) {
    if (s[k] === undefined) die(`internal: no start value for ${k} on ${sel}`);
    from[k] = s[k];
  }
  let t0 = t;
  const busy = BUSY.get(sel) ?? -1;
  if (t0 < busy - 0.001) {
    if (busy - t0 > 0.4) warn(`${sel}: a move at ${r3(t)}s waits ${r3(busy - t0)}s for the previous move; anchors may be too close`);
    t0 = busy;
  }
  ops.push({ t: r3(t0), o: ord++, op: 'fromTo', sel, from: cssv(from), to: cssv(to), d: r3(d), ease, ...extra });
  // Anything the viewer is meant to read must stay up long enough to read it.
  if ('opacity' in to) {
    if (s.opacity === 0 && to.opacity > 0) SHOWN.set(sel, t0);
    else if (to.opacity === 0 && SHOWN.has(sel)) {
      const held = t0 - SHOWN.get(sel);
      if (held < 1.2 && !/^#cap\d|-cur$|-w\d+$|-w[ab]\d+$|-c[ab]\d+$|^#px-cv[rm]\d+$/.test(sel)) warn(`${sel} is on screen for only ${r3(held)} s (from ${r3(SHOWN.get(sel))} s); give it a later exit or an earlier anchor`);
      SHOWN.delete(sel);
    }
  }
  Object.assign(s, to);
  BUSY.set(sel, t0 + d);
  return t0 + d;
}
const SHOWN = new Map();
const IN = (sel, t, o = {}) => tw(sel, { opacity: 1, y: 0, blur: 0, ...(o.to || {}) }, t, o.d ?? 0.45, o.ease ?? 'power2.out');
const OUT = (sel, t, o = {}) => tw(sel, { opacity: 0, y: o.y ?? -6, blur: o.blur ?? 8, ...(o.to || {}) }, t, o.d ?? 0.4, o.ease ?? 'power1.in');
const FADE = (sel, v, t, d = 0.3) => tw(sel, { opacity: v }, t, d, 'power1.inOut');
const POP = (sel, t) => tw(sel, { opacity: 1, scale: 1 }, t, 0.34, 'back.out(2.2)');
const DRAW = (sel, t, d = 0.5, prop = 'scaleX') => tw(sel, { [prop]: 1 }, t, d, 'power2.inOut');
const SET = (sel, props, t) => { ops.push({ t: r3(t), o: ord++, op: 'set', sel, props }); Object.assign(st(sel), props); };
const events = [];
// Sound cues: every picture event can carry a cue kind (see px-sfx.mjs KINDS); `t` is the visual contact.
const CUES = [];
const cue = (t, k, o = {}) => CUES.push({ t: r3(t), kind: k, i: o.i, x: o.x, gain: o.g, what: o.what || k });
const ev = (t, what, sfx) => { events.push({ t: r3(t), what }); if (sfx) cue(t + (sfx.at ?? 0), sfx.k, { ...sfx, what }); };
// Absolute x of a point inside a beat (for panning).
const bx = (c, dx) => 120 + c.rect[0] + (dx ?? c.rect[2] / 2);

// ------------------------------------------------------------------ chapters: timing
const chapters = plan.chapters || [];
if (!chapters.length) die('the plan has no chapters');
const DARK = new Set(['hero', 'statement', 'outro', 'endcard']);
let count = 0;
let prevV = 0;
chapters.forEach((ch, i) => {
  ch.type = ch.type || 'lesson';
  ch.id = `ch${String(i + 1).padStart(2, '0')}`;
  ch.dark = DARK.has(ch.type) || ch.theme === 'dark';
  const counts = ch.count ?? !['statement', 'endcard'].includes(ch.type);
  if (counts || !count) count++;
  ch.num = count;
  scopeT = Math.max(0, prevV - 0.3); scopeLabel = i ? `${chapters[i - 1].id}` : 'start';
  if (ch.type === 'endcard' && ch.at == null) ch.v0 = null; // set after the last word
  else ch.v0 = i === 0 && ch.at == null ? LEAD : at(ch.at, `${ch.id}.at`);
  if (ch.v0 != null) prevV = ch.v0;
});
CH_READY = true;
const TOTAL = count;
const lastWord = W[W.length - 1];
chapters.forEach((ch, i) => {
  // An end card without an anchor arrives after the closing words have held for a moment.
  if (ch.v0 == null) ch.v0 = r3(lastWord.e + (ch.after ?? 2.2));
  const next = chapters[i + 1];
  if (!next) return;
  if (next.v0 == null) next.v0 = r3(lastWord.e + (next.after ?? 2.2));
  const spoken = W.filter(w => w.s >= ch.v0 - 0.05 && w.s < next.v0 - 0.05);
  const lastEnd = spoken.length ? spoken[spoken.length - 1].e : ch.v0 + 1;
  const pause = next.v0 - lastEnd;
  if (pause < 1.2 && next.type !== 'endcard') warn(`${next.id}: only ${r3(pause)}s of silence before it; the style clears the stage in a ~2 s narration pause`);
  ch.exitAt = next.type === 'endcard' ? r3(next.v0 - 0.95)
    // Hold the finished stage through the pause; clear only in time for the next kicker.
    : r3(Math.min(Math.max(lastEnd + 0.3, next.v0 - 1.15, ch.v0 + 1), next.v0 - 0.95));
  ch.exitEnd = r3(ch.exitAt + 0.6);
});
const endcard = chapters[chapters.length - 1];
const D = r3(endcard.type === 'endcard' ? endcard.v0 + (endcard.hold ?? 7) : Math.max(lastWord.e + 2.5, endcard.v0 + 3));
chapters.forEach((ch, i) => {
  const prev = chapters[i - 1];
  if (!prev) {
    ch.kickerT = r3(Math.max(0.2, ch.v0 - 0.35));
    // after a silent still (cover.captions false) the kicker waits for the dissolve instead of showing through it
    if (COVER && (COVER.still || COVER.title) && COVER.captions === false) ch.kickerT = r3(ch.v0 - 0.1);
    ch.start = 0; return;
  }
  let k = Math.max(prev.exitEnd + 0.25, ch.v0 - 0.35);
  if (prev.dark !== ch.dark) k = Math.max(k, prev.exitEnd + 0.75);
  ch.kickerT = r3(k);
  ch.start = r3(Math.max(prev.exitEnd + 0.02, ch.kickerT - 0.1));
});
const last = chapters[chapters.length - 1];
last.exitAt = null; last.exitEnd = D;

// ------------------------------------------------------------------ background and chrome
reg('#px-bg', { backgroundColor: chapters[0].dark ? COLORS.navy : COLORS.canvas });
chapters.forEach((ch, i) => {
  const prev = chapters[i - 1];
  if (!prev || prev.dark === ch.dark) return;
  const target = ch.dark ? COLORS.navy : COLORS.canvas;
  if (ch.dark && (ch.enter || 'cut') === 'cut') { SET('#px-bg', { backgroundColor: target }, prev.exitEnd + 0.15); ev(prev.exitEnd + 0.15, 'cut to navy', { k: 'hit' }); }
  else { tw('#px-bg', { backgroundColor: target }, prev.exitEnd, 0.55, 'power1.inOut'); ev(prev.exitEnd, ch.dark ? 'dissolve to navy' : 'dissolve to page', { k: 'swell', at: 0.5 }); }
});
const light = chapters.filter(c => !c.dark);
// Tutorial steps: the light chapters, numbered 1..n (the hero and outro do not count as steps).
const STEPS = [];
for (const c of light) if (!STEPS.includes(c.num)) STEPS.push(c.num);
const stepOf = ch => (ch.dark ? 0 : STEPS.indexOf(ch.num) + 1);
let chromeHtml = '';
if (light.length && TUT) {
  const cStart = r3(light[0].start - 0.6);
  const lastLight = light[light.length - 1];
  const cEnd = r3(lastLight.exitEnd + 0.05);
  const NS = STEPS.length;
  const label = n => { const c = light.find(x => x.num === n); return String(c.kicker || c.headline || '').replace(/\*/g, ''); };
  const segs = STEPS.map((_, k) => `<div class="px-tseg"><div id="px-sf${k + 1}" class="px-seg-fill"></div></div>`).join('');
  const nums = STEPS.map((n, k) => `<span id="px-n${k + 1}" class="px-step"><b>Step ${k + 1} of ${NS}</b><i></i>${esc(label(n))}</span>`).join('');
  chromeHtml = `<div id="px-chrome" class="clip" data-start="${cStart}" data-duration="${r3(cEnd - cStart)}" data-track-index="1" style="position:absolute;inset:0;z-index:30">
<div id="px-prog" class="px-tline px-pre">${segs}</div>
<div class="px-chrome tut"><div id="px-crumb" class="px-brandmark${LOGO ? ' withlogo' : ''} px-pre">${LOGO ? '' : `<b>${esc(BRAND.name)}</b>`}<i></i><span>${esc(BRAND.label || BRAND.series)}</span></div><div id="px-count" class="px-steps px-pre">${nums}</div></div>
</div>`;
  for (const s of ['#px-crumb', '#px-prog', '#px-count']) reg(s, PRE);
  STEPS.forEach((_, k) => { reg(`#px-sf${k + 1}`, { scaleX: 0 }); reg(`#px-n${k + 1}`, { opacity: 0 }); });
  let runStart = null;
  chapters.forEach((ch, i) => {
    if (!ch.dark && runStart == null) runStart = ch;
    const endsRun = !ch.dark && (!chapters[i + 1] || chapters[i + 1].dark);
    if (runStart && endsRun) {
      ['#px-prog', '#px-crumb', '#px-count'].forEach((s, j) => IN(s, runStart.kickerT - 0.55 + j * 0.08, { d: 0.5 }));
      if (ch.exitAt != null) ['#px-crumb', '#px-count', '#px-prog'].forEach((s, j) => OUT(s, ch.exitAt + 0.12 + j * 0.04));
      runStart = null;
    }
  });
  STEPS.forEach((n, k) => {
    const group = chapters.filter(c => c.num === n);
    const s = group[0].kickerT, e = group[group.length - 1].exitAt ?? D;
    tw(`#px-sf${k + 1}`, { scaleX: 1 }, s, Math.max(0.3, e - s), 'none');
  });
  let shown = 0;
  for (const ch of light) {
    const k = stepOf(ch);
    if (shown === k) continue;
    if (shown) FADE(`#px-n${shown}`, 0, ch.kickerT - 0.35, 0.2);
    FADE(`#px-n${k}`, 1, ch.kickerT - 0.35, 0.2);
    shown = k;
  }
} else if (light.length) {
  const cStart = r3(light[0].start - 0.6);
  const lastLight = light[light.length - 1];
  const cEnd = r3(lastLight.exitEnd + 0.05);
  const segs = Array.from({ length: TOTAL }, (_, k) => `<div class="px-seg"><div id="px-sf${k + 1}" class="px-seg-fill"></div></div>`).join('');
  const nums = Array.from({ length: TOTAL }, (_, k) => `<span id="px-n${k + 1}">${String(k + 1).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}</span>`).join('');
  chromeHtml = `<div id="px-chrome" class="clip" data-start="${cStart}" data-duration="${r3(cEnd - cStart)}" data-track-index="1" style="position:absolute;inset:0;z-index:30">
<div class="px-chrome"><div id="px-crumb" class="px-crumb px-pre"><span class="px-crumb-bar"></span><span class="px-crumb-brand">${esc(BRAND.name)}</span><span class="px-crumb-series">/ ${esc(BRAND.series)}</span></div><div id="px-prog" class="px-prog px-pre">${segs}</div><div id="px-count" class="px-count px-pre">${nums}</div></div>
</div>`;
  for (const s of ['#px-crumb', '#px-prog', '#px-count']) reg(s, PRE);
  for (let k = 1; k <= TOTAL; k++) { reg(`#px-sf${k}`, { scaleX: 0 }); reg(`#px-n${k}`, { opacity: 0 }); }
  // Runs of light chapters: the chrome fades in with the first and out with the last.
  let runStart = null;
  chapters.forEach((ch, i) => {
    if (!ch.dark && runStart == null) runStart = ch;
    const endsRun = !ch.dark && (!chapters[i + 1] || chapters[i + 1].dark);
    if (runStart && endsRun) {
      ['#px-crumb', '#px-prog', '#px-count'].forEach((s, j) => IN(s, runStart.kickerT - 0.55 + j * 0.08, { d: 0.5 }));
      if (ch.exitAt != null) ['#px-crumb', '#px-prog', '#px-count'].forEach((s, j) => OUT(s, ch.exitAt + 0.12 + j * 0.04));
      runStart = null;
    }
  });
  // Progress: each counted chapter fills its segment while it plays; earlier segments are full.
  for (let k = 1; k <= TOTAL; k++) {
    const group = chapters.filter(c => c.num === k);
    const s = group[0].kickerT, e = group[group.length - 1].exitAt ?? D;
    tw(`#px-sf${k}`, { scaleX: 1 }, s, Math.max(0.3, e - s), 'none');
  }
  let shown = null;
  for (const ch of light) {
    if (shown === ch.num) continue;
    if (shown) FADE(`#px-n${shown}`, 0, ch.kickerT - 0.35, 0.2);
    FADE(`#px-n${ch.num}`, 1, ch.kickerT - 0.35, 0.2);
    shown = ch.num;
  }
}

// ------------------------------------------------------------------ shared pieces
const STAGE = { w: 1680, h: AIRY ? 530 : 570 };
const AREAS = AIRY ? {
  full: [0, 0, 1680, 530], left: [0, 0, 1020, 530], right: [1150, 0, 530, 530], wide: [0, 0, 1150, 530],
  side: [1260, 0, 420, 530], center: [240, 0, 1200, 530], top: [0, 0, 1680, 300], bottom: [0, 434, 1680, 96],
  'left-top': [0, 0, 1020, 300], 'right-top': [1150, 0, 530, 300],
} : {
  full: [0, 0, 1680, 570], left: [0, 0, 1040, 570], right: [1130, 0, 550, 570], wide: [0, 0, 1180, 570],
  side: [1250, 0, 430, 570], center: [240, 0, 1200, 570], top: [0, 0, 1680, 330], bottom: [0, 474, 1680, 96],
  'left-top': [0, 0, 1040, 330], 'right-top': [1130, 0, 550, 330],
};
const area = (b, def = 'full') => {
  const a = b.area ?? def;
  if (Array.isArray(a) && a.length === 4) return a;
  if (!AREAS[a]) die(`unknown area "${a}" (use ${Object.keys(AREAS).join(', ')} or [x, y, w, h] in stage pixels)`);
  return AREAS[a];
};
const box = ([x, y, w, h]) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
const wordsOf = s => {
  const res = [];
  for (const m of String(s).matchAll(/\*([^*]+)\*|(\S+)/g)) {
    if (m[1]) m[1].split(/\s+/).filter(Boolean).forEach(w => res.push({ w, acc: true }));
    else res.push({ w: m[2], acc: false });
  }
  return res;
};
// Headline words: each word is its own span so it can blur in on the voice.
function typeHtml(text, idp) {
  const ws = wordsOf(text);
  ws.forEach((_, i) => reg(`#${idp}${i}`, { opacity: 0, y: 10, blur: 10 }));
  return ws.map((x, i) => `<span id="${idp}${i}" class="px-w px-pre${x.acc ? ' px-acc' : ''}">${esc(x.w)}${i < ws.length - 1 ? ' ' : ''}</span>`).join('');
}
function typeOps(text, idp, t, gap = 0.13) {
  const n = wordsOf(text).length;
  if (SIMPLE) { // the whole line rises together
    for (let i = 0; i < n; i++) tw(`#${idp}${i}`, { opacity: 1, y: 0, blur: 0 }, t, 0.5, 'power2.out');
    return t + 0.5;
  }
  for (let i = 0; i < n; i++) tw(`#${idp}${i}`, { opacity: 1, y: 0, blur: 0 }, t + i * gap, 0.38, 'power2.out');
  return t + n * gap + 0.38;
}
const tagHtml = (tg, id = '') => tg ? `<span ${id ? `id="${id}" ` : ''}class="px-pill h-${hue(tg.hue)}${tg.soft ? ' soft' : ''}${tg.solid ? ' solid' : ''}${id ? ' px-pre' : ''}">${tg.icon ? icon(tg.icon) : ''}${esc(tg.text)}</span>` : '';

// ------------------------------------------------------------------ beats
// Each compiler returns HTML and pushes ops. ctx: { ch, id, rect, cursor(), t0 }.
const BEATS = {};

BEATS.list = (b, c) => {
  const [, , w, h] = c.rect;
  const items = b.items || [];
  const layers = b.style === 'layers';
  const dark = c.ch.dark;
  const rowH = AIRY ? (layers ? 140 : dark ? 72 : 84) : layers ? 148 : dark ? 76 : 92;
  const pitch = Math.min(AIRY ? (layers ? 172 : dark ? 98 : 122) : layers ? 166 : dark ? 88 : 110, (h - rowH) / Math.max(1, items.length - 1) || 999);
  if (items.length > 1 && pitch < rowH - 1) warn(`${c.id}: ${items.length} list rows overlap in a ${h} px area (rows ${rowH} px on a ${Math.round(pitch)} px pitch); give the area at least ${rowH + (items.length - 1) * rowH} px of height`);
  let html = `<div class="px-list${layers ? ' layers' : ''}">`;
  if (!layers && !dark && items.length > 1) {
    reg(`#${c.id}-rail`, { scaleY: 0 });
    html += `<div id="${c.id}-rail" class="px-rail" style="left:32px;top:${rowH / 2}px;height:${(items.length - 1) * pitch}px;transform:scaleY(0)"></div>`;
  }
  items.forEach((it, i) => {
    const active = b.active && b.active.index === i;
    const badge = dark ? `<div class="px-badge off" style="width:52px;height:52px;font-size:22px">${String(i + 1).padStart(2, '0')}</div>`
      : `<div id="${c.id}-b${i}" class="px-badge${active || layers ? '' : ' off'} h-${active ? 'blue' : hue(it.hue || 'blue')}"${layers ? '' : ' style="width:68px;height:68px"'}>${layers ? i + 1 : String(i + 1).padStart(2, '0')}</div>`;
    const tile = `<div class="px-tile h-${hue(it.hue)}">${icon(it.icon || 'dot')}</div>`;
    const text = `<div class="px-row-text"><div class="px-row-title">${rich(it.title)}</div>${it.desc ? `<div class="px-row-desc">${rich(it.desc)}</div>` : ''}</div>`;
    const tag = it.tag ? `<div id="${c.id}-t${i}" style="position:relative">${tagHtml(it.tag)}</div>` : '';
    const tag2 = it.tagTo ? `<div style="position:absolute;right:34px;top:50%;transform:translateY(-50%)">${tagHtml(it.tagTo, `${c.id}-t2${i}`)}</div>` : '';
    const here = active ? `<span id="${c.id}-here" class="px-pill solid px-pre" style="margin-left:auto">${icon('pin')}${esc(b.active.label || 'You are here')}</span>` : '';
    const card = layers
      ? `<div class="px-row-card px-card">${badge}${tile}${text}${tag}${tag2}<div id="${c.id}-ol${i}" class="px-ol"></div></div>`
      : `${badge}<div class="px-row-card px-card"${dark ? '' : ''}>${tile}${text}${here}${tag}${tag2}<div id="${c.id}-ol${i}" class="px-ol"></div></div>`;
    reg(`#${c.id}-r${i}`, PRE);
    html += `<div id="${c.id}-r${i}" class="px-lrow px-pre" style="top:${r3(i * pitch)}px;height:${rowH}px">${card}</div>`;
  });
  html += '</div>';
  const times = [];
  items.forEach((it, i) => {
    const t = at(it.at, `${c.id} item ${i}`, c.t0 + i * 0.6) - 0.1;
    times.push(t);
    if (i === 0 && ST.has(`#${c.id}-rail`)) DRAW(`#${c.id}-rail`, t + 0.1, 0.9, 'scaleY');
    IN(`#${c.id}-r${i}`, t);
    ev(t, `${c.id} row "${it.title}"`, { k: 'pop', at: 0.05, i, x: bx(c, 300) });
    if (it.tagTo) {
      const tt = at(it.tagTo.at, `${c.id} tagTo ${i}`, t + 2) - 0.1;
      reg(`#${c.id}-t2${i}`, { opacity: 0, scale: 0.9 });
      reg(`#${c.id}-t${i}`, {});
      FADE(`#${c.id}-t${i}`, 0, tt, 0.2);
      POP(`#${c.id}-t2${i}`, tt + 0.15);
      cue(tt + 0.17, 'tick', { i: 4, x: bx(c, c.rect[2] - 150), what: `${c.id} tag swap` });
    }
  });
  if (b.active) {
    reg(`#${c.id}-here`, { opacity: 0, scale: 0.9 });
    const ta = at(b.active.at, `${c.id} active`, times[b.active.index] + 0.6);
    POP(`#${c.id}-here`, ta);
    cue(ta + 0.03, 'tick', { i: 5, x: bx(c, c.rect[2] - 200), what: `${c.id} you are here` });
    reg(`#${c.id}-ol${b.active.index}`, { opacity: 0 });
    FADE(`#${c.id}-ol${b.active.index}`, 1, ta, 0.25);
  }
  focusSteps(b, c, items.map((_, i) => `#${c.id}-r${i}`), items.map((_, i) => `#${c.id}-ol${i}`), times);
  return html;
};

// Focus walk shared by list, cards and nodes: the active item keeps full colour and an outline;
// the others drop to `dim` opacity. With `cumulative`, visited items stay lit.
function focusSteps(b, c, itemSels, olSels, times, { cumulative = false, cursorTargets = null } = {}) {
  const steps = b.focus || [];
  if (!steps.length) return;
  const dim = b.dim ?? 0.4;
  const lit = new Set();
  let prev = null;
  steps.forEach((f, k) => {
    const t = at(f.at, `${c.id} focus ${k}`, times[f.index] + 1) - 0.1;
    if (cursorTargets) {
      c.cursor(cursorTargets[f.index], t, k === 0);
      c.click(t + 0.6);
      cue(t + 0.3, 'glide', { what: `${c.id} cursor glide` });
      cue(t + 0.6, 'click', { what: `${c.id} click` });
    }
    const tf = cursorTargets ? t + 0.55 : t;
    if (cumulative) lit.add(f.index);
    itemSels.forEach((sel, i) => {
      const on = i === f.index || (cumulative && lit.has(i));
      if (times[i] == null || times[i] > t) return;
      const cur = st(sel).opacity;
      const want = on ? 1 : dim;
      if (Math.abs(cur - want) > 0.01) FADE(sel, want, i === f.index ? tf : t, 0.3);
    });
    if (prev != null && olSels[prev] && prev !== f.index) { if (!ST.has(olSels[prev])) reg(olSels[prev], { opacity: 0 }); FADE(olSels[prev], 0, t, 0.2); }
    if (olSels[f.index]) { if (!ST.has(olSels[f.index])) reg(olSels[f.index], { opacity: 0 }); FADE(olSels[f.index], 1, tf + 0.1, 0.22); }
    ev(tf, `${c.id} focus ${f.index}`, cursorTargets ? null : { k: 'tick', at: 0.08, i: f.index + 2 });
    prev = f.index;
  });
  if (b.release) {
    const t = at(b.release, `${c.id} release`, null);
    if (t != null) {
      itemSels.forEach(sel => { if (st(sel).opacity < 1 && st(sel).opacity > 0) FADE(sel, 1, t, 0.3); });
      if (prev != null && olSels[prev]) FADE(olSels[prev], 0, t, 0.2);
    }
  }
}

BEATS.nodes = (b, c) => {
  const [, , w] = c.rect;
  const items = b.items || [];
  const n = items.length;
  const timeline = b.style === 'timeline';
  const col = w / n;
  const cx = i => col * (i + 0.5);
  let html = '<div class="px-nodes">';
  const times = [];
  if (timeline) {
    html += `<div class="px-tl-base" style="left:${cx(0)}px;width:${cx(n - 1) - cx(0)}px;top:83px"></div>`;
    for (let i = 1; i < n; i++) {
      reg(`#${c.id}-f${i}`, { scaleX: 0 }); reg(`#${c.id}-g${i}`, { scaleX: 0 });
      html += `<div id="${c.id}-f${i}" class="px-tl-fill" style="left:${cx(i - 1)}px;width:${col}px;top:83px"></div><div id="${c.id}-g${i}" class="px-tl-fill done" style="left:${cx(i - 1)}px;width:${col}px;top:83px"></div>`;
    }
  }
  items.forEach((it, i) => {
    reg(`#${c.id}-n${i}`, PRE);
    if (timeline) {
      reg(`#${c.id}-ck${i}`, { opacity: 0, scale: 0.4 }); reg(`#${c.id}-rd${i}`, { opacity: 0 });
      html += `<div id="${c.id}-n${i}" class="px-node px-pre" style="left:${cx(i) - 120}px;width:240px;top:0">
<div class="px-circle h-${hue(it.hue)}">${icon(it.icon || 'dot')}<div id="${c.id}-rd${i}" class="px-ring-done"></div><div class="px-num">${i + 1}</div><div id="${c.id}-ck${i}" class="px-check" style="opacity:0">${icon('check')}</div></div>
<div class="px-node-name">${rich(it.label)}</div></div>`;
    } else {
      html += `<div id="${c.id}-n${i}" class="px-node px-pre" style="left:${cx(i) - col / 2}px;width:${col}px;top:0"><div class="px-tile h-${hue(it.hue)}">${icon(it.icon || 'dot')}</div><div class="px-node-label">${rich(it.label)}</div>${it.desc ? `<div class="px-node-desc">${rich(it.desc)}</div>` : ''}</div>`;
      if (i > 0) { reg(`#${c.id}-l${i}`, { scaleX: 0 }); html += `<div id="${c.id}-l${i}" class="px-link" style="left:${cx(i - 1) + 92}px;width:${col - 184}px;top:56px;transform:scaleX(0)"></div>`; }
      if (it.detail) {
        const d = it.detail;
        reg(`#${c.id}-d${i}`, { opacity: 0, y: 10, blur: 14 });
        const dw = Math.min(col - 36, 420);
        html += `<div id="${c.id}-d${i}" class="px-detail px-card px-pre" style="left:${cx(i) - dw / 2}px;width:${dw}px;top:${b.detailTop ?? 250}px">${d.kicker ? `<div class="px-k">${esc(d.kicker)}</div>` : ''}${d.title ? `<div class="px-t">${rich(d.title)}</div>` : ''}${(d.lines || []).map(l => `<div class="px-l">${rich(l)}</div>`).join('')}${d.tags ? `<div class="px-tags">${d.tags.map(tg => tagHtml({ soft: true, ...tg })).join('')}</div>` : ''}</div>`;
      }
    }
  });
  html += '</div>';
  items.forEach((it, i) => {
    const t = at(it.at, `${c.id} node ${i}`, c.t0 + i * 0.8) - 0.1;
    times.push(t);
    if (timeline) {
      tw(`#${c.id}-n${i}`, { opacity: 0.45, y: 0, blur: 0 }, t, 0.3, 'power2.out');
      FADE(`#${c.id}-n${i}`, 1, t + 0.4, 0.3);
      if (i > 0) DRAW(`#${c.id}-f${i}`, t - 0.05, 0.55);
    } else {
      IN(`#${c.id}-n${i}`, t);
      if (i > 0) DRAW(`#${c.id}-l${i}`, t - 0.15, 0.5);
    }
    ev(t, `${c.id} node "${it.label}"`, { k: 'pop', at: 0.05, i, x: bx(c, cx(i)) });
  });
  focusSteps(b, c, items.map((_, i) => `#${c.id}-n${i}`), [], times, { cumulative: true });
  items.forEach((it, i) => {
    if (!it.detail || timeline) return;
    const f = (b.focus || []).find(s => s.index === i);
    const fallback = f ? at(f.at, `${c.id} focus`, times[i]) + 0.35 : times[i] + 0.5;
    const td = at(it.detail.at, `${c.id} detail ${i}`, fallback);
    IN(`#${c.id}-d${i}`, td, { d: 0.55 });
    cue(td + 0.12, 'tick', { i: i + 1, x: bx(c, cx(i)), what: `${c.id} detail ${i}` });
  });
  if (b.complete) {
    const t = at(A(b.complete), `${c.id} complete`, times[n - 1] + 2);
    if (timeline) {
      items.forEach((_, i) => { POP(`#${c.id}-ck${i}`, t + i * 0.18); cue(t + i * 0.18 + 0.03, 'check', { i, x: bx(c, cx(i)), what: `${c.id} check ${i}` }); });
      const tg = t + n * 0.18 + 0.15;
      items.forEach((_, i) => FADE(`#${c.id}-rd${i}`, 1, tg, 0.45));
      for (let i = 1; i < n; i++) DRAW(`#${c.id}-g${i}`, tg + (i - 1) * 0.08, 0.45);
      ev(tg, `${c.id} complete (green)`, { k: 'complete', at: 0.05 });
    } else {
      items.forEach((_, i) => { if (st(`#${c.id}-n${i}`).opacity < 1) FADE(`#${c.id}-n${i}`, 1, t, 0.3); });
      ev(t, `${c.id} complete`, { k: 'complete', at: 0.05 });
    }
  }
  return html;
};

BEATS.cards = (b, c) => {
  const [, , w, h] = c.rect;
  const items = b.items || [];
  const cols = b.cols ?? (items.length <= 3 ? items.length : 2);
  const rows = Math.ceil(items.length / cols);
  const gap = AIRY ? 40 : 22;
  const cw = (w - gap * (cols - 1)) / cols;
  const chh = Math.min(b.cardHeight ?? 999, (h - gap * (rows - 1)) / rows);
  let html = '';
  items.forEach((it, i) => {
    const x = (i % cols) * (cw + gap), y = Math.floor(i / cols) * (chh + gap);
    reg(`#${c.id}-c${i}`, PRE);
    // "style": "accent" -> content centred top to bottom and a hue bar down the left edge (for short three-up cards)
    const accent = b.style === 'accent' ? ';justify-content:center;border-left:7px solid var(--h);padding-left:30px' : '';
    html += `<div id="${c.id}-c${i}" class="px-gcard px-card px-pre h-${hue(it.hue)}" style="left:${r3(x)}px;top:${r3(y)}px;width:${r3(cw)}px;height:${r3(chh)}px;padding:24px 28px${accent}">
<div class="px-ghead">${it.icon ? `<div class="px-tile h-${hue(it.hue)}" style="width:56px;height:56px">${icon(it.icon)}</div>` : ''}<div>${it.kicker ? `<div class="px-k" style="color:var(--hd)">${esc(it.kicker)}</div>` : ''}${it.title ? `<div class="px-t" style="font-size:32px">${rich(it.title)}</div>` : ''}${it.desc ? `<div class="px-l" style="margin-top:4px;font-size:24px">${rich(it.desc)}</div>` : ''}</div></div>
${it.quote ? `<div class="px-l" style="margin-top:14px;padding:12px 16px;border-radius:10px;background:var(--px-row);font-size:23px;font-style:italic;font-weight:500;color:var(--px-ink)">“${esc(it.quote)}”</div>` : ''}
<div id="${c.id}-o${i}" class="px-ol${b.style === 'accent' ? ' px-ol-ring' : ''}"></div><div id="${c.id}-hot${i}" style="position:absolute;left:46%;top:38%;width:2px;height:2px"></div></div>`;
  });
  const times = items.map((it, i) => at(it.at, `${c.id} card ${i}`, c.t0 + i * 0.25) - 0.1);
  times.forEach((t, i) => { IN(`#${c.id}-c${i}`, t, { to: {}, d: 0.5 }); ev(t, `${c.id} card ${i}`, { k: 'pop', at: 0.05, i, x: bx(c, (i % cols + 0.5) * (cw + gap)) }); });
  focusSteps(b, c, items.map((_, i) => `#${c.id}-c${i}`), items.map((_, i) => `#${c.id}-o${i}`), times,
    { cursorTargets: b.cursor === false ? null : items.map((_, i) => `#${c.id}-hot${i}`) });
  return html;
};

BEATS.chips = (b, c) => {
  const items = b.items || [];
  const layout = b.layout || 'stack';
  const scatter = layout === 'scatter';
  const align = b.align || (c.rect[0] > 600 ? 'end' : 'start');
  const style = layout === 'stack'
    ? `display:flex;flex-direction:column;gap:18px;align-items:flex-${align === 'end' ? 'end' : 'start'}`
    : 'display:flex;flex-direction:row;gap:22px;align-items:center;justify-content:center;height:100%';
  let html = `<div style="position:absolute;inset:0;${style}">`;
  const OFFS = [[-420, -150], [80, 120], [430, -60], [-160, 170], [300, 190], [-480, 60]];
  items.forEach((it, i) => {
    const [ox, oy] = scatter ? OFFS[i % OFFS.length] : [0, 0];
    reg(`#${c.id}-p${i}`, { ...PRE, x: ox, y: oy + 14 });
    html += `<div id="${c.id}-p${i}" class="px-chip px-card px-pre" style="position:relative${scatter ? `;transform:translate(${ox}px,${oy}px)` : ''}"><div class="px-tile h-${hue(it.hue)}">${icon(it.icon || 'dot')}</div>${rich(it.text)}<div id="${c.id}-po${i}" class="px-ol"></div></div>`;
  });
  html += '</div>';
  items.forEach((it, i) => {
    const t = at(it.at, `${c.id} chip ${i}`, c.t0 + i * 0.5) - 0.1;
    const [ox, oy] = scatter ? OFFS[i % OFFS.length] : [0, 0];
    tw(`#${c.id}-p${i}`, { opacity: 1, y: oy, blur: 0 }, t, 0.45, 'power2.out');
    ev(t, `${c.id} chip "${it.text}"`, { k: 'pop', at: 0.05, i: i + 1 });
  });
  if (scatter) {
    const t = at(b.alignAt, `${c.id} alignAt`, null);
    if (t == null) warn(`${c.id}: scatter chips need "alignAt"`);
    else { items.forEach((_, i) => tw(`#${c.id}-p${i}`, { x: 0, y: 0 }, t + i * 0.05, 0.8, 'power3.inOut')); ev(t, `${c.id} chips align`, { k: 'whoosh', at: 0.7 }); }
  }
  return html;
};

BEATS.strike = (b, c) => {
  const ghosts = b.ghost === 'none' ? 0 : (b.ghosts ?? 3);
  let html = '';
  if (ghosts) {
    html += `<div class="px-ghosts" style="left:0;top:0;width:340px;height:200px">`;
    for (let i = 0; i < ghosts; i++) {
      reg(`#${c.id}-g${i}`, { opacity: 0, scale: 0.94, x: 0 });
      html += `<div id="${c.id}-g${i}" class="px-ghost px-pre" style="left:${i * 34}px;top:${i * 26}px">${i === ghosts - 1 ? icon('play') : ''}</div>`;
    }
    html += '</div>';
  }
  reg(`#${c.id}-lb`, PRE); reg(`#${c.id}-st`, { scaleX: 0 });
  html += `<div id="${c.id}-lb" class="px-notlabel px-pre" style="left:0;top:${ghosts ? 236 : 0}px"><span class="px-struck">${rich(b.label)}<span id="${c.id}-st" class="px-strike"></span></span></div>`;
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  for (let i = 0; i < ghosts; i++) tw(`#${c.id}-g${i}`, { opacity: 1, scale: 1 }, t + i * 0.12, 0.4, 'power2.out');
  IN(`#${c.id}-lb`, t + 0.3 + ghosts * 0.1);
  const ts = at(b.strikeAt, `${c.id} strikeAt`, t + 1.5);
  DRAW(`#${c.id}-st`, ts - 0.05, 0.45);
  ev(ts, `${c.id} strike "${b.label}"`, { k: 'swish', at: -0.03, x: bx(c, 200) });
  if (ghosts) cue(t + 0.05, 'pop', { i: 0, x: bx(c, 150), g: -3, what: `${c.id} ghosts` });
  FADE(`#${c.id}-lb`, 0.45, ts + 0.55, 0.35);
  for (let i = 0; i < ghosts; i++) FADE(`#${c.id}-g${i}`, 0.5, ts + 0.55, 0.35);
  const tl = at(b.leaveAt, `${c.id} leaveAt`, null);
  if (tl != null) for (let i = ghosts - 1; i >= 0; i--) tw(`#${c.id}-g${i}`, { opacity: 0, x: -60, blur: 8 }, tl + (ghosts - 1 - i) * 0.06, 0.5, 'power1.in');
  if (tl != null && ghosts) cue(tl, 'out', { x: bx(c, 100), what: `${c.id} ghosts leave` });
  return html;
};

BEATS.card = (b, c) => {
  const [, , w, h] = c.rect;
  const navy = b.navy;
  reg(`#${c.id}-cd`, { ...PRE, blur: b.blurIn === false ? 8 : 14 });
  const kv = b.kv ? `<div class="px-kv">${b.kv.map(([k, v], i) => `<div id="${c.id}-kv${i}" style="position:relative;padding:6px 10px;margin:0 -10px;border-radius:8px"><span>${esc(k)}</span><b>${rich(v)}</b></div>`).join('')}</div>` : '';
  const title = b.title ? (b.strike ? `<div class="px-t"><span class="px-struck">${rich(b.title)}<span id="${c.id}-st" class="px-strike"></span></span></div>` : `<div class="px-t">${rich(b.title)}</div>`) : '';
  const head = b.icon ? `<div class="px-ghead"><div class="px-tile h-${hue(b.hue)}${b.solidIcon ? ' solid' : ''}">${icon(b.icon)}</div><div>${b.kicker ? `<div class="px-k${b.kickerBlue ? ' blue' : ''}">${esc(b.kicker)}</div>` : ''}${title}</div></div>`
    : `${b.kicker ? `<div class="px-k${b.kickerBlue ? ' blue' : ''}">${esc(b.kicker)}</div>` : ''}${title}`;
  const style = `left:0;top:0;width:${w}px;${b.fill ? `height:${h}px;` : ''}${navy ? 'background:var(--px-navy);border:0;box-shadow:none' : ''}`;
  let html = `<div id="${c.id}-cd" class="px-gcard px-card px-pre${navy ? ' px-dark' : ''}" style="${style}">${head}${(b.lines || []).map(l => `<div class="px-l">${rich(l, 'k')}</div>`).join('')}${kv}${b.tags ? `<div class="px-tags">${b.tags.map(tg => tagHtml({ soft: true, ...tg })).join('')}</div>` : ''}<div id="${c.id}-ol" class="px-ol${b.outlineHue === 'green' ? ' g' : ''}"></div>`;
  if (b.foot) { reg(`#${c.id}-ft`, { opacity: 0, scale: 0.9 }); html += `<div id="${c.id}-ft" class="px-foot px-pre">${tagHtml({ soft: true, ...b.foot })}</div>`; }
  html += '</div>';
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  IN(`#${c.id}-cd`, t, { d: 0.6 });
  ev(t, `${c.id} card "${b.title || b.kicker}"`, { k: 'pop', at: 0.08, i: 2 });
  if (b.strike) { reg(`#${c.id}-st`, { scaleX: 0 }); const ts = at(A(b.strike), `${c.id} strike`, t + 1); DRAW(`#${c.id}-st`, ts - 0.05, 0.45); cue(ts - 0.03, 'swish', { x: bx(c), what: `${c.id} strike` }); }
  if (b.outlineAt) { reg(`#${c.id}-ol`, { opacity: 0 }); const to = at(b.outlineAt, `${c.id} outlineAt`, t + 1) - 0.1; FADE(`#${c.id}-ol`, 1, to, 0.25); cue(to + 0.05, 'tick', { i: 3, x: bx(c), what: `${c.id} outline` }); }
  if (b.foot) { const tf = at(b.foot.at, `${c.id} foot`, t + 1.2) - 0.1; POP(`#${c.id}-ft`, tf); cue(tf + 0.03, 'check', { i: 2, x: bx(c), what: `${c.id} foot` }); }
  return html;
};

BEATS.callout = (b, c) => {
  const [, , w, h] = c.rect;
  reg(`#${c.id}-co`, PRE);
  let html = `<div id="${c.id}-co" class="px-callout px-pre" style="left:0;top:0;width:${w}px;height:${h}px"><div class="px-tile">${icon(b.icon || 'bulb')}</div><div style="flex:1">${TUT ? `<div class="px-ck">${esc(b.label || 'Key takeaway')}</div>` : ''}${rich(b.text, 'k')}</div>`;
  if (b.aside) { reg(`#${c.id}-st`, { scaleX: 0 }); reg(`#${c.id}-as`, PRE); html += `<div id="${c.id}-as" class="px-small px-pre"><span class="px-struck">${esc(b.aside.text)}<span id="${c.id}-st" class="px-strike"></span></span></div>`; }
  html += '</div>';
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  IN(`#${c.id}-co`, t, { d: 0.5 });
  ev(t, `${c.id} callout`, { k: 'land', at: 0.08 });
  if (b.aside) {
    const ta = at(b.aside.at, `${c.id} aside`, t + 1.2) - 0.1;
    IN(`#${c.id}-as`, ta);
    const tsa = at(b.aside.strikeAt, `${c.id} aside strike`, ta + 0.8);
    DRAW(`#${c.id}-st`, tsa, 0.45);
    cue(tsa + 0.02, 'swish', { x: 1500, g: -3, what: `${c.id} aside strike` });
  }
  return html;
};

BEATS.checklist = (b, c) => {
  const [, , w] = c.rect;
  reg(`#${c.id}-pn`, PRE);
  const items = b.items || [];
  let html = `<div id="${c.id}-pn" class="px-checklist px-card px-pre" style="left:0;top:0;width:${w}px"><div class="px-ghead"><div class="px-tile solid h-${hue(b.hue)}">${icon(b.icon || 'folder')}</div><div class="px-t">${rich(b.title)}</div></div>`;
  items.forEach((it, i) => {
    reg(`#${c.id}-k${i}`, { ...PRE, x: it.from === 'left' ? -260 : 0 });
    html += `<div id="${c.id}-k${i}" class="px-crow px-pre"${it.from === 'left' ? ' style="transform:translateX(-260px)"' : ''}><span class="px-tick">${icon('check')}</span>${rich(it.text)}<div id="${c.id}-ko${i}" class="px-ol g" style="border-radius:10px"></div></div>`;
  });
  html += '</div>';
  const t0 = at(b.at, `${c.id} at`, null);
  const times = items.map((it, i) => at(it.at, `${c.id} row ${i}`, (t0 ?? c.t0) + 0.6 + i * 0.7) - 0.1);
  IN(`#${c.id}-pn`, t0 != null ? t0 - 0.1 : times.length ? times[0] - 0.4 : c.t0);
  times.forEach((t, i) => { tw(`#${c.id}-k${i}`, { opacity: 1, x: 0, y: 0, blur: 0 }, t, items[i].from === 'left' ? 0.7 : 0.45, items[i].from === 'left' ? 'power3.out' : 'power2.out'); ev(t, `${c.id} check "${items[i].text}"`, { k: 'check', at: items[i].from === 'left' ? 0.35 : 0.08, i, x: bx(c) }); });
  if (b.highlight) {
    const k = b.highlight.index;
    reg(`#${c.id}-ko${k}`, { opacity: 0 });
    const th = at(b.highlight.at, `${c.id} highlight`, times[k] + 1) - 0.1;
    FADE(`#${c.id}-ko${k}`, 1, th, 0.25);
    cue(th + 0.05, 'tick', { i: 5, x: bx(c), what: `${c.id} highlight` });
  }
  return html;
};

BEATS.modal = (b, c) => {
  const [, , w] = c.rect;
  const theme = b.theme || 'navy';
  reg(`#${c.id}-md`, { opacity: 0, scale: 0.96, blur: 10, y: 0 });
  let html = `<div id="${c.id}-md" class="px-modal ${theme} px-pre" style="left:0;top:0;width:${w}px">${b.kicker ? `<div class="px-k">${esc(b.kicker)}</div>` : ''}<div class="px-t">${rich(b.title)}</div>`;
  (b.bars || []).forEach((bar, i) => { reg(`#${c.id}-mb${i}`, { scaleX: 0 }); html += `<div class="px-mbar h-${hue(bar.hue)}"><i id="${c.id}-mb${i}"></i></div>`; });
  if (b.chips) { b.chips.forEach((_, i) => reg(`#${c.id}-mc${i}`, { opacity: 0, scale: 0.9 })); html += `<div class="px-mchips">${b.chips.map((ch, i) => `<span id="${c.id}-mc${i}" class="px-pill px-pre" style="opacity:0">${esc(ch.text ?? ch)}</span>`).join('')}</div>`; }
  if (b.line) { reg(`#${c.id}-ml`, PRE); html += `<div id="${c.id}-ml" class="px-l px-pre">${rich(b.line.text ?? b.line)}</div>`; }
  if (b.no) { reg(`#${c.id}-no`, PRE); html += `<div id="${c.id}-no" class="px-no px-pre">${icon('x')}${esc(b.no.text ?? b.no)}</div>`; }
  html += '</div>';
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  c.dimOthers(t, true);
  tw(`#${c.id}-md`, { opacity: 1, scale: 1, blur: 0 }, t + 0.1, 0.5, 'power3.out');
  ev(t, `${c.id} modal`, { k: 'whoosh', at: 0.55 });
  (b.bars || []).forEach((bar, i) => tw(`#${c.id}-mb${i}`, { scaleX: bar.value ?? 0.7 }, t + 0.5 + i * 0.12, 1.4 + i * 0.25, 'power2.inOut'));
  (b.chips || []).forEach((ch, i) => { const tp = at(ch.at, `${c.id} chip ${i}`, t + 0.7 + i * 0.4) - 0.1; POP(`#${c.id}-mc${i}`, tp); cue(tp + 0.03, 'tick', { i: i + 2, what: `${c.id} modal chip ${i}` }); });
  if (b.line) IN(`#${c.id}-ml`, at(b.line.at, `${c.id} line`, t + 1.6) - 0.1);
  if (b.no) { const tn = at(b.no.at, `${c.id} no`, t + 2) - 0.1; IN(`#${c.id}-no`, tn); cue(tn + 0.08, 'deny', { what: `${c.id} no` }); }
  const tc = at(b.closeAt, `${c.id} closeAt`, null);
  if (tc != null) { OUT(`#${c.id}-md`, tc - 0.1); c.dimOthers(tc + 0.15, false); ev(tc, `${c.id} modal closes`, { k: 'out', at: -0.05 }); }
  return html;
};

BEATS.bars = (b, c) => {
  const [, , w, h] = c.rect;
  const charts = b.charts || [];
  const gap = 30;
  const cw = (w - gap * (charts.length - 1)) / charts.length;
  let html = '';
  charts.forEach((ch, i) => {
    reg(`#${c.id}-ch${i}`, PRE);
    const vals = ch.values || [];
    html += `<div id="${c.id}-ch${i}" class="px-chart px-card px-pre h-${hue(ch.hue)}" style="left:${r3(i * (cw + gap))}px;top:0;width:${r3(cw)}px;height:${h}px"><div class="px-t">${rich(ch.title)}</div><div class="px-bars">`;
    vals.forEach((v, k) => { reg(`#${c.id}-v${i}-${k}`, { scaleY: 0 }); html += `<div class="px-bar"><i id="${c.id}-v${i}-${k}" style="height:${Math.max(3, v * 100)}%"></i><span>${esc((ch.labels || [])[k] ?? `W${k + 1}`)}</span></div>`; });
    if (ch.trend) {
      reg(`#${c.id}-tr${i}`, { strokeDashoffset: 1 });
      // Drawn in the bar area's own pixels (an absolutely placed SVG does not stretch to its insets).
      const pw = Math.round(cw - 60), ph = Math.max(40, Math.round(h - 132));
      html += `<svg class="px-trend" style="left:0;top:18px;width:${pw}px;height:${ph}px" viewBox="0 0 ${pw} ${ph}"><path id="${c.id}-tr${i}" d="M${r3(pw * 0.04)} ${r3(ph * 0.82)} C ${r3(pw * 0.3)} ${r3(ph * 0.74)}, ${r3(pw * 0.55)} ${r3(ph * 0.5)}, ${r3(pw * 0.96)} ${r3(ph * 0.12)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>`;
      if (ch.trend.tag) { reg(`#${c.id}-tt${i}`, { opacity: 0, scale: 0.9 }); html += `<div id="${c.id}-tt${i}" class="px-trend-tag px-pre">${tagHtml({ soft: true, hue: 'green', icon: 'trend', ...ch.trend.tag })}</div>`; }
    }
    html += '</div></div>';
  });
  charts.forEach((ch, i) => {
    const t = at(ch.at, `${c.id} chart ${i}`, c.t0 + i * 1.5) - 0.1;
    IN(`#${c.id}-ch${i}`, t);
    (ch.values || []).forEach((_, k) => DRAW(`#${c.id}-v${i}-${k}`, t + 0.3 + k * 0.08, 0.5, 'scaleY'));
    ev(t, `${c.id} chart "${ch.title}"`, { k: 'pop', at: 0.05, i: i * 2, x: bx(c, (i + 0.5) * (cw + gap)) });
    if (ch.trend) {
      const tt = at(ch.trend.at, `${c.id} trend ${i}`, t + 1.5) - 0.1;
      tw(`#${c.id}-tr${i}`, { strokeDashoffset: 0 }, tt, 0.9, 'power2.inOut');
      cue(tt + 0.05, 'rise', { x: bx(c, (i + 0.5) * (cw + gap)), what: `${c.id} trend ${i}` });
      if (ch.trend.tag) { POP(`#${c.id}-tt${i}`, tt + 0.6); cue(tt + 0.63, 'check', { i: 3, x: bx(c, (i + 0.5) * (cw + gap)), what: `${c.id} trend tag` }); }
    }
  });
  return html;
};

BEATS.hub = (b, c) => {
  const [, , w, h] = c.rect;
  const cx = w / 2, cy = h / 2 - 10;
  const disc = b.size ?? 200, R = b.ring ?? 180, SR = b.satRadius ?? 250;
  reg(`#${c.id}-hd`, { opacity: 0, scale: 0.7, blur: 6 });
  reg(`#${c.id}-hr`, { strokeDashoffset: 1 });
  let html = `<svg class="px-hub-ring" style="left:${cx - R - 4}px;top:${cy - R - 4}px;width:${2 * R + 8}px;height:${2 * R + 8}px" viewBox="0 0 ${2 * R + 8} ${2 * R + 8}"><circle id="${c.id}-hr" cx="${R + 4}" cy="${R + 4}" r="${R}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90 ${R + 4} ${R + 4})"/></svg>`;
  html += `<div id="${c.id}-hd" class="px-hub-disc px-pre" style="left:${cx - disc / 2}px;top:${cy - disc / 2}px;width:${disc}px;height:${disc}px">${esc(b.label)}</div>`;
  (b.sats || []).forEach((s, i) => {
    const a = ((s.angle ?? (i * 360) / b.sats.length) - 90) * Math.PI / 180;
    const x = cx + SR * Math.cos(a), y = cy + SR * Math.sin(a) * 0.82;
    reg(`#${c.id}-s${i}`, { opacity: 0, scale: 0.6, x: 0, y: 0 });
    html += `<div style="position:absolute;left:${r3(x)}px;top:${r3(y)}px;width:0;height:0;display:flex;align-items:center;justify-content:center;z-index:1"><div id="${c.id}-s${i}" class="px-sat px-card px-pre">${esc(s.text)}</div></div>`;
    s._dx = cx - x; s._dy = cy - y;
  });
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  tw(`#${c.id}-hd`, { opacity: 1, scale: 1, blur: 0 }, t, 0.55, 'back.out(1.6)');
  tw(`#${c.id}-hr`, { strokeDashoffset: 0 }, t + 0.3, 0.9, 'power2.inOut');
  ev(t, `${c.id} hub`, { k: 'land', at: 0.1, x: bx(c, cx) });
  const ts = (b.sats || []).map((s, i) => at(s.at, `${c.id} sat ${i}`, t + 1 + i * 0.4) - 0.1);
  ts.forEach((tt, i) => { POP(`#${c.id}-s${i}`, tt); cue(tt + 0.03, 'pop', { i: i + 1, x: bx(c, cx + SR * Math.cos(((b.sats[i].angle ?? (i * 360) / b.sats.length) - 90) * Math.PI / 180)), what: `${c.id} satellite ${i}` }); });
  const tc = at(b.collapseAt, `${c.id} collapseAt`, null);
  if (tc != null) {
    (b.sats || []).forEach((s, i) => tw(`#${c.id}-s${i}`, { opacity: 0, scale: 0.4, x: s._dx, y: s._dy }, tc + i * 0.05, 0.6, 'power2.in'));
    tw(`#${c.id}-hd`, { scale: 1.08 }, tc + 0.55, 0.2, 'power2.out');
    tw(`#${c.id}-hd`, { scale: 1 }, tc + 0.75, 0.35, 'power2.inOut');
    ev(tc, `${c.id} satellites collapse`, { k: 'whoosh', at: 0.58, x: bx(c, cx) });
  }
  return html;
};

BEATS.meter = (b, c) => {
  const [, , w] = c.rect;
  let html = `<div class="px-meter" style="left:0;top:0;width:${w}px">`;
  (b.rows || []).forEach((r, i) => {
    reg(`#${c.id}-m${i}`, PRE);
    if (r.strikeAt) reg(`#${c.id}-ms${i}`, { scaleX: 0 });
    html += `<div id="${c.id}-m${i}" class="px-pre" style="display:flex;flex-direction:column;gap:12px;margin-bottom:22px"><span class="px-ml">${r.strikeAt ? `<span class="px-struck">${esc(r.label)}<span id="${c.id}-ms${i}" class="px-strike"></span></span>` : esc(r.label)}</span><div class="px-mt">`;
    (r.segments || []).forEach((s, k) => { reg(`#${c.id}-sg${i}-${k}`, { scaleX: 0 }); html += `<div id="${c.id}-sg${i}-${k}" class="px-ms h-${hue(s.hue)}" style="width:${(s.width ?? 0.5) * 100}%">${esc(s.text || '')}</div>`; });
    html += '</div></div>';
  });
  html += '</div>';
  (b.rows || []).forEach((r, i) => {
    const t = at(r.at, `${c.id} meter ${i}`, c.t0 + i * 2) - 0.1;
    IN(`#${c.id}-m${i}`, t);
    ev(t, `${c.id} meter "${r.label}"`, { k: 'pop', at: 0.05, i });
    if (r.strikeAt) { const ts = at(r.strikeAt, `${c.id} meter strike`, t + 1); DRAW(`#${c.id}-ms${i}`, ts - 0.05, 0.45); FADE(`#${c.id}-m${i}`, 0.45, ts + 0.55, 0.35); cue(ts - 0.03, 'swish', { x: bx(c, 200), what: `${c.id} meter strike` }); }
    (r.segments || []).forEach((s, k) => { const tg = at(s.at, `${c.id} seg ${k}`, t + 0.5 + k) - 0.1; DRAW(`#${c.id}-sg${i}-${k}`, tg, 0.8); cue(tg + 0.05, 'tick', { i: k + 3, what: `${c.id} segment ${k}` }); });
  });
  return html;
};

BEATS.app = (b, c) => {
  const [, , w, h] = c.rect;
  const nav = b.nav || [];
  const views = b.views || [];
  let cur = b.startView ?? 0;
  // Pre-pass: which view each step happens in, so row tags can be written into the page.
  const rowTags = {};
  {
    let v = cur;
    (b.steps || []).forEach((s, k) => {
      if (s.nav != null && views[s.nav]) v = s.nav;
      if (s.row != null && s.tag) {
        const key = `${v}-${s.row}`;
        if (rowTags[key]) warn(`${c.id}: row ${s.row} of view ${v} gets two tags; only the first is shown`);
        else rowTags[key] = { gid: `${c.id}-v${v}-g${s.row}`, tag: s.tag, k };
      }
    });
  }
  reg(`#${c.id}-ap`, PRE);
  reg(`#${c.id}-z`, { scale: 1 });
  let html = `<div id="${c.id}-z" class="px-zoom"><div id="${c.id}-ap" class="px-app px-card px-pre" style="left:0;top:0;width:${w}px;height:${h}px">
<div class="px-app-bar"><span><i></i><i></i><i></i></span>${esc(BRAND.name)} · ${esc(b.crumb || 'MY WORKSPACE')}</div><div class="px-app-body"><div class="px-app-side">`;
  nav.forEach((n, i) => { reg(`#${c.id}-on${i}`, { opacity: i === cur ? 1 : 0 }); html += `<div id="${c.id}-nv${i}" class="px-nav"><div id="${c.id}-on${i}" class="px-nav-on" style="opacity:${i === cur ? 1 : 0}"></div>${icon(n.icon || 'dot')}<span>${esc(n.text ?? n)}</span></div>`; });
  html += '</div><div class="px-app-pane">';
  views.forEach((v, i) => {
    reg(`#${c.id}-v${i}`, { opacity: i === cur ? 1 : 0, blur: 0, y: 0 });
    html += `<div id="${c.id}-v${i}" class="px-view" style="opacity:${i === cur ? 1 : 0}">${v.title ? `<div class="px-view-title">${v.icon ? `<span style="width:30px;height:30px;color:var(--px-blue)">${icon(v.icon)}</span>` : ''}${rich(v.title)}${v.badge ? tagHtml({ soft: true, hue: 'green', ...v.badge }) : ''}</div>` : ''}`;
    if (v.cards) html += `<div class="px-view-grid">${v.cards.map((cd, k) => `<div id="${c.id}-v${i}-r${k}" class="px-vcard h-${hue(cd.hue)}"><div class="px-k">${icon(cd.icon || 'dot')}${esc(cd.kicker)}</div><div class="px-v">${rich(cd.value)}</div><div id="${c.id}-v${i}-o${k}" class="px-ol" style="border-radius:12px;border-width:2.5px"></div></div>`).join('')}</div>`;
    if (v.rows) html += `<div style="display:flex;flex-direction:column;gap:6px">${v.rows.map(([k, val], r) => {
      const rt = rowTags[`${i}-${r}`];
      if (rt) reg(`#${rt.gid}`, { opacity: 0, scale: 0.85 });
      return `<div id="${c.id}-v${i}-r${r}" class="px-vrow" style="background:${r % 2 ? 'transparent' : 'var(--px-row)'}"><span>${esc(k)}</span><b>${rich(val)}</b><div id="${c.id}-v${i}-o${r}" class="px-ol"></div>${rt ? `<div class="px-vtag">${tagHtml({ soft: true, ...rt.tag }, rt.gid)}</div>` : ''}</div>`;
    }).join('')}</div>`;
    html += '</div>';
  });
  html += `</div></div></div>`;
  reg(`#${c.id}-hn`, PRE);
  html += `<div id="${c.id}-hn" class="px-honesty px-pre">${icon('alert')}${esc(b.honesty || 'Illustration only: your screens may differ')}</div></div>`;
  const t = at(b.at, `${c.id} at`, c.t0) - 0.1;
  IN(`#${c.id}-ap`, t, { d: 0.6 });
  IN(`#${c.id}-hn`, t + 0.7);
  ev(t, `${c.id} app`, { k: 'pop', at: 0.1, i: 1 });
  let outlined = null;
  let zoomed = 1;
  let zoomTarget = null;
  (b.steps || []).forEach((s, k) => {
    const ts = at(s.at, `${c.id} step ${k}`, t + 1 + k) - 0.1;
    const clearOutline = tt => { if (outlined) { FADE(outlined, 0, tt, 0.2); outlined = null; } };
    if (s.nav != null) {
      c.cursor(`#${c.id}-nv${s.nav}`, ts, !c.cursorShown(), 40, 4);
      const tc = ts + 0.6;
      c.click(tc);
      cue(ts + 0.3, 'glide', { what: `${c.id} cursor glide` });
      cue(tc, 'click', { x: 300, what: `${c.id} nav click` });
      clearOutline(tc);
      if (s.nav !== cur) {
        FADE(`#${c.id}-on${cur}`, 0, tc, 0.2); FADE(`#${c.id}-on${s.nav}`, 1, tc, 0.2);
        if (views[s.nav]) { tw(`#${c.id}-v${cur}`, { opacity: 0, blur: 6 }, tc + 0.05, 0.25, 'power1.in'); tw(`#${c.id}-v${s.nav}`, { opacity: 1, blur: 0 }, tc + 0.25, 0.4, 'power2.out'); cur = s.nav; }
      }
      ev(ts, `${c.id} nav ${s.nav}`);
    }
    if (s.row != null) {
      const sel = `#${c.id}-v${cur}-r${s.row}`;
      c.cursor(sel, ts, !c.cursorShown(), 140, 6);
      clearOutline(ts + 0.45);
      outlined = `#${c.id}-v${cur}-o${s.row}`;
      if (!ST.has(outlined)) reg(outlined, { opacity: 0 });
      FADE(outlined, 1, ts + 0.5, 0.22);
      const rt = rowTags[`${cur}-${s.row}`];
      if (s.tag && rt && rt.k === k) { POP(`#${rt.gid}`, ts + 0.7); cue(ts + 0.73, s.tag.hue === 'amber' || s.tag.hue === 'rose' ? 'tick' : 'check', { i: 3, x: 1600, what: `${c.id} row tag` }); }
      ev(ts, `${c.id} row ${s.row}`, { k: 'tick', at: 0.55, i: s.row + 2 });
      cue(ts + 0.3, 'glide', { what: `${c.id} cursor glide` });
    }
    if (s.zoom != null) {
      zoomTarget = `#${c.id}-v${cur}-r${s.zoom}`;
      ops.push({ t: r3(ts), o: ord++, op: 'zoom', sel: `#${c.id}-z`, target: zoomTarget, from: zoomed, scale: s.scale ?? 1.4, d: 0.8 });
      zoomed = s.scale ?? 1.4;
      FADE(`#${c.ch.id}-head`, 0, ts, 0.35); FADE(`#${c.id}-hn`, 0, ts, 0.3);
      ev(ts, `${c.id} push in`, { k: 'whoosh', at: 0.72 });
    }
    if (s.unzoom && zoomTarget) {
      // Same origin as the push-in, or the page would jump.
      ops.push({ t: r3(ts), o: ord++, op: 'zoom', sel: `#${c.id}-z`, target: zoomTarget, from: zoomed, scale: 1, d: 0.7 });
      zoomed = 1;
      FADE(`#${c.ch.id}-head`, 1, ts + 0.3, 0.35); FADE(`#${c.id}-hn`, 1, ts + 0.3, 0.3);
      ev(ts, `${c.id} push out`, { k: 'out', at: 0.02 });
    }
  });
  if (zoomed !== 1) warn(`${c.id}: the app is still pushed in when the beat ends; add an "unzoom" step`);
  return html;
};

// v5 opener: big glass cards with a glowing cyan icon ring, a title and a line; one per spoken topic.
// { "type": "rings", "items": [{ "title", "desc", "icon", "at" }] } (one rings beat per chapter).
BEATS.rings = (b, c) => {
  const items = b.items || [];
  if (!items.length) warn(`${c.id}: a rings beat needs items`);
  // The cards grow with their text (min 340 px, all the same height) so a wrapped title or line never spills past
  // the border (Day 03 of the 7-Day Deal Cycle shipped with that; px5-qa-layout now flags it as "spill").
  const css = '<style>.ov-row{position:absolute;left:0;right:0;top:0;display:flex;align-items:stretch;gap:60px}'
    + '.ov-card{flex:1;min-width:0;min-height:340px;box-sizing:border-box;padding:46px 44px;border-radius:24px;background:rgba(0,56,119,.5);'
    + 'border:1.5px solid rgba(0,176,243,.35);box-shadow:0 18px 40px rgba(0,8,30,.35)}'
    + '.ov-ring{width:116px;height:116px;border-radius:50%;display:grid;place-items:center;color:#00B0F3;'
    + 'box-shadow:inset 0 0 0 4px #00B0F3,0 0 26px rgba(0,176,243,.45);background:rgba(0,29,67,.6)}'
    + '.ov-ring .px-svg{width:58px;height:58px}'
    + '.ov-t{margin-top:34px;font:600 54px/1.05 "Outfit",sans-serif;font-family:"Outfit",sans-serif;color:#F8FCFF;letter-spacing:-.01em}'
    + '.ov-d{margin-top:14px;font:400 30px/1.3 "Inter",sans-serif;font-family:"Inter",sans-serif;color:#B8D0E8}</style>';
  const ent = t => esc(t).replace(/'/g, '&#8217;');
  const html = css + '<div class="ov-row">' + items.map((it, i) => `<div class="ov-card px-pre" id="ov${i}"><div class="ov-ring">{{icon:${it.icon || 'dot'}}}</div>`
    + `<div class="ov-t">${ent(it.title)}</div><div class="ov-d">${ent(it.desc || '')}</div></div>`).join('') + '</div>';
  return BEATS.html({ ...b, html, steps: items.map((it, i) => ({ sel: `#ov${i}`, do: 'in', at: it.at })) }, c);
};
BEATS.html = (b, c) => {
  (b.steps || []).forEach((s, k) => {
    const sel = `#${c.id} ${s.sel}`;
    const t = at(s.at, `${c.id} step ${k}`, c.t0 + k) - 0.1;
    if (!ST.has(sel)) reg(sel, s.do === 'in' ? PRE : {});
    if (s.do === 'in') IN(sel, t);
    else if (s.do === 'out') OUT(sel, t);
    else if (s.do === 'dim') FADE(sel, s.to ?? 0.4, t);
    else if (s.do === 'lit') FADE(sel, 1, t);
    else if (s.do === 'draw') { if (st(sel).scaleX === undefined) reg(sel, { scaleX: 0 }); DRAW(sel, t, s.d ?? 0.45); }
    ev(t, `${c.id} ${s.do} ${s.sel}`, s.do === 'in' ? { k: 'pop', at: 0.05, i: k } : s.do === 'out' ? { k: 'out' } : s.do === 'draw' ? { k: 'tick', at: 0.1, i: k } : null);
  });
  // {{icon:name}} in the markup becomes the kit's icon SVG
  return (b.html || '').replace(/\{\{icon:([\w-]+)\}\}/g, (_, n) => icon(n));
};

// ------------------------------------------------------------------ chapters: content
let usesCursor = false;
function chapterHead(ch) {
  const k = ch.kicker ? `<div id="${ch.id}-k" class="px-kicker px-pre">${esc(ch.kicker)}</div>` : '';
  const h1 = ch.headline ? `<h1 class="px-h1">${typeHtml(ch.headline, `${ch.id}-w`)}</h1>` : '';
  const sub = ch.subtitle ? `<div id="${ch.id}-s" class="px-sub px-pre">${rich(ch.subtitle)}</div>` : '';
  if (k) reg(`#${ch.id}-k`, PRE);
  if (sub) reg(`#${ch.id}-s`, PRE);
  reg(`#${ch.id}-head`, {});
  const step = TUT ? stepOf(ch) : 0;
  if (step && ch.kicker) // tutorial: a step badge beside the headline replaces the kicker
    return `<div id="${ch.id}-head" class="px-head tut"><div id="${ch.id}-k" class="px-stepnum px-pre">${String(step).padStart(2, '0')}</div><div class="px-headtx">${h1}${sub}</div></div>`;
  return `<div id="${ch.id}-head" class="px-head">${k}${h1}${sub}</div>`;
}
function headOps(ch) {
  const badge = TUT && stepOf(ch) && ch.headline; // the step badge rises with its headline, not before it
  if (ch.kicker && !badge) IN(`#${ch.id}-k`, ch.kickerT, { d: 0.4 });
  let tEnd = ch.kickerT + 0.4;
  if (ch.headline) {
    const th = at(ch.headlineAt, `${ch.id}.headlineAt`, null);
    const t = th != null ? th - 0.05 : Math.max(ch.kickerT + 0.6, ch.v0 + 0.5);
    if (badge && ch.kicker) IN(`#${ch.id}-k`, t - 0.1, { d: 0.45 });
    tEnd = typeOps(ch.headline, `${ch.id}-w`, t);
    ev(t, `${ch.id} headline "${ch.headline.replace(/\*/g, '')}"`, { k: 'rise', at: 0.04, x: 500 });
  }
  if (ch.subtitle) { const ts = at(ch.subtitleAt, `${ch.id}.subtitleAt`, tEnd + 0.25); IN(`#${ch.id}-s`, ts); tEnd = ts + 0.45; }
  return tEnd;
}
function compileBeats(ch, beats, t0) {
  let html = '';
  const live = [];
  let cursorShown = false;
  const ctxBase = {
    ch,
    cursor(target, t, first, dx = 30, dy = 8) {
      usesCursor = true;
      ch.usesCursor = true;
      const cur = `#${ch.id}-cur`;
      if (!ST.has(cur)) reg(cur, { opacity: 0, scale: 1 });
      if (first || !cursorShown) {
        ops.push({ t: r3(t - 0.3), o: ord++, op: 'cursor', cur, target, d: 0, jump: true, dx: dx + 120, dy: dy + 90 });
        FADE(cur, 1, t - 0.3, 0.25);
        cursorShown = true;
      }
      ops.push({ t: r3(t), o: ord++, op: 'cursor', cur, target, d: 0.6, dx, dy });
    },
    cursorShown: () => cursorShown,
    click(t) { const cur = `#${ch.id}-cur`; tw(cur, { scale: 0.86 }, t, 0.1, 'power2.out'); tw(cur, { scale: 1 }, t + 0.1, 0.16, 'power2.out'); },
  };
  beats.forEach((b, j) => {
    const id = `${ch.id}-b${j + 1}`;
    if (!BEATS[b.type]) die(`${id}: unknown beat type "${b.type}" (use ${Object.keys(BEATS).join(', ')})`);
    const rect = area(b, b.type === 'callout' ? 'bottom' : b.type === 'modal' ? [340, 40, 1000, 490] : 'full');
    const bt = at(b.at ?? (b.items && b.items[0] && b.items[0].at) ?? (b.charts && b.charts[0] && b.charts[0].at) ?? (b.rows && b.rows[0] && b.rows[0].at), `${id} start`, t0 + 0.5);
    // Clear the stage before this beat if asked.
    if (b.clear) {
      const tc = (at(b.clear === true ? null : b.clear, `${id} clear`, null) ?? bt) - 0.55;
      live.splice(0).forEach((l, k) => OUT(l.sel, tc + k * 0.04));
      // the cursor belongs to the beats just cleared: hide it with them; the next beat that uses it jumps it back in
      if (cursorShown) { FADE(`#${ch.id}-cur`, 0, tc, 0.25); cursorShown = false; }
      ev(tc, `${id} clears the stage`, { k: 'out', at: 0.02 });
    }
    for (const l of live) {
      const [x, y, w, h] = l.rect, [X, Y, Wd, H] = rect;
      if (x < X + Wd && X < x + w && y < Y + H && Y < y + h && b.type !== 'modal' && !b.over) warn(`${id} (${b.type}) overlaps ${l.id} (${l.type}) that is still on stage; add "clear": true or a different "area"`);
    }
    reg(`#${id}`, {});
    const ctx = {
      ...ctxBase, id, rect, t0: bt,
      dimOthers(t, on) { live.forEach(l => tw(l.sel, on ? { opacity: 0.35, blur: 3 } : { opacity: 1, blur: 0 }, t, 0.35, 'power1.inOut')); },
    };
    const inner = BEATS[b.type](b, ctx);
    html += `<div id="${id}" class="px-beat" style="${box(rect)}">${inner}</div>`;
    if (b.type !== 'modal') live.push({ id, sel: `#${id}`, rect, type: b.type });
    else live.push({ id, sel: `#${id}`, rect: [0, 0, 0, 0], type: b.type });
  });
  return html;
}

function exitAll(ch, sels) {
  if (ch.exitAt == null) return;
  sels.filter(s => !ST.has(s) || st(s).opacity > 0).forEach((s, k) => { if (!ST.has(s)) reg(s, {}); OUT(s, ch.exitAt + k * 0.05); });
  // No effect on the chapter clear itself: the bed's air swell carries the pause into the next chapter.
  ev(ch.exitAt, `${ch.id} clears`);
}

function lessonChapter(ch) {
  scopeT = Math.max(0, ch.v0 - 0.3); scopeLabel = `${ch.id} start`;
  const head = chapterHead(ch);
  const tHead = headOps(ch);
  const stage = compileBeats(ch, ch.beats || [], tHead);
  const cursor = ch.usesCursor ? `<div id="${ch.id}-cur" class="px-cursor">${CURSOR_SVG}</div>` : '';
  const beatSels = (ch.beats || []).map((_, j) => `#${ch.id}-b${j + 1}`);
  exitAll(ch, [`#${ch.id}-head`, ...beatSels, ...(ch.usesCursor ? [`#${ch.id}-cur`] : [])]);
  return `${head}<div id="${ch.id}-stage" class="px-stage">${stage}</div>${cursor}`;
}

function heroChapter(ch) {
  scopeT = Math.max(0, ch.v0 - 0.3); scopeLabel = `${ch.id} start`;
  const img = ch.image ? resolve(project, ch.image) : null;
  if (img && !existsSync(img)) warn(`${ch.id}: image ${ch.image} not found`);
  const hasImg = !!ch.image;
  const titleT = at(ch.titleAt, `${ch.id}.titleAt`, ch.v0 + 0.4) - 0.05;
  const wipeT = hasImg ? r3(at(ch.wipeAt, `${ch.id}.wipeAt`, Math.max(0.6, titleT - 0.7))) : 0;
  let html = '';
  const device = TUT && hasImg; // tutorial: the screen sits in a laptop, centred first, then beside the title
  const DX = -430;
  if (device) {
    reg(`#${ch.id}-panel`, PRE);
    html += `<div id="${ch.id}-panel" class="px-hero-glow tut px-pre"></div>`;
    reg(`#${ch.id}-img`, { opacity: 0, x: DX, y: 40, scale: 1.12, blur: 0 });
    html += `<div id="${ch.id}-img" class="px-device px-pre" style="transform:translate(${DX}px,40px) scale(1.12)"><div class="px-device-screen"><img src="${esc(ch.image)}" alt=""></div><div class="px-device-base"></div>${ch.imageNote ? `<div class="px-device-note">${esc(ch.imageNote)}</div>` : ''}</div>`;
  } else if (hasImg) {
    reg(`#${ch.id}-img`, { opacity: 0, x: 0, blur: 0, y: 0 });
    html += `<div id="${ch.id}-img" class="px-hero-img px-pre"><img src="${esc(ch.image)}" alt=""></div>`;
    reg(`#${ch.id}-panel`, { x: -920 });
    html += `<div id="${ch.id}-panel" class="px-hero-panel" style="transform:translateX(-920px)"></div>`;
  } else {
    reg(`#${ch.id}-panel`, PRE);
    html += `<div id="${ch.id}-panel" class="px-hero-glow px-pre"></div>`;
  }
  reg(`#${ch.id}-cr`, PRE);
  const pillars = ch.pillars || [];
  let ph = '';
  if (pillars.length) {
    const gap = 250;
    pillars.forEach((p, i) => {
      reg(`#${ch.id}-pl${i}`, PRE);
      ph += `<div id="${ch.id}-pl${i}" class="px-pillar px-pre" style="left:${i * gap}px"><div class="px-tile">${icon(p.icon || 'dot')}</div><span>${esc(p.label)}</span></div>`;
      if (i > 0) { reg(`#${ch.id}-pk${i}`, { scaleX: 0 }); ph += `<div id="${ch.id}-pk${i}" class="px-pillar-link" style="left:${(i - 1) * gap + 122}px;width:${gap - 104}px;transform:scaleX(0)"></div>`; }
    });
  }
  const subs = Array.isArray(ch.subtitle) ? ch.subtitle : ch.subtitle ? [{ text: ch.subtitle }] : [];
  subs.forEach((s, i) => reg(`#${ch.id}-su${i}`, PRE));
  if (ch.meta) reg(`#${ch.id}-mt`, PRE);
  html += `<div id="${ch.id}-tx" class="px-hero-text"><div id="${ch.id}-cr" class="px-crumb on-navy px-pre"><span class="px-crumb-bar"></span>${crumbInner()}</div>
<h1 class="px-hero-title">${typeHtml(ch.title || '', `${ch.id}-w`)}</h1>
${subs.length ? `<div class="px-hero-sub">${subs.map((s, i) => `<span id="${ch.id}-su${i}" class="px-pre" style="display:inline-block">${esc(s.text ?? s)}&nbsp;</span>`).join('')}</div>` : ''}
${pillars.length ? `<div class="px-pillars">${ph}</div>` : ''}
${ch.meta ? `<div id="${ch.id}-mt" class="px-hero-meta px-pre">${esc(ch.meta.text ?? ch.meta)}</div>` : ''}</div>`;
  // Chips and a card float over the photo.
  const chips = ch.imageChips || [];
  chips.forEach((cp, i) => {
    reg(`#${ch.id}-ic${i}`, PRE);
    html += `<div id="${ch.id}-ic${i}" class="px-chip px-card px-onphoto px-pre" style="left:${cp.x ?? 1100}px;top:${cp.y ?? 300 + i * 90}px;z-index:4"><div class="px-tile h-${hue(cp.hue)}">${icon(cp.icon || 'dot')}</div>${rich(cp.text)}</div>`;
  });
  const card = ch.imageCard;
  if (card) {
    reg(`#${ch.id}-icd`, { ...PRE, blur: 12 });
    html += `<div id="${ch.id}-icd" class="px-gcard px-card px-onphoto px-pre" style="left:${card.x ?? 1080}px;top:${card.y ?? 500}px;width:${card.w ?? 700}px;z-index:5"><div class="px-k blue">${esc(card.kicker)}</div><div style="margin-top:14px;display:flex;flex-direction:column;gap:12px">${(card.items || []).map((it, i) => { reg(`#${ch.id}-ici${i}`, PRE); return `<div id="${ch.id}-ici${i}" class="px-pre" style="display:flex;align-items:center;gap:16px;font:600 34px/1.1 var(--px-display);color:var(--px-ink)"><div class="px-tile h-${hue(it.hue)}" style="width:48px;height:48px;border-radius:10px">${icon(it.icon || 'dot')}</div>${rich(it.text)}</div>`; }).join('')}</div></div>`;
  }
  // ops
  if (device) {
    const after = COVER ? 0.3 : 0; // let the cover's dissolve finish first
    IN(`#${ch.id}-panel`, ch.v0 + 0.05, { d: 0.8 });
    tw(`#${ch.id}-img`, { opacity: 1, y: 0 }, ch.v0 + 0.15 + after, 0.8, 'power2.out');
    tw(`#${ch.id}-img`, { x: 0, scale: 1 }, wipeT, 0.85, 'power3.inOut');
    ev(wipeT, `${ch.id} screen moves beside the title`, { k: 'wipe', at: 0.3, x: 1300 });
  } else if (hasImg) {
    tw(`#${ch.id}-img`, { opacity: 1 }, 0, 0.6, 'power1.out');
    tw(`#${ch.id}-panel`, { x: 0 }, wipeT, 0.6, 'power3.inOut');
    tw(`#${ch.id}-img`, { x: 460 }, wipeT, 0.7, 'power3.inOut');
    ev(wipeT, `${ch.id} navy panel wipes in`, { k: 'wipe', at: 0.3, x: 500 });
  } else IN(`#${ch.id}-panel`, 0.1, { d: 0.8 });
  const chipT = chips.map((cp, i) => at(cp.at, `${ch.id} image chip ${i}`, i * 0.3 + 0.3) - 0.1);
  chipT.forEach((t, i) => {
    IN(`#${ch.id}-ic${i}`, Math.max(0.3, t));
    cue(Math.max(0.3, t) + 0.05, 'pop', { i: i + 2, x: (chips[i].x ?? 1100) + 120, what: `${ch.id} photo chip ${i}` });
    const before = t < wipeT;
    if (before && hasImg) OUT(`#${ch.id}-ic${i}`, wipeT - 0.05, { d: 0.35 });
  });
  IN(`#${ch.id}-cr`, Math.max(0.3, (hasImg ? wipeT + 0.35 : titleT - 0.5)));
  let tEnd = typeOps(ch.title || '', `${ch.id}-w`, Math.max(titleT, hasImg ? wipeT + 0.4 : 0.4), 0.16);
  ev(titleT, `${ch.id} title`, { k: 'rise', at: 0.04, x: 500 });
  subs.forEach((s, i) => { const t = at(s.at, `${ch.id} subtitle ${i}`, tEnd + 0.3 + i * 0.6) - 0.1; IN(`#${ch.id}-su${i}`, t); tEnd = Math.max(tEnd, t + 0.4); });
  const pBase = tEnd;
  pillars.forEach((p, i) => {
    const t = at(p.at, `${ch.id} pillar ${i}`, pBase + 0.4 + i * 0.6) - 0.1;
    IN(`#${ch.id}-pl${i}`, t);
    if (i > 0) DRAW(`#${ch.id}-pk${i}`, t - 0.2, 0.45);
    ev(t, `${ch.id} pillar ${p.label}`, { k: 'pop', at: 0.05, i, x: 180 + i * 250 });
    tEnd = Math.max(tEnd, t + 0.4);
  });
  if (ch.meta) { const tm = at(ch.meta.at, `${ch.id} meta`, tEnd + 0.6) - 0.1; IN(`#${ch.id}-mt`, tm); cue(tm + 0.08, 'tick', { i: 1, x: 400, what: `${ch.id} meta` }); }
  if (card) {
    const t = at(card.at, `${ch.id} image card`, tEnd + 1) - 0.1;
    IN(`#${ch.id}-icd`, t, { d: 0.6 });
    (card.items || []).forEach((it, i) => { const tc = at(it.at, `${ch.id} image card item ${i}`, t + 0.5 + i * 0.7) - 0.1; IN(`#${ch.id}-ici${i}`, tc); cue(tc + 0.05, 'pop', { i: i + 1, x: (card.x ?? 1080) + 200, what: `${ch.id} photo card item ${i}` }); });
    ev(t, `${ch.id} card over photo`, { k: 'pop', at: 0.08, i: 0, x: (card.x ?? 1080) + 300 });
  }
  const sels = [`#${ch.id}-tx`, ...chips.map((_, i) => `#${ch.id}-ic${i}`).filter((_, i) => !(chipT[i] < wipeT && hasImg)), ...(card ? [`#${ch.id}-icd`] : []), ...(hasImg ? [`#${ch.id}-img`] : [`#${ch.id}-panel`]), ...(device ? [`#${ch.id}-panel`] : [])];
  exitAll(ch, sels);
  return html;
}

function illusSvg(id, labels, drawn = false) {
  const pts = [[100, 560], [240, 420], [330, 150]];
  const hid = drawn ? '1' : '0';
  const lab = (labels || ['Learn', 'Prepare', 'Progress']).slice(0, 3);
  let s = `<svg viewBox="0 0 540 630" aria-hidden="true"><defs><radialGradient id="${id}-gl" cx="62%" cy="30%" r="70%"><stop offset="0" stop-color="#1D6DE8" stop-opacity=".55"/><stop offset="1" stop-color="#04213D" stop-opacity="0"/></radialGradient><filter id="${id}-bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect x="0" y="0" width="540" height="630" rx="26" fill="#062A4E"/><rect x="0" y="0" width="540" height="630" rx="26" fill="url(#${id}-gl)"/>
<path d="M0 470 120 330 210 405 330 215 425 330 540 250V630H0z" fill="#0A3767"/><path d="M0 565 140 432 262 505 402 380 540 470V630H0z" fill="#0D4685" opacity=".9"/><path d="M330 215 352 245 318 268 300 262z" fill="#3E78C0" opacity=".45"/>
<path d="M100 560C160 540 270 520 240 420S350 300 330 150" fill="none" stroke="#4EB4FF" stroke-width="22" opacity=".35" filter="url(#${id}-bl)"/>
<path id="${id}-path" d="M100 560C160 540 270 520 240 420S350 300 330 150" fill="none" stroke="#2C8AFD" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${drawn ? 0 : 1}"/>
<g id="${id}-flag" opacity="${hid}"><path d="M330 150V66" stroke="#DCE8F7" stroke-width="3"/><path d="M331 68h46l-11 15 11 15h-46z" fill="#2C8AFD"/></g>`;
  pts.forEach(([x, y], i) => { s += `<g id="${id}-nd${i}" opacity="${hid}"><circle cx="${x}" cy="${y}" r="22" fill="#4EB4FF" opacity=".25"/><circle cx="${x}" cy="${y}" r="14" fill="#04213D" stroke="#DCE8F7" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6" fill="#4EB4FF"/></g>`; });
  s += '</svg>';
  s += pts.map(([x, y], i) => `<div id="${id}-lb${i}" class="px-ilabel" style="left:${x + 34}px;top:${y}px;opacity:${hid}">${esc(String(lab[i] || '').toUpperCase())}</div>`).join('');
  return s;
}
function illusOps(id, t) {
  reg(`#${id}`, { opacity: 0, y: 24, blur: 8 });
  reg(`#${id}-path`, { strokeDashoffset: 1 }); reg(`#${id}-flag`, { opacity: 0 });
  IN(`#${id}`, t, { d: 0.7 });
  tw(`#${id}-path`, { strokeDashoffset: 0 }, t + 0.3, 1.5, 'power2.inOut');
  [0, 1, 2].forEach(i => { reg(`#${id}-nd${i}`, { opacity: 0 }); reg(`#${id}-lb${i}`, { opacity: 0 }); FADE(`#${id}-nd${i}`, 1, t + 0.35 + i * 0.6, 0.3); FADE(`#${id}-lb${i}`, 1, t + 0.5 + i * 0.6, 0.3); cue(t + 0.4 + i * 0.6, 'tick', { i: i + 2, x: 1350 + i * 120, g: -2, what: `${id} path node ${i}` }); });
  FADE(`#${id}-flag`, 1, t + 1.7, 0.4);
}

function statementChapter(ch) { return lessonChapter(ch); }

function outroChapter(ch) {
  scopeT = Math.max(0, ch.v0 - 0.3); scopeLabel = `${ch.id} start`;
  const lines = Array.isArray(ch.title) ? ch.title : [ch.title || 'You are ready to', 'take the next step.'];
  reg(`#${ch.id}-cr`, PRE);
  let html = `<div class="px-hero-text" style="left:120px;top:110px;width:1100px"><div id="${ch.id}-cr" class="px-crumb on-navy px-pre" style="margin-bottom:46px"><span class="px-crumb-bar"></span>${crumbInner()}</div>
<h1 id="${ch.id}-ti" class="px-outro-title"><span>${typeHtml(lines[0], `${ch.id}-wa`)}</span><span class="px-l2">${typeHtml(lines[1] || '', `${ch.id}-wb`)}</span></h1></div>`;
  reg(`#${ch.id}-ti`, {});
  const rows = ch.checklist || [];
  const summary = TUT && rows.length;
  if (summary) reg(`#${ch.id}-sl`, PRE);
  html += `<div id="${ch.id}-rows" class="px-orows">${summary ? `<div id="${ch.id}-sl" class="px-osum px-pre">${esc(ch.summaryLabel || 'Lesson summary')}</div>` : ''}${rows.map((r, i) => { reg(`#${ch.id}-or${i}`, PRE); reg(`#${ch.id}-oc${i}`, { opacity: 0, scale: 0.4 }); return `<div id="${ch.id}-or${i}" class="px-orow px-pre"><div class="px-oring"><div id="${ch.id}-oc${i}" class="px-ocheck" style="opacity:0">${icon('check')}</div></div>${esc(r.text)}</div>`; }).join('')}</div>`;
  reg(`#${ch.id}-rows`, {});
  const act = ch.action;
  if (act) {
    reg(`#${ch.id}-ac`, PRE);
    html += `<div id="${ch.id}-ac" class="px-action px-pre" style="top:430px"><div class="px-k">${esc(act.kicker || 'YOUR ACTION NOW')}</div><div class="px-t">${rich(act.title)}</div>${act.line ? `<div class="px-l">${esc(act.line)}</div>` : ''}${act.tag ? `<div id="${ch.id}-at" class="px-atag px-pre">${tagHtml({ soft: true, hue: 'amber', icon: 'flag', ...act.tag })}</div>` : ''}</div>`;
    if (act.tag) reg(`#${ch.id}-at`, { opacity: 0, scale: 0.9 });
  }
  if (ch.next) { reg(`#${ch.id}-nx`, PRE); html += `<div id="${ch.id}-nx" class="px-next px-pre" style="left:120px;top:${act ? 640 : 430 + rows.length * 84 + 20 + (summary ? 52 : 0)}px"><i>${icon('arrow')}</i>${esc(ch.next.text)}</div>`; }
  const illId = `${ch.id}-il`;
  const up = TUT ? ch.upNext : null;
  if (up) {
    reg(`#${illId}`, { ...PRE, y: 24 });
    html += `<div id="${illId}" class="px-upnext px-pre"><div class="px-k">${esc(up.kicker || 'Up next')}</div><div class="px-upl">${esc(up.lesson || '')}</div><div class="px-t">${rich(up.title || '')}</div>${up.line ? `<div class="px-l">${esc(up.line)}</div>` : ''}<div class="px-upgo">${icon('arrow')}<span>${esc(up.cta || 'Continue to the next lesson')}</span></div></div>`;
  } else html += `<div id="${illId}" class="px-illus px-pre">${illusSvg(illId, ch.illustration && ch.illustration.labels)}</div>`;
  const cl = ch.closing;
  if (cl) {
    reg(`#${ch.id}-cl`, {});
    html += `<div id="${ch.id}-cl" class="px-closing"><div class="px-c1">${typeHtml(cl.lines[0], `${ch.id}-ca`)}</div><div class="px-c2">${typeHtml(cl.lines[1] || '', `${ch.id}-cb`)}</div></div>`;
  }
  // ops
  IN(`#${ch.id}-cr`, ch.kickerT);
  const tt = at(ch.titleAt, `${ch.id}.titleAt`, ch.kickerT + 0.4) - 0.05;
  let te = typeOps(lines[0], `${ch.id}-wa`, tt, 0.15);
  te = typeOps(lines[1] || '', `${ch.id}-wb`, te - 0.2, 0.15);
  ev(tt, `${ch.id} outro title`, { k: 'rise', at: 0.04, x: 500 });
  if (up) {
    const tu = at(up.at, `${ch.id} up next`, tt + 0.6) - 0.1;
    IN(`#${illId}`, tu, { d: 0.6 });
    ev(tu, `${ch.id} up next card`, { k: 'pop', at: 0.08, i: 4, x: 1500 });
  } else illusOps(illId, at(ch.illustration && ch.illustration.at, `${ch.id} illustration`, tt + 0.6));
  const rowT = rows.map((r, i) => at(r.at, `${ch.id} check row ${i}`, te + 0.5 + i * 0.5) - 0.1);
  if (summary) IN(`#${ch.id}-sl`, rowT[0] - 0.25);
  rowT.forEach((t, i) => IN(`#${ch.id}-or${i}`, t));
  rows.forEach((r, i) => { const tk = at(r.tickAt, `${ch.id} tick ${i}`, null); if (tk != null) { POP(`#${ch.id}-oc${i}`, tk); ev(tk, `${ch.id} tick ${i}`, { k: 'check', at: 0.03, i, x: 300 }); } });
  let gone = [];
  if (act) {
    const ta = at(act.at, `${ch.id} action`, (rowT[rowT.length - 1] ?? te) + 3) - 0.1;
    rows.forEach((_, i) => OUT(`#${ch.id}-or${i}`, ta - 0.5 + i * 0.04));
    IN(`#${ch.id}-ac`, ta + 0.1, { d: 0.55 });
    if (act.tag) POP(`#${ch.id}-at`, at(act.tag.at, `${ch.id} action tag`, ta + 0.8) - 0.1);
    ev(ta, `${ch.id} action card`, { k: 'pop', at: 0.2, i: 2, x: 600 });
  }
  if (ch.next) { const tn = at(ch.next.at, `${ch.id} next`, null) ?? (rowT[rowT.length - 1] ?? te) + 4; IN(`#${ch.id}-nx`, tn - 0.1); ev(tn, `${ch.id} next button`, { k: 'pop', at: -0.05, i: 4, x: 400 }); }
  if (cl) {
    const tc = at(cl.at, `${ch.id} closing`, null);
    if (tc == null) warn(`${ch.id}: closing needs "at"`);
    else {
      gone = [`#${ch.id}-ti`, ...(summary && !act ? [`#${ch.id}-sl`] : []), ...(act ? [`#${ch.id}-ac`] : rows.map((_, i) => `#${ch.id}-or${i}`)), ...(ch.next ? [`#${ch.id}-nx`] : [])];
      gone.forEach((s, k) => { if (!ST.has(s)) reg(s, {}); OUT(s, tc - 0.75 + k * 0.05); });
      const t2 = typeOps(cl.lines[0], `${ch.id}-ca`, tc - 0.05, 0.1);
      const tb = at(cl.lines2At, `${ch.id} closing line 2`, t2 + 0.6);
      typeOps(cl.lines[1] || '', `${ch.id}-cb`, tb - 0.05, 0.13);
      ev(tc, `${ch.id} closing statement`);
    }
  }
  const remain = [`#${ch.id}-cr`, `#${illId}`];
  if (!cl) remain.unshift(`#${ch.id}-ti`, ...(summary && !act ? [`#${ch.id}-sl`] : []), ...(act ? [`#${ch.id}-ac`] : rows.map((_, i) => `#${ch.id}-or${i}`)), ...(ch.next ? [`#${ch.id}-nx`] : []));
  if (cl) remain.unshift(`#${ch.id}-cl`);
  exitAll(ch, remain);
  return html;
}

function endChapter(ch) {
  const illId = `${ch.id}-il`;
  reg(`#${ch.id}-wm`, { opacity: 0, scale: 0.97, blur: 12, y: 0 }); reg(`#${ch.id}-es`, PRE); reg(`#${ch.id}-en`, PRE);
  const html = `${TUT ? '' : `<div class="px-illus" style="opacity:.22">${illusSvg(illId, ch.illustration && ch.illustration.labels, true)}</div>`}
<div class="px-end"><div id="${ch.id}-wm" class="px-wordmark${LOGO ? ' withlogo' : ''} px-pre">${LOGO ? `<img src="${esc(LOGO)}" alt=""><span>${esc(ch.wordmark || BRAND.display || BRAND.name)}</span>` : esc(ch.wordmark || BRAND.name)}</div>${ch.sub ? `<div id="${ch.id}-es" class="px-end-sub px-pre">${esc(ch.sub)}</div>` : ''}${ch.next ? `<div id="${ch.id}-en" class="px-next big px-pre"><i>${icon('arrow')}</i>${esc(ch.next)}</div>` : ''}</div>`;
  tw(`#${ch.id}-wm`, { opacity: 1, scale: 1, blur: 0 }, ch.kickerT + 0.1, 0.7, 'power2.out');
  if (ch.sub) IN(`#${ch.id}-es`, ch.kickerT + 0.55);
  if (ch.next) IN(`#${ch.id}-en`, ch.kickerT + 0.95);
  ev(ch.kickerT, `${ch.id} end card`, { k: 'resolve', at: 0.15 });
  return html;
}

let chaptersHtml = '';
for (const ch of chapters) {
  let inner;
  if (ch.type === 'hero') inner = heroChapter(ch);
  else if (ch.type === 'outro') inner = outroChapter(ch);
  else if (ch.type === 'endcard') inner = endChapter(ch);
  else inner = ch.type === 'statement' ? statementChapter(ch) : lessonChapter(ch);
  const dur = r3((ch.exitEnd ?? D) - ch.start);
  chaptersHtml += `<div id="${ch.id}" class="clip px-chapter${ch.dark ? ' px-dark' : ''}${PAL && ch.type === 'hero' ? ' px-hook' : ''}" data-start="${ch.start}" data-duration="${dur}" data-track-index="2">\n${inner}\n</div>\n`;
}
void usesCursor;

// ------------------------------------------------------------------ cover still and brand lockup (tutorial)
let coverHtml = '';
let COVER_CLEAR = null; // when a live cover dissolves (captions before it sit at cover.capTop)
if (COVER) {
  // A thumbnail-style still: nothing moves for LEAD seconds, then it dissolves into the hero.
  const C = COVER;
  reg('#px-cover', { opacity: 1 });
  const feats = (C.features || []).map(f2 => `<div class="px-cv-feat"><i>${icon(f2.icon || 'dot')}</i><div><b>${esc(f2.title)}</b><span>${esc(f2.line || '')}</span></div></div>`).join('<div class="px-cv-div"></div>');
  const HOLD = Number(C.hold ?? 5);
  const first = chapters[0];
  // A plain live still (no card, no marks) holds until the first chapter's phrase, then dissolves into it.
  // (a drawn cover with a title behaves the same: a temporary stand-in until the client's still arrives)
  const PLAIN = LIVE && (C.still || C.title) && !C.card && !(C.marks && C.marks.length);
  const plainTx = PLAIN ? r3(first.v0 - (C.fadeLead ?? 0.45)) : null;
  const coverEnd = PLAIN ? r3(Math.max(first.kickerT, plainTx + 0.6)) : LIVE ? r3(first.kickerT) : r3(LEAD + 0.75);
  if (PLAIN) {
    reg('#px-cover', { opacity: 1 });
    FADE('#px-cover', 0, plainTx, 0.4);
    COVER_CLEAR = plainTx;
    ev(plainTx, 'cover dissolves into the first chapter');
  }
  let cardHtml = '';
  // cover.marks (with a cover.still image): rows of the picture light up on their words, each with a label.
  let marksHtml = '';
  if (LIVE && C.still && C.marks && C.marks.length) {
    scopeT = 0; scopeLabel = 'cover';
    const tc = Math.max(HOLD + 0.05, (at(C.at, 'cover comes alive', HOLD + 0.2) ?? HOLD + 0.2) - 0.1);
    if (C.glow) {
      const [gx, gy, gw, gh] = C.glow;
      reg('#px-cvglow', { opacity: 0 });
      marksHtml += `<div id="px-cvglow" class="px-cv-glow" style="left:${gx}px;top:${gy}px;width:${gw}px;height:${gh}px;opacity:0"></div>`;
      FADE('#px-cvglow', 1, tc, 0.7);
      ev(tc, 'cover comes alive: the strategy panel glows', { k: 'rise', at: 0.05, i: 0, x: gx + gw / 2 });
    }
    let last = tc, prevSel = null;
    C.marks.forEach((m, i) => {
      const t = Math.max(tc + 0.3 + i * 0.35, at(m.at, `cover mark ${i}`, tc + 0.5 + i * 0.7) - 0.1);
      const [bx0, by0, bw0, bh0] = m.box;
      if (m.text) {
        const [tx0, ty0, tw0, th0] = m.text;
        reg(`#px-cvl${i}`, { opacity: 0, x: -8 });
        marksHtml += `<div id="px-cvl${i}" class="px-cv-label" style="left:${tx0}px;top:${ty0}px;width:${tw0}px;height:${th0}px;opacity:0;transform:translateX(-8px)"><span>${esc(m.label || '')}</span></div>`;
        tw(`#px-cvl${i}`, { opacity: 1, x: 0 }, t + 0.08, 0.45, 'power2.out');
      }
      // the highlight sits over the label so the tint covers both
      reg(`#px-cvm${i}`, { opacity: 0 });
      marksHtml += `<div id="px-cvm${i}" class="px-cv-mark" style="left:${bx0}px;top:${by0}px;width:${bw0}px;height:${bh0}px;opacity:0"></div>`;
      if (m.ring) {
        const [cx, cy, rr] = m.ring;
        reg(`#px-cvr${i}`, { opacity: 0, scale: 0.85 });
        marksHtml += `<div id="px-cvr${i}" class="px-cv-ring" style="left:${cx - rr}px;top:${cy - rr}px;width:${rr * 2}px;height:${rr * 2}px;opacity:0;transform:scale(.85)"></div>`;
        tw(`#px-cvr${i}`, { opacity: 0.9, scale: 1 }, t, 0.2, 'power1.out');
        tw(`#px-cvr${i}`, { opacity: 0, scale: 1.45 }, t + 0.2, 0.7, 'power1.out');
      }
      // The spoken row is the selected one; the row before keeps its label and lets go of the highlight.
      FADE(`#px-cvm${i}`, 1, t, 0.35);
      if (prevSel) FADE(prevSel, 0, t, 0.35);
      prevSel = `#px-cvm${i}`;
      ev(t, `cover mark: ${m.label || i}`, { k: 'check', at: 0.08, i, x: bx0 + bw0 / 2 });
      last = t;
    });
    const tx = r3(Math.min(Math.max(last + 1.2, first.v0 - 1.15), first.v0 - 0.95));
    FADE('#px-cover', 0, tx, 0.6);
    COVER_CLEAR = tx;
    ev(tx, 'cover clears');
  }
  if (LIVE && C.card) {
    const cd = C.card;
    scopeT = 0; scopeLabel = 'cover';
    reg('#px-cvcard', { ...PRE, blur: 12 });
    cardHtml = `<div id="px-cvcard" class="px-gcard px-card px-onphoto px-pre" style="left:${cd.x ?? 1290}px;top:${cd.y ?? 430}px;width:${cd.w ?? 520}px;z-index:5"><div class="px-k blue">${esc(cd.kicker || '')}</div><div style="margin-top:14px;display:flex;flex-direction:column;gap:12px">${(cd.items || []).map((it, i) => { reg(`#px-cvi${i}`, PRE); return `<div id="px-cvi${i}" class="px-pre" style="display:flex;align-items:center;gap:16px;font:600 34px/1.1 var(--px-display);color:var(--px-ink)"><div class="px-tile h-${hue(it.hue)}" style="width:48px;height:48px;border-radius:10px">${icon(it.icon || 'check')}</div>${rich(it.text)}</div>`; }).join('')}</div></div>`;
    const tc = Math.max(HOLD + 0.05, (at(cd.at, 'cover card', HOLD + 0.2) ?? HOLD + 0.2) - 0.1);
    IN('#px-cvcard', tc, { d: 0.6 });
    ev(tc, 'cover comes alive: outcome card', { k: 'pop', at: 0.08, i: 0, x: 1500 });
    let last = tc;
    (cd.items || []).forEach((it, i) => {
      const ti = Math.max(tc + 0.3 + i * 0.35, at(it.at, `cover card item ${i}`, tc + 0.5 + i * 0.7) - 0.1);
      IN(`#px-cvi${i}`, ti); cue(ti + 0.05, 'pop', { i: i + 1, x: 1500, what: `cover card item ${i}` }); last = ti;
    });
    reg('#px-cvfeats', { opacity: 1 });
    FADE('#px-cvfeats', 0.35, HOLD, 0.5);
    const tx = r3(Math.min(Math.max(last + 1.2, first.v0 - 1.15), first.v0 - 0.95));
    FADE('#px-cover', 0, tx, 0.6);
    COVER_CLEAR = tx;
    ev(tx, 'cover clears');
  }
  coverHtml = C.still ? `<div id="px-cover" class="clip px-cover px-dark" data-start="0" data-duration="${coverEnd}" data-track-index="4">
<img class="px-cv-still" src="${esc(C.still)}" alt="">
${marksHtml}
</div>` : `<div id="px-cover" class="clip px-cover${LIVE ? ' px-dark px-hook' : ''}" data-start="0" data-duration="${coverEnd}" data-track-index="4">
<div class="px-cv-bg"></div>
${LOGO ? `<div class="px-cv-brand"><img src="${esc(LOGO)}" alt=""><span>${esc(BRAND.display || BRAND.name)}</span></div>` : ''}
<div class="px-cv-text">${C.label ? `<div class="px-cv-pill">${esc(C.label)}</div>` : ''}<h1 class="px-cv-title">${rich(C.title || '')}</h1><div class="px-cv-bar"></div>${C.desc ? `<p class="px-cv-desc">${esc(C.desc)}</p>` : ''}</div>
${C.image ? `<div class="px-cv-device"><div class="px-device-screen"><img src="${esc(C.image)}" alt=""></div><div class="px-device-base"></div></div>` : ''}
${feats ? `<div id="px-cvfeats" class="px-cv-feats">${feats}</div>` : ''}
${cardHtml}
</div>`;
  if (!LIVE) FADE('#px-cover', 0, LEAD, 0.45);
}
let brandHtml = '';
if (LOGO) {
  // The lockup stays top left through the film; the name turns light on navy pages and ink on the light page.
  const endc = chapters.find(c => c.type === 'endcard');
  const bEnd = endc ? endc.kickerT : D;
  const ink = '#0B1F3B', lightInk = (PAL && PAL.heading) || '#F8FCFF';
  reg('#px-brand', PRE);
  reg('#px-bname', { color: chapters[0].dark ? lightInk : ink });
  brandHtml = `<div id="px-brandclip" class="clip" data-start="0" data-duration="${r3(bEnd + 0.6)}" data-track-index="5" style="position:absolute;inset:0;z-index:40;pointer-events:none"><div id="px-brand" class="px-lockup px-pre"><img src="${esc(LOGO)}" alt=""><span id="px-bname" style="color:${chapters[0].dark ? lightInk : ink}">${esc(BRAND.display || BRAND.name)}</span></div></div>`;
  IN('#px-brand', LIVE ? Math.max(chapters[0].kickerT - 0.3, (COVER.still || COVER.title) && COVER_CLEAR != null ? COVER_CLEAR + 0.45 : 0) : LEAD + 0.5, { d: 0.6 });
  chapters.forEach((ch, i) => {
    const prev = chapters[i - 1];
    if (!prev || prev.dark === ch.dark) return;
    tw('#px-bname', { color: ch.dark ? lightInk : ink }, prev.exitEnd, 0.55, 'power1.inOut');
  });
  if (endc) OUT('#px-brand', endc.kickerT - 0.2);
}

// ------------------------------------------------------------------ captions
const capCfg = plan.captions || {};
const maxChars = capCfg.maxChars ?? 42;
// Keywords may be several words ("Deal Clinic"); a trailing "s" (plural or possessive) still matches.
const keys = (capCfg.keywords || []).map(k => String(k).split(/\s+/).map(norm).filter(Boolean)).filter(k => k.length);
function keyMarks(g) {
  const hit = new Array(g.length).fill(false);
  for (const k of keys) for (let i = 0; i + k.length <= g.length; i++) {
    if (k.every((p, j) => g[i + j].n === p || (j === k.length - 1 && g[i + j].n === `${p}s`))) for (let j = 0; j < k.length; j++) hit[i + j] = true;
  }
  return hit;
}
const endT = last.type === 'endcard' ? last.start : D;
const capWords = W.filter(w => w.s < endT - 0.05);
const groups = [];
let cur = [];
const glen = g => g.map(w => w.t).join(' ').length;
const NUMWORD = /^(\$?[\d,.]+%?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)$/i;
for (const w of capWords) {
  if (cur.length) {
    const p = cur[cur.length - 1];
    const hard = /[.?!]["”’']?$/.test(p.t);
    const soft = /[,;:]["”’']?$/.test(p.t) && glen(cur) >= 18;
    const longOnly = !(hard || soft || w.s - p.e > 0.45) && glen([...cur, w]) > maxChars;
    // captions.numberGlue (opt-in): a length-only break never strands a number from the word it qualifies
    // ("the next thirty / days" becomes "the next / thirty days").
    if (longOnly && capCfg.numberGlue && cur.length > 1 && NUMWORD.test(p.t)) { cur.pop(); groups.push(cur); cur = [p]; }
    else if (hard || soft || w.s - p.e > 0.45 || glen([...cur, w]) > maxChars) { groups.push(cur); cur = []; }
  }
  cur.push(w);
}
if (cur.length) groups.push(cur);
for (let i = groups.length - 1; i > 0; i--) {
  const g = groups[i], p = groups[i - 1];
  const sentenceEnd = /[.?!]["”’']?$/.test(p[p.length - 1].t);
  const closesSentence = /[.?!]["”’']?$/.test(g[0].t);
  // A lone short word joins the phrase before it: right after it in speech, or when it ends the
  // sentence that phrase started (even across a pause; the previous pill simply stays up).
  if (g.length === 1 && g[0].t.length < 9 && !sentenceEnd && glen([...p, ...g]) <= maxChars + 8 && (g[0].s - p[p.length - 1].e < 0.3 || closesSentence)) { groups[i - 1] = [...p, ...g]; groups.splice(i, 1); }
}
let capHtml = '';
groups.forEach((g, i) => {
  const s = g[0].s - 0.06;
  const next = groups[i + 1];
  let e = g[g.length - 1].e + 0.3;
  // Back-to-back phrases: the old pill finishes fading as the new one starts (no double pill).
  if (next && next[0].s - g[g.length - 1].e < 0.7) e = next[0].s - 0.06 - 0.12;
  e = Math.min(e, endT - 0.05);
  if (next) e = Math.min(e, next[0].s - 0.18);
  const marks = keyMarks(g);
  const text = g.map((w, k) => (marks[k] ? `<span class="k">${esc(w.t)}</span>` : esc(w.t))).join(' ');
  // cover.captions false: no captions while the still is up; they start with the first chapter.
  if (COVER && COVER.captions === false && COVER_CLEAR != null && s < COVER_CLEAR) return;
  reg(`#cap${i}`, { opacity: 0 });
  const onCover = COVER && COVER.capTop != null && COVER_CLEAR != null && s < COVER_CLEAR;
  if (onCover && e > COVER_CLEAR + 0.05) warn(`caption ${i} starts on the cover but stays past its dissolve (${r3(e)} s > ${COVER_CLEAR} s)`);
  capHtml += `<div id="cap${i}" class="px-cap${onCover ? ' px-cap-cv' : ''}">${text}</div>`;
  FADE(`#cap${i}`, 1, s, 0.12);
  FADE(`#cap${i}`, 0, Math.max(s + 0.12, e), 0.12);
});

// ------------------------------------------------------------------ report
const table = chapters.map(ch => `${String(ch.num).padStart(2, '0')} ${ch.id} ${ch.type.padEnd(9)} ${String(r3(ch.start)).padStart(8)} -> ${String(r3(ch.exitEnd ?? D)).padStart(8)}  ${(ch.kicker ? ch.kicker + ' / ' : '') + [].concat(ch.headline || ch.title || ch.wordmark || '').join(' ').replace(/\*/g, '')}`);
events.sort((a, b) => a.t - b.t);
const evT = [...new Set(events.map(e => Math.round(e.t * 4) / 4))];
const gaps = evT.slice(1).map((t, i) => t - evT[i]);
let longest = { gap: 0, at: 0 };
gaps.forEach((g, i) => { if (g > longest.gap) longest = { gap: g, at: evT[i] }; });
const meanGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
for (const ch of chapters) {
  if (ch.dark || ch.type === 'endcard') continue;
  const len = (ch.exitAt ?? D) - ch.kickerT;
  if (len > 75) warn(`${ch.id} runs ${r3(len)} s; the reference keeps chapters at 37-46 s. Split it.`);
}
if (longest.gap > 9) warn(`longest stretch without a new element: ${r3(longest.gap)} s from ${r3(longest.at)} s (the style changes something every ~3-4 s)`);
console.log(`\nchapter   type       start        end  head\n${table.join('\n')}`);
console.log(`\n${events.length} picture events, ${evT.length} distinct moments; one every ${r3(meanGap)} s on average (reference: 3.8 s); longest hold ${r3(longest.gap)} s at ${r3(longest.at)} s`);
console.log(`${groups.length} caption phrases; duration ${D} s; ${ops.length} ops`);
// Sound: one cue per picture event, thinned so crowded moments stay clean.
const sfxCfg = { enabled: true, level: 0, mute: [], ...(plan.sfx || {}) };
let cueList = sfxCfg.enabled === false ? [] : thin(CUES.filter(q => q.t >= 0 && q.t < D && !sfxCfg.mute.includes(q.kind)));
// sfx.gain: per-kind level offsets in dB, for example { "hit": -10, "pop": -4 }.
if (sfxCfg.gain) {
  for (const k of Object.keys(sfxCfg.gain)) if (!KINDS[k]) warn(`sfx.gain: unknown kind "${k}" (kinds: ${Object.keys(KINDS).join(', ')})`);
  cueList = cueList.map(q => (sfxCfg.gain[q.kind] ? { ...q, gain: (q.gain ?? 0) + sfxCfg.gain[q.kind] } : q));
}
const kindCount = Object.entries(cueList.reduce((m, q) => ({ ...m, [q.kind]: (m[q.kind] || 0) + 1 }), {})).map(([k, n]) => `${k} ${n}`).join(', ');
console.log(sfxCfg.enabled === false ? 'sound effects off' : `${cueList.length} sound cues (${CUES.length} before thinning): ${kindCount}`);
for (const k of sfxCfg.mute) if (!KINDS[k]) warn(`sfx.mute: unknown kind "${k}" (kinds: ${Object.keys(KINDS).join(', ')})`);
for (const [k, arr] of ANCH) {
  const s = [...arr].sort((a, b) => a.i - b.i);
  for (let j = 1; j < s.length; j++) if (s[j].t < s[j - 1].t - 0.05)
    warn(`${k} ${s[j].i} ("${s[j].spec}", ${r3(s[j].t)} s) pops before ${k} ${s[j - 1].i} ("${s[j - 1].spec}", ${r3(s[j - 1].t)} s): the items appear out of their listed order; check that each anchor is the right mention`);
}
if (warnings.length) console.log(`\nwarnings:\n- ${[...new Set(warnings)].join('\n- ')}`);
if (DRY) process.exit(0);

// ------------------------------------------------------------------ audio
mkdirSync(join(project, 'px', 'audio'), { recursive: true });
const voiceSrc = voice.src ? resolve(project, voice.src) : null;
if (!voiceSrc || !existsSync(voiceSrc)) die(`missing voice audio ${voice.src}`);
const mixPath = join(project, 'px', 'audio', 'mix.wav');
// Music: a supplied track, or (music.generate) an original bed arranged to these chapters by px-bed.mjs.
const genBed = !!(plan.music && plan.music.generate);
let music = plan.music && plan.music.src && !genBed ? resolve(project, plan.music.src) : null;
if (music && !existsSync(music)) die(`missing music ${plan.music.src}`);
if (genBed) {
  const sections = chapters.map((c, i) => ({
    start: c.kickerT, type: c.type === 'endcard' ? 'outro' : c.type,
    pauseFrom: i && chapters[i - 1].exitAt != null ? chapters[i - 1].exitAt - 0.3 : null,
  }));
  const endcardCh = chapters.find(c => c.type === 'endcard');
  const bed = renderBed({ duration: D, bpm: plan.music.bpm || 92, sections, endAt: endcardCh ? endcardCh.kickerT : null });
  music = join(project, 'px', 'audio', 'bed.wav');
  wav(music, bed.L, bed.R);
}
const fadeOut = plan.music && plan.music.fadeOut != null ? plan.music.fadeOut : 4;
const bedDb = plan.music && plan.music.gainDb != null ? plan.music.gainDb : genBed ? -14 : -19;
const voiceDelay = Math.round(((voice.offset || 0) + LEAD) * 1000);
const ff = ['-v', 'error', '-y', '-i', voiceSrc];
const sfxPath = join(project, 'px', 'audio', 'sfx.wav');
let placed = [];
if (cueList.length) {
  const stem = renderStem(cueList, D, { level: sfxCfg.level });
  wav(sfxPath, stem.L, stem.R);
  placed = stem.placed;
}
writeFileSync(join(project, 'px', 'sfx-cues.json'), JSON.stringify({ engine: 'px-sfx.mjs (original synthesis, A major pentatonic)', level: sfxCfg.level, muted: sfxCfg.mute, cues: placed }, null, 1) + '\n');
// The voice leads. Its envelope ducks the bed (about 3 dB, slow release, so the music breathes back in
// the pauses) and the effects (about 3-4 dB, fast, so a pop never sits on top of a consonant).
const others = (music ? 1 : 0) + (cueList.length ? 1 : 0);
let filter = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${voiceDelay}|${voiceDelay},apad,atrim=0:${D}${others ? `,asplit=${others + 1}[v]${music ? '[vk1]' : ''}${cueList.length ? '[vk2]' : ''}` : '[v]'}`;
const parts = ['[v]'];
if (music) {
  ff.push(...(genBed ? [] : ['-stream_loop', '-1']), '-i', music);
  filter += `;[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${bedDb}dB,atrim=0:${D}${genBed ? '' : `,afade=t=in:d=1.5,afade=t=out:st=${r3(Math.max(0, D - fadeOut))}:d=${fadeOut}`}[b0];[b0][vk1]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=450:knee=4[b]`;
  parts.push('[b]');
}
if (cueList.length) {
  ff.push('-i', sfxPath);
  filter += `;[${music ? 2 : 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.06:ratio=2.5:attack=4:release=180:knee=4[s]`;
  parts.push('[s]');
}
// master.ceiling (opt-in, dBTP): a lower true-peak target plus a limiter, for voices whose AAC encode overshoots
// the default (the encoder can add ~1 dB of true peak on a bright voice). Absent: the v5 master, unchanged.
const CEIL = plan.master && Number.isFinite(Number(plan.master.ceiling)) ? Number(plan.master.ceiling) : null;
const LN = CEIL == null ? 'loudnorm=I=-16:TP=-1.5:LRA=11' : `loudnorm=I=-16:TP=${CEIL}:LRA=11,aresample=48000,alimiter=limit=${r3(Math.pow(10, (CEIL - 0.5) / 20))}:attack=2:release=60:level=false`;
filter += parts.length > 1 ? `;${parts.join('')}amix=inputs=${parts.length}:duration=first:normalize=0[m];[m]${LN}[o]` : `;[v]${LN}[o]`;
const mix = spawnSync('ffmpeg', [...ff, '-filter_complex', filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', mixPath], { encoding: 'utf8' });
if (mix.status !== 0) die(`ffmpeg mix failed:\n${String(mix.stderr).slice(-1200)}`);

// ------------------------------------------------------------------ files
mkdirSync(join(project, 'px'), { recursive: true });
copyFileSync(join(SKILL, 'assets', 'px-kit.js'), join(project, 'px', 'px-kit.js'));
const gsapLocal = join(project, 'assets', 'gsap.min.js');
if (!existsSync(gsapLocal)) {
  const g = join(KIT_ROOT, 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  if (!existsSync(g)) die('assets/gsap.min.js is missing and node_modules/gsap is not installed (run npm ci in the kit root).');
  mkdirSync(dirname(gsapLocal), { recursive: true });
  copyFileSync(g, gsapLocal);
}
let KIT_CSS = readFileSync(join(SKILL, 'assets', 'px-kit.css'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, '');
if (SIMPLE) {
  // Simple motion: plain fades and short rises. No blur (enter, exit, dim, modal) and no overshoot.
  for (let i = ops.length - 1; i >= 0; i--) {
    const op = ops[i];
    if (op.op === 'fromTo') {
      delete op.from.filter; delete op.to.filter;
      if (/^back/.test(op.ease || '')) op.ease = 'power2.out';
      if (!Object.keys(op.to).length) ops.splice(i, 1);
    } else if (op.op === 'set' && op.props) {
      delete op.props.filter;
      if (!Object.keys(op.props).length) ops.splice(i, 1);
    }
  }
}
if (TUT) {
  // Gentler dimming: unfocused items stay readable (0.55 instead of 0.35-0.45).
  const DIMS = new Set([0.35, 0.4, 0.45]);
  for (const op of ops) {
    if (op.op !== 'fromTo' || /^#cap\d/.test(op.sel)) continue;
    for (const v of [op.from, op.to]) if (DIMS.has(v.opacity)) v.opacity = 0.55;
  }
  KIT_CSS += `
/* theme: tutorial (plan.theme) - same editing, course-style dressing */
.px-root { --px-blue: #0A6FD6; --px-blue-deep: #0858B0; --px-blue-tint: #E3F1FF; --px-body: #33435A; --px-muted: #5C6A7E;
  --px-sky: #00B0F3; --px-sky-key: #3CC4F7; --px-check-navy: #008AFA; }
.px-h1, .px-hero-title, .px-outro-title, .px-wordmark, .px-row-title, .px-node-name, .px-gcard .px-t, .px-checklist .px-t,
.px-modal .px-t, .px-hub-disc, .px-view-title, .px-action .px-t, .px-closing .px-c2, .px-stepnum, .px-upnext .px-t, .px-upnext .px-upl { font-family: "Outfit", sans-serif; }
.px-h1 { font-weight: 600; letter-spacing: -.015em; }
.px-hero-title, .px-outro-title { font-weight: 600; letter-spacing: -.02em; }
/* top bar: a thin progress line on the top edge, the brand at the left, the step at the right */
.px-tline { position: absolute; left: 0; right: 0; top: 0; height: 6px; display: flex; gap: 4px; background: #DCE7F3; }
.px-tseg { flex: 1; height: 100%; background: #DCE7F3; }
.px-tseg .px-seg-fill { width: 100%; height: 100%; background: #008AFA; transform-origin: 0 50%; transform: scaleX(0); }
.px-chrome.tut { top: 34px; height: 56px; justify-content: space-between; }
.px-brandmark { display: flex; align-items: center; gap: 18px; font: 500 26px/1 "Inter", sans-serif; color: var(--px-body); }
.px-brandmark b { font: 800 28px/1 "Inter", sans-serif; letter-spacing: .12em; color: var(--px-chrome-ink); }
.px-brandmark i { width: 2px; height: 28px; background: #C9D6E6; }
.px-steps { position: relative; width: 900px; height: 56px; }
.px-step { position: absolute; right: 0; top: 0; height: 56px; display: inline-flex; align-items: center; gap: 14px; padding: 0 24px;
  border-radius: 28px; background: #fff; border: 1.5px solid #D6E2F0; font: 500 26px/1 "Inter", sans-serif; color: var(--px-ink); white-space: nowrap; opacity: 0; }
.px-step b { font-weight: 700; color: var(--px-blue); }
.px-step i { width: 6px; height: 6px; border-radius: 50%; background: #9FB3CC; }
/* headline: a step badge beside it; accent words carry a soft highlight */
.px-head.tut { flex-direction: row; align-items: flex-start; gap: 30px; }
.px-stepnum { flex: none; width: 92px; height: 92px; margin-top: 4px; border-radius: 20px; display: grid; place-items: center;
  background: #008AFA; color: #fff; font: 600 44px/1 "Outfit", sans-serif; letter-spacing: .02em; }
.px-headtx { display: flex; flex-direction: column; min-width: 0; }
.px-head.tut .px-h1 { margin-top: 0; }
.px-h1 .px-acc { color: var(--px-blue); background: linear-gradient(transparent 70%, rgba(0, 176, 243, .22) 70%, rgba(0, 176, 243, .22) 94%, transparent 94%); }
.px-dark .px-h1 .px-acc { background: none; }
/* cards: flat, bordered; icons in soft circles */
.px-card { box-shadow: 0 1px 2px rgba(11, 31, 59, .04); border: 1.5px solid #D6E2F0; border-radius: 14px; }
.px-dark .px-card { border-color: rgba(255, 255, 255, .06); }
.px-root .px-chapter .px-tile { border-radius: 50%; }
/* focus: the active item looks selected (left bar + light fill) instead of outlined */
.px-ol { inset: 0; border: none; background: rgba(0, 138, 250, .07); box-shadow: inset 7px 0 0 var(--px-blue), 0 0 0 1.5px rgba(10, 111, 214, .45); }
.px-ol.g { background: rgba(22, 163, 74, .07); box-shadow: inset 7px 0 0 var(--px-green), 0 0 0 1.5px rgba(22, 163, 74, .45); }
.px-vrow .px-ol { border: none; }
/* accent cards (hue bar on the left): focus is a border ring in the card's own hue, no blue bar, no fill (Operator Deal Path L01 feedback) */
.px-ol.px-ol-ring { top: -1.5px; right: -1.5px; bottom: -1.5px; left: -7px; background: none; box-shadow: 0 0 0 2.5px var(--h, var(--px-blue)); }
/* takeaway: a "Key takeaway" box instead of a navy banner */
.px-callout { background: #EAF5FF; color: var(--px-ink); border: 1.5px solid #BFDDF7; box-shadow: inset 8px 0 0 #008AFA; font-size: 34px; }
.px-callout .px-tile { background: #008AFA; color: #fff; }
.px-callout .k { color: var(--px-blue); }
.px-callout .px-small { color: var(--px-body); }
.px-ck { margin-bottom: 4px; font: 800 18px/1.2 "Inter", sans-serif; letter-spacing: .16em; text-transform: uppercase; color: var(--px-blue); }
${CAP_NAVY ? `/* captions: the original centred navy pill (px-kit) */
` : CAP_PILL ? `/* captions: the centred pill, dark with a faint light edge so it reads on the light page and on navy */
.px-cap { background: rgba(5, 14, 30, .88); box-shadow: 0 0 0 1.5px rgba(255, 255, 255, .16), 0 10px 30px rgba(0, 8, 24, .35); }
.px-cap .k { color: #3CC4F7; }
` : `/* captions: a left-aligned lower third */
.px-cap { left: 120px; transform: none; border-radius: 12px; padding: 0 32px 0 28px; background: #FFFFFF; color: var(--px-ink);
  box-shadow: inset 8px 0 0 #008AFA, 0 8px 24px rgba(0, 12, 32, .16); font-weight: 600; }
.px-cap .k { color: var(--px-blue); }
`}/* brand lockup (brand.logo): mark + live name, top left on every page */
.px-lockup { position: absolute; left: 120px; top: 34px; height: 56px; display: flex; align-items: center; gap: 14px; }
.px-lockup img { height: 46px; width: auto; display: block; }
.px-lockup span { font: 700 38px/1 "Outfit", sans-serif; font-family: "Outfit", sans-serif; letter-spacing: -.01em; }
.px-brandmark.withlogo { padding-left: 262px; }
/* end card: the wordmark as the full lockup (mark + name), matching the top-left brand */
.px-wordmark.withlogo { display: inline-flex; align-items: center; gap: 30px; letter-spacing: -.01em; font-family: "Outfit", sans-serif; }
.px-wordmark.withlogo img { height: 128px; width: auto; display: block; }
/* cover still (plan.cover) */
${COVER && COVER.still ? `.px-cv-still { position: absolute; inset: 0; width: 1920px; height: 1080px; object-fit: cover; display: block; }
.px-cv-glow { position: absolute; border-radius: 26px; box-shadow: 0 0 0 2px rgba(0, 176, 243, .55), 0 0 46px 6px rgba(0, 176, 243, .32); }
.px-cv-mark { position: absolute; border-radius: 12px; background: rgba(0, 176, 243, .13); box-shadow: inset 0 0 0 1.5px rgba(0, 176, 243, .6); }
.px-cv-label { position: absolute; display: flex; align-items: center; padding-left: 10px; border-radius: 8px;
  background: linear-gradient(90deg, #001A41, #012358); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); mask-image: linear-gradient(90deg, #000 88%, transparent); }
.px-cv-label span { font: 600 30px/1 "Outfit", sans-serif; font-family: "Outfit", sans-serif; color: #F8FCFF; white-space: nowrap; }
.px-cv-ring { position: absolute; border-radius: 50%; box-shadow: 0 0 0 3px #00B0F3, 0 0 18px 4px rgba(0, 176, 243, .5); }
` : ''}${COVER && COVER.capTop != null ? `.px-cap.px-cap-cv { top: ${COVER.capTop - 940}px; height: 72px; line-height: 72px; font-size: 38px; border-radius: 12px; }
` : ''}.px-cover { position: absolute; inset: 0; z-index: 60; overflow: hidden; background: #001D43; }
.px-caps { z-index: 70; } /* captions read over the cover too */
.px-cv-bg { position: absolute; inset: 0; background:
  radial-gradient(ellipse 58% 70% at 76% 42%, rgba(0, 56, 119, .92), rgba(0, 56, 119, 0) 70%),
  radial-gradient(ellipse 38% 32% at 100% 0%, rgba(0, 138, 250, .40), rgba(0, 138, 250, 0) 70%),
  radial-gradient(ellipse 50% 40% at 0% 100%, rgba(0, 56, 119, .55), rgba(0, 56, 119, 0) 70%); }
.px-cv-brand { position: absolute; left: 110px; top: 56px; display: flex; align-items: center; gap: 20px; }
.px-cv-brand img { height: 82px; width: auto; display: block; }
.px-cv-brand span { font: 700 62px/1 "Outfit", sans-serif; font-family: "Outfit", sans-serif; color: #F8FCFF; letter-spacing: -.01em; }
.px-cv-text { position: absolute; left: 110px; top: 206px; width: 760px; }
.px-cv-pill { display: inline-flex; align-items: center; height: 62px; padding: 0 30px; border-radius: 12px; background: #D8F1FF; color: #001D43;
  font: 800 26px/1 "Inter", sans-serif; font-family: "Inter", sans-serif; letter-spacing: .2em; text-transform: uppercase; }
.px-cv-title { margin: 44px 0 0; font: 600 104px/1.05 "Outfit", sans-serif; font-family: "Outfit", sans-serif; color: #F8FCFF; letter-spacing: -.02em; }
.px-cv-title .px-acc { color: #00B0F3; }
.px-cv-bar { margin-top: 38px; width: 110px; height: 8px; border-radius: 4px; background: #00B0F3; }
.px-cv-desc { margin: 34px 0 0; font: 400 34px/1.4 "Inter", sans-serif; font-family: "Inter", sans-serif; color: #B8D0E8; }
.px-cv-device { position: absolute; left: 905px; top: 128px; width: 900px; }
.px-cv-feats { position: absolute; left: 110px; right: 110px; top: 800px; height: 110px; display: flex; align-items: center; }
.px-cv-feat { flex: 1; display: flex; align-items: flex-start; gap: 22px; min-width: 0; }
.px-cv-feat i { flex: none; width: 60px; height: 60px; display: grid; place-items: center; color: #00B0F3; }
.px-cv-feat i .px-svg { width: 56px; height: 56px; }
.px-cv-feat b { display: block; font: 600 30px/1.1 "Outfit", sans-serif; font-family: "Outfit", sans-serif; color: #F8FCFF; }
.px-cv-feat span { display: block; margin-top: 8px; font: 400 24px/1.3 "Inter", sans-serif; font-family: "Inter", sans-serif; color: #B8D0E8; }
.px-cv-div { flex: none; width: 1.5px; height: 96px; margin: 0 34px; background: rgba(184, 208, 232, .25); }
/* readability: no text under 22 px */
.px-detail .px-k { font-size: 22px; }
.px-detail .px-l { font-size: 25px; }
.px-detail .px-pill { font-size: 22px; }
.px-chart .px-bar span { font-size: 22px; }
.px-sub { font-size: 34px; }
/* hero: the screen in a laptop on the navy page */
.px-hero-glow.tut { background: radial-gradient(ellipse 55% 65% at 74% 48%, rgba(0, 56, 119, .85), rgba(0, 56, 119, 0) 72%); }
.px-device { position: absolute; left: 940px; top: 232px; width: 900px; transform-origin: 50% 50%; }
.px-device-screen { position: relative; width: 900px; height: 562px; box-sizing: border-box; padding: 14px; border-radius: 24px;
  background: #0A1424; box-shadow: 0 34px 80px rgba(0, 6, 20, .5), inset 0 0 0 2px rgba(255, 255, 255, .08); }
.px-device-screen img { width: 100%; height: 100%; object-fit: cover; border-radius: 10px; display: block; }
.px-device-base { position: relative; height: 24px; margin: 0 -64px; border-radius: 4px 4px 20px 20px; background: linear-gradient(#D5DEE9, #8C99AB); }
.px-device-base::after { content: ""; position: absolute; left: 50%; top: 0; width: 150px; height: 10px; margin-left: -75px; border-radius: 0 0 10px 10px; background: #A9B5C5; }
.px-device-note { margin-top: 20px; text-align: left; font: 500 22px/1 "Inter", sans-serif; color: #B8D0E8; }
/* outro: a summary label over the checks, and an up-next card */
.px-osum { margin-bottom: 4px; font: 800 22px/1.2 "Inter", sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #00B0F3; }
.px-upnext { position: absolute; left: 1250px; top: 300px; width: 550px; box-sizing: border-box; padding: 40px 42px; border-radius: 22px;
  background: rgba(0, 56, 119, .55); box-shadow: inset 0 0 0 1.5px rgba(0, 138, 250, .45); }
.px-upnext .px-k { font: 800 22px/1.2 "Inter", sans-serif; letter-spacing: .16em; text-transform: uppercase; color: #00B0F3; }
.px-upnext .px-upl { margin-top: 22px; font: 600 30px/1 "Outfit", sans-serif; color: #B8D0E8; }
.px-upnext .px-t { margin-top: 10px; font: 600 52px/1.1 "Outfit", sans-serif; color: #F8FCFF; letter-spacing: -.01em; }
.px-upnext .px-l { margin-top: 18px; font: 400 28px/1.35 "Inter", sans-serif; color: #B8D0E8; }
.px-upnext .px-upgo { margin-top: 32px; display: inline-flex; align-items: center; gap: 14px; height: 64px; padding: 0 26px 0 20px; border-radius: 12px;
  background: #008AFA; color: #fff; font: 700 24px/1 "Inter", sans-serif; }
.px-upnext .px-upgo .px-svg { width: 26px; height: 26px; }
`;
}
if (AIRY) KIT_CSS += `
/* layout: airy (plan.layout) - more room under the chrome and between the head and the stage */
.px-head { top: 150px; }
.px-h1 { margin-top: 10px; }
.px-sub { margin-top: 18px; }
.px-stage { top: 370px; height: 530px; }
`;
if (PAL) {
  const P = { bg: '#001D43', secondary: '#003877', primary: '#008AFA', accent: '#00B0F3', heading: '#F8FCFF', desc: '#B8D0E8', ...PAL };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`; };
  KIT_CSS += `
/* palette (plan.palette): the client's opening colours on the hook, and the navy of every dark surface */
.px-root { --px-navy: ${P.bg}; }
.px-hook .px-hero-panel { background: radial-gradient(ellipse 85% 60% at 80% 28%, ${rgba(P.secondary, 0.7)}, ${rgba(P.secondary, 0)} 72%), ${P.bg}; }
.px-hook .px-crumb-bar { background: ${P.primary}; }
.px-hook .px-crumb.on-navy .px-crumb-brand, .px-hook .px-crumb.on-navy .px-crumb-series { color: ${P.accent}; }
.px-hook .px-hero-title { color: ${P.heading}; }
.px-hook .px-hero-title .px-acc { color: ${P.accent}; }
.px-hook .px-hero-sub { color: ${P.desc}; }
.px-hook .px-pillar .px-tile { background: ${P.secondary}; color: ${P.accent}; box-shadow: inset 0 0 0 3px ${P.primary}; }
.px-hook .px-pillar span { color: ${P.heading}; }
.px-hook .px-pillar-link { background: ${P.primary}; }
.px-hook .px-hero-meta { color: ${P.desc}; }
.px-dark.px-hook .px-onphoto.px-card { background: ${rgba(P.bg, 0.94)}; border-color: ${rgba(P.primary, 0.35)}; box-shadow: 0 18px 44px rgba(0, 8, 24, .38); }
.px-dark.px-hook .px-onphoto, .px-dark.px-hook .px-onphoto .px-t { color: ${P.heading}; }
.px-dark.px-hook .px-chip.px-onphoto .px-tile { background: ${P.secondary}; color: ${P.accent}; }
.px-dark.px-hook .px-onphoto .px-k.blue { color: ${P.accent}; }
.px-dark.px-hook .px-gcard.px-onphoto > div:last-child { gap: 14px !important; }
.px-dark.px-hook .px-gcard.px-onphoto > div:last-child > div { color: ${P.heading} !important; padding: 12px 18px; border-radius: 12px; background: ${rgba(P.secondary, 0.6)}; }
.px-dark.px-hook .px-gcard.px-onphoto .px-tile { background: ${P.primary}; color: #fff; border-radius: 50% !important; }
`;
}
const cfg ={ root: 'main', ops: ops.map(({ o, ...op }) => ({ ...op, o })) };
writeFileSync(join(project, 'px', 'cues.json'), JSON.stringify({ duration: D, chapters: chapters.map(c => ({ id: c.id, num: c.num, type: c.type, start: c.start, kicker: c.kicker, headline: c.headline, exitAt: c.exitAt })), events }, null, 2) + '\n');
const GENERATED = '<!-- generated by proptix-editing-style/scripts/build-proptix.mjs from px-plan.json: edit the plan and rebuild -->';
const html = `<!doctype html>
${GENERATED}
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
<title>${esc(plan.title || 'Proptix lesson')}</title>
<style>
/* px-kit.css, inlined: the HyperFrames compiler embeds only the font families it finds in inline styles. */
${KIT_CSS}
html,body{margin:0;padding:0;background:${chapters[0].dark ? COLORS.navy : COLORS.canvas}}
</style>
</head><body>
<div id="main" class="px-root" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="${plan.fps || 30}" data-width="1920" data-height="1080">
<div id="px-bg" class="px-bg" style="background-color:${chapters[0].dark ? COLORS.navy : COLORS.canvas}"></div>
${chromeHtml}
${chaptersHtml}${coverHtml}${brandHtml}<div id="px-caps" class="clip px-caps" data-start="0" data-duration="${D}" data-track-index="3">${capHtml}</div>
<audio id="px-mix" src="px/audio/mix.wav" data-start="0" data-duration="${D}" data-track-index="8" data-volume="1"></audio>
<script src="assets/gsap.min.js"></script>
<script src="px/px-kit.js"></script>
<script>
window.PX_CONFIG = ${JSON.stringify(cfg)};
(function () {
  var tl = PX.build(window.PX_CONFIG);
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
</script>
</div>
</body></html>
`;
writeFileSync(join(project, 'index.html'), html);

const design = `${GENERATED.replace('<!--', '<!-- regenerated on every build;')}
# ${plan.title || 'Proptix lesson'}: Proptix editing style

## Style Prompt

A calm, product-grade lesson on a pale blue-white page (#F4F8FE). A persistent chrome holds the
${esc(BRAND.name)} / ${esc(BRAND.series)} breadcrumb, a ${TOTAL}-segment progress bar and the chapter counter.
Each chapter is one idea: a blue uppercase kicker over a Poppins headline. The stage below
illustrates every spoken noun as a white card, row, chip or node that blurs in on its phrase,
one at a time, with the active item outlined in brand blue and the rest dimmed. "Not" ideas get a
rose strikethrough. Each beat ends in completion: green checks, a filled bar, or a navy callout. Two navy
bookends (a photo hero and a checklist outro) frame the light lesson. Captions are always on: one
line in a dark pill, with brand terms in sky blue. A quiet bed runs ~19 dB under the voice.

## Colors

- Page #F4F8FE, cards #FFFFFF, ink #0B1F3B, body #42516B, muted #7B8799, track #DBE5F1.
- Brand blue #1D6DE8 (tint #E6EFFF): brand, kicker, active outline, "you are here".
- Green #1BA571 (tint #E3F5ED): done and progress. Amber #ED9A12 (tint #FEF2DE): time, caution,
  honesty labels. Violet #7456EF (tint #EEE9FD): rhythm and property work. Rose #DE4468
  (tint #FCE7EC): "not" and risk.
- Navy #04213D (raised #0A3562, tiles #11447B): bookends and callout banners. Sky #4EB4FF /
  #7ED8FF: accents on navy and caption keywords. Caption pill #1A334D.

## Typography

- Poppins 700 for statements: headlines 76 px, hero 104 px, outro 92 px, list titles 600 at 36 px.
- Inter for everything functional: kicker and breadcrumb 700 uppercase with +0.14-0.16 em,
  subtitles 400 at 32 px, labels, pills, app UI, and captions 600 at 44 px.

## Motion

- Entrances: opacity, a 14 px rise and an 8 px blur resolve over 0.45 s (power2.out). Headline words
  blur in 0.13 s apart. Nothing bounces except check pops (back.out).
- Focus moves dim the other items to 40 % in 0.3 s; outlines fade in over 0.22 s; the cursor glides
  for 0.6 s (power2.inOut) and lands before the noun.
- Strikes draw left to right in 0.45 s on the key word, then the struck item dims.
- Chapters clear with a staggered blur-out (0.4 s) in the narration pause; the chrome stays.
- Light to navy is the one hard cut; navy to light is a 0.55 s dissolve.

## Sound

- Voice-led mix at -16 LUFS / -1.5 dBTP; the bed sits ~19 dB under the voice and never drops out.
- Modern UI effects are synthesized by px-sfx.mjs and cued from every picture event
  (\${cueList.length} cues, see px/sfx-cues.json). Entrances get tuned "plip" pops that climb A major
  pentatonic within a beat; the cursor glides and clicks; strikes swish; modals and push-ins whoosh;
  checks chime; the timeline completion strums a bell chord; the cut into the outro lands on a soft
  sub hit. Effects pan with the element and sit ~15 dB under the voice.

## What NOT to Do

- No full sentences on the stage; the caption carries the sentence.
- No colour without a meaning; no gradients on the page; no tilted, torn or textured shapes.
- No jump cuts inside the lesson, no slams, no shakes, no bounces bigger than a check pop.
- No real client data: drawn interfaces carry the amber "Illustration only" label.
`;
writeFileSync(join(project, 'DESIGN.md'), design);
console.log(`\nwrote index.html (kit CSS inlined), DESIGN.md, px/ (px-kit.js, cues.json, sfx-cues.json, audio/mix.wav, audio/sfx.wav)`);
