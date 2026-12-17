#!/usr/bin/env node
// proof-first builder: the combined Ryan style ("the glass and the room") with the benchmark structure learned from
// GaryVee's best-performing videos (studied for technique only): open on the proof in the first second, a numbered
// spine of point cards, one gold highlight per caption phrase, face punch-ins at jump cuts, a short end. The motion,
// sound and QA language are combined's; this builder adds the `point` beat and `captions.highlight`.
// Reads <project>/proof-plan.json; writes index.html, assets/audio/mix.wav, work/cues.json.
//
//   node .claude/skills/proof-first/scripts/build-proof.mjs <project> [--dry]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { join, resolve, dirname, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const projArg = args.find(a => !a.startsWith('--'));
if (!projArg) { console.error('usage: build-ryan.mjs <project> [--dry]'); process.exit(1); }
const P = resolve(projArg);
const die = m => { console.error(`build-ryan: ${m}`); process.exit(1); };
const planPath = join(P, 'proof-plan.json');
if (!existsSync(planPath)) die(`missing ${planPath} (start from .claude/skills/ryan-depth-style/templates/depth-plan.example.json)`);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const warn = [];
const W = 1920, H = 1080, FPS = 30;
const r2 = v => +(+v).toFixed(3);
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ------------------------------------------------------------------ media probing
function probe(rel) {
  const f = join(P, rel);
  if (!existsSync(f)) die(`missing media ${rel}`);
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(rel)) return { image: true };
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout || '{}');
  return { w: j.streams?.[0]?.width, h: j.streams?.[0]?.height, dur: +(j.format?.duration ?? 0) };
}

// ------------------------------------------------------------------ transcript + phrase times
const trPath = join(P, plan.transcript ?? 'assets/transcript.json');
if (!existsSync(trPath)) die(`missing transcript ${trPath}`);
const trRaw = JSON.parse(readFileSync(trPath, 'utf8'));
const words = (Array.isArray(trRaw) ? trRaw : trRaw.words ?? (trRaw.segments ?? []).flatMap(s => s.words ?? []))
  .map(w => ({ text: String(w.text ?? w.word ?? '').trim(), start: +w.start, end: +w.end }))
  .filter(w => w.text && Number.isFinite(w.start));
if (!words.length) die('transcript has no words');
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
const WN = words.map(w => nrm(w.text));
const said = (t, span = 0.7) => words.filter(w => w.end > t - span && w.start < t + span).map(w => w.text).join(' ');
const D = r2(plan.duration ?? words[words.length - 1].end + (plan.tail ?? 1.2));

function findPhrase(phrase, after, nth = 1) {
  const toks = phrase.split(/\s+/).map(nrm).filter(Boolean);
  if (!toks.length) return null;
  let seen = 0;
  for (let i = 0; i < WN.length; i++) {
    if (words[i].start < after) continue;
    let ok = true;
    for (let k = 0; k < toks.length; k++) if (WN[i + k] !== toks[k]) { ok = false; break; }
    if (ok && ++seen === nth) return { start: words[i].start, end: words[i + toks.length - 1].end };
  }
  return null;
}
// v: number | "phrase[#n][>][+-off]". `after`: earliest time to search from. `where`: for warnings.
function tm(v, after, where) {
  if (v == null) return null;
  if (typeof v === 'number') return v;
  const m = String(v).match(/^(.*?)(#\d+)?(>)?([+-]\d*\.?\d+)?$/);
  const phrase = m[1].trim(), nth = m[2] ? +m[2].slice(1) : 1, useEnd = !!m[3], off = m[4] ? +m[4] : 0;
  const hit = findPhrase(phrase, after, nth);
  if (!hit) { warn.push(`${where}: phrase "${phrase}"${nth > 1 ? ` #${nth}` : ''} not spoken after ${after.toFixed(2)} s`); return null; }
  return r2((useEnd ? hit.end : hit.start) + off);
}

// ------------------------------------------------------------------ colours
const ACC = plan.accent ?? '#FCD444', ACC2 = plan.accent2 ?? '#D9A00F', RING = plan.ring ?? '#A4CC74';
const hex = h => { const x = h.replace('#', ''); const v = x.length === 3 ? x.split('').map(c => c + c).join('') : x; return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };
const ARGB = hex(ACC).join(', ');

// ------------------------------------------------------------------ timeline ops, cues, ids
const ops = [], cues = [], dryRows = [];
const add = (sel, t, dur, from, to, ease = 'power2.out') => ops.push({ sel, t: r2(t), dur: r2(dur), from, to, ease });
const set = (sel, t, vars) => ops.push({ sel, t: r2(t), set: vars });
const cue = (t, kind, o = {}) => { if (t != null && t >= 0 && t < D) cues.push({ t: r2(t), kind, ...o }); };
let track = 20, mediaN = 0;
const nextTrack = () => track++;
// Videos: every one gets an id (the renderer freezes media without one) and its own track. Images are
// background divs, not <img>, so one picture can appear in several places without duplicate-media discovery.
function media(src, { t, dur, ms = 0, style = '', id = '' }) {
  if (!src) return '';
  const s = typeof src === 'string' ? { src } : src;
  const info = probe(s.src);
  if (info.image) return `<div class="bgi" style="background-image:url('${esc(s.src)}');${style}"></div>`;
  const start = Math.max(0, t), d = Math.max(0.1, Math.min(dur, D - start));
  return `<video id="${id || `m${mediaN++}`}" src="${esc(s.src)}" muted playsinline data-start="${r2(start)}" data-duration="${r2(d)}" data-track-index="${nextTrack()}" data-media-start="${r2((s.mediaStart ?? ms))}" style="${style}"></video>`;
}
// A blurred, darkened still of a clip, made once with ffmpeg (no CSS blur at render time: heavy CSS
// filters on many layers make captures go black).
function blurred(src, { blur = 30, dark = 0.5, crop = null } = {}) {
  const s = typeof src === 'string' ? { src } : src;
  const base = s.src.replace(/[^a-z0-9]+/gi, '_').replace(/^_+/, '');
  const st = statSync(join(P, s.src));   // size + mtime in the name: a re-cut clip gets a fresh still
  const rel = `assets/ryan/${base}_${Math.round((s.mediaStart ?? 0) * 1000)}_b${blur}_d${Math.round(dark * 100)}${crop ? `_c${crop.join('-')}` : ''}_${st.size.toString(36)}${Math.round(st.mtimeMs).toString(36)}.jpg`;
  if (!DRY && !existsSync(join(P, rel))) {
    mkdirSync(join(P, 'assets', 'ryan'), { recursive: true });
    const isImg = probe(s.src).image;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...(isImg ? [] : ['-ss', String((s.mediaStart ?? 0) + 0.4)]), '-i', join(P, s.src), '-frames:v', '1',
      '-vf', `${crop ? `crop=${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]},` : ''}scale=480:-2,boxblur=${Math.round(blur / 3)}:3,eq=brightness=${(-(1 - dark) * 0.35).toFixed(2)}:saturation=1.15`, '-q:v', '4', join(P, rel)]);
    if (r.status !== 0) die(`could not make a blurred still of ${s.src}`);
  }
  return `<div class="bgi" style="background-image:url('${rel}')"></div>`;
}

// ------------------------------------------------------------------ icons (original line glyphs, 24 grid)
const ICONS = {
  sparkle: '<path d="M12 3l2.1 5.4 5.4 2.1-5.4 2.1L12 18l-2.1-5.4-5.4-2.1 5.4-2.1z"/><path d="M19 3v4M17 5h4"/>',
  cart: '<path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H6.6"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  code: '<path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5l-3 14"/>',
  robot: '<path d="M4 20h9M8.5 20v-3.5l3.5-6 5 2.5"/><circle cx="12" cy="10.5" r="1.6"/><path d="M17 13l2.5-3.5M17 13l3.5.5"/>',
  play: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 8.5v7l5.5-3.5z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  list: '<path d="M9 7h11M9 12h11M9 17h11"/><path d="M4 7l1 1 1.8-2M4 12l1 1 1.8-2M4 17l1 1 1.8-2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  dollar: '<path d="M12 3v18M16.5 7.5c-.8-1.4-2.5-2-4.5-2-2.6 0-4.3 1.2-4.3 3.2 0 4.6 9 2.4 9 6.8 0 2-1.9 3.3-4.6 3.3-2.1 0-3.9-.8-4.8-2.4"/>',
  chart: '<path d="M4 19h16"/><path d="M5 15l4.5-4.5 3.5 3 6-7"/><path d="M15.5 6.5H19v3.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.7 5.4 3.7 8.5s-1.2 5.9-3.7 8.5c-2.5-2.6-3.7-5.4-3.7-8.5s1.2-5.9 3.7-8.5z"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  film: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 3.5v17M16 3.5v17M3.5 8.5H8M3.5 15.5H8M16 8.5h4.5M16 15.5h4.5"/>',
  layers: '<path d="M12 3.5l8.5 4.5L12 12.5 3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  rocket: '<path d="M14.5 4.5c2.8-.9 5-.9 5-.9s0 2.2-.9 5c-1 3-3.6 5.7-6.6 7.4l-3-3c1.7-3 4.4-5.6 7.5-6.5z"/><path d="M9 13l-3.5.5L4 17l3.5-.5M11 15l-.5 3.5L14 20l.5-3.5"/><circle cx="15" cy="9" r="1.3"/>',
  trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 01-9 0z"/><path d="M7.5 6H4.5a3 3 0 003 3.5M16.5 6h3a3 3 0 01-3 3.5M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
  shirt: '<path d="M8.5 3.5L3.5 6.5l2 4 2-1v11h9v-11l2 1 2-4-5-3c-.6 1.6-2 2.5-3.5 2.5S9.1 5.1 8.5 3.5z"/>',
  jacket: '<path d="M8.5 3.5L4 6v14.5h6V8.5L12 6l2 2.5v12h6V6l-4.5-2.5L12 6z"/><path d="M12 6v14.5"/>',
  hoodie: '<path d="M8 4.5c1-1 2.4-1.5 4-1.5s3 .5 4 1.5l4 3-1.5 4-1.5-.8v9.8H7v-9.8l-1.5.8L4 7.5z"/><path d="M9 4.5c.5 2.3 1.6 3.5 3 3.5s2.5-1.2 3-3.5M10 15.5h4"/>',
  send: '<path d="M20.5 3.5L3.5 10.5l7 2.5 2.5 7z"/><path d="M10.5 13l10-9.5"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 017 0v3"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
  wave: '<path d="M4 12h1.5M7.5 8v8M11 5v14M14.5 8v8M18 10.5v3M20.5 12h0"/>',
  arrow: '<path d="M4 12h15M14 6l6 6-6 6"/>',
};
const icon = (name, cls = 'ic') => {
  if (name && !ICONS[name]) warn.push(`unknown icon "${name}" (have: ${Object.keys(ICONS).join(', ')})`);
  return `<svg class="${cls}" viewBox="0 0 24 24">${ICONS[name] ?? ICONS.sparkle}</svg>`;
};
const textW = (s, fs, k = 0.6) => String(s).length * fs * k;   // rough width for layout checks

// ------------------------------------------------------------------ beats: resolve times, tiers
const TIER = { point: 'tko', prompt: 'ovl', vault: 'tko', endslate: 'pin', recap: 'pin', converge: 'pin', teaser: 'tko', stack: 'ovl', checklist: 'pin', ring: 'pin', focus: 'pin', hook: 'tko', coldopen: 'tko', outro: 'tko', title: 'tko', counter: 'tko', compare: 'tko', phones: 'tko', chapters: 'tko', flow: 'tko', payoff: 'tko',
  progress: 'ovl', timeline: 'ovl', story: 'ovl', tip: 'ovl', callout: 'pin', section: 'pin' };
const DEFLEN = { point: 2.4, prompt: 8, vault: 8, endslate: 4, recap: 6, converge: 6, teaser: 6, stack: 8, checklist: 6, ring: 1.5, focus: 3, hook: 3, coldopen: 8.5, story: 15, outro: 600, title: 1.6, counter: 5, compare: 3.5, phones: 2.5, chapters: 5, flow: 5, payoff: 8, progress: 8, timeline: 14, tip: 6, callout: 3.2, section: 3.5 };
// owner (full edits): bubble pops on the cards that pop up; no rising sounds anywhere (zip, riser)
const BUBC = plan.bubbleCards !== false, NORISE = plan.noRise !== false;   // owner defaults: bubble pops on rising cards, no zips/risers
const REF_NAMES = [1, 2, 3].map(n => `ref-bubble-${n}.wav`);
const REF_BUB = (() => {   // the reference's own card pops: the project's assets/sfx, else the private cache raw-media/ryan-ref
  if (!BUBC || plan.bubbleSource === 'synth') return false;
  if (REF_NAMES.every(f => existsSync(join(P, 'assets', 'sfx', f)))) return true;
  const cache = join(KIT, 'raw-media', 'ryan-ref');
  if (REF_NAMES.every(f => existsSync(join(cache, f)))) { if (!DRY) { mkdirSync(join(P, 'assets', 'sfx'), { recursive: true }); REF_NAMES.forEach(f => copyFileSync(join(cache, f), join(P, 'assets', 'sfx', f))); } return true; }
  warn.push('the reference bubble pops are missing (assets/sfx/ref-bubble-1..3.wav, raw-media/ryan-ref/): using the synthesized bubble');
  return false;
})();
let prevT = 0;
const beats = (plan.beats ?? []).map((b, i) => {
  if (!TIER[b.type]) die(`beat ${i}: unknown type "${b.type}" (${Object.keys(TIER).join(', ')})`);
  const t = tm(b.t ?? b.at, Math.max(0, prevT - 1), `beat ${i} (${b.type}) t`);
  if (t == null) die(`beat ${i} (${b.type}): could not resolve its start "${b.t ?? b.at}"`);
  const until = b.until != null ? tm(b.until, t, `beat ${i} until`) ?? t + DEFLEN[b.type] : t + DEFLEN[b.type];
  prevT = t;
  return { ...b, i, id: `b${i}`, t, until: Math.min(until, D), tier: TIER[b.type] };
});
// part time inside a beat (defaults to `def`), warns when it falls outside the beat
function pt(b, v, def, what) {
  const x = v == null ? def : tm(v, b.t - 0.3, `beat ${b.i} (${b.type}) ${what}`);
  const r = x ?? def;
  if (r < b.t - 0.05 || r > b.until + 0.05) warn.push(`beat ${b.i} (${b.type}) ${what} at ${r.toFixed(2)} is outside the beat ${b.t.toFixed(2)}-${b.until.toFixed(2)}`);
  dryRows.push({ t: r, what: `${b.type}#${b.i} ${what}`, said: said(r) });
  return r;
}
// an outro over the app (bg "app", the default) keeps the app in place: it is not a window the app swings away for
const appOutro = b => b.type === 'outro' && (b.bg ?? 'app') === 'app';
const takeovers = beats.filter(b => b.tier === 'tko' && !appOutro(b)).map(b => [b.t, b.until]);
// back-to-back takeovers count as one window (no caption or bubble flash between them)
const mergeW = (ws, gap = 0.4) => { const out = []; for (const w of ws.slice().sort((a, b) => a[0] - b[0])) { const l = out[out.length - 1]; if (l && w[0] <= l[1] + gap) l[1] = Math.max(l[1], w[1]); else out.push([...w]); } return out; };
const tkWin = mergeW(takeovers);
const overlays = beats.filter(b => b.tier === 'ovl').map(b => [b.t, b.until]);
for (const tier of ['tko', 'ovl']) {
  const xs = beats.filter(b => b.tier === tier).sort((a, b) => a.t - b.t);
  for (let k = 1; k < xs.length; k++) if (xs[k].t < xs[k - 1].until - 0.01) warn.push(`beats ${xs[k - 1].i} and ${xs[k].i} overlap (${tier})`);
}
beats.forEach(b => { dryRows.push({ t: b.t, what: `${b.type}#${b.i} START`, said: said(b.t) }); const tkMax = b.type === 'coldopen' ? 12 : 9; if (b.tier === 'tko' && b.type !== 'outro' && b.until - b.t > tkMax) warn.push(`beat ${b.i} (${b.type}) is a ${(b.until - b.t).toFixed(1)} s takeover: keep takeovers short (< ${tkMax} s); the app and the face carry the video`); });

// ------------------------------------------------------------------ retention: tracker + screen mapping
// Screen coordinates in the plan are recording pixels; map them through screen.crop to the 1920x1080 frame.
const SCROP = plan.screen?.crop ?? null;
const RX = v => SCROP ? (v - SCROP[0]) * (W / SCROP[2]) : v, RY = v => SCROP ? (v - SCROP[1]) * (H / SCROP[3]) : v;
const rawRect = r => [RX(r[0]), RY(r[1]), RX(r[2]), RY(r[3])];
// Chapter tracker: small pills at the top right, one per chapter; the roadmap cards dock into them.
let TRK = null;
if (plan.tracker?.items?.length) {
  const items = plan.tracker.items, fs = 17, h = 40, gap = 10, right = plan.tracker.right ?? 28, top = plan.tracker.top ?? 22;
  const widths = items.map((t, k) => Math.round(textW(`${String(k + 1).padStart(2, '0')} ${t}`, fs, 0.66) + 40));
  let x = W - right; const pills = [];
  for (let k = items.length - 1; k >= 0; k--) { x -= widths[k]; pills[k] = { x, y: top, w: widths[k], h, cx: x + widths[k] / 2, cy: top + h / 2 }; x -= gap; }
  TRK = { items, pills, fs, h };
}
// ------------------------------------------------------------------ container helpers
// Two soft gold light streaks cross the frame (reference: before "$0" and before the name).
// DEPTH motion helpers: flip down from an edge (split-flap), stand up from flat (domino), all with a short
// overshoot and settle (the rise-and-settle rule, in 3D)
function flipDown(sel, t, { dur = 0.5, from = -92, origin = '50% 0%', tp = 900, ease = 'power3.out' } = {}) {
  add(sel, t, dur, { rotationX: from, opacity: 0, transformOrigin: origin, transformPerspective: tp }, { rotationX: 0, opacity: 1, transformOrigin: origin, transformPerspective: tp }, ease);
}
function standUp(sel, t, { origin = '50% 100%', tp = 1000, from = 86, over = -7 } = {}) {
  const o = { transformOrigin: origin, transformPerspective: tp };
  add(sel, t, 0.42, { ...o, rotationX: from, opacity: 0 }, { ...o, rotationX: over, opacity: 1 }, 'power2.out');
  add(sel, t + 0.42, 0.32, { ...o, rotationX: over }, { ...o, rotationX: 0 }, 'sine.inOut');
}
function sweepAt(t, sound = 'whoosh') {   // DEPTH: no streaks; the app swinging away is the transition
  if (sound && !(NORISE && sound === 'zip')) cue(t + (sound === 'zip' ? 0.06 : 0.18), sound, { what: 'light sweep' });
}
// exit: "flash" (reference, out of the name title): a warm light leak blooms from the top right (orange ->
// magenta -> purple), peaks as a white flash at U, and the white fades to reveal the app. The takeover is
// removed at the white peak, so the cut is invisible. A riser builds into it and the flash hit lands on it.
let usesLeak = false;
function flashOut(U) {
  usesLeak = true;
  set('#leak', U - 0.38, { opacity: 1 });
  add('#leak .l1', U - 0.38, 0.32, { opacity: 0, x: 280, scale: 0.7 }, { opacity: 1, x: 0, scale: 1.25 }, 'power2.in');
  add('#leak .l2', U - 0.26, 0.24, { opacity: 0, x: 200, scale: 0.8 }, { opacity: 0.95, x: 0, scale: 1.2 }, 'power2.in');
  add('#leak .l3', U - 0.16, 0.16, { opacity: 0, scale: 0.9 }, { opacity: 0.9, scale: 1.3 }, 'power2.in');
  add('#leak .wh', U - 0.1, 0.1, { opacity: 0 }, { opacity: 1 }, 'power2.in');
  ['.l1', '.l2', '.l3'].forEach(c => set(`#leak ${c}`, U + 0.02, { opacity: 0 }));
  add('#leak .wh', U + 0.02, 0.34, { opacity: 1 }, { opacity: 0 }, 'power2.out');
  set('#leak', U + 0.42, { opacity: 0 });
  if (!NORISE) cue(U - 0.02, 'riser', { what: 'riser into the white flash' });
  cue(U - 0.08, 'flash', { what: 'white flash' });
}
function enterContainer(b, { sound = 'whoosh', x = 960 } = {}) {
  // DEPTH transitions: a takeover pushes in from depth while the app swings away behind it (see the backdrop
  // block); consecutive takeovers pass like doors (the old one swings away on its left hinge, the new one
  // swings in on its right hinge); a takeover that returns to the app flies through the camera.
  const sel = `#${b.id}`, tp = { transformPerspective: 1600 };
  const handoff = b.tier === 'tko' && beats.some(o => o !== b && o.tier === 'tko' && Math.abs(o.t - b.until) < 0.05);
  const fromPrev = b.tier === 'tko' && beats.some(o => o !== b && o.tier === 'tko' && Math.abs(o.until - b.t) < 0.05);
  if (b.t <= 0.05) set(sel, 0, { opacity: 1 });
  else if (b.tier === 'tko' && fromPrev) add(sel, b.t - 0.1, 0.62, { ...tp, opacity: 0, rotationY: -72, transformOrigin: '100% 50%' }, { ...tp, opacity: 1, rotationY: 0, transformOrigin: '100% 50%' }, 'power3.out');
  else if (b.tier === 'tko') add(sel, b.t + 0.08, 0.62, { ...tp, opacity: 0, scale: 0.84, transformOrigin: '50% 50%' }, { ...tp, opacity: 1, scale: 1, transformOrigin: '50% 50%' }, 'power3.out');
  else add(sel, b.t, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.out');
  if (b.tier === 'tko' && b.t > 0.05) sound = null;   // the app swing / door carries the sound
  const exit = b.tier !== 'tko' ? 'fade' : b.exit ?? (handoff ? 'swing' : 'through');
  b.exitKind = exit;
  if (exit === 'flash') { set(sel, b.until, { opacity: 0 }); flashOut(b.until); }
  else if (exit === 'swing') { add(sel, b.until - 0.12, 0.55, { ...tp, opacity: 1, rotationY: 0, transformOrigin: '0% 50%' }, { ...tp, opacity: 0, rotationY: 75, transformOrigin: '0% 50%' }, 'power2.in'); cue(b.until, 'whoosh', { what: 'door swing', gain: -4 });
    // COMBINED: the door catches the gold light as it swings (a band inside the scene that swings away)
    b.doorGlint = true; set(`#${b.id}-dg`, 0, { opacity: 0 }); set(`#${b.id}-dg`, b.until - 0.12, { opacity: 1 }); add(`#${b.id}-dg`, b.until - 0.12, 0.5, { x: -500 }, { x: 2300 }, 'power2.in'); set(`#${b.id}-dg`, b.until + 0.4, { opacity: 0 }); }
  else if (exit === 'through') add(sel, b.until - 0.2, 0.4, { ...tp, opacity: 1, scale: 1, transformOrigin: '50% 50%' }, { ...tp, opacity: 0, scale: 1.16, transformOrigin: '50% 50%' }, 'power2.in');
  else add(sel, b.until - 0.22, 0.22, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  if (sound) cue(b.t + 0.12, sound, { x, what: `${b.type}#${b.i} in` });
  if (b.until < D - 0.3 && exit === 'fade') cue(b.until - 0.18, 'out', { x, what: `${b.type}#${b.i} out` });
  if (b.tier === 'ovl') {   // the app recedes into depth under an overlay card (it tilts back, shrinks, darkens)
    const o = { transformPerspective: 1800, transformOrigin: '50% 40%' };
    add('#scr', b.t, 0.6, { ...o, scale: 1, rotationX: 0, filter: 'brightness(1) blur(0px)' }, { ...o, scale: 0.9, rotationX: 9, filter: 'brightness(0.42) blur(6px)' }, 'power3.inOut');
    add('#scr', b.until - 0.35, 0.45, { ...o, scale: 0.9, rotationX: 9, filter: 'brightness(0.42) blur(6px)' }, { ...o, scale: 1, rotationX: 0, filter: 'brightness(1) blur(0px)' }, 'power3.inOut');
    set('#scr', b.until + 0.12, { filter: 'none', transformOrigin: '0px 0px' });
  }
}
// Entrances follow the reference: a focus pull (blur -> sharp) with a short drift and an ease-out, never an
// overshoot. The blur exists only while the element enters (heavy filters on idle layers make captures black).
function focusIn(sel, t, { y = 16, x = 0, s = 0.97, blur = 10, dur = 0.5, ease = 'power3.out', rot = null } = {}) {
  const from = { opacity: 0, y, x, scale: s, filter: `blur(${blur}px)` }, to = { opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)' };
  if (rot != null) { from.rotation = rot[0]; to.rotation = rot[1]; }
  add(sel, t, dur, from, to, ease);
  set(sel, t + dur + 0.02, { filter: 'none' });
}
// "Rise and settle" (measured on the reference, 30 fps): a card comes up from below, decelerating, travels
// PAST its spot by `over` px, then eases back down onto it; the tilt eases from steep to final on the way up.
// Title cards: rise ~0.45 s (velocity falling linearly = power1.out), over ~52 px, settle ~0.4 s sine.inOut,
// then a slow upward float. Chapter cards: rise ~0.3 s power2.out, over ~60 px, settle ~0.4 s.
function riseIn(sel, t, { from = 600, over = 52, rise = 0.45, settle = 0.4, ease = 'power1.out', rot = null, fade = 0.12, float = 0, until = null } = {}) {
  add(sel, t, fade, { opacity: 0 }, { opacity: 1 }, 'none');
  const a = { y: from, filter: 'blur(3px)' }, b2 = { y: -over, filter: 'blur(0px)' };
  if (rot) { a.rotation = rot[0]; b2.rotation = rot[1]; }
  add(sel, t, rise, a, b2, ease);
  set(sel, t + rise + 0.01, { filter: 'none' });
  add(sel, t + rise, settle, { y: -over }, { y: 0 }, 'sine.inOut');
  if (float && until && until - (t + rise + settle) > 0.3) add(sel, t + rise + settle, until - (t + rise + settle), { y: 0 }, { y: -float }, 'sine.out');
}
const popIn = (sel, t, { y = 10, s = 0.94, dur = 0.42 } = {}) => focusIn(sel, t, { y, s: Math.max(s, 0.9), blur: 8, dur });
const fadeUp = (sel, t, { y = 22, dur = 0.5 } = {}) => focusIn(sel, t, { y, s: 1, blur: 8, dur });
const fmtNum = (v, dec = 0) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const easeOut3 = p => 1 - Math.pow(1 - p, 3), invOut3 = v => 1 - Math.pow(1 - v, 1 / 3);
// A count-up: per-frame text sets + a rising tick ladder + the landing sound and a bump.
function countUp(b, sel, { from = 0, to, prefix = '', suffix = '', dec = 0, at, dur = 1.8, land = 'chime', x = 960, ticks = 10 }) {
  const steps = Math.max(2, Math.round(dur * FPS));
  for (let k = 0; k <= steps; k++) {
    const v = from + (to - from) * easeOut3(k / steps);
    set(`${sel} .nv`, at + (k / steps) * dur, { innerText: prefix + fmtNum(k === steps ? to : v, dec) + suffix });
  }
  // owner: no rising sounds - the climbing tick ladder becomes one whoosh as the count rolls and a bubble pop as it lands
  if (NORISE) { cue(at, 'whoosh', { x, what: `${b.type}#${b.i} count rolls`, gain: -3 }); cue(at + dur, 'bubble', { i: 2, x, what: `${b.type}#${b.i} lands` }); }
  else { for (let k = 0; k < ticks; k++) cue(at + dur * invOut3(k / ticks), 'tick', { i: Math.min(11, k), x, what: `${b.type}#${b.i} count` }); cue(at + dur, land, { x, what: `${b.type}#${b.i} lands` }); }
  add(sel, at + dur, 0.45, { scale: 1.045 }, { scale: 1 }, 'power2.out');
}
// IMPROVED: a small gold spark burst (n dots flying out and fading) around (cx, cy) in the container's px
function burst(id, cx, cy, t, { n = 10, r = 92, size = 8 } = {}) {
  let h = '';
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.3, rr = r * (0.75 + ((k * 37) % 10) / 40);
    set(`#${id}-s${k}`, 0, { opacity: 0 });
    h += `<i id="${id}-s${k}" class="spark" style="left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px"></i>`;
    add(`#${id}-s${k}`, t, 0.55, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * rr, y: Math.sin(a) * rr, opacity: 0, scale: 0.4 }, 'power2.out');
  }
  return h;
}
// IMPROVED: a gold ring that expands and fades from an element (ignite)
const pulseRing = (id, t, { to = 1.55, dur = 0.6 } = {}) => set(`#${id}`, 0, { opacity: 0 }) || add(`#${id}`, t, dur, { scale: 1, opacity: 0.9 }, { scale: to, opacity: 0 }, 'power2.out');
const numHtml = (id, txt, style) => `<div id="${id}" style="${style}"><span class="nv">${esc(txt)}</span></div>`;

// ------------------------------------------------------------------ beat renderers -> html
const R = {};
R.hook = b => {
  // DEPTH: his results sit on a 3D carousel; each swap turns the ring to the next card (the one in front is
  // lit, the neighbours wait at an angle); the blurred backdrop cross-fades to the front card's colours
  const clips = b.clips ?? [];
  if (!clips.length) die(`beat ${b.i} (hook) needs "clips"`);
  const n = clips.length, each = (b.until - b.t) / n, cw = 470, ch = 836, R0 = 980, step = 38, td = Math.min(0.5, each - 0.04);   // a turn never outlasts its card
  let bg = '', cards = '';
  clips.forEach((c, k) => {
    const t0 = b.t + k * each;
    bg += `<div id="${b.id}-bg${k}" class="hkbg" style="opacity:0">${blurred(c, { blur: 36, dark: 0.55 })}</div>`;
    cards += `<div id="${b.id}-c${k}" class="hk3d" style="left:${(W - cw) / 2}px;top:${(H - ch) / 2}px;width:${cw}px;height:${ch}px;transform:rotateY(${k * step}deg) translateZ(${R0}px)">${media(c, { t: b.t, dur: b.until - b.t + 0.7 })}</div>`;
    if (k === 0) { set(`#${b.id}-bg0`, 0, { opacity: 1 }); set(`#${b.id}-c0`, 0, { opacity: 1 }); }
    else {
      set(`#${b.id}-c${k}`, 0, { opacity: 0.4 });
      add(`#${b.id}-ring`, t0 - 0.16, td, { rotationY: -(k - 1) * step }, { rotationY: -k * step }, 'power3.inOut');
      add(`#${b.id}-bg${k}`, t0 - 0.12, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.inOut');
      add(`#${b.id}-c${k - 1}`, t0 - 0.16, td, { opacity: 1 }, { opacity: 0.4 }, 'power1.inOut');
      add(`#${b.id}-c${k}`, t0 - 0.16, td, { opacity: 0.4 }, { opacity: 1 }, 'power1.inOut');
      cue(t0 - 0.02, 'shutter', { what: `hook turn ${k}` });
      // COMBINED: as the card reaches the front it catches the white light (Classic's swap streak) and settles to its colour
      set(`#${b.id}-ls`, t0 - 0.1, { opacity: 1 }); add(`#${b.id}-ls i`, t0 - 0.1, 0.22, { x: 300 }, { x: 1650 }, 'power1.inOut'); set(`#${b.id}-ls`, t0 + 0.14, { opacity: 0 });
      add(`#${b.id}-c${k}`, t0 - 0.06, 0.34, { filter: 'brightness(1.65)' }, { filter: 'brightness(1)' }, 'power2.out'); set(`#${b.id}-c${k}`, t0 + 0.3, { filter: 'none' });
    }
  });
  add(`#${b.id}-st`, b.t, b.until - b.t + 0.6, { scale: 0.95 }, { scale: 1.03 }, 'none');   // a slow push the whole time
  set(`#${b.id}-ls`, 0, { opacity: 0 });
  const html = bg + `<div id="${b.id}-st" class="st3d"><div class="wrap3d" style="transform:translateZ(-${R0}px)"><div id="${b.id}-ring" class="ring3d">${cards}</div></div></div><div id="${b.id}-ls" class="hkls" style="opacity:0"><i></i></div>`;
  if (b.drone !== false) {
    const win = tkWin.find(([a, e]) => b.t >= a - 0.01 && b.t <= e) ?? [b.t, b.until];
    const fl = beats.find(o => o.exit === 'flash' && o.until > b.t && o.until <= win[1] + 0.01);
    cue(Math.max(0, b.t), 'drone', { i: Math.round(((fl ? fl.until - 0.05 : win[1]) - b.t) * 10), what: 'opening rumble bed' });
  }
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.title = b => {
  // DEPTH: split-flap name (each letter flips down from its top edge); the result cards are thrown up from
  // below on a shallow 3D arc and settle; it leaves on the light-leak white flash
  if (b.exit == null) b.exit = 'flash';
  const cards = b.cards ?? [], n = cards.length, cw = b.cardW ?? 320, chh = b.cardH ?? 532, name = String(b.name ?? '');
  const fs = Math.min(360, Math.floor(1720 / (name.length * 0.74)));
  let html = `<div class="glow" style="left:460px;top:-200px;width:1000px;height:760px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${n ? 104 : 300}px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${n ? 150 : 350}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1;letter-spacing:-0.005em;white-space:nowrap">${[...name].map((ch, k) => ch === ' ' ? ' ' : `<span id="${b.id}-L${k}" style="display:inline-block">${esc(ch)}</span>`).join('')}</div>`;
  sweepAt(b.t - 0.02, 'zip');
  [...name].forEach((ch, k) => { if (ch !== ' ') flipDown(`#${b.id}-L${k}`, b.t + 0.06 + k * 0.07, { dur: 0.55, tp: 700 }); });
  flipDown(`#${b.id}-k`, pt(b, b.kickerAt, b.t + 0.5, 'kicker'), { dur: 0.45, origin: '50% 100%', from: 90 });
  cards.forEach((c, k) => {
    const off = k - (n - 1) / 2, a = Math.abs(off), x = 960 + off * 296 - cw / 2, y = 501 + Math.max(0, a - 0.5) * 34, rot = off * 4, ry = -off * 16;
    html += `<div id="${b.id}-c${k}" class="fcard" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;z-index:${Math.round(10 - a * 2)};border:2px solid rgba(255,255,255,0.2);border-radius:26px">${media(c, { t: b.t, dur: b.until - b.t + 0.1 })}</div>`;
    const t0 = b.t + 0.18 + Math.max(0, (n - 1) / 2 - a) * 0.06, base = { rotationY: ry, rotation: rot, transformPerspective: 1500 };
    add(`#${b.id}-c${k}`, t0, 0.5, { ...base, y: 700, rotationX: 62, opacity: 0 }, { ...base, y: -40, rotationX: -6, opacity: 1 }, 'power2.out');
    add(`#${b.id}-c${k}`, t0 + 0.5, 0.4, { ...base, y: -40, rotationX: -6 }, { ...base, y: 0, rotationX: 0 }, 'sine.inOut');
  });
  if (n && BUBC) for (let k = 0; k < Math.min(3, n); k++) cue(b.t + 0.24 + k * 0.1, 'bubble', { i: k, x: 960 + (k - 1) * 300, what: `title card ${k} pops up` });   // the reference: three pops, 100 ms apart
  else if (n) cue(b.t + 0.3, 'whoosh', { what: 'cards thrown up', gain: -4 });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.counter = b => {
  // DEPTH: an odometer - every digit is a rolling strip, the low digits spin fastest; the growth chart stands
  // in 3D (a panel receding to the right) and a glowing dot rides the line as it draws
  const at = pt(b, b.countAt, b.t + 0.35, 'count'), dur = b.countDur ?? 1.3, to = Math.round(b.to);
  const prefix = b.prefix ?? '', suffix = b.suffix ?? '', str = fmtNum(to, 0);
  const fs = Math.min(300, Math.floor(1700 / ((prefix + str + suffix).length * 0.62)));
  let html = `<div class="glow" style="left:460px;top:-120px;width:1000px;height:820px"></div><div id="${b.id}-gp" class="glow" style="left:460px;top:-60px;width:1000px;height:760px;opacity:0"></div>`;
  if (b.chart !== false) {
    // owner: the line sat too low (mostly under the frame). chartTop lifts the panel; chartRange flattens the climb so
    // the line stays under the number, its label and pill
    const PW = 2100, PH = 560, RNG = b.chartRange ?? 1, P = [[0, 520], [200, 530], [390, 520], [580, 470], [760, 476], [950, 410], [1150, 370], [1340, 384], [1530, 285], [1720, 230], [1910, 120], [2100, 40]].map(([x, y]) => [x, +(530 - (530 - y) * RNG).toFixed(1)]);
    const d = P.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
    let grid = ''; for (let x = 0; x <= PW; x += 150) grid += `<path d="M${x} 0 L${x} ${PH}" class="cg"/>`; for (let y = 60; y <= PH; y += 100) grid += `<path d="M0 ${y} L${PW} ${y}" class="cg"/>`;
    html += `<div class="st3d" style="perspective:1700px;perspective-origin:15% 55%"><div id="${b.id}-pl" class="chartpl" style="left:-40px;top:${b.chartTop ?? 530}px;width:${PW}px;height:${PH}px;transform:rotateY(-24deg) rotateX(12deg)"><svg viewBox="0 0 ${PW} ${PH}" style="position:absolute;inset:0;width:${PW}px;height:${PH}px;overflow:visible">
<defs><linearGradient id="${b.id}-ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACC}" stop-opacity="0.32"/><stop offset="1" stop-color="${ACC}" stop-opacity="0"/></linearGradient></defs>${grid}
<path id="${b.id}-ar" d="${d} L${PW} ${PH} L0 ${PH} Z" style="fill:url(#${b.id}-ag);stroke:none;opacity:0"/><path id="${b.id}-ln" d="${d}" pathLength="1" style="fill:none;stroke:#F2D36B;stroke-width:6;stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1"/>
<circle id="${b.id}-dh" cx="0" cy="520" r="30" style="fill:rgba(${ARGB},0.28);opacity:0"/><circle id="${b.id}-dd" cx="0" cy="520" r="11" style="fill:#fff6cf;opacity:0"/></svg></div></div>`;
    add(`#${b.id}-pl`, b.t + 0.2, 0.8, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    const dd = dur + 0.3, L = P.slice(1).map((p, k) => Math.hypot(p[0] - P[k][0], p[1] - P[k][1])), tot = L.reduce((a, c) => a + c, 0);
    const posAt = f => { let s = f * tot; for (let k = 0; k < L.length; k++) { if (s <= L[k]) { const r = s / L[k]; return [P[k][0] + (P[k + 1][0] - P[k][0]) * r, P[k][1] + (P[k + 1][1] - P[k][1]) * r]; } s -= L[k]; } return P[P.length - 1]; };
    const ez = p => 1 - Math.pow(1 - p, 2);
    add(`#${b.id}-ln`, at, dd, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.out');
    add(`#${b.id}-ar`, at + 0.2, dd, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    ['dh', 'dd'].forEach(id => {
      add(`#${b.id}-${id}`, at, 0.12, { opacity: 0 }, { opacity: 1 }, 'none');
      let [px, py] = P[0]; const N = 30;
      for (let k = 1; k <= N; k++) { const [x, y] = posAt(ez(k / N)); add(`#${b.id}-${id}`, at + dd * (k - 1) / N, dd / N, { attr: { cx: px, cy: py } }, { attr: { cx: x, cy: y } }, 'none'); px = x; py = y; }
    });
    add(`#${b.id}-dh`, at + dd, 0.6, { attr: { r: 30 } }, { attr: { r: 60 } }, 'power2.out'); add(`#${b.id}-dh`, at + dd, 0.6, { opacity: 1 }, { opacity: 0 }, 'power2.out');
  }
  html += `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:220px;text-align:center">${esc(b.kicker ?? '')}</div>`;
  // odometer columns
  const digits = [...str].filter(c => /\d/.test(c)).length;
  let di = 0, cols = '';
  [...str].forEach(c => {
    if (!/\d/.test(c)) { cols += `<span class="ost">${esc(c)}</span>`; return; }
    const p = digits - 1 - di, rolls = Math.floor(to / Math.pow(10, p)), rr = rolls > 40 ? 30 + (rolls % 10) : rolls;
    cols += `<span class="odc"><span id="${b.id}-o${di}" class="ods">${Array.from({ length: rr + 1 }, (_, j) => `<i>${j % 10}</i>`).join('')}</span></span>`;
    add(`#${b.id}-o${di}`, at, dur + di * 0.07, { y: 0 }, { y: -rr * fs }, 'power3.out');
    di++;
  });
  html += `<div id="${b.id}-num" class="odo" style="top:${300 - (300 - fs) / 2}px;font-size:${fs}px;height:${fs}px">${prefix ? `<span class="ost">${esc(prefix)}</span>` : ''}${cols}${suffix ? `<span class="ost">${esc(suffix)}</span>` : ''}</div>`;
  flipDown(`#${b.id}-k`, b.t + 0.2, { dur: 0.42, origin: '50% 100%', from: 90 });
  flipDown(`#${b.id}-num`, b.t + 0.32, { dur: 0.55, origin: '50% 100%', from: 80, tp: 1000 });
  const tl = at + dur + (digits - 1) * 0.07;
  // owner: no rising sounds - one whoosh as the digit strips start rolling, the bubble pop as the number lands
  if (NORISE) { cue(at, 'whoosh', { what: 'odometer rolls', gain: -3 }); cue(tl, 'bubble', { i: 2, what: 'odometer lands' }); }
  else { for (let k = 0; k < 10; k++) cue(at + dur * invOut3(k / 10), 'tick', { i: Math.min(11, k), what: 'odometer' }); cue(tl, b.landSound ?? 'chime', { what: 'odometer lands' }); }
  add(`#${b.id}-num`, tl, 0.45, { scale: 1.05, transformPerspective: 1000 }, { scale: 1, transformPerspective: 1000 }, 'power2.out');
  add(`#${b.id}-gp`, tl - 0.05, 0.14, { opacity: 0 }, { opacity: 1 }, 'power2.out');
  add(`#${b.id}-gp`, tl + 0.1, 0.7, { opacity: 1 }, { opacity: 0.25 }, 'power2.inOut');
  if (b.label) {
    const lt = pt(b, b.label.at, at + dur, 'label'), lw = String(b.label.text).split(/\s+/);
    html += `<div style="position:absolute;left:0;right:0;top:612px;text-align:center;font-weight:900;font-size:46px;letter-spacing:0.05em;text-transform:uppercase">${lw.map((w, k) => `<span id="${b.id}-lw${k}" style="display:inline-block">${esc(w)}</span>`).join(' ')}</div>`;
    lw.forEach((_, k) => flipDown(`#${b.id}-lw${k}`, lt + k * 0.1, { dur: 0.42, tp: 600 }));
    cue(lt, 'pop', { i: 5, what: 'counter label' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, at + dur + 0.6, 'pill');
    html += `<div style="position:absolute;left:0;right:0;top:690px;text-align:center"><span id="${b.id}-p" class="chip dark" style="display:inline-flex;height:46px;font-size:21px;background:rgba(28,32,48,0.92)"><span class="dot"></span>${esc(b.pill.text)}</span></div>`;
    flipDown(`#${b.id}-p`, ptm, { dur: 0.42 }); cue(ptm, b.pill.sound ?? 'pop', { i: 7, what: 'counter pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.progress = b => {
  const cw = 1240, chh = 390, cx = (W - cw) / 2, cy = b.top ?? 160, tx = 250, tw = 740, ty = 214;
  const from = b.from ?? { letter: 'S', label: 'SILVER' }, to = b.to ?? { letter: 'G', label: 'GOLD' };
  const fills = (b.fill ?? [[b.t + 0.6, b.pct ?? 0.8]]).map((f, k) => ({ at: pt(b, f[0], b.t + 0.6, `fill ${k}`), pct: f[1], dur: f[2] ?? 1.3 }));
  const final = fills.length ? fills[fills.length - 1].pct : 0;
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div class="ctitle" style="position:absolute;left:60px;top:46px">${esc(b.title ?? 'SILVER → GOLD')}</div>
<div class="coin silver" style="left:58px;top:150px">${esc(from.letter)}</div><div class="coinLbl" style="left:23px;top:322px;color:#e6e8ee">${esc(from.label)}</div>
<div class="coin dull" id="${b.id}-dc" style="left:${cw - 208}px;top:150px">${esc(to.letter)}</div>
<div id="${b.id}-gc" class="coin goldc" style="left:${cw - 208}px;top:150px;opacity:0">${esc(to.letter)}</div>
<div id="${b.id}-lk" class="lock" style="left:${cw - 98}px;top:256px">${icon('lock')}</div>
<div class="coinLbl" style="left:${cw - 243}px;top:322px;color:${ACC}">${esc(to.label)}</div>
<div class="track" style="left:${tx}px;top:${ty}px;width:${tw}px"><div id="${b.id}-fb" class="fillbar"></div><i class="shim" id="${b.id}-sh"></i></div>
<div class="sub" style="position:absolute;left:${tx}px;top:${ty + 62}px">${esc(b.sub ?? '')}</div>`;
  set(`#${b.id}-fb`, b.t, { scaleX: 0.001 });
  let prev = 0.001;
  // the bar fills silently by default (owner: the fill sound was annoying); "fillSound": true brings it back
  set(`#${b.id}-sh`, 0, { opacity: 0 });
  fills.forEach((f, k) => {
    add(`#${b.id}-fb`, f.at, f.dur, { scaleX: prev }, { scaleX: f.pct }, 'power2.inOut');
    // IMPROVED: a light shimmer rides the fill's leading edge, then fades
    add(`#${b.id}-sh`, f.at, f.dur, { x: tw * prev - 60, opacity: 1 }, { x: tw * f.pct - 70, opacity: 1 }, 'power2.inOut');
    add(`#${b.id}-sh`, f.at + f.dur, 0.35, { opacity: 1 }, { opacity: 0 }, 'power1.out');
    if (b.fillSound) cue(f.at, 'fill', { i: Math.round(f.dur * 10), x: 960, what: `progress fill ${k}` }); prev = f.pct;
  });
  if (b.chips?.length) html += `<div style="position:absolute;right:50px;top:50px;display:flex;gap:12px;flex-direction:row-reverse">`;
  (b.chips ?? []).forEach((c, k) => {
    const ct = pt(b, c.at, b.t + 1, `chip ${k}`);
    html += `<div id="${b.id}-ch${k}" class="chip ${c.gold ? 'goldc' : 'dark'}" style="position:relative">${icon(c.icon ?? 'clock')}${esc(c.text)}</div>`;
    flipDown(`#${b.id}-ch${k}`, ct, { dur: 0.42, tp: 600 }); cue(ct, 'pop', { i: 3 + k, x: 1400, what: `chip ${c.text}` });
  });
  if (b.chips?.length) html += `</div>`;
  if (b.flag) {
    const ft = pt(b, b.flag.at, b.t + 2, 'flag');
    html += `<div class="ctr" style="left:${tx + tw * final}px;top:${ty - 78}px"><div id="${b.id}-fl" class="flag" style="position:relative">${esc(b.flag.text)}</div></div>`;
    // IMPROVED: the flag drops onto the bar's tip and settles
    add(`#${b.id}-fl`, ft, 0.12, { opacity: 0 }, { opacity: 1 }, 'none');
    add(`#${b.id}-fl`, ft, 0.3, { y: -40 }, { y: 5 }, 'power2.out'); add(`#${b.id}-fl`, ft + 0.3, 0.25, { y: 5 }, { y: 0 }, 'sine.inOut');
    cue(ft, 'pop', { i: 8, x: 1200, what: `flag ${b.flag.text}` });
  }
  if (b.unlock != null) {
    const ut = pt(b, b.unlock, b.until - 1, 'unlock');
    // IMPROVED: the coin flips from dull to gold, with a spark burst
    add(`#${b.id}-lk`, ut, 0.2, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.5 }, 'power1.in');
    add(`#${b.id}-dc`, ut, 0.16, { rotationY: 0, transformPerspective: 600 }, { rotationY: 90, transformPerspective: 600 }, 'power2.in');
    set(`#${b.id}-gc`, ut + 0.16, { opacity: 1 });
    add(`#${b.id}-gc`, ut + 0.16, 1.0, { rotationY: -90, transformPerspective: 600 }, { rotationY: 720, transformPerspective: 600 }, 'power3.out');
    html += burst(`${b.id}-bu`, cw - 133, 225, ut + 0.3);
    cue(ut, 'chime', { x: 1500, what: 'unlock' });
  }
  html += '</div>';
  { const o = { transformPerspective: 1800, transformOrigin: '50% 0%' };
    add(`#${b.id}-card`, b.t + 0.08, 0.5, { ...o, rotationX: -84, opacity: 0, filter: 'blur(14px)' }, { ...o, rotationX: 7, opacity: 1, filter: 'blur(0px)' }, 'power2.out');   // COMBINED: the card swings down INTO focus (rack focus)
    add(`#${b.id}-card`, b.t + 0.58, 0.34, { ...o, rotationX: 7 }, { ...o, rotationX: 0 }, 'sine.inOut'); }
  cue(b.t + 0.3, 'land', { what: 'progress card' });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
function phoneHtml(id, m, { x, y, w, h, rot = 0, gold = false, t, dur, rec = false, extra = '', z = null, glossId = null }) {
  const inner = m ? media(m, { t, dur }) : `<div style="position:absolute;inset:0;background:linear-gradient(160deg,#3a3f52,#15171f)"></div>`;
  return `<div id="${id}" class="phone${gold ? ' goldf' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg)${z != null ? `;z-index:${z}` : ''}"><div class="scrn">${inner}<div class="notch"></div>${rec ? '<div class="rec">REC</div>' : ''}<div id="${id}-dk" style="position:absolute;inset:0;background:#000;opacity:0"></div>${glossId ? `<i class="gloss2" id="${glossId}"></i>` : ''}</div>${extra}</div>`;
}
R.compare = b => {
  // DEPTH: the phones are dealt in from deep space with a spin; on its word each phone FLIPS OVER to a red
  // "NOT THIS" back
  const items = b.items ?? [], n = items.length, w = 380, h = 700, gap = 520;
  let html = '';
  items.forEach((it, k) => {
    const off = k - (n - 1) / 2, x = 960 + off * gap - w / 2, y = 250, rot = off * 5;
    const at = pt(b, it.at, b.t + 0.1 + k * 0.25, `item ${k}`), xt = it.x != null ? pt(b, it.x, at + 0.5, `stamp ${k}`) : null;
    html += `<div id="${b.id}-lb${k}" class="plabel" style="left:${x}px;width:${w}px;top:180px;text-align:center">${esc(it.label)}</div>`;
    html += phoneHtml(`${b.id}-ph${k}`, it.media, { x, y, w, h, rot: 0, t: b.t, dur: b.until - b.t + 0.1, rec: it.rec });
    const tp = { transformPerspective: 1600 }, side = off < 0 ? -1 : 1;
    add(`#${b.id}-ph${k}`, at, 0.62, { ...tp, x: side * 300, y: 260, z: -1400, rotationY: side * 70, rotation: rot * 5, opacity: 0 }, { ...tp, x: 0, y: 0, z: 0, rotationY: 0, rotation: rot, opacity: 1 }, 'power3.out');
    flipDown(`#${b.id}-lb${k}`, at + 0.28, { dur: 0.4, tp: 600 });
    if (BUBC) cue(at + 0.12, 'bubble', { i: 1 + k, x: x + w / 2, what: `${it.label} card pops up` }); else cue(at + 0.15, 'whoosh', { x: x + w / 2, what: `dealt ${it.label}`, gain: -5 });
    if (xt != null) {
      html += `<div id="${b.id}-bk${k}" class="nback" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="nb-x">${icon('x')}</div><div class="nb-t">NOT THIS</div><div class="nb-l">${esc(it.label)}</div></div>`;
      set(`#${b.id}-bk${k}`, 0, { opacity: 0 });
      add(`#${b.id}-ph${k}`, xt - 0.04, 0.2, { ...tp, rotationY: 0, rotation: rot }, { ...tp, rotationY: 90, rotation: rot }, 'power2.in');
      set(`#${b.id}-ph${k}`, xt + 0.16, { opacity: 0 });
      add(`#${b.id}-bk${k}`, xt + 0.16, 0.34, { ...tp, opacity: 1, rotationY: -90, rotation: rot }, { ...tp, opacity: 1, rotationY: 0, rotation: rot }, 'power2.out');
      cue(xt + 0.12, 'deny', { x: x + w / 2, what: `flip ${it.label}` });
    }
  });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.phones = b => {
  // DEPTH: the results sit on a 3D carousel that swings round into place (gold phone in front); a gloss crosses
  // the gold glass; on the length line the side phones fade and the range slider appears
  const sides = b.sides ?? [], cw = 407, chh = 731, cy = 140, mid = cy + chh / 2, R0 = 1000;
  let items = `<div class="it3d" style="left:${(W - cw) / 2}px;top:${cy}px;width:${cw}px;height:${chh}px;transform:rotateY(0deg) translateZ(${R0}px)">${phoneHtml(`${b.id}-c`, b.center, { x: 0, y: 0, w: cw, h: chh, gold: true, t: b.t, dur: b.until - b.t + 0.1, glossId: `${b.id}-gl` })}</div>`;
  const sideSel = [];
  sides.forEach((m, k) => {
    const side = k % 2 ? 1 : -1, rank = Math.floor(k / 2) + 1, w = 300, h = 540, th = side * rank * 26;
    items += `<div id="${b.id}-s${k}" class="it3d fcard" style="left:${(W - w) / 2}px;top:${mid - h / 2 + rank * 18}px;width:${w}px;height:${h}px;transform:rotateY(${th}deg) translateZ(${R0}px);border:2px solid rgba(255,255,255,0.2)">${media(m, { t: b.t, dur: b.until - b.t + 0.1 })}</div>`;
    sideSel.push(`#${b.id}-s${k}`);
  });
  let html = `<div class="glow" style="left:560px;top:20px;width:800px;height:900px"></div><div class="st3d" style="perspective:2400px;perspective-origin:50% 46%"><div class="wrap3d" style="transform:translateZ(-${R0}px)"><div id="${b.id}-ring" class="ring3d">${items}</div></div></div>`;
  add(`#${b.id}-ring`, b.t + 0.02, 1.0, { rotationY: 150 }, { rotationY: 0 }, 'power3.out');
  add(`#${b.id}-ring`, b.t + 1.02, Math.max(0.3, b.until - b.t - 1.0), { rotationY: 0 }, { rotationY: -4 }, 'sine.inOut');
  cue(b.t + 0.3, 'whoosh', { what: 'carousel swings round', gain: -3 });
  add(`#${b.id}-gl`, b.t + 0.95, 0.75, { x: -cw * 1.3 }, { x: cw * 1.3 }, 'power2.inOut');
  if (b.badge) {
    const bt = pt(b, b.badge.at, b.t + 0.6, 'badge');
    html += `<div style="position:absolute;left:0;right:0;top:${cy - 58}px;text-align:center;z-index:8"><span id="${b.id}-bd" class="chip goldc" style="display:inline-flex">${b.badge.icon ? icon(b.badge.icon) : ''}${esc(b.badge.text)}</span></div>`;
    flipDown(`#${b.id}-bd`, bt, { dur: 0.42, origin: '50% 100%', from: 90 }); cue(bt, 'pop', { i: 7, what: 'badge' });
  }
  if (b.slider) {
    const st = pt(b, b.slider.at, b.t + 2, 'slider'), lo = b.slider.from ?? 8, hi = b.slider.to ?? 15, max = b.slider.max ?? 20;
    const tx0 = 640, tw = 640, ty = 962, rx0 = tx0 + tw * (lo / max), rw = tw * ((hi - lo) / max);
    sideSel.forEach(sel => add(sel, st, 0.35, { opacity: 1 }, { opacity: 0 }, 'power2.in'));
    html += `<div id="${b.id}-sl" style="position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:9">
<div style="position:absolute;left:${tx0}px;top:${ty}px;width:${tw}px;height:6px;border-radius:3px;background:rgba(255,255,255,0.18)"></div>
<div style="position:absolute;left:${rx0}px;top:${ty - 15}px;width:${rw}px;height:36px;border:3px solid ${ACC};border-radius:9px;background:rgba(${ARGB},0.12)"></div>
<div id="${b.id}-ph" style="position:absolute;left:${rx0 + 10}px;top:${ty - 26}px;width:4px;height:58px;border-radius:2px;background:#fff;box-shadow:0 0 10px rgba(255,255,255,0.6)"></div>
<div style="position:absolute;left:${rx0 - 60}px;width:120px;top:${ty - 66}px;text-align:center;font-weight:800;font-size:28px;color:${ACC}">${lo}s</div>
<div style="position:absolute;left:${rx0 + rw - 60}px;width:120px;top:${ty - 66}px;text-align:center;font-weight:800;font-size:28px;color:${ACC}">${hi}s</div>
<div id="${b.id}-tm" style="position:absolute;left:${rx0}px;width:${rw}px;top:${ty + 32}px;text-align:center;font-weight:600;font-size:24px;color:#d5d8e0;letter-spacing:0.08em;font-variant-numeric:tabular-nums"><span class="nv">0:${String(lo).padStart(2, '0')}</span></div></div>`;
    flipDown(`#${b.id}-sl`, st + 0.12, { dur: 0.5, origin: '50% 100%', from: 80, tp: 1200 });
    const runEnd = b.until - 0.1;
    add(`#${b.id}-ph`, st + 0.2, Math.max(0.2, runEnd - st - 0.2), { x: 0 }, { x: rw - 24 }, 'none');
    for (let v = lo + 1; v <= hi; v++) set(`#${b.id}-tm .nv`, st + 0.2 + (runEnd - st - 0.2) * (v - lo) / (hi - lo), { innerText: `0:${String(v).padStart(2, '0')}` });
    cue(st + 0.12, 'pop', { i: 4, what: 'slider' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.chapters = b => {
  // layout measured on the reference: cards 410x253 with 32 px gaps, top at 628; title band at 330; the wall a
  // strip of separate, heavily blurred, darkened rounded cards (206x412, 56 px gaps) behind the title
  const cards = b.cards ?? [], n = cards.length, cw = 410, gap = 32, total = n * cw + (n - 1) * gap, x0 = (W - total) / 2;
  const plain = String(b.title ?? '').replace(/\*/g, '');
  const fs = Math.min(150, Math.floor(1760 / (plain.length * 0.74)));
  const words = String(b.title ?? '').split(/\s+/);
  let gold = false;
  const titleHtml = words.map((w, k) => { const open = w.startsWith('*'), close = w.endsWith('*'); if (open) gold = true; const cls = gold ? 'gold' : ''; const out = `<span id="${b.id}-w${k}" style="display:inline-block" class="${cls}">${esc(w.replace(/\*/g, ''))}</span>`; if (close) gold = false; return out; }).join(' ');
  let html = '';
  if (b.wall?.length) {
    // one strip, long enough to cover the frame plus the drift, moving right to left for the whole beat
    const speed = b.wallSpeed ?? 70, drift = speed * (b.until - b.t + 0.5), per = 262;
    const count = Math.ceil((W + drift + 200) / per), items = Array.from({ length: count }, (_, k) => b.wall[k % b.wall.length]);
    html += `<div id="${b.id}-wall" class="wall" style="left:-40px">${items.map((m, k) => `<div style="margin-top:${k % 2 ? 26 : 0}px">${blurred(m, { blur: 45, dark: 0.22 })}</div>`).join('')}</div>`;
    add(`#${b.id}-wall`, b.t, b.until - b.t + 0.3, { x: 0 }, { x: -drift }, 'none');
  }
  html += `<div class="glow" style="left:460px;top:0;width:1000px;height:700px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${b.wall?.length ? 272 : 250}px;text-align:center">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${b.wall?.length ? 318 : 300}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1.05;letter-spacing:-0.01em;white-space:nowrap;text-transform:uppercase">${titleHtml}</div>`;
  fadeUp(`#${b.id}-k`, b.t + 0.08, { y: 14 });
  words.forEach((_, k) => flipDown(`#${b.id}-w${k}`, b.t + 0.3 + k * 0.1, { dur: 0.55, tp: 800 }));
  cards.forEach((c, k) => {
    const at = pt(b, c.at, b.t + 0.6 + k * 0.5, `card ${k}`);
    const ccx = x0 + k * (cw + gap) + cw / 2, ccy = 628 + 126;
    html += `<div id="${b.id}-d${k}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:${ccx}px ${ccy}px"><div id="${b.id}-c${k}" class="ccard" style="left:${x0 + k * (cw + gap)}px;top:628px;width:${cw}px;height:253px"><div class="n">${String(k + 1).padStart(2, '0')}</div><div class="tile goldfill">${icon(c.icon ?? 'sparkle')}</div><div class="cl">${esc(c.label)}</div></div></div>`;
    standUp(`#${b.id}-c${k}`, at, { tp: 1100 });
    cue(at + (BUBC ? 0.06 : 0), BUBC ? 'bubble' : 'pop', { i: BUBC ? k : 2 + k * 2, x: x0 + k * (cw + gap) + cw / 2, what: `chapter ${c.label}` });
    if (b.dock && TRK) {   // fly into the tracker pill: shrink, travel, fade as the pill appears
      const pl = TRK.pills[k], cx = x0 + k * (cw + gap) + cw / 2, cy = 628 + 126, tD = b.until - 0.66 + k * 0.07, dd = 0.5;
      add(`#${b.id}-d${k}`, tD, dd, { x: 0, y: 0, scale: 1 }, { x: pl.cx - cx, y: pl.cy - cy, scale: Math.max(0.16, pl.w / cw) }, 'power2.inOut');
      add(`#${b.id}-c${k}`, tD + dd - 0.14, 0.14, { opacity: 1 }, { opacity: 0 }, 'power1.in');
      (TRK.landAt ??= [])[k] = tD + dd - 0.06;
    }
  });
  if (b.dock && TRK) {
    (b.wall?.length ? ['-k', '-wall'] : ['-k']).forEach(sfx => add(`#${b.id}${sfx}`, b.until - 0.7, 0.4, { opacity: 1 }, { opacity: 0 }, 'power1.in'));
    words.forEach((_, k) => add(`#${b.id}-w${k}`, b.until - 0.7, 0.4, { opacity: 1 }, { opacity: 0 }, 'power1.in'));
    cue(b.until - 0.6, 'whoosh', { x: 1500, what: 'chapters dock into the tracker' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.timeline = b => {
  const nodes = b.nodes ?? [], n = nodes.length, y = b.y ?? 470, xL = 330, xR = 1590;
  const xs = nodes.map((_, k) => (n === 1 ? 960 : xL + (xR - xL) * k / (n - 1)));
  let html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:230px;top:196px;font-size:30px">${esc(b.kicker ?? '')}</div>
<div id="${b.id}-tt" style="position:absolute;left:230px;top:236px;font-weight:900;font-size:62px;letter-spacing:-0.005em">${esc(b.title ?? '')}</div>`;
  if (n > 1) html += `<div class="tlineBg" style="left:${xs[0]}px;top:${y - 2}px;width:${xs[n - 1] - xs[0]}px"></div>`;
  fadeUp(`#${b.id}-k`, b.t + 0.1, { y: 12 }); fadeUp(`#${b.id}-tt`, b.t + 0.18, { y: 18 });
  let prevAt = b.t;
  nodes.forEach((nd, k) => {
    const at = pt(b, nd.at, b.t + 0.6 + k, `node ${k}`);
    if (k > 0) {
      const d0 = Math.max(prevAt + 0.1, at - 0.45), x0 = xs[k - 1], x1 = xs[k];
      html += `<div id="${b.id}-ln${k}" class="tline" style="left:${x0}px;top:${y - 3}px;width:${x1 - x0}px;transform:scaleX(0.001)"></div><div id="${b.id}-dt${k}" class="tdot" style="left:${x0}px;top:${y}px;opacity:0"></div>`;
      add(`#${b.id}-ln${k}`, d0, at - d0, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.inOut');
      set(`#${b.id}-dt${k}`, 0, { opacity: 0 });   // hidden until it travels (it used to sit on the line from the start)
      add(`#${b.id}-dt${k}`, d0, at - d0, { opacity: 1, x: 0 }, { opacity: 1, x: x1 - x0 }, 'power2.inOut');
      add(`#${b.id}-dt${k}`, at, 0.2, { opacity: 1 }, { opacity: 0 }, 'power1.in');
      cue(d0 + 0.05, 'draw', { x: (x0 + x1) / 2, what: `timeline line ${k}` });
    }
    html += `<div class="tpulse" id="${b.id}-pu${k}" style="left:${xs[k] - 75}px;top:${y - 75}px"></div>`;
    pulseRing(`${b.id}-pu${k}`, at + 0.1);   // IMPROVED: ignite
    if (nd.gold) html += burst(`${b.id}-bu${k}`, xs[k], y, at + 0.15, { n: 12, r: 120 });
    html += `<div id="${b.id}-nd${k}" class="tnode" style="left:${xs[k] - 150}px;top:${y - 75}px"><div class="tile${nd.gold ? ' goldfill' : ''}" style="width:150px;height:150px;border-radius:36px">${icon(nd.icon ?? 'star')}</div><div id="${b.id}-lb${k}" class="lbl">${esc(nd.label ?? '')}</div><div class="lbl2">${esc(nd.sub ?? '')}</div></div>`;
    standUp(`#${b.id}-nd${k}`, at, { origin: '50% 150px', tp: 900 });
    if (nd.labelAt != null) focusIn(`#${b.id}-lb${k}`, pt(b, nd.labelAt, at + 1, `node ${k} label`), { y: 6, s: 1, blur: 10, dur: 0.38 });
    cue(at, nd.gold ? 'chime' : BUBC ? 'bubble' : 'pop', { i: BUBC && !nd.gold ? k % 3 : 2 + k * 2, x: xs[k], what: `node ${nd.label}` });
    if (nd.chip) {
      const ct = pt(b, nd.chip.at, at + 0.4, `node ${k} chip`);
      html += `<div style="position:absolute;left:${xs[k] - 150}px;width:300px;top:${y - 150}px;text-align:center"><span id="${b.id}-cp${k}" class="chip goldc" style="display:inline-flex;height:46px;font-size:22px">${esc(nd.chip.text)}</span></div>`;
      flipDown(`#${b.id}-cp${k}`, ct, { dur: 0.42, tp: 600 }); cue(ct, 'pop', { i: 6 + k, x: xs[k], what: `chip ${nd.chip.text}` });
    }
    if (nd.note) {
      const nt = pt(b, nd.note.at, at + 0.8, `node ${k} note`);
      html += `<div style="position:absolute;left:${xs[k] - 150}px;width:300px;top:${y + 175}px;text-align:center"><span id="${b.id}-nt${k}" class="chip dark" style="display:inline-flex;height:44px;font-size:20px">${icon(nd.note.icon ?? 'star')}${esc(nd.note.text)}</span></div>`;
      flipDown(`#${b.id}-nt${k}`, nt, { dur: 0.42, tp: 600 }); cue(nt, 'pop', { i: 4, x: xs[k], what: `note ${nd.note.text}` });
    }
    prevAt = at;
  });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.tip = b => {
  const rows = b.rows ?? [], cw = 980, chh = 226 + rows.length * 160, cx = (W - cw) / 2, cy = b.top ?? Math.max(60, (H - 200 - chh) / 2);
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div class="kick" style="position:absolute;left:0;right:0;top:44px;text-align:center;font-size:28px">${esc(b.kicker ?? 'TIP')}</div>
<div style="position:absolute;left:0;right:0;top:86px;text-align:center;font-weight:900;font-size:52px">${esc(b.title ?? '')}</div>
<div class="sub" style="position:absolute;left:90px;top:172px;font-size:22px">${esc(b.cols?.[0] ?? '')}</div><div class="sub" style="position:absolute;right:110px;top:172px;font-size:22px">${esc(b.cols?.[1] ?? '')}</div>`;
  rows.forEach((r, k) => {
    const at = pt(b, r.at, b.t + 0.7 + k * 0.8, `row ${k}`), ry = 220 + k * 160;
    html += `<div id="${b.id}-r${k}" class="trow" style="left:90px;top:${ry}px;opacity:0"><div class="from">${icon(r.from ?? 'shirt')}</div><div class="arr"><b>${esc(r.label ?? '')}</b><div id="${b.id}-d${k}" class="dash" style="transform:scaleX(0.001)"></div></div><div id="${b.id}-to${k}" class="to" style="opacity:0">${icon(r.to ?? r.from ?? 'shirt')}</div><div id="${b.id}-ok${k}" class="okc" style="opacity:0">${icon('check')}</div></div>`;
    flipDown(`#${b.id}-r${k}`, at, { dur: 0.42, tp: 800 });
    add(`#${b.id}-d${k}`, at + 0.1, 0.35, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.out');
    add(`#${b.id}-to${k}`, at + 0.42, 0.5, { rotationY: -90, opacity: 0, transformPerspective: 600 }, { rotationY: 0, opacity: 1, transformPerspective: 600 }, 'power3.out');
    flipDown(`#${b.id}-ok${k}`, at + 0.62, { dur: 0.36, tp: 400 });
    cue(at + 0.1, 'draw', { what: `tip row ${k}` }); cue(at + 0.6, 'check', { i: 3 + k, what: `tip row ${k} ok` });
  });
  html += '</div>';
{ const o = { transformPerspective: 1800, transformOrigin: '50% 0%' };
    add(`#${b.id}-card`, b.t + 0.08, 0.5, { ...o, rotationX: -84, opacity: 0, filter: 'blur(14px)' }, { ...o, rotationX: 7, opacity: 1, filter: 'blur(0px)' }, 'power2.out');   // COMBINED: the card swings down INTO focus (rack focus)
    add(`#${b.id}-card`, b.t + 0.08 + 0.5, 0.34, { ...o, rotationX: 7 }, { ...o, rotationX: 0 }, 'sine.inOut'); }
  cue(b.t + 0.3, 'land', { what: 'tip card' });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.callout = b => {
  const [px, py] = b.pos ?? [960, 110], title = b.title ?? '', sub = b.sub ?? '';
  const pw = 17 + 84 + 22 + Math.max(textW(title, 46, 0.68), textW(sub, 24, 0.55)) + 44;   // estimate, for the arrow start only
  let html = `<div class="ctr" style="left:${px}px;top:${py - 59}px"><div id="${b.id}-p" class="spill"><div class="disc">${icon(b.icon ?? 'globe')}</div><div class="tt"><div class="t1">${esc(title)}</div><div class="t2">${esc(sub)}</div></div><div id="${b.id}-gl" class="gloss"></div></div></div>`;
  focusIn(`#${b.id}-p`, b.t, { y: -16, s: 0.94, blur: 8, dur: 0.5 });   // COMBINED: a note on the glass focuses in (Classic); the gloss is light crossing the glass
  add(`#${b.id}-gl`, b.t + 0.45, 0.85, { x: -200 }, { x: 1300 }, 'power2.inOut');
  cue(b.t + 0.02, 'pop', { i: 5, x: px, what: `callout ${title}` });
  if (b.arrowTo) {
    const [ax, ay] = b.arrowTo, sx = ax < px ? px - pw / 2 - 10 : px + pw / 2 + 10, sy = py;
    const mx = (sx + ax) / 2, my = Math.min(sy, ay) - 70;
    const ang = Math.atan2(ay - my, ax - mx), hl = 26;
    const head = `M${(ax - hl * Math.cos(ang - 0.5)).toFixed(1)} ${(ay - hl * Math.sin(ang - 0.5)).toFixed(1)} L${ax} ${ay} L${(ax - hl * Math.cos(ang + 0.5)).toFixed(1)} ${(ay - hl * Math.sin(ang + 0.5)).toFixed(1)}`;
    html += `<svg class="arrowSvg" viewBox="0 0 1920 1080"><path id="${b.id}-a" d="M${sx} ${sy} Q${mx} ${my} ${ax} ${ay}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/><path id="${b.id}-h" d="${head}" style="opacity:0"/></svg>`;
    const at = b.t + 0.3;
    add(`#${b.id}-a`, at, 0.45, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.inOut');
    add(`#${b.id}-h`, at + 0.4, 0.12, { opacity: 0 }, { opacity: 1 }, 'none');
    cue(at, 'draw', { x: (sx + ax) / 2, what: 'callout arrow' });
  }
  set(`#${b.id}`, b.t, { opacity: 1 });
  add(`#${b.id}`, b.until - 0.25, 0.25, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
R.section = b => {
  const [px, py] = b.pos ?? [960, 96], title = b.title ?? '', sub = b.sub ?? '', num = b.n ?? '';
  const pw = 17 + 84 + 22 + (num ? textW(num, 44, 0.7) + 22 : 0) + Math.max(textW(title, 46, 0.7), textW(sub, 24, 0.55)) + 44;
  if (pw > 1500) warn.push(`beat ${b.i} (section) "${title}" is long for a pill (~${pw.toFixed(0)} px)`);
  const html = `<div class="ctr" style="left:${px}px;top:${py - 59}px"><div id="${b.id}-p" class="spill"><div class="disc">${icon(b.icon ?? 'sparkle')}</div>${num ? `<div class="num">${esc(num)}</div>` : ''}<div class="tt"><div class="t1">${esc(title)}</div><div class="t2">${esc(sub)}</div></div><div id="${b.id}-gl" class="gloss"></div></div></div>`;
  focusIn(`#${b.id}-p`, b.t, { y: -24, s: 0.94, blur: 8, dur: 0.55 });   // COMBINED: on the glass (Classic)
  add(`#${b.id}-gl`, b.t + 0.5, 0.85, { x: -200 }, { x: 1300 }, 'power2.inOut');
  cue(b.t + 0.02, 'pop', { i: 6, x: px, what: `section ${num} ${title}` });
  cue(b.t + 0.02, 'whoosh', { x: px, what: 'section in', gain: -4 });
  set(`#${b.id}`, b.t, { opacity: 1 });
  add(`#${b.id}`, b.until - 0.3, 0.3, { opacity: 1, y: 0 }, { opacity: 0, y: -16 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
// left -> right: a phone (the source) and a result card or money, joined by a dashed arrow
R.flow = b => {
  let html = phoneHtml(`${b.id}-ph`, b.left?.media, { x: 300, y: 220, w: 380, h: 700, rot: -4, t: b.t, dur: b.until - b.t + 0.1 });
add(`#${b.id}-ph`, b.t + 0.05, 0.62, { transformPerspective: 1600, x: -300, y: 220, z: -1400, rotationY: -60, rotation: 20, opacity: 0 }, { transformPerspective: 1600, x: 0, y: 0, z: 0, rotationY: 0, rotation: -4, opacity: 1 }, 'power3.out');
  if (b.left?.chip) {
    const ct = pt(b, b.left.chip.at, b.t + 0.5, 'left chip');
    html += `<span id="${b.id}-lc" class="chip goldc" style="position:absolute;left:300px;top:170px">${icon(b.left.chip.icon ?? 'send')}${esc(b.left.chip.text)}</span>`;
    flipDown(`#${b.id}-lc`, ct, { dur: 0.42, tp: 600 }); cue(ct, 'pop', { i: 4, x: 400, what: 'flow chip' });
  }
  const rt = pt(b, b.right?.at, b.t + 1.1, 'right');
  const arc = 'M700 300 Q930 110 1020 330';
  html += `<svg class="arrowSvg" viewBox="0 0 1920 1080"><defs><mask id="${b.id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><path id="${b.id}-mk" d="${arc}" pathLength="1" style="stroke:#fff;stroke-width:22;fill:none;stroke-dasharray:1;stroke-dashoffset:1"/></mask></defs><path d="${arc}" mask="url(#${b.id}-m)" style="stroke-dasharray:22 18"/><path id="${b.id}-h" d="M996 300 L1020 330 L1028 292" style="opacity:0"/></svg>`;
  add(`#${b.id}-mk`, rt - 0.5, 0.5, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.out');
  add(`#${b.id}-h`, rt - 0.05, 0.1, { opacity: 0 }, { opacity: 1 }, 'none');
  cue(rt - 0.5, 'draw', { x: 850, what: 'flow arrow' });
  html += `<div id="${b.id}-rc" style="position:absolute;left:880px;top:340px;width:820px;height:480px;border-radius:28px;overflow:hidden;border:4px solid rgba(255,255,255,0.85);box-shadow:0 40px 100px rgba(0,0,0,0.55);background:#fff">${b.right?.media ? media(b.right.media, { t: b.t, dur: b.until - b.t + 0.1, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover' }) : ''}</div>`;
{ const o = { transformPerspective: 1800, transformOrigin: '50% 0%' };
    add(`#${b.id}-rc`, rt, 0.5, { ...o, rotationX: -84, opacity: 0 }, { ...o, rotationX: 7, opacity: 1 }, 'power2.out');
    add(`#${b.id}-rc`, rt + 0.5, 0.34, { ...o, rotationX: 7 }, { ...o, rotationX: 0 }, 'sine.inOut'); }
  cue(rt, 'land', { x: 1290, what: 'flow result' });
  if (b.timer) {
    const tt = pt(b, b.timer.at, rt + 0.2, 'timer');
    html += `<span id="${b.id}-tm" class="chip dark" style="position:absolute;left:1180px;top:200px;height:64px;font-size:30px">${icon('clock')}${esc(b.timer.text)}</span>`;
    flipDown(`#${b.id}-tm`, tt, { dur: 0.42, tp: 600 }); cue(tt, 'pop', { i: 7, x: 1300, what: 'timer' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, rt + 0.6, 'pill');
    html += `<div style="position:absolute;left:880px;width:820px;top:860px;text-align:center"><span id="${b.id}-pl" class="chip goldc" style="display:inline-flex">${icon(b.pill.icon ?? 'check')}${esc(b.pill.text)}</span></div>`;
    flipDown(`#${b.id}-pl`, ptm, { dur: 0.42, tp: 600 }); cue(ptm, 'check', { i: 5, x: 1290, what: 'flow pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.payoff = b => {
  const at = pt(b, b.countAt, b.t + 1.6, 'count'), dur = b.countDur ?? 1.2, prefix = b.prefix ?? '$', dec = b.decimals ?? 0;
  let html = `<div class="glow" style="left:1050px;top:120px;width:900px;height:800px"></div>`;
  if (b.tags?.length) {
    html += `<div class="tags" style="left:150px;top:150px">${b.tags.map((g, k) => `<span id="${b.id}-tg${k}" class="chip ${k ? 'dark' : 'goldc'}">${esc(g)}</span>`).join('')}</div>`;
    b.tags.forEach((_, k) => flipDown(`#${b.id}-tg${k}`, b.t + 0.35 + k * 0.08, { dur: 0.42, tp: 500 }));
    cue(b.t + 0.35, 'pop', { i: 3, x: 300, what: 'payoff tags' });
  }
  html += phoneHtml(`${b.id}-ph`, b.media, { x: 150, y: 220, w: 420, h: 760, gold: true, t: b.t, dur: b.until - b.t + 0.1 });
add(`#${b.id}-ph`, b.t + 0.05, 0.62, { transformPerspective: 1600, x: -300, y: 220, z: -1400, rotationY: -60, rotation: 20, opacity: 0 }, { transformPerspective: 1600, x: 0, y: 0, z: 0, rotationY: 0, rotation: -4, opacity: 1 }, 'power3.out');
  if (b.coins) {
    const ct = pt(b, b.coins.at, b.t + 0.7, 'coins');
    html += `<div class="coins" style="left:700px;top:430px;height:220px">${[0, 1, 2, 3, 4, 5].map(k => `<i id="${b.id}-cn${k}" style="top:${170 - k * 30}px"></i>`).join('')}</div>
<div id="${b.id}-cv" style="position:absolute;left:640px;width:310px;top:690px;text-align:center"><div style="font-weight:900;font-size:92px;line-height:1">${esc(b.coins.text)}</div><div class="sub" style="margin-top:6px">${esc(b.coins.label ?? 'CREDITS')}</div></div>`;
    [0, 1, 2, 3, 4, 5].forEach(k => { add(`#${b.id}-cn${k}`, ct + k * 0.07, 0.3, { opacity: 0, y: -60 }, { opacity: 1, y: 0 }, 'power3.out'); cue(ct + k * 0.07 + 0.18, NORISE ? 'bubble' : 'tick', { i: NORISE ? k : 2 + k, x: 790, what: 'coin' }); });
    flipDown(`#${b.id}-cv`, ct + 0.45, { dur: 0.42, tp: 600 });
  }
  html += `<div id="${b.id}-ar" class="dash" style="left:930px;top:560px;width:180px;transform:scaleX(0.001)"></div>`;
  add(`#${b.id}-ar`, at - 0.55, 0.4, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.out'); cue(at - 0.55, 'draw', { x: 1020, what: 'payoff arrow' });
  html += `<div id="${b.id}-cs" class="cash" style="left:1235px;top:250px;height:220px">${[0, 1, 2, 3].map(k => `<i id="${b.id}-cb${k}" style="top:${150 - k * 34}px"></i>`).join('')}</div>`;
  [0, 1, 2, 3].forEach(k => add(`#${b.id}-cb${k}`, at - 0.15 + k * 0.06, 0.3, { opacity: 0, y: -50 }, { opacity: 1, y: 0 }, 'power3.out'));
  const big = prefix + fmtNum(b.to, dec) + (b.suffix ?? '');
  const fs = Math.min(200, Math.floor(700 / (big.length * 0.62)));
  html += numHtml(`${b.id}-num`, prefix + fmtNum(b.from ?? 0, dec) + (b.suffix ?? ''), `position:absolute;left:1100px;width:600px;top:520px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-0.02em`).replace('class="nv"', 'class="nv heroNum"');
  flipDown(`#${b.id}-num`, at - 0.2, { dur: 0.5, origin: '50% 100%', from: 80, tp: 1000 });
  countUp(b, `#${b.id}-num`, { from: b.from ?? 0, to: b.to, prefix, suffix: b.suffix ?? '', dec, at, dur, land: 'cash', x: 1400, ticks: 8 });
  if (b.label) {
    const lt = pt(b, b.label.at, at + dur, 'label');
    html += `<div id="${b.id}-l" style="position:absolute;left:1100px;width:600px;top:${520 + fs + 20}px;text-align:center;font-weight:900;font-size:44px;letter-spacing:0.06em;text-transform:uppercase">${esc(b.label.text)}</div>`;
    flipDown(`#${b.id}-l`, lt, { dur: 0.42, tp: 600 }); cue(lt, 'pop', { i: 5, x: 1400, what: 'payoff label' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, at + dur + 0.5, 'pill');
    html += `<div style="position:absolute;left:1100px;width:600px;top:${520 + fs + 100}px;text-align:center"><span id="${b.id}-p" class="chip goldc" style="display:inline-flex">${icon(b.pill.icon ?? 'bolt')}${esc(b.pill.text)}</span></div>`;
    flipDown(`#${b.id}-p`, ptm, { dur: 0.42, tp: 600 }); cue(ptm, 'pop', { i: 8, x: 1400, what: 'payoff pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};

// ---------------- opening beats ----------------
// Owner, batch 1 (2026-12-14): "the beginning kinda looks not engaging". The proof scene alone held one still
// layout for 8 s with no words on screen and no face. coldopen = the claim as kinetic type, a new picture on each
// part of his sentence (2-3 s each), his face on screen, all landing on his words. story = the backstory as a big
// track that moves one stage per line, instead of a small timeline over the dimmed app.

// The display words land when he says them: each token is matched to the next few spoken words (a digit matches
// its spoken number; a long token matches a word it starts); an unmatched token lands 0.12 s after the previous.
const NUMW = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
function wordTimes(toks, from) {
  let i = words.findIndex(w => w.start >= from - 0.08); if (i < 0) i = words.length;
  let last = from; const out = [];
  for (const tok of toks) {
    const n = nrm(tok), alt = NUMW[n] ?? null; let hit = -1;
    for (let k = i; k < Math.min(words.length, i + 5); k++) if (WN[k] === n || (alt && WN[k] === alt) || (n.length > 3 && WN[k].startsWith(n))) { hit = k; break; }
    if (hit >= 0) { last = Math.max(last, words[hit].start); i = hit + 1; } else last += 0.12;
    out.push(last);
  }
  return out;
}
// A kinetic line: "*gold*" words, "|" breaks the line. Each word slams in (rises, sharpens, settles) on its word.
function kLine(id, text, from, { size = 120, x = 0, y = 0, w = 1920, align = 'center', lh = 1.02, sound = 'pop', sx = 960 } = {}) {
  const lines = String(text).split('|'), parts = [];
  let gold = false, html = '';
  lines.forEach((ln, li) => {
    const mine = [];
    ln.split(/(\*)/).forEach(s => {
      if (s === '*') { gold = !gold; return; }
      s.split(/\s+/).filter(Boolean).forEach(wd => {
        if (/^[,.;:!?…]+$/.test(wd) && mine.length) { parts[mine[mine.length - 1]].wd += wd; return; }   // "*subscribe*, follow": the comma sticks to its word (03 v2 showed "SUBSCRIBE , FOLLOW")
        mine.push(parts.length); parts.push({ wd, gold });
      });
    });
    html += `<div class="klr">${mine.map(k => `<span id="${id}-w${k}" class="kw${parts[k].gold ? ' kg' : ''}">${esc(parts[k].wd)}</span>`).join(' ')}</div>`;
    const wMax = textW(ln.replace(/\*/g, ''), size, 0.66);
    if (wMax > w + 4) warn.push(`kinetic line "${ln.replace(/\*/g, '')}" is ~${Math.round(wMax)} px at ${size} px: wider than its ${w} px box`);
  });
  const ts = wordTimes(parts.map(p => p.wd), from);
  parts.forEach((p, k) => {
    add(`#${id}-w${k}`, ts[k] - 0.05, 0.28, { opacity: 0, y: size * 0.32, scale: p.gold ? 1.3 : 1.12, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }, 'power3.out');
    set(`#${id}-w${k}`, ts[k] + 0.25, { filter: 'none' });
    dryRows.push({ t: ts[k], what: `${id} "${p.wd}"`, said: said(ts[k], 0.3) });
  });
  if (sound && parts.length) cue(ts[0] - 0.02, sound, { i: 6, x: sx, what: `${id} line` });
  return { html: `<div class="kl" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align};font-size:${size}px;line-height:${lh}">${html}</div>`, ts, parts };
}
// his facecam in a circle of diameter d, cropped like the bubble (plan.bubble.face), in sync with his voice
function faceCircle(id, d, t0, dur, style = '', face = null) {
  if (!plan.cam?.src) die('coldopen face shot needs plan.cam');
  const info = probe(plan.cam.src);
  const [fx, fy, fsz] = face ?? plan.bubble?.face ?? [info.w / 2, info.h * 0.45, Math.min(info.w, info.h) * 0.75];
  const k = d / fsz, vw = info.w * k, vh = info.h * k, vx = d / 2 - fx * k, vy = d / 2 - fy * k;   // in cam.mp4 pixels
  const hd = plan.cam.hd && existsSync(join(P, plan.cam.hd)) ? plan.cam.hd : null;   // same picture, 4x the pixels
  if (plan.cam.hd && !hd) warn.push(`plan.cam.hd ${plan.cam.hd} is missing: the face circle uses the ${info.w} px facecam`);
  const v = media({ src: hd ?? plan.cam.src, mediaStart: t0 + (plan.cam.mediaStart ?? 0) }, { t: t0, dur, style: `position:absolute;left:${vx.toFixed(1)}px;top:${vy.toFixed(1)}px;width:${vw.toFixed(1)}px;height:${vh.toFixed(1)}px` });
  return `<div id="${id}" class="coface" style="width:${d}px;height:${d}px;${style}"><div class="cofc">${v}</div></div>`;
}
R.coldopen = b => {
  if (b.exit == null) b.exit = 'flash';
  const shots = b.shots ?? [];
  if (!shots.length) die(`beat ${b.i} (coldopen) needs "shots"`);
  const T = shots.map((s, k) => (k === 0 ? b.t : pt(b, s.at, b.t + k * 2, `shot ${k}`)));
  let html = '';
  shots.forEach((s, k) => {
    const sid = `${b.id}-s${k}`, t0 = T[k], t1 = k + 1 < shots.length ? T[k + 1] : b.until, dur = t1 - t0 + 0.5;
    let inner = '';
    if (s.kind === 'wall') {
      // frame 1: the finished result in a gold phone + the claim; on "all of this" his wall of AI pictures bursts in
      // behind it and his other results fly in around the phone
      const wallAt = pt(b, s.wallAt ?? s.cardsAt, t0 + 0.5, 'wall');
      if (s.wall) {
        inner += `<div id="${sid}-wl" class="cowall"><div class="bgi" style="background-image:url('${esc(s.wall)}')"></div></div><div class="coshade"></div>`;
        add(`#${sid}-wl`, wallAt - 0.06, 0.55, { opacity: 0.28, scale: 1.3 }, { opacity: 1, scale: 1.1 }, 'power3.out');   // faint from frame 1, bursts in on its word
        add(`#${sid}-wl`, wallAt + 0.49, Math.max(0.3, t1 - wallAt), { scale: 1.1 }, { scale: 1.02 }, 'none');
        cue(wallAt - 0.04, 'whoosh', { what: 'wall of AI pictures bursts in', gain: -2 });
      }
      const hw = s.heroW ?? 360, hh = Math.round(hw * 16 / 9), hx = 960 - hw / 2, hy = s.heroY ?? 300;
      const cw = 240, chh = 427, slots = [[-300, 50, -5, 4], [300, 50, 5, 4], [-570, 110, -10, 3], [570, 110, 10, 3]];
      const cts = wordTimes(String(s.cardsText ?? 'all of this').split(/\s+/), wallAt - 0.1);
      (s.cards ?? []).slice(0, 4).forEach((c, j) => {
        const [dx, dy, rot, z] = slots[j], ct = cts[Math.min(j, cts.length - 1)] + (j >= cts.length ? 0.06 * j : 0);
        inner += `<div id="${sid}-c${j}" class="fcard" style="left:${960 + dx - cw / 2}px;top:${hy + dy}px;width:${cw}px;height:${chh}px;z-index:${z};transform:rotate(${rot}deg)">${media(c, { t: t0, dur })}</div>`;
        add(`#${sid}-c${j}`, ct - 0.08, 0.5, { opacity: 0, y: 420, rotation: rot * 3, scale: 0.75 }, { opacity: 1, y: 0, rotation: rot, scale: 1 }, 'power3.out');
        if (BUBC) cue(ct + 0.12, 'bubble', { i: j, x: 960 + dx, what: `cold open card ${j}` });
      });
      inner += `<div style="position:absolute;inset:0;z-index:5">${phoneHtml(`${sid}-hero`, s.hero, { x: hx, y: hy, w: hw, h: hh, gold: true, t: t0, dur, glossId: `${sid}-gl` })}</div>`;
      add(`#${sid}-hero`, t0, Math.max(0.3, t1 - t0), { scale: 1 }, { scale: 1.06 }, 'none');
      add(`#${sid}-gl`, wallAt + 0.1, 0.7, { x: -hw * 1.3 }, { x: hw * 1.3 }, 'power2.inOut');
      const L = kLine(`${sid}-tx`, s.text ?? '', t0, { size: s.size ?? 132, y: 78, w: 1800, x: 60 });
      inner += `<div style="position:absolute;inset:0;z-index:6">${L.html}</div>`;
    } else if (s.kind === 'timer') {
      // a stopwatch rolls from 0:00 to his time as he says it, the ring closing with it; lands on his number
      const from = pt(b, s.from ?? s.at, t0 + 0.1, 'timer start'), land = pt(b, s.land, from + 2, 'timer land');
      const [mm, ss] = String(s.to ?? '2:00').split(':').map(Number), total = mm * 60 + (ss || 0);
      const cy = s.cy ?? 430, R0 = 232;
      if (s.bg) inner += `<div style="position:absolute;inset:0;opacity:0.55">${blurred(s.bg, { blur: 36, dark: 0.45 })}</div><div class="coshade"></div>`;
      inner += `<div class="glow" style="left:460px;top:${cy - 420}px;width:1000px;height:840px"></div>
<svg id="${sid}-rg" class="cotimer" viewBox="0 0 600 600" style="left:${960 - 300}px;top:${cy - 300}px"><circle cx="300" cy="300" r="${R0}" class="trk"/>
<circle id="${sid}-arc" cx="300" cy="300" r="${R0}" pathLength="1" class="arc" transform="rotate(-90 300 300)"/>
${[...Array(12)].map((_, j) => { const a = j / 12 * Math.PI * 2; return `<path d="M${300 + Math.sin(a) * 262} ${300 - Math.cos(a) * 262} L${300 + Math.sin(a) * 280} ${300 - Math.cos(a) * 280}" class="tk"/>`; }).join('')}
<rect x="282" y="20" width="36" height="26" rx="6" class="crown"/></svg>`;
      inner += numHtml(`${sid}-num`, '0:00', `position:absolute;left:0;right:0;top:${cy - 104}px;text-align:center;font-weight:900;font-size:190px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-0.02em;z-index:3`).replace('class="nv"', 'class="nv heroNum"');
      add(`#${sid}-arc`, from, land - from, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power3.out');
      const steps = Math.max(2, Math.round((land - from) * 15)), fmt = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
      for (let j = 1; j <= steps; j++) set(`#${sid}-num .nv`, from + (land - from) * j / steps, { innerText: fmt(j === steps ? total : total * easeOut3(j / steps)) });
      add(`#${sid}-rg`, land, 0.45, { scale: 1.06 }, { scale: 1 }, 'power2.out');
      add(`#${sid}-num`, land, 0.45, { scale: 1.08 }, { scale: 1 }, 'power2.out');
      inner += burst(`${sid}-bs`, 960, cy, land, { n: 14, r: 300, size: 10 });
      cue(from, 'whoosh', { what: 'stopwatch rolls', gain: -3 }); cue(land, 'chime', { what: 'stopwatch lands on his time' });
      if (s.text) inner += kLine(`${sid}-tx`, s.text, pt(b, s.textAt, land - 0.4, 'timer text') - 0.05, { size: s.size ?? 120, y: cy + 290, sound: null }).html;   // .kl sits above the shade
      if (s.chip) {
        const ct = pt(b, s.chip.at, land + 0.4, 'timer chip');
        inner += `<div style="position:absolute;left:0;right:0;top:${cy + 440}px;text-align:center;z-index:6"><span id="${sid}-ch" class="chip goldo" style="display:inline-flex;height:68px;font-size:32px">${icon(s.chip.icon ?? 'clock')}${esc(s.chip.text)}</span></div>`;
        flipDown(`#${sid}-ch`, ct, { dur: 0.4, origin: '50% 100%', from: 90, tp: 600 }); cue(ct, 'pop', { i: 5, what: 'timer chip' });
      }
    } else if (s.kind === 'panel') {
      // his real assistant panel swings in, his finished AI videos beside it, the claim on the right
      const pw = s.panelW ?? 340, ph = Math.round(pw * (s.panelRatio ?? 846 / 318));
      inner += `<div class="glow" style="left:60px;top:40px;width:1000px;height:1000px"></div>`;
      if (s.side) {
        const sw = s.sideW ?? 400, sh = Math.round(sw * (s.sideRatio ?? 2)), st = pt(b, s.sideAt, t0 + 0.35, 'panel side');
        inner += `<div id="${sid}-sd" class="fcard" style="left:${170 + pw + 40}px;top:${540 - sh / 2 + 20}px;width:${sw}px;height:${sh}px;z-index:2;transform:rotate(3deg)">${media(s.side, { t: t0, dur })}</div>`;
        add(`#${sid}-sd`, st, 0.55, { opacity: 0, x: 380, rotation: 14, scale: 0.85 }, { opacity: 1, x: 0, rotation: 3, scale: 1 }, 'power3.out');
        if (BUBC) cue(st + 0.15, 'bubble', { i: 1, x: 900, what: 'his AI videos' });
      }
      inner += `<div id="${sid}-pn" class="fcard" style="left:170px;top:${540 - ph / 2}px;width:${pw}px;height:${ph}px;z-index:3;background:#fff">${media(s.media, { t: t0, dur })}<i id="${sid}-sc" class="coscan"></i></div>`;
      { const o = { transformPerspective: 1600, transformOrigin: '0% 50%' };
        add(`#${sid}-pn`, t0 - 0.04, 0.55, { ...o, opacity: 0, rotationY: 70, x: -200 }, { ...o, opacity: 1, rotationY: 0, x: 0 }, 'power3.out'); }
      add(`#${sid}-sc`, t0 + 0.3, 1.3, { y: -120 }, { y: ph + 40 }, 'power1.inOut');
      const L = kLine(`${sid}-tx`, s.text ?? '', t0, { size: s.size ?? 210, x: 1060, y: 270, w: 820, align: 'left', lh: 0.95, sx: 1400 });
      inner += L.html;
      if (s.chip) {
        const ct = pt(b, s.chip.at, t0 + 1, 'panel chip');
        inner += `<span id="${sid}-ch" class="chip goldc" style="position:absolute;left:1066px;top:${270 + Math.round((s.size ?? 210) * 0.95 * 2) + 40}px;height:78px;font-size:38px;padding:0 30px">${icon(s.chip.icon ?? 'sparkle')}${esc(s.chip.text)}</span>`;
        flipDown(`#${sid}-ch`, ct, { dur: 0.42, tp: 600 }); cue(ct, 'pop', { i: 8, x: 1300, what: 'panel chip' });
      }
    } else if (s.kind === 'face') {
      // his face, big, as he says the punchline; a work meter that barely moves
      // as the first shot (k = 0) his face is there from frame 1 (03: he holds his phone up on the claim)
      const d = s.d ?? 440, fx = 180, fy = 540 - d / 2 - 20, first = k === 0;
      inner += `<div class="glow" style="left:-100px;top:40px;width:1000px;height:1000px"></div>`;
      inner += faceCircle(`${sid}-fc`, d, first ? t0 : t0 - 0.1, first ? dur : dur + 0.1, `position:absolute;left:${fx}px;top:${fy}px`, s.face ?? null);   // s.face: [x, y, size] inside a baked ring
      if (!first) add(`#${sid}-fc`, t0 - 0.06, 0.5, { opacity: 0, scale: 0.7, rotation: -8 }, { opacity: 1, scale: 1, rotation: 0 }, 'power3.out');
      add(`#${sid}-fc`, first ? t0 : t0 + 0.44, Math.max(0.3, t1 - t0), { scale: 1 }, { scale: 1.04 }, 'none');
      const tx = fx + d + 90, tw = 1840 - tx, y1 = s.y ?? 300;
      const n1 = String(s.text ?? '').split('|').length, n2 = String(s.text2 ?? '').split('|').length;
      const L1 = kLine(`${sid}-t1`, s.text ?? '', t0, { size: s.size ?? 92, x: tx, y: y1, w: tw, align: 'left', sx: 1300 });
      const t2From = L1.ts.length ? L1.ts[L1.ts.length - 1] + 0.05 : t0;
      const y2 = y1 + (s.size ?? 92) * 1.15 * n1;
      const L2 = kLine(`${sid}-t2`, s.text2 ?? '', t2From, { size: s.size2 ?? 200, x: tx - 6, y: y2, w: tw, align: 'left', sound: null });
      inner += L1.html + L2.html;
      if (L2.ts.length) cue(L2.ts[0], 'land', { x: 1300, what: 'punchline lands' });
      if (s.meter) {
        const mt = pt(b, s.meter.at, t2From + 0.2, 'meter'), my = y2 + (s.size2 ?? 200) * 1.1 * n2 + 30;
        inner += `<div id="${sid}-mt" class="comet" style="left:${tx}px;top:${my}px;width:${Math.min(760, tw)}px"><div class="lab">${esc(s.meter.label ?? 'Work')}</div><div class="bar"><i id="${sid}-mf"></i></div></div>`;
        fadeUp(`#${sid}-mt`, mt - 0.35, { y: 14, dur: 0.35 });
        add(`#${sid}-mf`, mt, 0.5, { scaleX: 0 }, { scaleX: s.meter.fill ?? 0.05 }, 'power2.out');
      }
    } else die(`beat ${b.i} (coldopen) shot ${k}: unknown kind "${s.kind}" (wall, timer, panel, face)`);
    html += `<div id="${sid}" class="coshot">${inner}</div>`;
    if (k > 0) {   // a hard, fast cut with motion: the new shot punches in as the old one drops back
      add(`#${sid}`, t0 - 0.08, 0.32, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1 }, 'power3.out');
      add(`#${b.id}-s${k - 1}`, t0 - 0.08, 0.26, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }, 'power2.in');
      set(`#${b.id}-fl`, t0 - 0.08, { opacity: 0.55 }); add(`#${b.id}-fl`, t0 - 0.06, 0.22, { opacity: 0.55 }, { opacity: 0 }, 'power2.out');
      if (s.kind !== 'timer') cue(t0 - 0.06, 'whoosh', { what: `cold open cut ${k}`, gain: -3 });
    } else set(`#${sid}`, 0, { opacity: 1 });
  });
  set(`#${b.id}-fl`, 0, { opacity: 0 });
  html += `<div id="${b.id}-fl" class="cofl"></div>`;
  if (b.drone !== false) cue(b.t, 'drone', { i: Math.round((b.until - 0.05 - b.t) * 10), what: 'opening rumble bed' });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko coldopen">${html}</div>`;
};
R.story = b => {
  // the backstory as a track: each stage is a big card in the middle; on the next line the track slides one
  // stage left (the old card dims and recedes, a gold line draws to the new one)
  const st = b.stages ?? [];
  if (!st.length) die(`beat ${b.i} (story) needs "stages"`);
  const CW = b.cardW ?? 820, CH = b.cardH ?? 500, GAP = CW + (b.gap ?? 520), CY = b.cy ?? 250, PAD = 56;
  const T = st.map((s, k) => Math.max(b.t + (k ? 0.3 : 0), pt(b, s.at, b.t + k * 3, `stage ${k}`) - 0.1));
  let cards = '', lines = '';
  st.forEach((s, k) => {
    const x = 960 - CW / 2 + k * GAP, cid = `${b.id}-c${k}`, inW = CW - PAD * 2;
    const tfs = Math.min(104, Math.floor(inW / (String(s.title).length * 0.66)));
    let c = `<div class="stic">${icon(s.icon ?? 'sparkle')}</div><div class="stt" style="font-size:${tfs}px">${esc(s.title)}</div>`;
    let y = 300;
    if (s.sub) { c += `<div class="sts">${esc(s.sub)}</div>`; y = 360; }
    if (s.chip) {
      const ct = pt(b, s.chip.at, T[k] + 0.6, `stage ${k} chip`);
      c += `<div class="strow" style="top:${y + 10}px"><span id="${cid}-ch" class="chip goldc" style="display:inline-flex;height:60px;font-size:28px">${icon(s.chip.icon ?? 'clock')}${esc(s.chip.text)}</span></div>`;
      flipDown(`#${cid}-ch`, ct, { dur: 0.42, origin: '50% 100%', from: 90, tp: 600 }); cue(ct, 'pop', { i: 5, what: `story chip ${k}` });
    }
    (s.items ?? []).forEach((it, j) => {
      const itT = pt(b, it.at, T[k] + 0.5 + j * 0.8, `stage ${k} item ${j}`);
      c += `<div id="${cid}-i${j}" class="stit" style="top:${y + j * 78}px"><span class="xo">${icon('x')}</span>${esc(it.text)}</div>`;
      focusIn(`#${cid}-i${j}`, itT, { x: -24, y: 0, s: 1, blur: 8, dur: 0.38 }); cue(itT, 'deny', { what: `story: ${it.text}` });
    });
    if (s.chips?.length) {
      c += `<div class="strow" style="top:${y + 10}px">${s.chips.map((ch, j) => `<span id="${cid}-p${j}" class="chip dark" style="display:inline-flex;height:60px;font-size:28px;margin:0 8px">${icon(ch.icon ?? 'sparkle')}${esc(ch.text)}</span>`).join('')}</div>`;
      s.chips.forEach((ch, j) => { const pt0 = pt(b, ch.at, T[k] + 0.5 + j * 0.5, `stage ${k} chip ${j}`); flipDown(`#${cid}-p${j}`, pt0, { dur: 0.4, origin: '50% 100%', from: 90, tp: 600 }); cue(pt0, 'pop', { i: 3 + j, what: `story: ${ch.text}` }); });
    }
    if (s.big) {
      const bt = pt(b, s.big.at, T[k] + 0.8, `stage ${k} big`), bfs = Math.min(150, Math.floor(inW / (String(s.big.text).length * 0.66)));
      c += `<div id="${cid}-bg" class="stbig" style="top:${y - 20}px;font-size:${bfs}px">${esc(s.big.text)}</div>`;
      add(`#${cid}-bg`, bt - 0.05, 0.4, { opacity: 0, scale: 1.4, y: 20, filter: 'blur(10px)' }, { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }, 'power3.out');
      set(`#${cid}-bg`, bt + 0.4, { filter: 'none' });
      add(`#${cid}`, bt + 0.3, 0.45, { scale: 1.04 }, { scale: 1 }, 'power2.out');
      c += burst(`${cid}-bs`, CW / 2, y + bfs * 0.45, bt + 0.25, { n: 14, r: 330, size: 10 });
      cue(bt, 'chime', { what: `story: ${s.big.text}` });
    }
    if (y + (s.items?.length ?? 0) * 78 > CH - 20) warn.push(`story stage ${k} runs past its card (${CH} px): fewer items or a taller card`);
    cards += `<div id="${cid}" class="stcard${s.gold ? ' g' : ''}" style="left:${x}px;top:${CY}px;width:${CW}px;height:${CH}px">${c}</div>`;
    if (k === 0) { focusIn(`#${cid}`, T[0], { y: 40, s: 0.92, blur: 12, dur: 0.55 }); cue(T[0] + 0.1, 'whoosh', { what: 'story opens', gain: -3 }); }
    else {
      add(`#${cid}`, T[k] - 0.05, 0.6, { opacity: 0, x: 240, scale: 0.9 }, { opacity: 1, x: 0, scale: 1 }, 'power3.out');
      add(`#${b.id}-tr`, T[k] - 0.1, 0.62, { x: -(k - 1) * GAP }, { x: -k * GAP }, 'power3.inOut');
      add(`#${b.id}-c${k - 1}`, T[k] - 0.1, 0.55, { opacity: 1, scale: 1 }, { opacity: b.dim ?? 0.22, scale: 0.86 }, 'power2.inOut');   // slides off-frame: only the gold line leads in from it
      lines += `<i id="${b.id}-ln${k}" class="stln" style="left:${x - GAP + CW}px;top:${CY + CH / 2 - 3}px;width:${GAP - CW}px"></i>`;
      add(`#${b.id}-ln${k}`, T[k] - 0.05, 0.4, { scaleX: 0 }, { scaleX: 1 }, 'power2.out');
      cue(T[k] - 0.05, 'whoosh', { what: `story stage ${k}`, gain: -5 });
    }
    dryRows.push({ t: T[k], what: `story#${b.i} stage ${k} ${s.title}`, said: said(T[k]) });
  });
  let html = '';
  if (b.kicker) { html += `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${CY - 92}px;text-align:center">${esc(b.kicker)}</div>`; fadeUp(`#${b.id}-k`, b.t + 0.1, { y: 14, dur: 0.4 }); }
  html += `<div id="${b.id}-tr" class="sttrack">${lines}${cards}</div>`;
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};

// ---------------- outro: his face in the middle, his closing words animated ----------------
// Owner (Ryan batch 1 #02, v3): "make Ryan's avatar position in the middle and since he's closing, have some
// animation there animating what he said, so the focus is on what he's saying". The app swings away and his bubble
// leaves it: the same circle flies from the corner to the centre and grows. His words land under it as kinetic type,
// phrase by phrase, each word on the word (they replace the caption pill). Beside him, one picture of what he is
// saying at a time (props: comment box, coupon, date, subscribe button, topic chips). With `end`, the thanks lands
// under his face and the edit fades out on him; without it he flies back into the bubble as the app returns.
const OSVG = {
  chat: '<path d="M4.5 5h15v10.5H10l-5.5 4z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.6 1.6H4.4z"/><path d="M10 20.4a2 2 0 004 0"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 10.2h17M8 3v4M16 3v4"/>',
  link: '<path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2"/>',
  down: '<path d="M12 4v15M6 13l6 6 6-6"/>',
};
const osvg = n => `<svg viewBox="0 0 24 24">${OSVG[n]}</svg>`;
R.outro = b => {
  const lines = b.lines ?? [], props = b.props ?? [];
  if (!lines.length) die(`beat ${b.i} (outro) needs "lines" (his closing words, phrase by phrase)`);
  const bb = plan.cam ? { d: 290, margin: 40, ...(plan.bubble ?? {}) } : null;   // the base bubble (BUB is set up after the beats)
  const d = b.d ?? 440, cx = 960, cy = b.cy ?? 400, bd = bb?.d ?? 202, bm = bb?.margin ?? 23;
  const T0 = b.t - 0.06, fly = b.fly ?? 0.8, sc = bd / d, dx = (W - bm - bd / 2) - cx, dy = (H - bm - bd / 2) - cy;
  const endT = b.end ? pt(b, b.end.at, b.until - 2.6, 'end') : null, stopT = endT ?? b.until;
  const LT = lines.map((l, k) => pt(b, l.at, b.t + k * 2.5, `line ${k}`));
  const ly = cy + d / 2 + 46, size = b.size ?? 80;
  // background: "app" (default) = the app softens in place behind him (a blurred still of this very frame, cropped
  // like the app on screen, fades in over the live app under a dark scrim and vignette, no colour wash: owner v4,
  // the gold glow on the navy room read as a "gradient yellow background", not professional); "room" = v3's room
  let html = '';
  if ((b.bg ?? 'app') === 'app') {
    html += `<div id="${b.id}-bg" class="obg">${blurred({ src: plan.screen.src, mediaStart: T0 + (plan.screen.mediaStart ?? 0) }, { blur: 42, dark: 0.2, crop: SCROP })}<div class="oscrim"></div></div>`;
    add(`#${b.id}-bg`, T0, 0.6, { opacity: 0 }, { opacity: 1 }, 'power2.out');
  } else {
    html += `<div id="${b.id}-gw" class="glow" style="left:${cx - 640}px;top:${cy - 640}px;width:1280px;height:1280px"></div>`;
    add(`#${b.id}-gw`, T0 + 0.2, 0.8, { opacity: 0 }, { opacity: 1 }, 'power1.out');
  }
  // his words, phrase by phrase (silent: his voice is the sound)
  lines.forEach((l, k) => {
    const id = `${b.id}-l${k}`, t1 = k + 1 < lines.length ? LT[k + 1] : stopT;
    const kl = kLine(`${id}k`, l.text, LT[k] - 0.02, { size: l.size ?? size, x: 60, y: 0, w: 1800, sound: null, lh: 1.08 });
    html += `<div id="${id}" class="olin" style="top:${ly}px">${kl.html}</div>`;
    add(`#${id}`, t1 - 0.16, 0.18, { opacity: 1, y: 0 }, { opacity: 0, y: -14 }, 'power2.in');
  });
  // one picture of what he says at a time, beside him
  props.forEach((p, k) => {
    const id = `${b.id}-p${k}`, at = pt(b, p.at, LT[0] + k * 3, `prop ${k} (${p.kind})`);
    const pu = p.until != null ? pt(b, p.until, stopT, `prop ${k} until`) : stopT;
    const side = p.side ?? (k % 2 ? 'right' : 'left'), L = side === 'left', pw = p.w ?? 560;
    const px = L ? cx - d / 2 - 70 - pw : cx + d / 2 + 70, sx = px + pw / 2, top = p.top ?? cy - ({ comment: 58, coupon: 118, date: 82, subscribe: 78, chips: 178, link: 150 }[p.kind] ?? 110);   // centred on his face
    let h = '', container = true;
    if (p.kind === 'comment') {
      h = `<div class="ocom"><div class="ocav">${osvg('chat')}</div><div class="ocin"><i id="${id}-car" class="occar"></i>${esc(p.placeholder ?? 'Add a comment…')}</div><div id="${id}-bt" class="ocbt">${esc(p.button ?? 'Comment')}</div></div>`;
      for (let j = 1; at + j * 0.5 < pu; j++) set(`#${id}-car`, at + j * 0.5, { opacity: j % 2 ? 0 : 1 });
      if (p.pressAt) {
        const pa = pt(b, p.pressAt, at + 0.8, `prop ${k} press`);
        add(`#${id}-bt`, pa, 0.14, { scale: 1 }, { scale: 0.88 }, 'power2.out');
        add(`#${id}-bt`, pa + 0.14, 0.32, { scale: 0.88, backgroundColor: 'rgba(255,255,255,0.10)', color: '#d9dbe3' }, { scale: 1, backgroundColor: ACC, color: '#1d1500' }, 'power3.out');
        cue(pa, 'check', { x: sx, what: 'comment button pressed' });
      }
    } else if (p.kind === 'coupon') {
      h = `<div class="ocp"><div class="ocpk">${esc(p.kicker ?? 'Discount code')}</div><div class="ocpb">${esc(p.big)}</div><div class="ocps">${esc(p.sub ?? '')}</div></div>` + burst(`${id}-bs`, pw / 2, 120, at + 0.22, { n: 12, r: 300, size: 10 });
    } else if (p.kind === 'date') {
      h = `<div class="odt"><div class="odic">${osvg('cal')}</div><div><div class="odk">${esc(p.kicker ?? 'Until')}</div><div class="odv">${String(p.text ?? '').split('|').map(esc).join('<br>')}</div></div></div>`;
    } else if (p.kind === 'subscribe') {
      h = `<div class="osb"><div id="${id}-bt" class="osbt">${icon('play')}<span id="${id}-t1">${esc(p.text ?? 'Subscribe')}</span><span id="${id}-t2" style="display:none">${esc(p.done ?? 'Subscribed')}</span></div><div id="${id}-bl" class="osbl">${osvg('bell')}</div></div>`;
      if (p.pressAt) {
        const pa = pt(b, p.pressAt, at + 0.8, `prop ${k} press`);
        add(`#${id}-bt`, pa, 0.14, { scale: 1 }, { scale: 0.88 }, 'power2.out');
        add(`#${id}-bt`, pa + 0.14, 0.32, { scale: 0.88, backgroundColor: '#e5484d' }, { scale: 1, backgroundColor: 'rgba(255,255,255,0.16)' }, 'power3.out');
        set(`#${id}-t1`, pa + 0.14, { display: 'none' }); set(`#${id}-t2`, pa + 0.14, { display: 'inline' });
        [0, 1, 2, 3].forEach(j => add(`#${id}-bl`, pa + 0.32 + j * 0.1, 0.1, { rotation: j ? (j % 2 ? 16 : -16) : 0 }, { rotation: j % 2 ? -16 : 16 }, 'sine.inOut'));
        add(`#${id}-bl`, pa + 0.72, 0.14, { rotation: 16 }, { rotation: 0 }, 'sine.out');
        add(`#${id}-bl`, pa + 0.3, 0.3, { backgroundColor: 'rgba(255,255,255,0.10)' }, { backgroundColor: `rgba(${ARGB},0.22)` }, 'power1.out');
        cue(pa, 'check', { x: sx, what: 'subscribe pressed' });
      }
    } else if (p.kind === 'chips') {
      container = false;
      const its = p.items ?? [];
      h = `<div class="och${L ? '' : ' r'}">${p.kicker ? `<div id="${id}-k" class="kick">${esc(p.kicker)}</div>` : ''}${its.map((it, j) => `<div><span id="${id}-c${j}" class="chip ${j === its.length - 1 ? 'goldc' : 'dark'} ochip">${icon(it.icon ?? 'sparkle')}${esc(it.text)}</span></div>`).join('')}</div>`;
      if (p.kicker) fadeUp(`#${id}-k`, at - 0.1, { y: 14, dur: 0.4 });
      its.forEach((it, j) => {
        const ct = pt(b, it.at, at + j * 0.8, `prop ${k} chip ${j}`);
        focusIn(`#${id}-c${j}`, ct - 0.04, { x: L ? -50 : 50, y: 0, s: 0.9, blur: 8, dur: 0.42 });
        if (BUBC) cue(ct + 0.06, 'bubble', { i: j % 3, x: sx, what: `outro chip ${it.text}` }); else cue(ct, 'pop', { i: 3 + j, x: sx, what: `outro chip ${it.text}` });
      });
    } else if (p.kind === 'link') {
      // "click the link down below": what the link gives (his words) on a card, a gold "Link below" arrow that
      // presses on pressAt and keeps pointing down (03 v2)
      const its = p.items ?? [];
      h = `<div class="olk"><div class="odic">${osvg(p.icon ?? 'link')}</div><div style="min-width:0"><div class="odk">${esc(p.kicker ?? 'Free')}</div><div class="olkt">${esc(p.title ?? '')}</div>${its.map((it, j) => `<div id="${id}-i${j}" class="olki">${icon(it.icon ?? 'check')}${esc(it.text)}</div>`).join('')}</div></div><div><span id="${id}-ar" class="olka">${osvg('down')}${esc(p.arrow ?? 'Link below')}</span></div>`;
      its.forEach((it, j) => { const ct = pt(b, it.at, at + 0.8 + j * 0.8, `prop ${k} item ${j}`); fadeUp(`#${id}-i${j}`, ct - 0.08, { y: 12, dur: 0.35 }); cue(ct, 'pop', { i: 3 + j, x: sx, what: `outro link ${it.text}` }); });
      const pa = p.pressAt ? pt(b, p.pressAt, at + 0.6, `prop ${k} press`) : at + 0.6;
      add(`#${id}-ar`, pa, 0.14, { scale: 1 }, { scale: 0.88 }, 'power2.out');
      add(`#${id}-ar`, pa + 0.14, 0.32, { scale: 0.88 }, { scale: 1 }, 'power3.out');
      if (p.pressAt) cue(pa, 'check', { x: sx, what: 'link arrow pressed' });
      for (let j = 0; pa + 0.6 + j * 0.7 + 0.7 < pu - 0.2; j++) {   // the arrow keeps pointing down (finite, eased)
        add(`#${id}-ar svg`, pa + 0.6 + j * 0.7, 0.35, { y: 0 }, { y: 6 }, 'sine.inOut');
        add(`#${id}-ar svg`, pa + 0.95 + j * 0.7, 0.35, { y: 6 }, { y: 0 }, 'sine.inOut');
      }
    } else die(`beat ${b.i} (outro) prop ${k}: unknown kind "${p.kind}" (comment, coupon, date, subscribe, chips, link)`);
    html += `<div id="${id}" class="oprop" style="left:${px}px;top:${top}px;width:${pw}px">${h}</div>`;
    if (container) {
      if (p.kind === 'coupon') {
        add(`#${id}`, at - 0.04, 0.45, { opacity: 0, scale: 1.3, rotation: L ? -9 : 9, filter: 'blur(10px)' }, { opacity: 1, scale: 1, rotation: L ? -3 : 3, filter: 'blur(0px)' }, 'power3.out');
        set(`#${id}`, at + 0.42, { filter: 'none' });
        cue(at, 'cash', { x: sx, what: `outro ${p.big}` });
      } else {
        focusIn(`#${id}`, at - 0.04, { x: L ? -60 : 60, y: 0, s: 0.94, blur: 10, dur: 0.5 });
        if (BUBC) cue(at + 0.08, 'bubble', { i: k % 3, x: sx, what: `outro ${p.kind}` }); else cue(at, 'pop', { i: 4, x: sx, what: `outro ${p.kind}` });
      }
    }
    add(`#${id}`, pu - 0.16, 0.2, { opacity: 1 }, { opacity: 0 }, 'power2.in');
  });
  // his face: from the bubble's place in the corner to the centre (the bubble itself goes at that instant)
  html += faceCircle(`${b.id}-fc`, d, T0, b.until - T0 + 0.2, `left:${cx - d / 2}px;top:${cy - d / 2}px;z-index:4`, b.face ?? null);
  set(`#${b.id}`, T0, { opacity: 1 });
  if (bb) set('#bub', T0, { opacity: 0 });
  add(`#${b.id}-fc`, T0, fly, { x: dx, y: dy, scale: sc }, { x: 0, y: 0, scale: 1 }, 'power3.inOut');
  add(`#${b.id}-fc`, T0 + fly, Math.max(0.5, stopT - T0 - fly), { scale: 1 }, { scale: 1.04 }, 'none');
  if (b.end) {
    // the thanks under his face; his picture holds (the source's last frame), a little quieter, as it fades out
    const ey = ly + 4;
    html += `<div id="${b.id}-ek" class="kick" style="position:absolute;left:0;right:0;top:${ey}px;text-align:center;font-size:28px;z-index:6">${esc(b.end.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${ey + 46}px;text-align:center;z-index:6"><span id="${b.id}-et" class="esTitle" style="font-size:${b.end.size ?? 88}px">${esc(b.end.title ?? 'Thanks for watching')}<i id="${b.id}-eg" class="esGlint"></i></span></div>
<div id="${b.id}-el" class="esLine" style="left:${960 - 260}px;top:${ey + 46 + (b.end.size ?? 88) * 1.1 + 22}px;width:520px;z-index:6"></div>`;
    add(`#${b.id}-el`, endT + 0.2, 0.6, { scaleX: 0.001 }, { scaleX: 1 }, 'power3.inOut');
    flipDown(`#${b.id}-et`, endT + 0.3, { dur: 0.6, tp: 1000 });
    if (b.end.kicker) flipDown(`#${b.id}-ek`, endT + 0.55, { dur: 0.45, origin: '50% 100%', from: 90 });
    set(`#${b.id}-eg`, 0, { opacity: 0 });
    add(`#${b.id}-eg`, endT + 1.3, 1.0, { x: -160, opacity: 0.85 }, { x: 1500, opacity: 0.85 }, 'power2.inOut');
    set(`#${b.id}-eg`, endT + 2.35, { opacity: 0 });
    add(`#${b.id}-fc`, endT, 0.8, { filter: 'saturate(1) brightness(1)' }, { filter: 'saturate(0.8) brightness(0.88)' }, 'power1.out');
    cue(endT + 0.4, 'chime', { what: 'end card', gain: -3 });
    b.endT = endT;
  } else if (b.until < D - 0.3) {
    add(`#${b.id}-fc`, b.until - 0.35, 0.35, { opacity: 1 }, { opacity: 0 }, 'power1.in');
    set(`#${b.id}`, b.until, { opacity: 0 });
    if (bb) set('#bub', b.until - 0.14, { opacity: 1 });   // back on the app as it swings home
  }
  b.exitKind = 'outro';
  dryRows.push({ t: T0, what: `outro#${b.i} face flies to the centre`, said: said(T0) });
  return `<div id="${b.id}" class="tko outro${(b.bg ?? 'app') === 'app' ? ' oapp' : ''}">${html}</div>`;
};

// ---------------- retention beats ----------------
let ringsHtml = '';
// ring: a highlight drawn around a real UI element (recording px) on the word that names it; lives inside the
// screen layer, so it follows any camera push.
R.ring = b => {
  const [x0, y0, x1, y1] = rawRect(b.rect), pad = b.pad ?? 7, rr = b.radius ?? 14;
  const x = x0 - pad, y = y0 - pad, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  ringsHtml += `<svg id="${b.id}" class="ring" style="left:${x - 8}px;top:${y - 8}px;width:${w + 16}px;height:${h + 16}px" viewBox="0 0 ${w + 16} ${h + 16}"><rect class="rg" x="8" y="8" width="${w}" height="${h}" rx="${rr}" pathLength="1"/><rect id="${b.id}-r" class="rl" x="8" y="8" width="${w}" height="${h}" rx="${rr}" pathLength="1"/></svg>`;
  set(`#${b.id}`, b.t, { opacity: 1 });
  add(`#${b.id}-r`, b.t, 0.42, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.out');
  add(`#${b.id}`, b.t, 0.42, { scale: 1.06 }, { scale: 1 }, 'power2.out');
  add(`#${b.id}`, b.until - 0.22, 0.22, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  if (NORISE) cue(b.t + 0.02, 'bubble', { i: beats.filter(o => o.type === 'ring' && o.t < b.t).length, x: x + w / 2, what: `ring ${b._ ?? ''}` });   // owner: the bubble, not a climbing tick
  else cue(b.t + 0.02, 'tick', { i: b.pitch ?? 6, x: x + w / 2, what: `ring ${b._ ?? ''}`, gain: 4 });
  if (b.label) {
    const lx = x + w + 14, ly = y + h / 2 - 22;
    ringsHtml += `<div class="ctr" style="left:${lx}px;top:${ly}px;width:auto"><div id="${b.id}-lb" class="chip goldc" style="height:44px;font-size:20px;position:relative">${esc(b.label)}</div></div>`;
    focusIn(`#${b.id}-lb`, b.t + 0.12, { y: 0, x: -14, s: 0.96, blur: 8, dur: 0.35 });
    add(`#${b.id}-lb`, b.until - 0.22, 0.22, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  }
  return '';
};
// focus: a slow camera push on part of the app (recording px), then back; "hold" keeps the push to the end
R.focus = b => {
  const [x0, y0, x1, y1] = rawRect(b.rect), z = Math.min(b.zoom ?? 1.12, Math.min(W / (x1 - x0), H / (y1 - y0)));
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let tx = W / 2 - z * cx, ty = H / 2 - z * cy;
  tx = Math.min(0, Math.max(W - z * W, tx)); ty = Math.min(0, Math.max(H - z * H, ty));
  const inD = b.inDur ?? Math.min(1.2, (b.until - b.t) * 0.6);
  add('#scr', b.t, b.drift ? b.until - b.t - 0.55 : inD, { scale: 1, x: 0, y: 0 }, { scale: z, x: tx, y: ty }, b.drift ? 'power1.inOut' : 'sine.inOut');
  add('#scr', b.until - 0.55, 0.55, { scale: z, x: tx, y: ty }, { scale: 1, x: 0, y: 0 }, 'sine.inOut');
  dryRows.push({ t: b.t, what: `focus x${z.toFixed(2)} ${b._ ?? ''}`, said: said(b.t) });
  return '';
};
// checklist: a compact card listing what the voice names, one check per item, then a gold "all in one" bar
R.checklist = b => {
  const [px, py] = b.pos ?? [1400, 330], wd = b.w ?? 450, items = b.items ?? [];
  let html = `<div id="${b.id}-cd" class="cl-card" style="left:${px}px;top:${py}px;width:${wd}px"><div class="kick" style="font-size:20px;letter-spacing:0.26em">${esc(b.title ?? '')}</div>`;
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.4 + k * 0.6, `item ${k}`);
    html += `<div id="${b.id}-r${k}" class="cl-row"><div class="cl-ic">${icon(it.icon ?? 'check')}</div><div class="cl-tx">${esc(it.text)}</div><div id="${b.id}-ok${k}" class="okc" style="opacity:0">${icon('check')}</div></div>`;
    focusIn(`#${b.id}-r${k}`, at, { y: 0, x: 26, s: 1, blur: 8, dur: 0.38 });
    focusIn(`#${b.id}-ok${k}`, at + 0.2, { y: 0, s: 0.5, blur: 4, dur: 0.3, ease: 'power3.out' });   // no bounce (owner)
    cue(at + 0.2, 'check', { i: 3 + k, x: px + wd / 2, what: `check ${it.text}`, gain: -3 });
  });
  if (b.done) {
    const dt = pt(b, b.done.at, b.until - 1, 'done');
    html += `<div id="${b.id}-dn" class="cl-done">${icon('sparkle')}${esc(b.done.text)}</div>`;
    focusIn(`#${b.id}-dn`, dt, { y: 14, s: 0.96, blur: 10, dur: 0.4 }); cue(dt, 'chime', { x: px + wd / 2, what: 'all in one' });
  }
  html += `</div>`;
  focusIn(`#${b.id}-cd`, b.t, { y: 0, x: 60, s: 0.98, blur: 10, dur: 0.5 });
  add(`#${b.id}-cd`, b.until - 0.3, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  cue(b.t + 0.1, 'whoosh', { x: px + wd / 2, what: 'checklist in', gain: -4 });
  return `<div id="${b.id}" class="pin" style="inset:0;opacity:1">${html}</div>`;
};
// stack: "what most creators stop at" - chips on their words, a soft note, a strike, then the reveal
R.stack = b => {
  // DEPTH: the card swings down from its top edge; chips flip in on their words; struck; then the whole card
  // TURNS OVER to its back: "there's a lot more to it"
  // the card fits its chips (03 v1 + v2: four tool names were ~1450 px in the 1180 px card and stuck out both sides,
  // the owner caught it after delivery): compact chips when they do not fit, then the card grows, up to 1680 px
  const items = b.items ?? [], chipW = sm => items.reduce((a, it, k) => a + (k ? 22 : 0) + (sm ? 92 : 114) + textW(it.text, sm ? 28 : 32, 0.56), 0);
  const sm = chipW(false) > 1180 - 120, rowW = chipW(sm);
  const cw = Math.min(W - 240, Math.max(1180, Math.round(rowW + 120))), cx = (W - cw) / 2, cy = b.top ?? 300, chh = 330, tp = { transformPerspective: 1800 };
  if (rowW + 120 > W - 240) warn.push(`beat ${b.i} (stack): the chips need ~${Math.round(rowW)} px, more than the widest card holds: shorten them or use fewer`);
  const skW = Math.max(660, Math.min(cw - 60, Math.round(rowW + 28)));
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div class="kick" style="position:absolute;left:0;right:0;top:46px;text-align:center;font-size:28px">${esc(b.kicker ?? '')}</div>
<div id="${b.id}-row" style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center;gap:22px">`;
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.5 + k * 0.7, `item ${k}`);
    html += `<div id="${b.id}-i${k}" class="st-chip${sm ? ' sm' : ''}">${icon(it.icon ?? 'phone')}${esc(it.text)}</div>`;
    flipDown(`#${b.id}-i${k}`, at, { dur: 0.45, tp: 700 }); cue(at, 'pop', { i: 3 + k * 2, what: `stack ${it.text}` });
  });
  html += `</div>`;
  if (b.note) {
    const nt = pt(b, b.note.at, b.t + 2, 'note');
    html += `<div id="${b.id}-nt" style="position:absolute;left:0;right:0;top:214px;text-align:center;font-weight:700;font-size:26px;color:#9fe0b4;letter-spacing:0.06em">${esc(b.note.text)}</div>`;
    flipDown(`#${b.id}-nt`, nt, { dur: 0.4, tp: 600 }); cue(nt, 'check', { i: 4, what: 'note', gain: -4 });
  }
  if (b.strike) {
    const st = pt(b, b.strike.at, b.t + 3, 'strike');
    html += `<div id="${b.id}-sk" style="position:absolute;left:${cw / 2 - skW / 2}px;top:${sm ? 142 : 148}px;width:${skW}px;height:5px;border-radius:3px;background:${ACC};transform-origin:0 50%;box-shadow:0 0 14px rgba(${ARGB},0.6)"></div>`;
    set(`#${b.id}-sk`, 0, { opacity: 0 }); set(`#${b.id}-sk`, st, { opacity: 1 });   // its glow showed as a gold dot at scaleX 0.001 (03 v3)
    add(`#${b.id}-sk`, st, 0.4, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.inOut');
    add(`#${b.id}-row`, st + 0.1, 0.4, { opacity: 1 }, { opacity: 0.38 }, 'power1.out');
    cue(st, 'draw', { what: 'strike' });
  }
  html += `</div>`;
  add(`#${b.id}-card`, b.t + 0.08, 0.5, { ...tp, rotationX: -84, opacity: 0, transformOrigin: '50% 0%', filter: 'blur(14px)' }, { ...tp, rotationX: 7, opacity: 1, transformOrigin: '50% 0%', filter: 'blur(0px)' }, 'power2.out');
  add(`#${b.id}-card`, b.t + 0.58, 0.34, { ...tp, rotationX: 7, transformOrigin: '50% 0%' }, { ...tp, rotationX: 0, transformOrigin: '50% 0%' }, 'sine.inOut');
  cue(b.t + 0.3, 'land', { what: 'stack card' });
  if (b.result) {
    const rt = pt(b, b.result.at, b.until - 2, 'result');
    html += `<div id="${b.id}-bk" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px;border-color:rgba(${ARGB},0.55);box-shadow:0 0 70px rgba(${ARGB},0.18),0 40px 120px rgba(0,0,0,0.55)">
<div class="kick" style="position:absolute;left:0;right:0;top:56px;text-align:center;font-size:26px">${esc(b.result.kicker ?? 'AS A CREATOR')}</div>
<div style="position:absolute;left:0;right:0;top:112px;text-align:center;font-weight:900;font-size:76px;text-transform:uppercase;letter-spacing:0.01em"><span class="gold">${esc(b.result.text)}</span></div>
<div style="position:absolute;left:0;right:0;top:222px;text-align:center;font-weight:700;font-size:26px;letter-spacing:0.2em;color:#c7cad3;text-transform:uppercase">${esc(b.result.sub ?? '')}</div></div>`;
    set(`#${b.id}-bk`, 0, { opacity: 0 });
    add(`#${b.id}-card`, rt - 0.1, 0.24, { ...tp, rotationY: 0, transformOrigin: '50% 50%' }, { ...tp, rotationY: 90, transformOrigin: '50% 50%' }, 'power2.in');
    set(`#${b.id}-card`, rt + 0.14, { opacity: 0 });
    add(`#${b.id}-bk`, rt + 0.14, 0.4, { ...tp, opacity: 1, rotationY: -90 }, { ...tp, opacity: 1, rotationY: 0 }, 'power2.out');
    cue(rt + 0.1, 'whoosh', { what: 'card turns over', gain: -4 }); cue(rt + 0.4, 'chime', { what: 'reveal' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.teaser = b => {
  const L = b.left ?? {}, Rt = b.right ?? {}, d = 360, lx = 330, ly = 300, phw = 400, phh = 720, px = 1150, py = 150;
  let html = `<div class="glow" style="left:460px;top:-140px;width:1000px;height:720px"></div>
<div style="position:absolute;left:0;right:0;top:56px;text-align:center"><span id="${b.id}-k" class="chip dark" style="display:inline-flex;height:52px;font-size:22px;letter-spacing:0.22em"><span class="rdot"></span>${esc(b.kicker ?? 'COMING UP')}</span></div>`;
  const camSrc = L.sync ? { src: L.src, mediaStart: b.t } : L.src;
  html += `<div id="${b.id}-cam" style="position:absolute;left:${lx}px;top:${ly}px;width:${d}px;height:${d}px;border-radius:50%;overflow:hidden;box-shadow:0 0 44px rgba(${hex(RING).join(',')},0.45),0 30px 80px rgba(0,0,0,0.55)">${media(camSrc, { t: b.t, dur: b.until - b.t + 0.1, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover' })}</div>
<div id="${b.id}-ll" class="plabel" style="left:${lx - 40}px;width:${d + 80}px;top:${ly + d + 34}px;text-align:center;font-size:26px">${esc(L.label ?? 'You film it')}</div>`;
  focusIn(`#${b.id}-cam`, b.t + 0.12, { y: 0, s: 0.85, blur: 12, dur: 0.5, ease: 'power3.out' });
  focusIn(`#${b.id}-ll`, b.t + 0.35, { y: 8, s: 1, blur: 8, dur: 0.35 });
  cue(b.t + 0.15, 'pop', { i: 3, x: lx + d / 2, what: 'teaser cam' });
  // arrow
  const ax0 = lx + d + 60, ax1 = px - 60, ay = ly + d / 2;
  html += `<div id="${b.id}-ar" class="dash" style="left:${ax0}px;top:${ay}px;width:${ax1 - ax0}px;transform-origin:0 50%"></div>`;
  const rt = pt(b, Rt.at, b.t + 0.9, 'right');
  add(`#${b.id}-ar`, rt - 0.45, 0.4, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.out'); cue(rt - 0.45, 'draw', { x: 960, what: 'teaser arrow' });
  html += phoneHtml(`${b.id}-ph`, Rt.media, { x: px, y: py, w: phw, h: phh, gold: true, t: b.t, dur: b.until - b.t + 0.1 });
  riseIn(`#${b.id}-ph`, rt, { from: 520, over: 36, rise: 0.42, settle: 0.38, ease: 'power2.out', rot: [6, 0] });
  html += `<div id="${b.id}-rl" class="plabel" style="left:${px - 40}px;width:${phw + 80}px;top:${py + phh + 26}px;text-align:center;font-size:26px;color:${ACC}">${esc(Rt.label ?? 'AI makes it')}</div>`;
  focusIn(`#${b.id}-rl`, rt + 0.3, { y: 8, s: 1, blur: 8, dur: 0.35 });
  cue(rt + 0.1, 'whoosh', { x: px + phw / 2, what: 'teaser phone' });
  if (b.claim) {
    const ct = pt(b, b.claim.at, b.until - 1.5, 'claim');
    html += `<div style="position:absolute;left:${px - 60}px;width:${phw + 120}px;top:${py + 40}px;text-align:center;z-index:8"><span id="${b.id}-cl" class="chip goldc" style="display:inline-flex">${icon('sparkle')}${esc(b.claim.text)}</span></div>`;
    focusIn(`#${b.id}-cl`, ct, { y: 10, s: 0.94, blur: 8, dur: 0.38 }); cue(ct, 'pop', { i: 8, x: px + phw / 2, what: 'claim' });
  }
  focusIn(`#${b.id}-k`, b.t + 0.05, { y: -10, s: 0.96, blur: 8, dur: 0.35 }); cue(b.t + 0.05, 'pop', { i: 1, what: 'coming up' });
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};

// converge: chips next to UI items (recording px) fly together into one pill on the merge word
R.converge = b => {
  const items = b.items ?? [], [tx, ty] = b.target;
  let html = '';
  const pos = items.map(it => { const [, y0, x1, y1] = rawRect(it.rect); return [x1 + 30, (y0 + y1) / 2 - 23]; });
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + k * 0.6, `item ${k}`), [cx, cy] = pos[k];
    html += `<div id="${b.id}-c${k}" class="cv-chip" style="left:${cx}px;top:${cy}px">${icon(it.icon ?? 'check')}${esc(it.text)}</div>`;
    focusIn(`#${b.id}-c${k}`, at + 0.12, { y: 0, x: -18, s: 0.96, blur: 8, dur: 0.38 });
    cue(at + 0.12, 'pop', { i: 4 + k * 2, x: cx, what: it.text });
  });
  const mt = pt(b, b.merge.at, b.until - 1.2, 'merge');
  items.forEach((_, k) => { const [cx, cy] = pos[k]; add(`#${b.id}-c${k}`, mt + k * 0.04, 0.48, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: tx - cx - 120, y: ty - cy + 18, opacity: 0, scale: 0.7 }, 'power2.in'); });
  html += `<div class="ctr" style="left:${tx}px;top:${ty}px"><div id="${b.id}-m" class="cv-merge">${icon('sparkle')}${esc(b.merge.text)}</div></div>`;
  focusIn(`#${b.id}-m`, mt + 0.42, { y: 0, s: 0.82, blur: 10, dur: 0.45, ease: 'power3.out' });
  cue(mt + 0.45, 'chime', { what: b.merge.text });
  set(`#${b.id}`, b.t, { opacity: 1 }); add(`#${b.id}`, b.until - 0.3, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
// IMPROVED (new): a callback to the chapter cards - three compact pills drop in at the top; the active one lights
R.recap = b => {
  const items = b.items ?? [], fs = 22, gap = 14, wds = items.map((it, k) => Math.round(textW(`${String(k + 1).padStart(2, '0')} ${it.label}`, fs, 0.7) + 82));
  const total = wds.reduce((a, c) => a + c, 0) + gap * (items.length - 1);
  let x = (W - total) / 2, html = '';
  items.forEach((it, k) => {
    html += `<div id="${b.id}-p${k}" class="rc-pill" style="left:${x}px;top:${b.top ?? 120}px;width:${wds[k]}px">${icon(it.icon ?? 'sparkle')}<b>${String(k + 1).padStart(2, '0')}</b>${esc(it.label)}</div>`;
    flipDown(`#${b.id}-p${k}`, b.t + k * 0.09, { dur: 0.5, tp: 600 });
    cue(b.t + k * 0.08 + 0.05, 'pop', { i: 2 + k * 2, x: x + wds[k] / 2, what: `recap ${it.label}` });
    x += wds[k] + gap;
  });
  if (b.active) {
    const at = pt(b, b.active.at, b.until - 1.5, 'active'), k = b.active.index ?? 0;
    add(`#${b.id}-p${k}`, at, 0.35, { backgroundColor: 'rgba(18,19,26,0.92)', color: '#e9ebf0' }, { backgroundColor: ACC, color: '#1d1500' }, 'power1.out');
    add(`#${b.id}-p${k}`, at, 0.45, { scale: 1.12 }, { scale: 1 }, 'power2.out');
    cue(at, 'chime', { what: 'chapter 01 next', gain: -3 });
  }
  set(`#${b.id}`, b.t, { opacity: 1 });
  if (b.until < D - 0.2) add(`#${b.id}`, b.until - 0.3, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
// ===== full-length formats in the depth motion language (prompt, vault, end slate; one use each) =====
function titleSpans(id, title) {
  let gold = false, k = 0;
  return String(title ?? '').split('|').map(line => line.trim().split(/\s+/).map(w => {
    const open = w.startsWith('*'), close = w.endsWith('*'); if (open) gold = true;
    const out = `<span id="${id}-w${k++}" style="display:inline-block" class="${gold ? 'gold' : ''}">${esc(w.replace(/\*/g, ''))}</span>`;
    if (close) gold = false; return out;
  }).join(' ')).join('<br>');
}
const titleWords = title => String(title ?? '').replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length;
const swingDown = (sel, t, blur = 0) => { const o = { transformPerspective: 1800, transformOrigin: '50% 0%' }, f = blur ? [{ filter: `blur(${blur}px)` }, { filter: 'blur(0px)' }] : [{}, {}];
  add(sel, t, 0.5, { ...o, rotationX: -84, opacity: 0, ...f[0] }, { ...o, rotationX: 7, opacity: 1, ...f[1] }, 'power2.out');
  add(sel, t + 0.5, 0.34, { ...o, rotationX: 7 }, { ...o, rotationX: 0 }, 'sine.inOut'); };
R.prompt = b => {
  // the app's prompt rebuilt large: the bar swings down from its top edge; each word types in on the moment he says
  // it; @tokens flip down as gold chips; notes flip down under the bar on their words
  // a word with "br": true starts a second line (owner, Ryan batch 1 #02: show everything he types this way, and
  // long typed text did not fit the one-line bar)
  const words = b.words ?? [], rows = 1 + words.filter((w, k) => k && w.br).length;
  const bx = 180, bw = 1560, bh = b.h ?? 140 + (rows - 1) * 84, by = 410 - (rows - 1) * 42;
  let html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:${bx + 6}px;top:${by - 66}px;font-size:30px;display:flex;align-items:center;gap:14px;white-space:nowrap">${icon(b.icon ?? 'sparkle')}${esc(b.kicker ?? 'Directions')}</div>
<div id="${b.id}-bar" class="pBar" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px"><div class="pRows"><div class="pRow">`;
  let prev = b.t - 0.3, rowW = 0;
  const fitRow = () => { if (rowW > bw - 104) warn.push(`beat ${b.i} (prompt): a line is ~${Math.round(rowW)} px in a ${bw - 104} px bar: start a new line with "br": true`); rowW = 0; };
  words.forEach((w, k) => {
    if (k && w.br) { fitRow(); html += `</div><div class="pRow">`; }
    rowW += (rowW ? 18 : 0) + textW(w.text, 48, 0.55) + (w.chip ? 36 : 0);
    const at = tm(w.at ?? w.text, prev, `beat ${b.i} word ${k}`) ?? prev + 0.3; prev = at;
    dryRows.push({ t: at, what: `${b.type}#${b.i} types "${w.text}"`, said: said(at) });
    html += `<span id="${b.id}-t${k}" class="${w.chip ? 'pChip' : 'pWord'}" style="opacity:0">${esc(w.text)}</span>`;
    if (w.chip) { flipDown(`#${b.id}-t${k}`, at - 0.04, { dur: 0.38, tp: 500 }); cue(at, 'pop', { i: 5 + k % 4, what: `token ${w.text}` }); }
    else add(`#${b.id}-t${k}`, at - 0.04, 0.16, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, 'power2.out');
  });
  fitRow();
  html += `</div></div></div><div class="pNotes" style="left:${bx}px;top:${by + bh + 34}px;width:${bw}px">`;
  { const nw = (b.notes ?? []).reduce((a, n) => a + 22 + 70 + textW(`${n.token}${n.text}`, 22, 0.72), 0);   // notes wrap under the bar (03 v2: a 4th note ran off the frame)
    if (nw > bw * 2) warn.push(`beat ${b.i} (prompt): the notes need ~${Math.round(nw)} px, more than two rows under the bar: shorten them`); }
  (b.notes ?? []).forEach((n, k) => {
    const at = pt(b, n.at, b.t + 2 + k, `note ${k}`);
    html += `<span id="${b.id}-n${k}" class="chip dark" style="display:inline-flex;height:56px;font-size:22px">${icon(n.icon ?? 'arrow')}<b class="pNt">${esc(n.token)}</b>${esc(n.text)}</span>`;
    flipDown(`#${b.id}-n${k}`, at, { dur: 0.42, tp: 600 }); cue(at, 'pop', { i: 2 + k, what: `note ${n.text}`, gain: -3 });
  });
  html += '</div>';
  swingDown(`#${b.id}-bar`, b.t + 0.08, 14);   // COMBINED: the bar swings down into focus while the app goes soft
  flipDown(`#${b.id}-k`, b.t + 0.2, { dur: 0.42, origin: '50% 100%', from: 90 });
  cue(b.t + 0.3, 'land', { what: 'prompt bar', gain: -2 });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.vault = b => {
  // a kept collection: split-flap title on the left; a gold-framed vault on the right; each tile flips down into its
  // slot on its word; a gold lock flips up onto the frame's top edge on the lock word
  const items = (b.items ?? []).slice(0, 4), fx = 960, fy = 236, fw = 800, fh = 620, tw = 340, th = 250, g = 40;
  let html = `<div class="glow" style="left:820px;top:140px;width:1080px;height:820px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:150px;top:350px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:150px;top:404px;font-weight:900;font-size:124px;line-height:1.02;text-transform:uppercase;white-space:nowrap">${titleSpans(b.id, b.title)}</div>
<div id="${b.id}-fr" class="vFrame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px"></div>`;
  flipDown(`#${b.id}-k`, b.t + 0.1, { dur: 0.42, origin: '50% 100%', from: 90 });
  for (let k = 0; k < titleWords(b.title); k++) flipDown(`#${b.id}-w${k}`, b.t + 0.2 + k * 0.1, { dur: 0.55, tp: 800 });
  swingDown(`#${b.id}-fr`, b.t + 0.25);
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.8 + k * 0.6, `tile ${k}`), x = fx + g + (k % 2) * (tw + g), y = fy + g + Math.floor(k / 2) * (th + g);
    html += `<div id="${b.id}-v${k}" class="vTile" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px"><div class="n">${String(k + 1).padStart(2, '0')}</div><div class="disc">${icon(it.icon ?? 'sparkle')}</div><div class="vl">${esc(it.label)}</div></div>`;
    flipDown(`#${b.id}-v${k}`, at - 0.06, { dur: 0.5, tp: 900 });
    cue(at, BUBC ? 'bubble' : 'pop', { i: BUBC ? k : 2 + k * 2, x, what: `vault ${it.label}` });
  });
  if (b.lock) {
    const lt = pt(b, b.lock.at, b.until - 1.2, 'lock');
    html += `<div class="ctr" style="left:${fx + fw / 2}px;top:${fy - 36}px"><span id="${b.id}-lk" class="chip goldc" style="display:inline-flex;height:72px;font-size:30px;padding:0 34px">${icon('lock')}${esc(b.lock.text)}</span></div>`;
    flipDown(`#${b.id}-lk`, lt, { dur: 0.45, origin: '50% 100%', from: 90, tp: 600 });
    add(`#${b.id}-fr`, lt + 0.38, 0.5, { boxShadow: '0 0 0px rgba(252,212,68,0)' }, { boxShadow: '0 0 60px rgba(252,212,68,0.45)' }, 'power2.out');
    cue(lt + 0.3, 'land', { what: 'vault locks' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.point = b => {
  // COMBINED: a numbered point in the room (the benchmark's numbered spine: each main point restarts attention). The
  // pane swings away under the gold light, the kicker ("STEP 2") flips down, the title flips in word by word like a
  // split-flap board, a gold line draws under it, the sub focuses in; the pane carries the light back home.
  const lines = String(b.title ?? '').split('|'), longest = Math.max(...lines.map(l => l.replace(/\*/g, '').trim().length), 1);
  const fs = Math.min(150, Math.floor(1560 / (longest * 0.66))), top = 540 - (lines.length * fs * 1.04) / 2;
  let k = 0, gold = false;
  const title = lines.map(line => line.trim().split(/\s+/).map(w => { const open = w.startsWith('*'), close = w.endsWith('*'); if (open) gold = true; const o = `<span id="${b.id}-w${k++}" style="display:inline-block" class="${gold ? 'gold' : ''}">${esc(w.replace(/\*/g, ''))}</span>`; if (close) gold = false; return o; }).join(' ')).join('<br>');
  let html = `<div class="glow" style="left:460px;top:120px;width:1000px;height:840px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${top - 70}px;text-align:center;font-size:34px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${top}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1.04;text-transform:uppercase;white-space:nowrap">${title}</div>
<div id="${b.id}-ln" class="esLine" style="left:${960 - 230}px;top:${top + lines.length * fs * 1.04 + 34}px;width:460px"></div>`;
  if (b.sub) html += `<div id="${b.id}-sb" class="sub" style="position:absolute;left:0;right:0;top:${top + lines.length * fs * 1.04 + 70}px;text-align:center;font-size:28px">${esc(b.sub)}</div>`;
  flipDown(`#${b.id}-k`, b.t + 0.18, { dur: 0.42, origin: '50% 100%', from: 90 });
  for (let j = 0; j < k; j++) flipDown(`#${b.id}-w${j}`, b.t + 0.3 + j * 0.08, { dur: 0.5, tp: 800 });
  add(`#${b.id}-ln`, b.t + 0.45 + k * 0.08, 0.5, { scaleX: 0.001 }, { scaleX: 1 }, 'power3.inOut');
  if (b.sub) focusIn(`#${b.id}-sb`, b.t + 0.6 + k * 0.08, { y: 10, s: 1, blur: 8, dur: 0.45 });
  cue(b.t + 0.32, 'land', { what: `point ${b.kicker ?? ''} ${String(b.title ?? '').replace(/[|*]/g, ' ')}`, gain: -3 });
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.endslate = b => {
  // the ending (owner: simple, not story; no pull-back): the app dims and softens in place, a thin gold line
  // draws out, the line of text flips down with its kicker, one glint passes, fadeOut takes it to black
  const yl = 560;
  const html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${yl - 148}px;text-align:center;font-size:28px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${yl - 108}px;text-align:center"><span id="${b.id}-tt" class="esTitle">${esc(b.title ?? 'Thanks for watching')}<i id="${b.id}-gl" class="esGlint"></i></span></div>
<div id="${b.id}-ln" class="esLine" style="left:${960 - 260}px;top:${yl}px;width:520px"></div>`;
  add(`#${b.id}-ln`, b.t + 0.35, 0.6, { scaleX: 0.001 }, { scaleX: 1 }, 'power3.inOut');
  flipDown(`#${b.id}-tt`, b.t + 0.5, { dur: 0.6, tp: 1000 });
  if (b.kicker) flipDown(`#${b.id}-k`, b.t + 0.75, { dur: 0.45, origin: '50% 100%', from: 90 });
  set(`#${b.id}-gl`, 0, { opacity: 0 });
  add(`#${b.id}-gl`, b.t + 1.5, 1.0, { x: -160, opacity: 0.85 }, { x: 1500, opacity: 0.85 }, 'power2.inOut');
  set(`#${b.id}-gl`, b.t + 2.55, { opacity: 0 });
  cue(b.t + 0.6, 'chime', { what: 'end slate', gain: -3 });
  b.until = D;
  set(`#${b.id}`, b.t, { opacity: 1 });
  // owner: "don't add the animation where the screen recording is being pulled back, just a normal exit": the app
  // stays where it is and only dims and softens under the text
  add('#scr', b.t, 0.6, { filter: 'brightness(1) blur(0px)' }, { filter: 'brightness(0.42) blur(6px)' }, 'power2.out');
  return `<div id="${b.id}" class="ovl" style="z-index:9">${html}</div>`;
};

const beatHtml = beats.map(b => { const h = R[b.type](b); return b.doorGlint ? h.replace(/<\/div>\s*$/, `<i id="${b.id}-dg" class="dglint"></i></div>`) : h; }).join('\n');
if (plan.fadeOut) add('#endBlack', D - plan.fadeOut, plan.fadeOut - 0.05, { opacity: 0 }, { opacity: 1 }, 'power1.inOut');
// ---------------- the world (Creative Elevation)
let WORLD = null;
if (plan.world) {
  die('plan.world belongs to ryan-creative-elevation; this style builds from plan.beats only');
  const { buildWorld } = await import(join(HERE, 'world.mjs'));
  WORLD = buildWorld({ plan, probe, tm, add, set, cue, focusIn, riseIn, media, esc, icon, W, H, ACC, ARGB, warn: m => warn.push(m), dry: (t, what) => dryRows.push({ t, what, said: said(t) }) });
}
// tracker pills (above everything except the white flash)
let trkHtml = '';
if (TRK) {
  const dockAt = TRK.dockAt ?? tm(plan.tracker.at, 0, 'tracker.at') ?? 0;
  trkHtml = `<div id="trk">${TRK.items.map((t, k) => { const p = TRK.pills[k]; return `<div id="trk${k}" class="trk-p" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;opacity:0"><b>${String(k + 1).padStart(2, '0')}</b>${esc(t)}</div>`; }).join('')}</div>`;
  TRK.items.forEach((_, k) => {
    const at = TRK.landAt?.[k] ?? dockAt + k * 0.06;
    add(`#trk${k}`, at, 0.08, { opacity: 0 }, { opacity: 1 }, 'none');
    add(`#trk${k}`, at, 0.38, { scale: 1.25 }, { scale: 1 }, 'power2.out');
    cue(at, NORISE ? 'bubble' : 'tick', { i: NORISE ? k : 6 + k * 2, x: TRK.pills[k].cx, what: `tracker pill ${k + 1}`, gain: NORISE ? 0 : 3 });
  });
  (plan.tracker.steps ?? []).forEach((st, k) => {
    const at = tm(st.at, 0, `tracker.steps[${k}]`); if (at == null) return;
    TRK.items.forEach((_, j) => {
      const state = j < st.active ? 'done' : j === st.active ? 'on' : 'idle';
      const sty = state === 'on' ? { backgroundColor: ACC, color: '#1d1500', borderColor: ACC } : state === 'done' ? { backgroundColor: 'rgba(20,22,30,0.88)', color: ACC, borderColor: `rgba(${ARGB},0.6)` } : { backgroundColor: 'rgba(20,22,30,0.82)', color: 'rgba(235,237,243,0.78)', borderColor: 'rgba(255,255,255,0.14)' };
      add(`#trk${j}`, at, 0.3, {}, sty, 'power1.out');
    });
    add(`#trk${st.active}`, at, 0.4, { scale: 1.14 }, { scale: 1 }, 'power2.out');
    cue(at, 'pop', { i: 8, x: TRK.pills[st.active].cx, what: `tracker step ${st.active + 1}` });
    dryRows.push({ t: at, what: `tracker -> ${TRK.items[st.active]}`, said: said(at) });
  });
}
{ // DEPTH: the dark backdrop sits BEHIND the app; for every takeover window the app (with his face) swings away
  // into the dark like a door and flies back in from the other side when the window ends
  const away = { rotationY: 34, rotationX: 4, scale: 0.42, x: -600, y: -20, opacity: 0, borderRadius: 44, transformPerspective: 2200, transformOrigin: '50% 50%' };
  const awayR = { ...away, rotationY: -34, x: 600 };
  const home = { rotationY: 0, rotationX: 0, scale: 1, x: 0, y: 0, opacity: 1, borderRadius: 0, transformPerspective: 2200, transformOrigin: '50% 50%' };
  set('#pglint', 0, { opacity: 0 });
  tkWin.forEach(([a, b]) => {
    if (a <= 0.05) { set('#tkbg', 0, { opacity: 1 }); set('#scrP', 0, away); }
    else { set('#tkbg', a - 0.06, { opacity: 1 }); add('#scrP', a - 0.06, 0.62, home, away, 'power2.inOut'); cue(a + 0.12, 'whoosh', { what: 'app swings away' });
      // COMBINED: the pane catches the gold light as it turns away (Classic's streak, as a reflection on the glass)
      set('#pglint', a - 0.06, { opacity: 1 }); add('#pglint', a - 0.06, 0.5, { x: 2000 }, { x: -700 }, 'power2.inOut'); set('#pglint', a + 0.46, { opacity: 0 }); }
    const ender = beats.find(o => o.tier === 'tko' && Math.abs(o.until - b) < 0.01);
    if (ender && ender.exitKind === 'flash') { set('#scrP', b, home); set('#tkbg', b + 0.02, { opacity: 0 }); }
    else if (b < D - 0.05) { add('#scrP', b - 0.14, 0.62, awayR, home, 'power3.out'); set('#tkbg', b + 0.5, { opacity: 0 }); cue(b, 'out', { what: 'app returns', gain: 4 });
      // COMBINED: and as it swings home the reflection slides across it the other way, landing with the pane (Classic's gold exit)
      set('#pglint', b - 0.02, { opacity: 1 }); add('#pglint', b - 0.02, 0.6, { x: -700 }, { x: 2100 }, 'power2.out'); set('#pglint', b + 0.6, { opacity: 0 }); }
  });
}

// ------------------------------------------------------------------ base: screen, dim, takeover/overlay windows
const SCR = plan.screen;
if (!SCR?.src) die('plan.screen.src is required (the screen recording)');
const scrInfo = probe(SCR.src);
let scrStyle = '';
if (SCR.crop) {   // [x, y, w, h] in recording pixels, scaled to fill the frame (keep it 16:9)
  const [cx0, cy0, cw0, ch0] = SCR.crop, k = W / cw0;
  if (Math.abs(cw0 / ch0 - W / H) > 0.02) warn.push(`screen.crop ${cw0}x${ch0} is not 16:9: the picture will stretch`);
  scrStyle = ` style="left:${(-cx0 * k).toFixed(1)}px;top:${(-cy0 * (H / ch0)).toFixed(1)}px;width:${(scrInfo.w * k).toFixed(1)}px;height:${(scrInfo.h * (H / ch0)).toFixed(1)}px;object-fit:fill"`;
}
const scrHtml = `<div id="scrP"><div id="scr"${SCR.fit === 'contain' ? ' class="contain"' : ''}><video id="scrv" src="${esc(SCR.src)}" muted playsinline data-start="0" data-duration="${D}" data-track-index="1" data-media-start="${SCR.mediaStart ?? 0}"${scrStyle}></video><div id="rings">${ringsHtml}</div></div><!--BUB--><i id="pglint"></i></div>`;
if (scrInfo.dur && scrInfo.dur - (SCR.mediaStart ?? 0) < D - 0.5) warn.push(`screen recording ends at ${(scrInfo.dur - (SCR.mediaStart ?? 0)).toFixed(1)} s, before the edit (${D} s)`);

// ------------------------------------------------------------------ facecam bubble
const BUB = plan.cam ? { d: 290, margin: 40, corner: 'br', ...(plan.bubble ?? {}) } : null;
let bubHtml = '';
if (BUB) {
  const info = probe(plan.cam.src), d = BUB.d, m = BUB.margin;
  if (!info.w) die(`cannot read the size of ${plan.cam.src}`);
  const [fx, fy, fsz] = BUB.face ?? [info.w / 2, info.h * 0.45, Math.min(info.w, info.h) * 0.75];
  const k = d / fsz, vw = info.w * k, vh = info.h * k, vx = d / 2 - fx * k, vy = d / 2 - fy * k;
  if (vx > 0.5 || vy > 0.5 || vx + vw < d - 0.5 || vy + vh < d - 0.5) warn.push('bubble.face crop runs outside the facecam frame (empty edge in the bubble): use a smaller face size or move the centre');
  const left = BUB.corner.includes('l') ? m : W - m - d, top = BUB.corner.includes('t') ? m : H - m - d;
  const origin = `${BUB.corner.includes('l') ? '0%' : '100%'} ${BUB.corner.includes('t') ? '0%' : '100%'}`;
  const r = BUB.radius ?? (BUB.shape === 'squircle' ? d * 0.27 : d / 2);   // radius: exact corner, e.g. to match a baked ring
  bubHtml = `<div id="bub" style="left:${left}px;top:${top}px;width:${d}px;height:${d}px;transform-origin:${origin}"><div id="bubSz" style="position:absolute;inset:0;transform-origin:${origin}">
${BUB.glow === 'edge' || BUB.glow === false ? '' : `<div id="bubGlow" style="border-radius:${r + 26}px"></div>`}
<div id="bubClip" style="border-radius:${r}px${BUB.glow === 'edge' ? `;box-shadow:0 0 16px 3px ${RING}73` : ''}"><div id="camP" style="position:absolute;inset:0;transform-origin:50% 42%"><video id="camv" src="${esc(plan.cam.src)}" muted playsinline data-start="0" data-duration="${D}" data-track-index="2" data-media-start="${plan.cam.mediaStart ?? 0}" style="left:${vx.toFixed(1)}px;top:${vy.toFixed(1)}px;width:${vw.toFixed(1)}px;height:${vh.toFixed(1)}px"></video></div></div>
${BUB.ring === false ? '' : `<div id="bubRing" style="border-radius:${r + 7}px"></div>`}</div></div>`;
  if (info.dur && info.dur - (plan.cam.mediaStart ?? 0) < D - 0.5) warn.push(`facecam ends at ${(info.dur - (plan.cam.mediaStart ?? 0)).toFixed(1)} s, before the edit (${D} s)`);
  // The bubble is part of the base layer, like the reference: it never pops, shrinks or slides. Takeovers
  // simply cover it (they sit above it); overlays dim the app under it. plan.bubble.hide fades it for
  // extra windows.
  (BUB.hide ?? []).forEach(([a0, b0], k) => {
    const a = tm(a0, 0, `bubble.hide[${k}]`), b2 = tm(b0, 0, `bubble.hide[${k}]`); if (a == null || b2 == null) return;
    if (BUB.hideInstant) { set('#bub', a, { opacity: 0 }); set('#bub', b2, { opacity: 1 }); }
    else { add('#bub', a, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.inOut'); add('#bub', b2, 0.3, { opacity: 0 }, { opacity: 1 }, 'power1.inOut'); }
  });
  // shape / size states: circle (screen leads) <-> squircle, larger (presenter shows something to camera)
  let cur = { shape: BUB.shape ?? 'circle', scale: 1 };
  (BUB.states ?? []).forEach((s, k) => {
    const at = tm(s.at, 0, `bubble.states[${k}]`); if (at == null) return;
    if (s.radius != null) { set('#bubClip', at, { borderRadius: s.radius }); if (s.sound !== false) cue(at, 'morph', { x: 1750, what: `bubble radius ${s.radius}`, gain: s.gain ?? 6 }); dryRows.push({ t: at, what: `bubble radius ${s.radius}`, said: said(at) }); return; }   // the footage's own bubble changes shape: same frame, with the bubble sound   // the footage's bubble changes shape at a cut
    const nx = { shape: s.shape ?? cur.shape, scale: s.scale ?? (s.shape === 'squircle' ? 1.25 : 1) };
    const rad = sh => (sh === 'squircle' ? d * 0.27 : d / 2);
    add('#bubSz', at, 0.6, { scale: cur.scale }, { scale: nx.scale }, 'power3.inOut');
    add('#bubClip', at, 0.6, { borderRadius: rad(cur.shape) }, { borderRadius: rad(nx.shape) }, 'power3.inOut');
    if (BUB.ring !== false) add('#bubRing', at, 0.6, { borderRadius: rad(cur.shape) + 7 }, { borderRadius: rad(nx.shape) + 7 }, 'power3.inOut');
    if (BUB.glow !== 'edge' && BUB.glow !== false) add('#bubGlow', at, 0.6, { borderRadius: rad(cur.shape) + 26 }, { borderRadius: rad(nx.shape) + 26 }, 'power3.inOut');
    cue(at + 0.4, 'morph', { x: 1750, what: `bubble ${nx.shape} x${nx.scale}` });
    dryRows.push({ t: at, what: `bubble -> ${nx.shape} x${nx.scale}`, said: said(at) });
    cur = nx;
  });
}

// ------------------------------------------------------------------ jump-cut punch-ins
if (plan.punch && existsSync(join(P, 'work', 'cutmap.json'))) {
  const CM = JSON.parse(readFileSync(join(P, 'work', 'cutmap.json'), 'utf8'));
  const focusWin = beats.filter(b => b.type === 'focus' || (b.type === 'callout' && b.arrowTo)).map(b => [b.t - 0.1, b.until + 0.1]);
  const inW = (t, ws) => ws.some(([a, b2]) => t > a - 0.02 && t < b2 + 0.02);
  let sOn = false, cOn = false;
  for (const j of CM.joins) {
    if (!inW(j.t, takeovers) && !inW(j.t, focusWin)) { sOn = !sOn; set('#scrP', j.t, { scale: sOn ? plan.punch.screen ?? 1.04 : 1 }); }
    cOn = !cOn; set('#camP', j.t, { scale: cOn ? plan.punch.cam ?? 1.08 : 1 });
  }
  // takeovers reset the screen punch so the app always returns at the base framing
  takeovers.forEach(([a]) => set('#scrP', a + 0.02, { scale: 1 }));
}

// ------------------------------------------------------------------ captions (phrases, words light up as spoken)
const CAP = plan.captions ?? {};
let capHtml = '';
if (CAP.enabled !== false) {
  const FIX = CAP.fixes ?? {}, KEYS = new Set((CAP.keywords ?? []).map(nrm));
  const fixText = t => { const core = t.replace(/[.,!?]+$/, ''), tail = t.slice(core.length); return FIX[t] ?? (FIX[core] != null ? FIX[core] + tail : t); };
  // Whisper splits some tokens ("7" ".50", "p" ".m.", "$2" ",000", "e" "-commerce"): join them first
  const joined = [];
  for (const w of words) { const l = joined[joined.length - 1]; if (l && /^[.,:\-%]/.test(w.text) && w.start - l.end < 0.4) { l.text += w.text; l.end = w.end; } else joined.push({ ...w }); }
  const ws = joined.map(w => ({ ...w, text: fixText(w.text) }));
  const MAXW = CAP.maxWords ?? 6, MAXC = CAP.maxChars ?? 34;
  const groups = []; let g = [];
  ws.forEach((w, k) => {
    const len = [...g, w].map(x => x.text).join(' ').length;
    if (g.length && (g.length >= MAXW || len > MAXC || w.start - g[g.length - 1].end > 0.6)) { groups.push(g); g = []; }
    g.push(w);
    if (/[.?!]$/.test(w.text) || (/,$/.test(w.text) && g.length >= 3)) { groups.push(g); g = []; }
  });
  if (g.length) groups.push(g);
  // only: "overlays" = draw captions only while the app is dimmed (for footage with burned-in captions,
  // which the dim + blur makes unreadable); elsewhere the footage's own captions show.
  const ONLY = CAP.only === 'overlays' ? overlays : null;
  const inWin = (a, b) => !ONLY || ONLY.some(([x, y]) => a < y && b > x);
  const shown = ONLY ? groups.filter(gr => inWin(gr[0].start, gr[gr.length - 1].end)) : groups;
  capHtml = shown.map((gr, i) => {
    const groups = shown;
    const id = `cp${i}`, t0 = gr[0].start - 0.04, next = groups[i + 1] ? groups[i + 1][0].start - 0.04 : D;
    let t1 = Math.min(next, gr[gr.length - 1].end + 0.7), s0 = t0;
    if (ONLY) { const w = ONLY.find(([x, y]) => t0 < y && t1 > x); s0 = Math.max(t0, w[0] + 0.3); t1 = Math.min(t1, w[1] - 0.25); }
    set(`#${id}`, s0, { opacity: 1 }); set(`#${id}`, t1, { opacity: 0 });
    const isKey = w => KEYS.has(nrm(w.text)) || (CAP.numbers !== false && /\d/.test(w.text));
    // COMBINED (captions.highlight): one gold box per phrase on its key word - a keyword or number first, else the
    // longest word that carries meaning - lit as it is spoken, so a muted viewer can read the argument
    let hl = -1;
    if (CAP.highlight) {
      const STOP = new Set(['about', 'there', 'their', 'these', 'those', 'which', 'would', 'could', 'should', 'really', 'going', 'gonna', 'actually', 'basically', 'something', 'because', 'little', 'thing', 'things', 'think', 'where', 'other', 'every', 'everything', 'myself', 'yourself', 'ourself', 'traditionally', 'certainly', 'quick', 'pretty']);
      const EMPH = new Set((CAP.emphasis ?? []).map(nrm));
      const score = w => { const n = nrm(w.text); if (EMPH.has(n)) return 1000; if (isKey(w)) return 900; if (STOP.has(n) || n.length < 5) return -1; return n.length; };
      let best = -1; gr.forEach((w, k2) => { const sc = score(w); if (sc > best) { best = sc; hl = k2; } });
      if (best < 0 || gr.length < 2) hl = -1;
      if (hl >= 0) set(`#${id}-${hl}`, gr[hl].start, { backgroundColor: ACC, color: '#1d1500' });
    }
    gr.forEach((w, k) => { add(`#${id}-${k}`, w.start, 0.08, { opacity: 0.4 }, { opacity: 1 }, 'none'); if (isKey(w)) add(`#${id}-${k}`, w.start, 0.28, { scale: 1.12, y: -3 }, { scale: 1, y: 0 }, 'power2.out'); });
    return `<div id="${id}" class="cap">${gr.map((w, k) => `<span id="${id}-${k}" class="w${isKey(w) ? ' k' : ''}${k === hl ? ' hl' : ''}">${esc(w.text)}</span>`).join(' ')}</div>`;
  }).join('\n');
  const capHide = mergeW(beats.filter(b => b.tier === 'tko' && !b.captions).map(b => [b.t, b.until]), 0.05);
  capHide.forEach(([a, b]) => { if (a <= 0.05) set('#caps', 0, { opacity: 0 }); else add('#caps', a, 0.12, { opacity: 1 }, { opacity: 0 }, 'none'); add('#caps', b - 0.1, 0.15, { opacity: 0 }, { opacity: 1 }, 'none'); });
  const wide = groups.filter(gr => textW(gr.map(x => x.text).join(' '), 44, 0.55) > 1300);
  if (wide.length) warn.push(`${wide.length} caption phrase(s) may be wider than 1300 px: lower captions.maxChars`);
}

// ------------------------------------------------------------------ bubble glow follows the voice (8 steps a second)
const voiceRel = plan.voice ?? plan.cam?.src;
if (!voiceRel || !existsSync(join(P, voiceRel))) die(`missing voice ${voiceRel} (set plan.voice, or give the cam file its own audio)`);
if (BUB && BUB.glow === 'voice' && !DRY) {   // optional; the reference keeps a steady glow
  const SRv = 8000;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(plan.voiceStart ?? 0), '-i', join(P, voiceRel), '-ac', '1', '-ar', String(SRv), '-f', 's16le', '-'], { maxBuffer: 1 << 30 }).stdout;
  const n = raw.length >> 1;
  const level = t => {
    const i0 = Math.max(0, Math.floor((t - 0.06) * SRv)), i1 = Math.min(n, Math.floor((t + 0.06) * SRv));
    let e = 0; for (let i = i0; i < i1; i++) { const v = raw.readInt16LE(i * 2) / 32768; e += v * v; }
    return Math.max(0, Math.min(1, (10 * Math.log10(e / Math.max(1, i1 - i0) + 1e-12) + 44) / 26));
  };
  let prev = 0.2;
  for (let t = 0; t < D - 0.125; t += 0.125) {
    if (takeovers.some(([a, b]) => t > a && t < b)) continue;
    const o = +(0.18 + 0.7 * level(t + 0.125)).toFixed(3);
    if (Math.abs(o - prev) > 0.02) add('#bubGlow', t, 0.125, { opacity: prev }, { opacity: o }, 'none');
    prev = o;
  }
}

// ------------------------------------------------------------------ dry run report
const firstMin = beats.filter(b => b.t < 60).length;
if (DRY) {
  console.log(`dry run: ${D} s, ${beats.length} beats (${firstMin} in the first 60 s), takeovers ${takeovers.length}, overlays ${overlays.length}`);
  dryRows.sort((a, b) => a.t - b.t).forEach(r => console.log(`  ${r.t.toFixed(2).padStart(8)}  ${r.what.padEnd(34)} "${r.said}"`));
}
if (!plan.world && beats.length && firstMin < 4 && D > 90) warn.push(`only ${firstMin} beats in the first 60 s: the style front-loads 6-10 (name, proof number, status card, what-I-don't-do, story, chapters)`);
for (let k = 1; k < beats.length; k++) if (beats[k].t > 60 && beats[k].t - beats[k - 1].until > 150) warn.push(`no designed beat between ${beats[k - 1].until.toFixed(0)} s and ${beats[k].t.toFixed(0)} s (> 2.5 min): add a section pill or callout`);

// ------------------------------------------------------------------ html
// the focus blur exists only while a card enters (idle filters render black): clear it once the card lands
ops.filter(o => !o.set && o.from && o.from.filter === 'blur(14px)' && /-(card|bar)$/.test(o.sel)).forEach(o => set(o.sel, o.t + o.dur + 0.02, { filter: 'none' }));
const css = readFileSync(join(HERE, '..', 'assets', 'proof.css'), 'utf8')
  .replaceAll('__ACCENT2__', ACC2).replaceAll('__ACCENT__', ACC).replaceAll('__RING__', RING).replaceAll('__ARGB__', ARGB);
// initial state = the "from" of each selector's first tween (so nothing shows before its entrance)
const firstOp = new Map();
for (const o of ops.slice().sort((a, b) => a.t - b.t)) if (!firstOp.has(o.sel)) firstOp.set(o.sel, o);
const init = [...firstOp.values()].filter(o => o.from && !o.sel.includes('.nv')).map(o => { const { filter, ...rest } = o.from; return { sel: o.sel, t: 0, set: rest }; }).filter(o => Object.keys(o.set).length);
const allOps = [...init, ...ops].sort((a, b) => a.t - b.t);
const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=1920, height=1080">
<title>${esc(plan.title ?? 'Ryan-skills edit')}</title>
<style>${css}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="30" data-width="1920" data-height="1080">
${scrHtml.replace('<!--BUB-->', bubHtml)}
<div id="dim"></div>
${WORLD ? WORLD.html : ''}
<div id="tkbg"></div>
<div id="sweep"><i class="s1"></i><i class="s2"></i></div>
${plan.fadeOut ? '<div id="endBlack" style="position:absolute;inset:0;z-index:60;background:#000;opacity:0;pointer-events:none"></div>' : ''}
${usesLeak ? '<div id="leak"><i class="l1"></i><i class="l2"></i><i class="l3"></i><div class="wh"></div></div>' : ''}
${beatHtml}
<div id="caps">
${capHtml}
</div>
${trkHtml}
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
if (DRY) { console.log(warn.length ? `warnings:\n  ${warn.join('\n  ')}` : 'no warnings'); process.exit(0); }
writeFileSync(join(P, 'index.html'), html);
mkdirSync(join(P, 'assets', 'audio'), { recursive: true });
mkdirSync(join(P, 'work', 'audio'), { recursive: true });
const gsapLocal = join(P, 'assets', 'gsap.min.js');
if (!existsSync(gsapLocal)) {
  const g = join(KIT, 'node_modules', 'gsap', 'dist', 'gsap.min.js');
  if (!existsSync(g)) die('assets/gsap.min.js is missing and node_modules/gsap is not installed');
  copyFileSync(g, gsapLocal);
}

// ------------------------------------------------------------------ audio: voice + one sound per element (+ optional bed)
const { renderStem, thin, wav, useReferenceBubbles } = await import(join(HERE, 'ryan-sfx.mjs'));
if (REF_BUB) useReferenceBubbles(REF_NAMES.map(f => join(P, 'assets', 'sfx', f)));
const SFX = plan.sfx ?? {};
const cueList = SFX.enabled === false ? [] : thin(cues.filter(c => !(SFX.mute ?? []).includes(c.kind)));
const stem = renderStem(cueList, D, { level: SFX.level ?? -4 });   // owner: quieter element sounds
wav(join(P, 'work', 'audio', 'sfx.wav'), stem.L, stem.R);
let music = plan.music && plan.music !== false ? plan.music : null;
if (plan.bed) {
  const { renderBed } = await import(join(KIT, '.claude/skills/technology-tut-editing-style-v2/scripts/px-bed.mjs'));
  if (plan.bed.auto && WORLD) plan.bed.sections = WORLD.bed;
  const secs = plan.bed.sections.map(x => ({ ...x, start: tm(x.start, 0, 'bed.sections'), pauseFrom: x.pauseFrom != null ? tm(x.pauseFrom, 0, 'bed.pauseFrom') : undefined }));
  const bed = renderBed({ duration: D, bpm: plan.bed.bpm ?? 96, sections: secs, endAt: plan.bed.endAt != null ? tm(plan.bed.endAt, 0, 'bed.endAt') : D - 1.5 });
  wav(join(P, 'work', 'audio', 'bed.wav'), bed.L, bed.R);
  music = { src: 'work/audio/bed.wav', gainDb: plan.bed.gainDb ?? -27 };
}
if (music && !existsSync(join(P, music.src))) die(`missing music ${music.src}`);
const LUFS = plan.loudness ?? -14;
const vIn = ['-ss', String(plan.voiceStart ?? 0), '-i', join(P, voiceRel)];
const voiceChain = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,apad,atrim=0:${D}`;
const filter = music
  ? `${voiceChain},asplit=3[v][vk1][vk2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${music.gainDb ?? -24}dB,atrim=0:${D},afade=t=out:st=${(D - 1.5).toFixed(2)}:d=1.5[b0];[b0][vk1]sidechaincompress=threshold=0.04:ratio=3:attack=20:release=400[b];` +
    `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.08:ratio=2:attack=4:release=160[s];[v][b][s]amix=inputs=3:duration=first:normalize=0[m];[m]anull[o]`
  : `${voiceChain},asplit=2[v][vk2];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.08:ratio=2:attack=4:release=160[s];[v][s]amix=inputs=2:duration=first:normalize=0[m];[m]anull[o]`;
const mixArgs = ['-v', 'error', '-y', ...vIn, ...(music ? ['-stream_loop', '-1', '-i', join(P, music.src)] : []), '-i', join(P, 'work', 'audio', 'sfx.wav'),
  '-filter_complex', filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(P, 'assets', 'audio', 'mix.wav')];
// pass 1: the premix; pass 2: measure it, apply the exact gain to the target, then a true-peak limiter
const premix = join(P, 'work', 'audio', 'premix.wav');
mixArgs[mixArgs.length - 1] = premix;
const mx = spawnSync('ffmpeg', mixArgs, { encoding: 'utf8' });
if (mx.status !== 0) die(`ffmpeg mix failed:\n${String(mx.stderr).slice(-1200)}`);
const measure = f => {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const num = re => +(((e.match(re) || []).pop() || 'x -70').match(/-?[\d.]+/)[0]);
  return { I: num(/I:\s+(-?[\d.]+) LUFS/g), TP: num(/Peak:\s+(-?[\d.]+) dBFS/g) };
};
const TPC = plan.truePeak ?? -2.5, LIM = Math.pow(10, TPC / 20).toFixed(3), mixOut = join(P, 'assets', 'audio', 'mix.wav');
let gain = LUFS - measure(premix).I, got = null;
for (let pass = 0; pass < 3; pass++) {   // 4x-oversampled true-peak limiter, re-measured to the loudness target
  const ln = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', premix, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${LIM}:attack=2:release=50:level=false,aresample=48000`,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', mixOut], { encoding: 'utf8' });
  if (ln.status !== 0) die(`ffmpeg loudness pass failed:\n${String(ln.stderr).slice(-800)}`);
  got = measure(mixOut); if (Math.abs(got.I - LUFS) < 0.3) break; gain += LUFS - got.I;
}
console.log(`mix: ${got.I} LUFS (target ${LUFS}), true peak ${got.TP} dBTP (ceiling ${TPC})`);

writeFileSync(join(P, 'work', 'cues.json'), JSON.stringify({
  duration: D, takeovers, overlays,
  beats: beats.map(b => ({ i: b.i, type: b.type, t: b.t, until: b.until, tier: b.tier, ...(b.endT != null ? { endT: b.endT } : {}) })),
  parts: dryRows.sort((a, b) => a.t - b.t),
  sfx: stem.placed,
}, null, 1) + '\n');
console.log(`built index.html  ${D}s  beats=${beats.length} (${firstMin} in the first minute) takeovers=${takeovers.length} overlays=${overlays.length} captions=${(capHtml.match(/class="cap"/g) || []).length} sfx=${cueList.length}`);
console.log(warn.length ? `warnings:\n  ${warn.join('\n  ')}` : 'no warnings');
