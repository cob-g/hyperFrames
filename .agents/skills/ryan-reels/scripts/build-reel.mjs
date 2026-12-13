#!/usr/bin/env node
// ryan-reels builder: the Classic Ryan style (ryan-skills) re-laid for vertical Shorts / Reels / TikTok, 1080x1920.
// The app recording sits in a rounded card under a hook headline and the presenter's own bubble; captions under the
// card; every takeover, overlay and pin has a vertical layout; the same focus pulls, rise-and-settle, white-flash and
// gold exits, the reference's bubble pops on rising cards, one sound per element, voice-first -14 LUFS, no music.
// Reads <project>/reel-plan.json + the word transcript; writes index.html (one paused, seekable GSAP timeline),
// assets/audio/mix.wav, work/audio/sfx.wav, work/cues.json.
//
//   node .claude/skills/ryan-reels/scripts/build-reel.mjs <project> [--dry]
//
// Times in the plan are seconds on the cut OR spoken phrases resolved from the transcript:
//   "commission"  "two weeks ago#2"  "brand new account>" (end of the phrase)  "commission+0.2"  12.4
// --dry prints every resolved time with the words spoken there (said vs shown) and the warnings.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { join, resolve, dirname, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const projArg = args.find(a => !a.startsWith('--'));
if (!projArg) { console.error('usage: build-reel.mjs <project> [--dry]'); process.exit(1); }
const P = resolve(projArg);
const die = m => { console.error(`build-reel: ${m}`); process.exit(1); };
const planPath = join(P, 'reel-plan.json');
if (!existsSync(planPath)) die(`missing ${planPath} (prep-reel.mjs writes a starter; see .claude/skills/ryan-reels/templates/reel-plan.example.json)`);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const warn = [];
const W = 1080, H = 1920, FPS = 30;
const OVL_TOP = 620, OVL_BOT = 1180, PIN_Y = 600;   // overlays live in the app card's zone (the card recedes, the dark card comes forward), so the captions under it stay clear; pins sit on the card's top edge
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
function blurred(src, { blur = 30, dark = 0.5 } = {}) {
  const s = typeof src === 'string' ? { src } : src;
  const base = s.src.replace(/[^a-z0-9]+/gi, '_').replace(/^_+/, '');
  const st = statSync(join(P, s.src));   // size + mtime in the name: a re-cut clip gets a fresh still
  const rel = `assets/ryan/${base}_${Math.round((s.mediaStart ?? 0) * 1000)}_b${blur}_${st.size.toString(36)}${Math.round(st.mtimeMs).toString(36)}.jpg`;
  if (!DRY && !existsSync(join(P, rel))) {
    mkdirSync(join(P, 'assets', 'ryan'), { recursive: true });
    const isImg = probe(s.src).image;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...(isImg ? [] : ['-ss', String((s.mediaStart ?? 0) + 0.4)]), '-i', join(P, s.src), '-frames:v', '1',
      '-vf', `scale=480:-2,boxblur=${Math.round(blur / 3)}:3,eq=brightness=${(-(1 - dark) * 0.35).toFixed(2)}:saturation=1.15`, '-q:v', '4', join(P, rel)]);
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
const TIER = { hook: 'tko', title: 'tko', counter: 'tko', compare: 'tko', phones: 'tko', chapters: 'tko', flow: 'tko', payoff: 'tko',
  progress: 'ovl', timeline: 'ovl', tip: 'ovl', callout: 'pin', section: 'pin', endslate: 'pin', hub: 'tko', vault: 'tko', checks: 'ovl', prompt: 'ovl' };
// Owner defaults (Classic): a bubble pop on every card that rises from the bottom (bubbleCards), and those cards
// make no other sound - no zip, riser or whoosh (cardsOnlyBubble; owner: "remove the rising sound on those cards,
// it should be only the bubble"). Set either to false in the plan to turn it off.
const BUB_CARDS = plan.bubbleCards !== false;
const BUB_ONLY = BUB_CARDS && plan.cardsOnlyBubble !== false, CARD_BEATS = new Set(['title', 'compare', 'phones', 'chapters']);
// The bubble itself: the reference's own three card pops (owner: "that exact sound"), from the project's
// assets/sfx/ref-bubble-1..3.wav or, when the project has none yet, copied in from the private cache
// raw-media/ryan-ref/ (gitignored; lift-ref-bubbles.py makes it from the reference). "bubbleSource": "synth" uses
// the synthesized lookalike instead; without the files the synth is used and the build warns.
const REF_NAMES = [1, 2, 3].map(n => `ref-bubble-${n}.wav`);
const REF_BUB = (() => {
  if (!BUB_CARDS || plan.bubbleSource === 'synth') return false;
  if (REF_NAMES.every(f => existsSync(join(P, 'assets', 'sfx', f)))) return true;
  const cache = join(KIT, 'raw-media', 'ryan-ref');
  if (REF_NAMES.every(f => existsSync(join(cache, f)))) {
    if (!DRY) { mkdirSync(join(P, 'assets', 'sfx'), { recursive: true }); REF_NAMES.forEach(f => copyFileSync(join(cache, f), join(P, 'assets', 'sfx', f))); }
    return true;
  }
  warn.push('the reference bubble pops are missing (assets/sfx/ref-bubble-1..3.wav, raw-media/ryan-ref/): using the synthesized bubble. Run scripts/lift-ref-bubbles.py on the reference to get the exact sound');
  return false;
})();
const DEFLEN = { hook: 1.2, title: 1.6, counter: 4.5, compare: 3.5, phones: 3, chapters: 4.5, flow: 4.5, payoff: 6, progress: 5, timeline: 8, tip: 5, callout: 3, section: 3, hub: 6, vault: 6, endslate: 3, checks: 8, prompt: 7 };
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
const takeovers = beats.filter(b => b.tier === 'tko').map(b => [b.t, b.until]);
// back-to-back takeovers count as one window (no caption or bubble flash between them)
const mergeW = (ws, gap = 0.4) => { const out = []; for (const w of ws.slice().sort((a, b) => a[0] - b[0])) { const l = out[out.length - 1]; if (l && w[0] <= l[1] + gap) l[1] = Math.max(l[1], w[1]); else out.push([...w]); } return out; };
const tkWin = mergeW(takeovers);
const overlays = beats.filter(b => b.tier === 'ovl').map(b => [b.t, b.until]);
for (const tier of ['tko', 'ovl']) {
  const xs = beats.filter(b => b.tier === tier).sort((a, b) => a.t - b.t);
  for (let k = 1; k < xs.length; k++) if (xs[k].t < xs[k - 1].until - 0.01) warn.push(`beats ${xs[k - 1].i} and ${xs[k].i} overlap (${tier})`);
}
beats.forEach(b => { dryRows.push({ t: b.t, what: `${b.type}#${b.i} START`, said: said(b.t) }); if (b.tier === 'tko' && b.until - b.t > 6) warn.push(`beat ${b.i} (${b.type}) is a ${(b.until - b.t).toFixed(1)} s takeover: keep reel takeovers under ~6 s; the app and the face carry the video`); });

// ------------------------------------------------------------------ container helpers
// Two soft gold light streaks cross the frame (reference: before "$0" and before the name).
function sweepAt(t, sound = 'whoosh') {
  set('#sweep', t, { opacity: 1 });
  add('#sweep .s1', t, 0.18, { x: -320 }, { x: W + 220 }, 'power1.inOut');
  add('#sweep .s2', t, 0.22, { x: -620 }, { x: W }, 'power1.inOut');
  set('#sweep', t + 0.26, { opacity: 0 });
  if (sound) cue(t + (sound === 'zip' ? 0.06 : 0.18), sound, { what: 'light sweep' });
}
// exit: "flash" (reference, out of the name title): a warm light leak blooms from the top right (orange ->
// magenta -> purple), peaks as a white flash at U, and the white fades to reveal the app. The takeover is
// removed at the white peak, so the cut is invisible. A riser builds into it and the flash hit lands on it.
let usesLeak = false;
function flashOut(U, { riser = true } = {}) {
  usesLeak = true;
  set('#leak', U - 0.38, { opacity: 1 });
  add('#leak .l1', U - 0.38, 0.32, { opacity: 0, x: 280, scale: 0.7 }, { opacity: 1, x: 0, scale: 1.25 }, 'power2.in');
  add('#leak .l2', U - 0.26, 0.24, { opacity: 0, x: 200, scale: 0.8 }, { opacity: 0.95, x: 0, scale: 1.2 }, 'power2.in');
  add('#leak .l3', U - 0.16, 0.16, { opacity: 0, scale: 0.9 }, { opacity: 0.9, scale: 1.3 }, 'power2.in');
  add('#leak .wh', U - 0.1, 0.1, { opacity: 0 }, { opacity: 1 }, 'power2.in');
  ['.l1', '.l2', '.l3'].forEach(c => set(`#leak ${c}`, U + 0.02, { opacity: 0 }));
  add('#leak .wh', U + 0.02, 0.34, { opacity: 1 }, { opacity: 0 }, 'power2.out');
  set('#leak', U + 0.42, { opacity: 0 });
  if (riser) cue(U - 0.02, 'riser', { what: 'riser into the white flash' });
  cue(U - 0.08, 'flash', { what: 'white flash' });
}
function enterContainer(b, { sound = 'whoosh', x = 540 } = {}) {
  // Reference: the app CUTS to a takeover (a gold streak crosses), and takeovers leave by a cut back to the
  // app, a light-leak white flash, or (handing to the next takeover) by dropping out of frame as they blur.
  const sel = `#${b.id}`;
  const handoff = b.tier === 'tko' && beats.some(o => o !== b && o.tier === 'tko' && Math.abs(o.t - b.until) < 0.05);
  if (b.t <= 0.05) set(sel, 0, { opacity: 1 });   // a cold open starts on its first frame, not on a fade
  else if (b.tier === 'tko') add(sel, b.t, 0.05, { opacity: 0 }, { opacity: 1 }, 'none');
  else add(sel, b.t, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.out');
  if (b.tier === 'tko' && tkWin.some(([a]) => Math.abs(a - b.t) < 0.01) && b.t > 0.05) sound = null;   // the sweep carries the sound
  if (BUB_ONLY && CARD_BEATS.has(b.type)) sound = null;   // the cards' bubbles are their only sound
  const exit = b.tier !== 'tko' ? 'fade' : b.exit ?? (handoff ? (b.type === 'hook' ? 'hold' : 'drop') : 'cut');
  b.exitKind = exit;
  if (exit === 'flash') { set(sel, b.until, { opacity: 0 }); flashOut(b.until, { riser: !(BUB_ONLY && b.type === 'title') }); }
  else if (exit === 'gold') {   // gold light out: the scene softens as the gold streaks cross, and the app is back behind them
    add(sel, b.until - 0.3, 0.3, { scale: 1, filter: 'blur(0px)' }, { scale: 1.04, filter: 'blur(8px)' }, 'power2.in');
    set(sel, b.until, { opacity: 0, filter: 'none', scale: 1 });
    sweepAt(b.until - 0.12, 'whoosh');
  } else if (exit === 'end') add(sel, b.until - 1.0, 0.95, { opacity: 1 }, { opacity: 0 }, 'power1.inOut');   // the last scene fades to the dark
  else if (exit === 'hold') add(sel, b.until + 0.05, 0.25, { opacity: 1 }, { opacity: 0 }, 'power1.inOut');
  else if (exit === 'drop') {
    add(sel, b.until - 0.3, 0.32, { y: 0, opacity: 1, filter: 'blur(0px)' }, { y: 240, opacity: 0, filter: 'blur(10px)' }, 'power2.in');
    set(sel, b.until + 0.04, { filter: 'none' });
  } else if (exit === 'cut') set(sel, b.until, { opacity: 0 });
  else add(sel, b.until - 0.22, 0.22, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  if (sound) cue(b.t + 0.12, sound, { x, what: `${b.type}#${b.i} in` });
  if (b.until < D - 0.3 && exit === 'fade') cue(b.until - 0.18, 'out', { x, what: `${b.type}#${b.i} out` });
  if (b.tier === 'ovl') {
    add('#dim', b.t, 0.45, { opacity: 0 }, { opacity: 1 }, 'power2.out');
    add('#dim', b.until - 0.3, 0.3, { opacity: 1 }, { opacity: 0 }, 'power2.in');
    add('#scr', b.t, 0.5, { filter: 'blur(0px)' }, { filter: 'blur(6px)' }, 'power2.out');
    add('#scr', b.until - 0.3, 0.3, { filter: 'blur(6px)' }, { filter: 'blur(0px)' }, 'power2.in');
    set('#scr', b.until + 0.02, { filter: 'none' });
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
function countUp(b, sel, { from = 0, to, prefix = '', suffix = '', dec = 0, at, dur = 1.8, land = 'chime', x = 540, ticks = 10 }) {
  const steps = Math.max(2, Math.round(dur * FPS));
  for (let k = 0; k <= steps; k++) {
    const v = from + (to - from) * easeOut3(k / steps);
    set(`${sel} .nv`, at + (k / steps) * dur, { innerText: prefix + fmtNum(k === steps ? to : v, dec) + suffix });
  }
  for (let k = 0; k < ticks; k++) cue(at + dur * invOut3(k / ticks), 'tick', { i: Math.min(11, k), x, what: `${b.type}#${b.i} count` });
  cue(at + dur, land, { x, what: `${b.type}#${b.i} lands` });
  add(sel, at + dur, 0.45, { scale: 1.045 }, { scale: 1 }, 'power2.out');
}
const numHtml = (id, txt, style) => `<div id="${id}" style="${style}"><span class="nv">${esc(txt)}</span></div>`;

// ------------------------------------------------------------------ beat renderers -> html (vertical 1080x1920)
// Safe area for anything that must be read: x 60-1020, y 250-1560 (the top ~220 px and the bottom ~360 px sit under
// the Shorts/Reels/TikTok interface; the right column from y ~900 holds its buttons). Designed bleeds (glows, the
// chart, the wall) may run past it.
const CX = W / 2;
function titleSpans(id, title) {   // title words: "*word*" renders gold, "|" breaks the line
  let gold = false, k = 0;
  return String(title ?? '').split('|').map(line => line.trim().split(/\s+/).map(w => {
    const open = w.startsWith('*'), close = w.endsWith('*'); if (open) gold = true;
    const out = `<span id="${id}-w${k++}" style="display:inline-block" class="${gold ? 'gold' : ''}">${esc(w.replace(/\*/g, ''))}</span>`;
    if (close) gold = false; return out;
  }).join(' ')).join('<br>');
}
const titleWords = title => String(title ?? '').replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length;
const longestLine = title => Math.max(...String(title ?? '').replace(/\*/g, '').split('|').map(s => s.trim().length), 1);
const fitFs = (title, width, max, k = 0.66) => Math.min(max, Math.floor(width / (longestLine(title) * k)));
const R = {};
R.hook = b => {
  // reference cold open: the first card pushes in; each next card lands oversized, blurred and over-bright under a
  // white streak, then pops down to size in ~0.3 s; a shutter tick per swap; a low rumble bed to the first flash
  const clips = b.clips ?? [];
  if (!clips.length) die(`beat ${b.i} (hook) needs "clips"`);
  const each = (b.until - b.t) / clips.length, cw = b.w ?? 820, ch = b.h ?? Math.round(cw * 16 / 9);
  let html = '';
  clips.forEach((c, k) => {
    const t0 = b.t + k * each, sl = `${b.id}-s${k}`, last = k === clips.length - 1;
    html += `<div id="${sl}" style="position:absolute;inset:0;opacity:0;z-index:${k + 1}"><div class="hkbg">${blurred(c, { blur: 36, dark: 0.55 })}</div>
<div class="hkcard" id="${sl}-c" style="left:${(W - cw) / 2}px;top:${(H - ch) / 2}px;width:${cw}px;height:${ch}px">${media(c, { t: t0, dur: each + 0.12 + (last ? 0.5 : 0) })}</div></div>`;
    set(`#${sl}`, t0, { opacity: 1 });
    if (k === 0) add(`#${sl}-c`, t0, each, { scale: 0.94 }, { scale: 1 }, 'none');
    else {
      add(`#${sl}-c`, t0, 0.32, { scale: 1.3, filter: 'blur(18px) brightness(1.7)' }, { scale: 1.0, filter: 'blur(0px) brightness(1)' }, 'power3.out');
      set(`#${sl}-c`, t0 + 0.34, { filter: 'none' });
      add(`#${sl}-c`, t0 + 0.32, Math.max(0.1, each - 0.3), { scale: 1 }, { scale: 1.03 }, 'none');
      set(`#${b.id}-s${k - 1}`, t0 + 0.06, { opacity: 0 });
      set(`#${b.id}-ls`, t0 - 0.02, { opacity: 1 });
      add(`#${b.id}-ls i`, t0 - 0.02, 0.2, { x: -150 }, { x: W + 150 }, 'power1.inOut');
      set(`#${b.id}-ls`, t0 + 0.2, { opacity: 0 });
      cue(t0, 'shutter', { what: `hook swap ${k}` });
    }
    if (last) { add(`#${sl}-c`, b.until - 0.08, 0.3, { filter: 'blur(0px)' }, { filter: 'blur(16px)' }, 'power1.in'); set(`#${sl}-c`, b.until + 0.35, { filter: 'none' }); }
  });
  html += `<div id="${b.id}-ls" class="hkls" style="opacity:0"><i></i></div>`;
  if (b.drone !== false) {
    const win = tkWin.find(([a, e]) => b.t >= a - 0.01 && b.t <= e) ?? [b.t, b.until];
    const fl = beats.find(o => o.exit === 'flash' && o.until > b.t && o.until <= win[1] + 0.01);
    cue(Math.max(0, b.t), 'drone', { i: Math.round(((fl ? fl.until - 0.05 : win[1]) - b.t) * 10), what: 'opening rumble bed' });
  }
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.title = b => {
  // name letter by letter (~45 ms apart) over two gold streaks; result cards rise from below into a fan under it,
  // outer cards first; the kicker settles last; it leaves on the light-leak white flash
  if (b.exit == null) b.exit = 'flash';
  const cards = (b.cards ?? []).slice(0, 4), n = cards.length, cw = b.cardW ?? 290, chh = b.cardH ?? 500, name = String(b.name ?? '');
  const fs = Math.min(300, Math.floor(960 / (Math.max(1, name.length) * 0.74)));
  let html = `<div class="glow" style="left:40px;top:120px;width:1000px;height:900px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${n ? 330 : 760}px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${n ? 380 : 810}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1;white-space:nowrap">${[...name].map((ch, k) => ch === ' ' ? ' ' : `<span id="${b.id}-L${k}" style="display:inline-block">${esc(ch)}</span>`).join('')}</div>`;
  sweepAt(b.t - 0.02, BUB_ONLY ? null : 'zip');
  [...name].forEach((ch, k) => { if (ch !== ' ') focusIn(`#${b.id}-L${k}`, b.t + 0.04 + k * 0.045, { y: 0, x: -10, s: 1.05, blur: 16, dur: 0.32, ease: 'power2.out' }); });
  fadeUp(`#${b.id}-k`, pt(b, b.kickerAt, b.t + 0.45, 'kicker'), { y: 10 });
  cards.forEach((c, k) => {
    const off = k - (n - 1) / 2, a = Math.abs(off), x = CX + off * 196 - cw / 2, y = 820 + Math.max(0, a - 0.5) * 30, rot = off * 5;
    html += `<div id="${b.id}-c${k}" class="fcard" style="left:${x}px;top:${y}px;width:${cw}px;height:${chh}px;transform:rotate(${rot}deg);z-index:${Math.round(10 - a * 2)};border:2px solid rgba(255,255,255,0.2);border-radius:26px">${media(c, { t: b.t, dur: b.until - b.t + 0.1 })}</div>`;
    riseIn(`#${b.id}-c${k}`, b.t + 0.16 + Math.max(0, (n - 1) / 2 - a) * 0.05, { from: 900, over: 52, rise: 0.46, settle: 0.4, ease: 'power1.out', rot: [rot * 2.4, rot], float: 8, until: b.until });
    if (BUB_CARDS && (!REF_BUB || k < 3)) cue(b.t + 0.2 + k * 0.1, 'bubble', { i: k, x: x + cw / 2, what: `title card ${k} pops up` });
  });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.counter = b => {
  // kicker, the number resolves from blur and counts up (ease-out, tick ladder), a jagged gold chart rises across the
  // lower half through the second half of the count, glow pulse on landing, label word by word, dark pill
  const at = pt(b, b.countAt, b.t + 0.35, 'count'), dur = b.countDur ?? 1.3;
  const from = b.from ?? 0, prefix = b.prefix ?? '', suffix = b.suffix ?? '', dec = b.decimals ?? 0;
  const fs = Math.min(300, Math.floor(960 / ((prefix + fmtNum(b.to, dec) + suffix).length * 0.62)));
  let html = `<div class="glow" style="left:40px;top:200px;width:1000px;height:900px"></div><div id="${b.id}-gp" class="glow" style="left:40px;top:260px;width:1000px;height:800px;opacity:0"></div>`;
  if (b.chart !== false) {
    const P = [[0, 1700], [98, 1712], [196, 1700], [294, 1650], [392, 1655], [490, 1592], [588, 1550], [686, 1562], [784, 1452], [882, 1392], [980, 1272], [1080, 1160]];
    const d = P.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
    html += `<div id="${b.id}-cw" style="position:absolute;left:0;top:0;width:0;height:${H}px;overflow:hidden;z-index:0"><svg viewBox="0 0 ${W} ${H}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible"><defs><linearGradient id="${b.id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACC}" stop-opacity="0.30"/><stop offset="0.55" stop-color="${ACC}" stop-opacity="0.08"/><stop offset="1" stop-color="${ACC}" stop-opacity="0"/></linearGradient></defs>
<path d="${d} L${W} ${H} L0 ${H} Z" style="fill:url(#${b.id}-g);stroke:none"/><path d="${d}" style="fill:none;stroke:#E6CF83;stroke-width:4;stroke-linejoin:round"/></svg></div>`;
    add(`#${b.id}-cw`, at + dur * 0.45, dur * 0.55 + 0.15, { width: 0 }, { width: W }, 'power1.inOut');
  }
  html += `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:500px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>`;
  html += numHtml(`${b.id}-num`, prefix + fmtNum(from, dec) + suffix, `position:absolute;left:0;right:0;top:${560 + (300 - fs) / 2}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-0.02em`).replace('class="nv"', 'class="nv heroNum"');
  fadeUp(`#${b.id}-k`, b.t + 0.22, { y: 8 });
  focusIn(`#${b.id}-num`, b.t + 0.38, { y: 0, s: 1.04, blur: 16, dur: 0.3, ease: 'power2.out' });
  countUp(b, `#${b.id}-num`, { from, to: b.to, prefix, suffix, dec, at, dur, land: b.landSound ?? 'chime' });
  add(`#${b.id}-gp`, at + dur - 0.05, 0.14, { opacity: 0 }, { opacity: 1 }, 'power2.out');
  add(`#${b.id}-gp`, at + dur + 0.1, 0.7, { opacity: 1 }, { opacity: 0.25 }, 'power2.inOut');
  if (b.label) {
    const lt = pt(b, b.label.at, at + dur, 'label'), lw = String(b.label.text).split(/\s+/);
    html += `<div style="position:absolute;left:60px;right:60px;top:900px;text-align:center;font-weight:900;font-size:50px;letter-spacing:0.05em;text-transform:uppercase">${lw.map((w, k) => `<span id="${b.id}-lw${k}" style="display:inline-block">${esc(w)}</span>`).join(' ')}</div>`;
    lw.forEach((_, k) => focusIn(`#${b.id}-lw${k}`, lt + k * 0.12, { y: 0, x: -8, s: 1.04, blur: 12, dur: 0.32, ease: 'power2.out' }));
    cue(lt, 'pop', { i: 5, what: 'counter label' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, at + dur + 0.6, 'pill');
    html += `<div style="position:absolute;left:0;right:0;top:1000px;text-align:center"><span id="${b.id}-p" class="chip dark" style="display:inline-flex;height:56px;font-size:24px;background:rgba(28,32,48,0.92)"><span class="dot"></span>${esc(b.pill.text)}</span></div>`;
    focusIn(`#${b.id}-p`, ptm, { y: 10, s: 0.96, blur: 8, dur: 0.38 }); cue(ptm, b.pill.sound ?? 'pop', { i: 7, what: 'counter pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.progress = b => {
  const cw = 960, chh = 520, cx = (W - cw) / 2, cy = b.top ?? OVL_TOP, tx = 230, tw = 500, ty = 214;
  const from = b.from ?? { letter: 'S', label: 'SILVER' }, to = b.to ?? { letter: 'G', label: 'GOLD' };
  const fills = (b.fill ?? [[b.t + 0.6, b.pct ?? 0.8]]).map((f, k) => ({ at: pt(b, f[0], b.t + 0.6, `fill ${k}`), pct: f[1], dur: f[2] ?? 1.3 }));
  const final = fills.length ? fills[fills.length - 1].pct : 0;
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div class="ctitle" style="position:absolute;left:50px;top:46px">${esc(b.title ?? 'SILVER → GOLD')}</div>
<div class="coin silver" style="left:50px;top:150px">${esc(from.letter)}</div><div class="coinLbl" style="left:15px;top:322px;color:#e6e8ee">${esc(from.label)}</div>
<div class="coin dull" style="left:${cw - 200}px;top:150px">${esc(to.letter)}</div>
<div id="${b.id}-gc" class="coin goldc" style="left:${cw - 200}px;top:150px;opacity:0">${esc(to.letter)}</div>
<div id="${b.id}-lk" class="lock" style="left:${cw - 90}px;top:256px">${icon('lock')}</div>
<div class="coinLbl" style="left:${cw - 235}px;top:322px;color:${ACC}">${esc(to.label)}</div>
<div class="track" style="left:${tx}px;top:${ty}px;width:${tw}px"><div id="${b.id}-fb" class="fillbar"></div></div>
<div class="sub" style="position:absolute;left:${tx}px;width:${tw}px;top:${ty + 58}px;font-size:21px;letter-spacing:0.12em;text-align:center">${esc(b.sub ?? '')}</div>`;
  set(`#${b.id}-fb`, b.t, { scaleX: 0.001 });
  let prev = 0.001;
  fills.forEach((f, k) => { add(`#${b.id}-fb`, f.at, f.dur, { scaleX: prev }, { scaleX: f.pct }, 'power2.inOut'); if (b.fillSound) cue(f.at, 'fill', { i: Math.round(f.dur * 10), what: `progress fill ${k}` }); prev = f.pct; });
  (b.chips ?? []).slice(0, 3).forEach((c, k) => {
    const ct = pt(b, c.at, b.t + 1, `chip ${k}`);
    html += `<div id="${b.id}-ch${k}" class="chip dark" style="position:absolute;left:${50 + k * 290}px;top:420px">${icon(c.icon ?? 'clock')}${esc(c.text)}</div>`;
    popIn(`#${b.id}-ch${k}`, ct); cue(ct, 'pop', { i: 3 + k, what: `chip ${c.text}` });
  });
  if (b.flag) {
    const ft = pt(b, b.flag.at, b.t + 2, 'flag');
    html += `<div class="ctr" style="left:${tx + tw * final}px;top:${ty - 78}px"><div id="${b.id}-fl" class="flag" style="position:relative">${esc(b.flag.text)}</div></div>`;
    popIn(`#${b.id}-fl`, ft, { y: 14 }); cue(ft, 'pop', { i: 8, what: `flag ${b.flag.text}` });
  }
  if (b.unlock != null) {
    const ut = pt(b, b.unlock, b.until - 1, 'unlock');
    focusIn(`#${b.id}-gc`, ut, { y: 0, s: 0.85, blur: 8, dur: 0.5 });
    add(`#${b.id}-lk`, ut, 0.2, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.5 }, 'power1.in');
    cue(ut, 'chime', { what: 'unlock' });
  }
  html += '</div>';
  focusIn(`#${b.id}-card`, b.t + 0.1, { y: 26, s: 0.97, blur: 14, dur: 0.65 });
  cue(b.t + 0.3, 'land', { what: 'progress card' });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
function phoneHtml(id, m, { x, y, w, h, rot = 0, gold = false, t, dur, rec = false, extra = '', z = null }) {
  const inner = m ? media(m, { t, dur }) : `<div style="position:absolute;inset:0;background:linear-gradient(160deg,#3a3f52,#15171f)"></div>`;
  return `<div id="${id}" class="phone${gold ? ' goldf' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg)${z != null ? `;z-index:${z}` : ''}"><div class="scrn">${inner}<div class="notch"></div>${rec ? '<div class="rec">REC</div>' : ''}<div id="${id}-dk" style="position:absolute;inset:0;background:#000;opacity:0"></div></div>${extra}</div>`;
}
R.compare = b => {
  // what he does NOT do: two phones rise side by side, a red X stamps each on its word
  const items = (b.items ?? []).slice(0, 2), n = items.length, w = 400, h = 720, gap = 470;
  if ((b.items ?? []).length > 2) warn.push(`beat ${b.i} (compare): a reel fits 2 phones; ${(b.items ?? []).length - 2} dropped`);
  let html = '';
  items.forEach((it, k) => {
    const off = k - (n - 1) / 2, x = CX + off * gap - w / 2, y = 600, rot = off * 5;
    const at = pt(b, it.at, b.t + 0.1 + k * 0.25, `item ${k}`), xt = it.x != null ? pt(b, it.x, at + 0.5, `stamp ${k}`) : null;
    html += `<div id="${b.id}-lb${k}" class="plabel" style="left:${x}px;width:${w}px;top:520px;text-align:center;font-size:26px">${esc(it.label)}</div>`;
    html += phoneHtml(`${b.id}-ph${k}`, it.media, { x, y, w, h, rot, t: b.t, dur: b.until - b.t + 0.1, rec: it.rec,
      extra: xt != null ? `<div id="${b.id}-x${k}" class="stamp" style="left:${(w - 150) / 2}px;top:${(h - 150) / 2}px">${icon('x')}</div>` : '' });
    riseIn(`#${b.id}-ph${k}`, at, { from: 1000, over: 26, rise: 0.45, settle: 0.35, ease: 'power2.out', rot: [rot * 3, rot] });
    fadeUp(`#${b.id}-lb${k}`, at + 0.25, { y: 10 });
    if (BUB_CARDS) cue(at + 0.06, 'bubble', { i: 1 + k, x: x + w / 2, what: `compare ${it.label} pops up` }); else cue(at + 0.2, 'draw', { x: x + w / 2, what: `compare ${it.label}` });
    if (xt != null) {
      focusIn(`#${b.id}-x${k}`, xt, { y: 0, s: 2.3, blur: 14, dur: 0.2, ease: 'expo.out', rot: [-12, 0] });
      add(`#${b.id}-ph${k}-dk`, xt, 0.3, { opacity: 0 }, { opacity: 0.5 }, 'power1.out');
      cue(xt, 'deny', { x: x + w / 2, what: `X ${it.label}` });
    }
  });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.phones = b => {
  // the body of work: the gold phone rises, side cards swing out from behind it, the badge lands on its word; on the
  // length line the sides blur away and a range slider with a running playhead appears under the phone
  const sides = (b.sides ?? []).slice(0, 4), cw = 440, chh = 790, cx = (W - cw) / 2, cy = 400, mid = cy + chh / 2;
  let html = `<div class="glow" style="left:140px;top:300px;width:800px;height:1000px"></div>`;
  const sideSel = [];
  sides.forEach((m, k) => {
    const side = k % 2 ? 1 : -1, rank = Math.floor(k / 2) + 1, w = 280, h = 500;
    const x = CX + side * (rank * 250 + 20) - w / 2, y = mid - h / 2 + rank * 26, rot = side * rank * 8;
    html += `<div id="${b.id}-s${k}" class="fcard" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg);z-index:${5 - rank};border:2px solid rgba(255,255,255,0.2)">${media(m, { t: b.t, dur: b.until - b.t + 0.1 })}</div>`;
    focusIn(`#${b.id}-s${k}`, b.t + 0.2 + (rank - 1) * 0.07, { y: 0, x: -side * (rank * 250 + 20), s: 0.9, blur: 4, dur: 0.6, rot: [0, rot] });
    sideSel.push([`#${b.id}-s${k}`, side]);
  });
  html += phoneHtml(`${b.id}-c`, b.center, { x: cx, y: cy, w: cw, h: chh, gold: true, t: b.t, dur: b.until - b.t + 0.1, z: 6 });
  focusIn(`#${b.id}-c`, b.t + 0.04, { y: 600, s: 0.86, blur: 4, dur: 0.55, ease: 'power3.out' });
  if (BUB_CARDS) cue(b.t + 0.12, 'bubble', { i: 2, x: CX, what: 'gold phone pops up' });
  if (b.badge) {
    const bt = pt(b, b.badge.at, b.t + 0.6, 'badge');
    html += `<div style="position:absolute;left:0;right:0;top:${cy - 58}px;text-align:center;z-index:8"><span id="${b.id}-bd" class="chip goldc" style="display:inline-flex">${b.badge.icon ? icon(b.badge.icon) : ''}${esc(b.badge.text)}</span></div>`;
    focusIn(`#${b.id}-bd`, bt, { y: 10, s: 0.94, blur: 8, dur: 0.38 }); if (!(BUB_ONLY && Math.abs(bt - (b.t + 0.12)) < 0.3)) cue(bt, 'pop', { i: 7, what: 'badge' });
  }
  if (b.slider) {
    const st = pt(b, b.slider.at, b.t + 2, 'slider'), lo = b.slider.from ?? 8, hi = b.slider.to ?? 15, max = b.slider.max ?? 20;
    const tx0 = 190, tw = 700, ty = 1330, rx0 = tx0 + tw * (lo / max), rw = tw * ((hi - lo) / max);
    sideSel.forEach(([sel]) => { add(sel, st, 0.35, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(12px)' }, 'power2.in'); });
    html += `<div id="${b.id}-sl" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;z-index:9">
<div style="position:absolute;left:${tx0}px;top:${ty}px;width:${tw}px;height:6px;border-radius:3px;background:rgba(255,255,255,0.18)"></div>
<div style="position:absolute;left:${rx0}px;top:${ty - 15}px;width:${rw}px;height:36px;border:3px solid ${ACC};border-radius:9px;background:rgba(${ARGB},0.12)"></div>
<div id="${b.id}-ph" style="position:absolute;left:${rx0 + 10}px;top:${ty - 26}px;width:4px;height:58px;border-radius:2px;background:#fff;box-shadow:0 0 10px rgba(255,255,255,0.6)"></div>
<div style="position:absolute;left:${rx0 - 60}px;width:120px;top:${ty - 70}px;text-align:center;font-weight:800;font-size:32px;color:${ACC}">${lo}s</div>
<div style="position:absolute;left:${rx0 + rw - 60}px;width:120px;top:${ty - 70}px;text-align:center;font-weight:800;font-size:32px;color:${ACC}">${hi}s</div>
<div id="${b.id}-tm" style="position:absolute;left:${rx0}px;width:${rw}px;top:${ty + 34}px;text-align:center;font-weight:600;font-size:28px;color:#d5d8e0;letter-spacing:0.08em;font-variant-numeric:tabular-nums"><span class="nv">0:${String(lo).padStart(2, '0')}</span></div></div>`;
    focusIn(`#${b.id}-sl`, st + 0.12, { y: 14, s: 1, blur: 8, dur: 0.45 });
    const runEnd = b.until - 0.1;
    add(`#${b.id}-ph`, st + 0.2, Math.max(0.2, runEnd - st - 0.2), { x: 0 }, { x: rw - 24 }, 'none');
    for (let v = lo + 1; v <= hi; v++) set(`#${b.id}-tm .nv`, st + 0.2 + (runEnd - st - 0.2) * (v - lo) / (hi - lo), { innerText: `0:${String(v).padStart(2, '0')}` });
    cue(st + 0.12, 'pop', { i: 4, what: 'slider' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.chapters = b => {
  // the agenda: a blurred wall of results drifts right to left across the top; the title resolves word by word;
  // numbered cards stack down the frame, each rising and settling on its word
  const cards = (b.cards ?? []).slice(0, 4), n = cards.length, cw = 900, chh = 170, step = n > 3 ? 176 : 196, x0 = (W - cw) / 2;
  const fs = fitFs(b.title, 960, 120, 0.7);
  let html = '';
  if (b.wall?.length) {
    const speed = b.wallSpeed ?? 60, drift = speed * (b.until - b.t + 0.5), per = 220;
    const count = Math.ceil((W + drift + 200) / per), items = Array.from({ length: count }, (_, k) => b.wall[k % b.wall.length]);
    html += `<div id="${b.id}-wall" class="wall" style="left:-40px;top:210px;height:400px;gap:40px">${items.map((m, k) => `<div style="width:180px;height:360px;margin-top:${k % 2 ? 22 : 0}px">${blurred(m, { blur: 45, dark: 0.22 })}</div>`).join('')}</div>`;
    add(`#${b.id}-wall`, b.t, b.until - b.t + 0.3, { x: 0 }, { x: -drift }, 'none');
  }
  html += `<div class="glow" style="left:40px;top:300px;width:1000px;height:700px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:640px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:690px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1.04;white-space:nowrap;text-transform:uppercase">${titleSpans(b.id, b.title)}</div>`;
  const lines = String(b.title ?? '').split('|').length, top0 = 690 + lines * fs * 1.04 + 70;
  fadeUp(`#${b.id}-k`, b.t + 0.08, { y: 14 });
  for (let k = 0; k < titleWords(b.title); k++) focusIn(`#${b.id}-w${k}`, b.t + 0.3 + k * 0.11, { y: 0, x: -14, s: 1.08, blur: 18, dur: 0.55, ease: 'power2.out' });
  cards.forEach((c, k) => {
    const at = pt(b, c.at, b.t + 0.6 + k * 0.5, `card ${k}`), y = Math.round(top0 + k * step);
    html += `<div id="${b.id}-c${k}" class="vcard" style="left:${x0}px;top:${y}px;width:${cw}px;height:${chh}px"><div class="n">${String(k + 1).padStart(2, '0')}</div><div class="tile goldfill">${icon(c.icon ?? 'sparkle')}</div><div class="cl">${esc(c.label)}</div></div>`;
    riseIn(`#${b.id}-c${k}`, at, { from: 700, over: 60, rise: 0.32, settle: 0.4, ease: 'power2.out' });
    if (BUB_CARDS) cue(at + 0.04, 'bubble', { i: k, x: CX, what: `chapter ${c.label} pops up` }); else cue(at, 'pop', { i: 2 + k * 2, what: `chapter ${c.label}` });
  });
  if (top0 + (n - 1) * step + chh > 1600) warn.push(`beat ${b.i} (chapters): the cards run past the safe area: shorten the title or use 3 cards`);
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.timeline = b => {
  // a story in steps, down the frame: a gold line grows from tile to tile, a dot travels it, each tile on its role word
  const T = b.top ?? OVL_TOP, nodes = (b.nodes ?? []).slice(0, 4), n = nodes.length, y0 = T + 190, y1 = Math.min(OVL_BOT - 70, y0 + (n - 1) * 118), lx = 150;
  if ((b.nodes ?? []).length > 4) warn.push(`beat ${b.i} (timeline): a reel card fits 4 steps`);
  const ys = nodes.map((_, k) => (n === 1 ? y0 : y0 + (y1 - y0) * k / (n - 1)));
  let html = `<div class="card" style="left:40px;top:${T}px;width:1000px;height:${OVL_BOT - T}px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:90px;top:${T + 40}px;font-size:26px">${esc(b.kicker ?? '')}</div>
<div id="${b.id}-tt" style="position:absolute;left:90px;top:${T + 76}px;font-weight:900;font-size:52px;white-space:nowrap">${esc(b.title ?? '')}</div>`;
  if (n > 1) html += `<div class="tlineBg" style="left:${lx - 2}px;top:${ys[0]}px;width:4px;height:${ys[n - 1] - ys[0]}px"></div>`;
  fadeUp(`#${b.id}-k`, b.t + 0.1, { y: 12 }); fadeUp(`#${b.id}-tt`, b.t + 0.18, { y: 18 });
  let prevAt = b.t;
  nodes.forEach((nd, k) => {
    const at = pt(b, nd.at, b.t + 0.6 + k, `node ${k}`);
    if (k > 0) {
      const d0 = Math.max(prevAt + 0.1, at - 0.45), a = ys[k - 1], c = ys[k];
      html += `<div id="${b.id}-ln${k}" class="tline" style="left:${lx - 3}px;top:${a}px;width:6px;height:${c - a}px;transform-origin:50% 0;transform:scaleY(0.001)"></div><div id="${b.id}-dt${k}" class="tdot" style="left:${lx}px;top:${a}px;opacity:0"></div>`;
      add(`#${b.id}-ln${k}`, d0, at - d0, { scaleY: 0.001 }, { scaleY: 1 }, 'power2.inOut');
      set(`#${b.id}-dt${k}`, 0, { opacity: 0 });
      add(`#${b.id}-dt${k}`, d0, at - d0, { opacity: 1, y: 0 }, { opacity: 1, y: c - a }, 'power2.inOut');
      add(`#${b.id}-dt${k}`, at, 0.2, { opacity: 1 }, { opacity: 0 }, 'power1.in');
      cue(d0 + 0.05, 'draw', { what: `timeline line ${k}` });
    }
    html += `<div id="${b.id}-nd${k}" class="vnode" style="left:${lx - 48}px;top:${ys[k] - 48}px"><div class="tile${nd.gold ? ' goldfill' : ''}">${icon(nd.icon ?? 'star')}</div><div class="tx"><div id="${b.id}-lb${k}" class="lbl">${esc(nd.label ?? '')}</div><div class="lbl2">${esc(nd.sub ?? '')}</div></div></div>`;
    focusIn(`#${b.id}-nd${k}`, at, { y: 14, s: 0.94, blur: 10, dur: 0.45 });
    if (nd.labelAt != null) focusIn(`#${b.id}-lb${k}`, pt(b, nd.labelAt, at + 1, `node ${k} label`), { y: 6, s: 1, blur: 10, dur: 0.38 });
    cue(at, nd.gold ? 'chime' : 'pop', { i: 2 + k * 2, what: `node ${nd.label}` });
    if (nd.chip) {
      const ct = pt(b, nd.chip.at, at + 0.4, `node ${k} chip`);
      html += `<span id="${b.id}-cp${k}" class="chip goldc" style="position:absolute;left:${lx + 560}px;top:${ys[k] - 22}px;height:44px;font-size:20px">${esc(nd.chip.text)}</span>`;
      popIn(`#${b.id}-cp${k}`, ct, { y: 12 }); cue(ct, 'pop', { i: 6 + k, what: `chip ${nd.chip.text}` });
    }
    if (nd.note) {
      const nt = pt(b, nd.note.at, at + 0.8, `node ${k} note`);
      html += `<span id="${b.id}-nt${k}" class="chip dark" style="position:absolute;left:${lx + 560}px;top:${ys[k] + (nd.chip ? 30 : -22)}px;height:40px;font-size:18px">${icon(nd.note.icon ?? 'star')}${esc(nd.note.text)}</span>`;
      popIn(`#${b.id}-nt${k}`, nt, { y: 10 }); cue(nt, 'pop', { i: 4, what: `note ${nd.note.text}` });
    }
    prevAt = at;
  });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.tip = b => {
  const rows = (b.rows ?? []).slice(0, 3), cw = 960, chh = 196 + rows.length * 112, cx = (W - cw) / 2, cy = b.top ?? OVL_TOP;
  if ((b.rows ?? []).length > 3) warn.push(`beat ${b.i} (tip): a reel card fits 3 rows`);
  const fs = Math.min(52, Math.floor(880 / (String(b.title ?? '').length * 0.62 || 1)));
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div class="kick" style="position:absolute;left:0;right:0;top:36px;text-align:center;font-size:26px">${esc(b.kicker ?? 'TIP')}</div>
<div style="position:absolute;left:0;right:0;top:74px;text-align:center;font-weight:900;font-size:${fs}px;white-space:nowrap">${esc(b.title ?? '')}</div>
<div class="sub" style="position:absolute;left:90px;top:150px;font-size:20px">${esc(b.cols?.[0] ?? '')}</div><div class="sub" style="position:absolute;left:452px;top:150px;font-size:20px">${esc(b.cols?.[1] ?? '')}</div>`;
  rows.forEach((r, k) => {
    const at = pt(b, r.at, b.t + 0.7 + k * 0.8, `row ${k}`), ry = 186 + k * 112;
    html += `<div id="${b.id}-r${k}" class="trow sm" style="left:90px;top:${ry}px;opacity:0"><div class="from">${icon(r.from ?? 'shirt')}</div><div class="arr"><b>${esc(r.label ?? '')}</b><div id="${b.id}-d${k}" class="dash" style="transform:scaleX(0.001)"></div></div><div id="${b.id}-to${k}" class="to" style="opacity:0">${icon(r.to ?? r.from ?? 'shirt')}</div><div id="${b.id}-ok${k}" class="okc" style="opacity:0">${icon('check')}</div></div>`;
    fadeUp(`#${b.id}-r${k}`, at, { y: 16, dur: 0.35 });
    add(`#${b.id}-d${k}`, at + 0.1, 0.35, { scaleX: 0.001 }, { scaleX: 1 }, 'power2.out');
    popIn(`#${b.id}-to${k}`, at + 0.42, { y: 0, s: 0.6 });
    popIn(`#${b.id}-ok${k}`, at + 0.6, { y: 0, s: 0.4 });
    cue(at + 0.1, 'draw', { what: `tip row ${k}` }); cue(at + 0.6, 'check', { i: 3 + k, what: `tip row ${k} ok` });
  });
  html += '</div>';
  focusIn(`#${b.id}-card`, b.t + 0.1, { y: 26, s: 0.97, blur: 14, dur: 0.65 });
  cue(b.t + 0.3, 'land', { what: 'tip card' });
  enterContainer(b);
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
function pillWidth(title, sub, num = '') { return 17 + 84 + 22 + (num ? textW(num, 44, 0.7) + 22 : 0) + Math.max(textW(title, 46, 0.68), textW(sub, 24, 0.55)) + 44; }
R.callout = b => {
  const [px, py] = b.pos ?? [CX, PIN_Y], title = b.title ?? '', sub = b.sub ?? '';
  const pw = pillWidth(title, sub);
  if (pw > 980) warn.push(`beat ${b.i} (callout) "${title}" is ~${pw.toFixed(0)} px: too wide for a reel (980): shorten it`);
  let html = `<div class="ctr" style="left:${px}px;top:${py - 59}px"><div id="${b.id}-p" class="spill"><div class="disc">${icon(b.icon ?? 'globe')}</div><div class="tt"><div class="t1">${esc(title)}</div><div class="t2">${esc(sub)}</div></div><div id="${b.id}-gl" class="gloss"></div></div></div>`;
  focusIn(`#${b.id}-p`, b.t, { y: -16, s: 0.94, blur: 8, dur: 0.5 });
  add(`#${b.id}-gl`, b.t + 0.45, 0.85, { x: -200 }, { x: 1300 }, 'power2.inOut');
  cue(b.t + 0.02, 'pop', { i: 5, x: px, what: `callout ${title}` });
  if (b.arrowTo) {
    const [ax, ay] = b.arrowTo, sx = ax < px ? px - pw / 2 - 10 : px + pw / 2 + 10, sy = py;
    const mx = (sx + ax) / 2, my = Math.min(sy, ay) - 70, ang = Math.atan2(ay - my, ax - mx), hl = 26;
    const head = `M${(ax - hl * Math.cos(ang - 0.5)).toFixed(1)} ${(ay - hl * Math.sin(ang - 0.5)).toFixed(1)} L${ax} ${ay} L${(ax - hl * Math.cos(ang + 0.5)).toFixed(1)} ${(ay - hl * Math.sin(ang + 0.5)).toFixed(1)}`;
    html += `<svg class="arrowSvg" viewBox="0 0 ${W} ${H}"><path id="${b.id}-a" d="M${sx} ${sy} Q${mx} ${my} ${ax} ${ay}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/><path id="${b.id}-h" d="${head}" style="opacity:0"/></svg>`;
    add(`#${b.id}-a`, b.t + 0.3, 0.45, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.inOut');
    add(`#${b.id}-h`, b.t + 0.7, 0.12, { opacity: 0 }, { opacity: 1 }, 'none');
    cue(b.t + 0.3, 'draw', { what: 'callout arrow' });
  }
  set(`#${b.id}`, b.t, { opacity: 1 });
  add(`#${b.id}`, b.until - 0.25, 0.25, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
R.section = b => {
  const [px, py] = b.pos ?? [CX, PIN_Y], title = b.title ?? '', sub = b.sub ?? '', num = b.n ?? '';
  const pw = pillWidth(title, sub, num);
  if (pw > 980) warn.push(`beat ${b.i} (section) "${title}" is ~${pw.toFixed(0)} px: too wide for a reel (980): shorten it`);
  const html = `<div class="ctr" style="left:${px}px;top:${py - 59}px"><div id="${b.id}-p" class="spill"><div class="disc">${icon(b.icon ?? 'sparkle')}</div>${num ? `<div class="num">${esc(num)}</div>` : ''}<div class="tt"><div class="t1">${esc(title)}</div><div class="t2">${esc(sub)}</div></div><div id="${b.id}-gl" class="gloss"></div></div></div>`;
  focusIn(`#${b.id}-p`, b.t, { y: -24, s: 0.94, blur: 8, dur: 0.55 });
  add(`#${b.id}-gl`, b.t + 0.5, 0.85, { x: -200 }, { x: 1300 }, 'power2.inOut');
  cue(b.t + 0.02, 'pop', { i: 6, x: px, what: `section ${num} ${title}` });
  cue(b.t + 0.02, 'whoosh', { x: px, what: 'section in', gain: -4 });
  set(`#${b.id}`, b.t, { opacity: 1 });
  add(`#${b.id}`, b.until - 0.3, 0.3, { opacity: 1, y: 0 }, { opacity: 0, y: -16 }, 'power1.in');
  return `<div id="${b.id}" class="pin" style="inset:0">${html}</div>`;
};
R.flow = b => {
  // top -> bottom: the source phone, a dashed arrow down, the result card; a timer chip on the arrow
  let html = phoneHtml(`${b.id}-ph`, b.left?.media, { x: 360, y: 300, w: 360, h: 640, rot: -3, t: b.t, dur: b.until - b.t + 0.1 });
  add(`#${b.id}-ph`, b.t + 0.05, 0.55, { opacity: 0, y: -120, rotation: -10 }, { opacity: 1, y: 0, rotation: -3 }, 'expo.out');
  if (b.left?.chip) {
    const ct = pt(b, b.left.chip.at, b.t + 0.5, 'left chip');
    html += `<div style="position:absolute;left:0;right:0;top:250px;text-align:center"><span id="${b.id}-lc" class="chip goldc" style="display:inline-flex">${icon(b.left.chip.icon ?? 'send')}${esc(b.left.chip.text)}</span></div>`;
    popIn(`#${b.id}-lc`, ct); cue(ct, 'pop', { i: 4, what: 'flow chip' });
  }
  const rt = pt(b, b.right?.at, b.t + 1.1, 'right');
  const arc = 'M540 960 Q650 1010 540 1070';
  html += `<svg class="arrowSvg" viewBox="0 0 ${W} ${H}"><defs><mask id="${b.id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path id="${b.id}-mk" d="${arc}" pathLength="1" style="stroke:#fff;stroke-width:22;fill:none;stroke-dasharray:1;stroke-dashoffset:1"/></mask></defs><path d="${arc}" mask="url(#${b.id}-m)" style="stroke-dasharray:22 18"/><path id="${b.id}-h" d="M512 1050 L540 1070 L548 1036" style="opacity:0"/></svg>`;
  add(`#${b.id}-mk`, rt - 0.5, 0.5, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.out');
  add(`#${b.id}-h`, rt - 0.05, 0.1, { opacity: 0 }, { opacity: 1 }, 'none');
  cue(rt - 0.5, 'draw', { what: 'flow arrow' });
  html += `<div id="${b.id}-rc" style="position:absolute;left:110px;top:1090px;width:860px;height:484px;border-radius:28px;overflow:hidden;border:4px solid rgba(255,255,255,0.85);box-shadow:0 40px 100px rgba(0,0,0,0.55);background:#fff">${b.right?.media ? media(b.right.media, { t: b.t, dur: b.until - b.t + 0.1, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover' }) : ''}</div>`;
  focusIn(`#${b.id}-rc`, rt, { y: 30, s: 0.94, blur: 12, dur: 0.6 });
  cue(rt, 'land', { what: 'flow result' });
  if (b.timer) {
    const tt = pt(b, b.timer.at, rt + 0.2, 'timer');
    html += `<span id="${b.id}-tm" class="chip dark" style="position:absolute;left:640px;top:980px;height:64px;font-size:30px">${icon('clock')}${esc(b.timer.text)}</span>`;
    popIn(`#${b.id}-tm`, tt); cue(tt, 'pop', { i: 7, what: 'timer' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, rt + 0.6, 'pill');
    html += `<div style="position:absolute;left:0;right:0;top:1530px;text-align:center"><span id="${b.id}-pl" class="chip goldc" style="display:inline-flex">${icon(b.pill.icon ?? 'check')}${esc(b.pill.text)}</span></div>`;
    popIn(`#${b.id}-pl`, ptm); cue(ptm, 'check', { i: 5, what: 'flow pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.payoff = b => {
  // the result in money: the phone on top; below it the number counts up between a coin stack and a cash stack
  const at = pt(b, b.countAt, b.t + 1.6, 'count'), dur = b.countDur ?? 1.2, prefix = b.prefix ?? '$', dec = b.decimals ?? 0;
  let html = `<div class="glow" style="left:140px;top:820px;width:800px;height:700px"></div>`;
  if (b.tags?.length) {
    html += `<div class="tags" style="left:90px;top:250px">${b.tags.map((g, k) => `<span id="${b.id}-tg${k}" class="chip ${k ? 'dark' : 'goldc'}">${esc(g)}</span>`).join('')}</div>`;
    b.tags.forEach((_, k) => popIn(`#${b.id}-tg${k}`, b.t + 0.35 + k * 0.08, { y: 8 }));
    cue(b.t + 0.35, 'pop', { i: 3, what: 'payoff tags' });
  }
  html += phoneHtml(`${b.id}-ph`, b.media, { x: 350, y: 320, w: 380, h: 680, gold: true, t: b.t, dur: b.until - b.t + 0.1 });
  add(`#${b.id}-ph`, b.t + 0.05, 0.55, { opacity: 0, y: -80, scale: 0.92 }, { opacity: 1, y: 0, scale: 1 }, 'expo.out');
  if (b.coins) {
    const ct = pt(b, b.coins.at, b.t + 0.7, 'coins');
    html += `<div class="coins" style="left:70px;top:1090px;height:220px">${[0, 1, 2, 3, 4, 5].map(k => `<i id="${b.id}-cn${k}" style="top:${170 - k * 30}px"></i>`).join('')}</div>
<div id="${b.id}-cv" style="position:absolute;left:20px;width:290px;top:1330px;text-align:center"><div style="font-weight:900;font-size:64px;line-height:1">${esc(b.coins.text)}</div><div class="sub" style="margin-top:6px;font-size:20px">${esc(b.coins.label ?? 'CREDITS')}</div></div>`;
    [0, 1, 2, 3, 4, 5].forEach(k => { add(`#${b.id}-cn${k}`, ct + k * 0.07, 0.3, { opacity: 0, y: -60 }, { opacity: 1, y: 0 }, 'power3.out'); cue(ct + k * 0.07 + 0.18, 'tick', { i: 2 + k, what: 'coin' }); });
    fadeUp(`#${b.id}-cv`, ct + 0.45, { y: 18 });
  }
  html += `<div id="${b.id}-cs" class="cash" style="left:740px;top:1100px;height:220px;width:270px">${[0, 1, 2, 3].map(k => `<i id="${b.id}-cb${k}" style="top:${150 - k * 34}px;width:270px"></i>`).join('')}</div>`;
  [0, 1, 2, 3].forEach(k => add(`#${b.id}-cb${k}`, at - 0.15 + k * 0.06, 0.3, { opacity: 0, y: -50 }, { opacity: 1, y: 0 }, 'power3.out'));
  const big = prefix + fmtNum(b.to, dec) + (b.suffix ?? ''), fs = Math.min(170, Math.floor(420 / (big.length * 0.62)));
  html += numHtml(`${b.id}-num`, prefix + fmtNum(b.from ?? 0, dec) + (b.suffix ?? ''), `position:absolute;left:310px;width:460px;top:${1180 - fs / 2}px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-0.02em`).replace('class="nv"', 'class="nv heroNum"');
  add(`#${b.id}-num`, at - 0.15, 0.35, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }, 'expo.out');
  countUp(b, `#${b.id}-num`, { from: b.from ?? 0, to: b.to, prefix, suffix: b.suffix ?? '', dec, at, dur, land: 'cash', ticks: 8 });
  if (b.label) {
    const lt = pt(b, b.label.at, at + dur, 'label');
    html += `<div id="${b.id}-l" style="position:absolute;left:60px;right:60px;top:1400px;text-align:center;font-weight:900;font-size:44px;letter-spacing:0.06em;text-transform:uppercase">${esc(b.label.text)}</div>`;
    fadeUp(`#${b.id}-l`, lt, { y: 16 }); cue(lt, 'pop', { i: 5, what: 'payoff label' });
  }
  if (b.pill) {
    const ptm = pt(b, b.pill.at, at + dur + 0.5, 'pill');
    html += `<div style="position:absolute;left:0;right:0;top:1480px;text-align:center"><span id="${b.id}-p" class="chip goldc" style="display:inline-flex">${icon(b.pill.icon ?? 'bolt')}${esc(b.pill.text)}</span></div>`;
    popIn(`#${b.id}-p`, ptm); cue(ptm, 'pop', { i: 8, what: 'payoff pill' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.hub = b => {
  // a feature list: the brand hub in the middle, each feature flies in from a side on its word and is wired to the hub
  // by a gold line down the frame; on the merge word they fly up into the hub, it lights gold, a pill lands under it
  const cy = b.cy ?? 860, R0 = 118, items = (b.items ?? []).slice(0, 3), ys = [1190, 1330, 1470];
  const fs = fitFs(b.title, 960, 96, 0.66);
  let html = `<div class="glow" style="left:40px;top:420px;width:1000px;height:900px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:330px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:380px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1.04;text-transform:uppercase;white-space:nowrap">${titleSpans(b.id, b.title)}</div>
<svg class="arrowSvg hubLines" viewBox="0 0 ${W} ${H}">${items.map((_, k) => `<path id="${b.id}-l${k}" d="M${CX} ${cy + R0} L${CX} ${ys[k] - 48}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/>`).join('')}</svg>
<div id="${b.id}-hp" class="hubPulse" style="left:${CX - R0}px;top:${cy - R0}px;width:${R0 * 2}px;height:${R0 * 2}px;opacity:0"></div>
<div id="${b.id}-hub" class="hub" style="left:${CX - R0}px;top:${cy - R0}px;width:${R0 * 2}px;height:${R0 * 2}px"><div id="${b.id}-hg" class="hubGold" style="opacity:0"></div><div class="disc">${icon(b.icon ?? 'play')}</div><div class="hubName">${esc(b.hub ?? '')}</div></div>`;
  fadeUp(`#${b.id}-k`, b.t + 0.1, { y: 12 });
  for (let k = 0; k < titleWords(b.title); k++) focusIn(`#${b.id}-w${k}`, b.t + 0.2 + k * 0.09, { y: 0, x: -12, s: 1.06, blur: 16, dur: 0.5, ease: 'power2.out' });
  focusIn(`#${b.id}-hub`, b.t + 0.35, { y: 0, s: 0.8, blur: 14, dur: 0.6 });
  cue(b.t + 0.4, 'land', { what: 'hub in', gain: -2 });
  const mt = b.merge ? pt(b, b.merge.at, b.until - 1.2, 'merge') : null;
  items.forEach((it, k) => {
    const y = ys[k], dx = k % 2 ? 1 : -1, at = pt(b, it.at, b.t + 0.8 + k * 0.8, `item ${k}`);
    html += `<div class="ctr hcw" style="left:${CX}px;top:${y - 48}px"><div id="${b.id}-c${k}" class="hchip"><div class="disc">${icon(it.icon ?? 'sparkle')}</div>${esc(it.label)}</div></div>`;
    focusIn(`#${b.id}-c${k}`, at, { x: dx * 520, y: 0, s: 0.9, blur: 14, dur: 0.6, ease: 'expo.out' });
    add(`#${b.id}-l${k}`, at + 0.35, 0.4, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 'power2.out');
    cue(at + 0.05, 'pop', { i: 3 + k * 2, what: `hub item ${it.label}` });
    if (mt != null) {
      add(`#${b.id}-c${k}`, mt + k * 0.06, 0.42, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: 0, y: cy - y, scale: 0.3, opacity: 0 }, 'power2.in');
      add(`#${b.id}-l${k}`, mt, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.in');
    }
  });
  if (mt != null) {
    const lt = mt + 0.5;
    add(`#${b.id}-hg`, lt - 0.05, 0.25, { opacity: 0 }, { opacity: 1 }, 'power2.out');
    add(`#${b.id}-hub`, lt - 0.05, 0.5, { scale: 1.1 }, { scale: 1 }, 'power2.out');
    add(`#${b.id}-hp`, lt, 0.7, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.6 }, 'power2.out');
    html += `<div style="position:absolute;left:0;right:0;top:${cy + R0 + 44}px;text-align:center"><span id="${b.id}-m" class="chip goldc" style="display:inline-flex;height:64px;font-size:30px;padding:0 34px">${icon('check')}${esc(b.merge.text)}</span></div>`;
    focusIn(`#${b.id}-m`, lt + 0.05, { y: 14, s: 0.92, blur: 10, dur: 0.45 });
    cue(mt, 'whoosh', { what: 'features fly into the hub', gain: -3 });
    cue(lt, 'chime', { what: 'hub lights' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.checks = b => {
  // details he points at, ticked on his words beside the clip they are in; a stamp lands on his verdict
  const items = (b.items ?? []).slice(0, 4), cw = 960, chh = b.h ?? 560, cx = (W - cw) / 2, cy = b.top ?? OVL_TOP;
  const tfs = Math.min(52, Math.floor(540 / (String(b.title ?? '').length * 0.66 || 1)));
  if ((b.items ?? []).length > 4) warn.push(`beat ${b.i} (checks): a reel card fits 4 details; ${(b.items ?? []).length - 4} dropped`);
  let html = `<div id="${b.id}-card" class="card" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px">
<div id="${b.id}-fr" class="ckFrame" style="left:40px;top:40px;width:280px;height:${chh - 80}px">${media(b.media, { t: b.t, dur: b.until - b.t + 0.1, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover' })}</div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:360px;top:52px;font-size:24px">${esc(b.kicker ?? '')}</div>
<div id="${b.id}-tt" style="position:absolute;left:360px;top:88px;font-weight:900;font-size:${tfs}px;line-height:1;text-transform:uppercase;white-space:nowrap">${esc(b.title ?? '')}</div>`;
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.8 + k * 0.9, `item ${k}`), y = 166 + k * 74;
    html += `<div id="${b.id}-r${k}" class="ckRow" style="left:360px;top:${y}px;font-size:32px;gap:18px"><div id="${b.id}-o${k}" class="ckBox" style="width:48px;height:48px"><div id="${b.id}-v${k}" class="ckTick">${icon('check')}</div></div><span>${esc(it.text)}</span></div>`;
    focusIn(`#${b.id}-r${k}`, at - 0.05, { x: -24, y: 0, s: 1, blur: 8, dur: 0.4 });
    add(`#${b.id}-v${k}`, at + 0.2, 0.32, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1 }, 'power3.out');
    cue(at + 0.2, 'check', { i: 3 + k, what: `check ${it.text}`, gain: -3 });
  });
  if (b.stamp) {
    const st = pt(b, b.stamp.at, b.until - 1.5, 'stamp');
    html += `<div style="position:absolute;left:360px;top:${chh - 100}px"><span id="${b.id}-s" class="chip goldc" style="display:inline-flex;height:58px;font-size:24px;padding:0 24px">${icon('star')}${esc(b.stamp.text)}</span></div>`;
    focusIn(`#${b.id}-s`, st, { y: 0, s: 1.35, blur: 14, dur: 0.32, ease: 'expo.out', rot: [-6, -2] });
    cue(st, 'chime', { what: 'stamp' });
  }
  html += '</div>';
  focusIn(`#${b.id}-card`, b.t + 0.08, { y: 30, s: 0.96, blur: 14, dur: 0.6 });
  focusIn(`#${b.id}-fr`, b.t + 0.3, { y: -50, s: 1.05, blur: 12, dur: 0.6 });
  fadeUp(`#${b.id}-k`, b.t + 0.35, { y: 10 }); fadeUp(`#${b.id}-tt`, b.t + 0.42, { y: 14 });
  cue(b.t + 0.3, 'land', { what: 'checks card', gain: -2 });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.prompt = b => {
  // the app's prompt rebuilt large: a white bar with a gold focus ring; each word types in on its word (the bar wraps
  // to more lines in a reel), @tokens land as gold chips; notes stack under the bar on their words
  const words = b.words ?? [];
  let html = `<div class="pWrapV" style="left:60px;top:${(b.top ?? OVL_TOP) + 20}px;width:960px"><div id="${b.id}-k" class="kick" style="font-size:28px;display:flex;align-items:center;gap:14px">${icon(b.icon ?? 'sparkle')}${esc(b.kicker ?? 'Directions')}</div>
<div id="${b.id}-bar" class="pBarV"><div class="pRowV">`;
  let prev = b.t - 0.3;
  words.forEach((w, k) => {
    const at = tm(w.at ?? w.text, prev, `beat ${b.i} word ${k}`) ?? prev + 0.3; prev = at;
    dryRows.push({ t: at, what: `${b.type}#${b.i} types "${w.text}"`, said: said(at) });
    html += `<span id="${b.id}-t${k}" class="${w.chip ? 'pChip' : 'pWord'}" style="opacity:0">${esc(w.text)}</span>`;
    if (w.chip) { focusIn(`#${b.id}-t${k}`, at - 0.04, { y: 0, s: 1.3, blur: 8, dur: 0.32, ease: 'expo.out' }); cue(at, 'pop', { i: 5 + k % 4, what: `token ${w.text}` }); }
    else add(`#${b.id}-t${k}`, at - 0.04, 0.16, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, 'power2.out');
  });
  html += `</div></div><div class="pNotesV">`;
  (b.notes ?? []).forEach((n, k) => {
    const at = pt(b, n.at, b.t + 2 + k, `note ${k}`);
    html += `<div><span id="${b.id}-n${k}" class="chip dark" style="display:inline-flex;height:58px;font-size:24px">${icon(n.icon ?? 'arrow')}<b class="pNt">${esc(n.token)}</b>${esc(n.text)}</span></div>`;
    popIn(`#${b.id}-n${k}`, at, { y: 12 }); cue(at, 'pop', { i: 2 + k, what: `note ${n.text}`, gain: -3 });
  });
  html += '</div></div>';
  focusIn(`#${b.id}-bar`, b.t + 0.08, { y: 20, s: 0.96, blur: 12, dur: 0.55 });
  fadeUp(`#${b.id}-k`, b.t + 0.18, { y: 10 });
  cue(b.t + 0.2, 'land', { what: 'prompt bar', gain: -2 });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.vault = b => {
  // a kept collection: the title on top; a gold-framed vault below; each tile drops into its slot on its word; a gold
  // lock seals it on the lock word
  const items = (b.items ?? []).slice(0, 4), fx = 90, fy = 720, fw = 900, fh = 740, tw = 400, th = 320, g = 33;
  const fs = fitFs(b.title, 960, 120, 0.68);
  let html = `<div class="glow" style="left:40px;top:560px;width:1000px;height:1000px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:330px;text-align:center;font-size:30px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:380px;text-align:center;font-weight:900;font-size:${fs}px;line-height:1.02;text-transform:uppercase;white-space:nowrap">${titleSpans(b.id, b.title)}</div>
<div id="${b.id}-fr" class="vFrame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px"></div>`;
  if (380 + String(b.title ?? '').split('|').length * fs * 1.02 > fy - 50) warn.push(`beat ${b.i} (vault): the title runs into the vault: shorten it`);
  fadeUp(`#${b.id}-k`, b.t + 0.1, { y: 12 });
  for (let k = 0; k < titleWords(b.title); k++) focusIn(`#${b.id}-w${k}`, b.t + 0.2 + k * 0.1, { y: 0, x: -14, s: 1.06, blur: 16, dur: 0.5, ease: 'power2.out' });
  focusIn(`#${b.id}-fr`, b.t + 0.25, { y: 0, s: 0.95, blur: 10, dur: 0.55 });
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.8 + k * 0.6, `tile ${k}`), x = fx + g + (k % 2) * (tw + g), y = fy + g + Math.floor(k / 2) * (th + g);
    html += `<div id="${b.id}-v${k}" class="vTile" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px"><div class="n">${String(k + 1).padStart(2, '0')}</div><div class="disc">${icon(it.icon ?? 'sparkle')}</div><div class="vl">${esc(it.label)}</div></div>`;
    focusIn(`#${b.id}-v${k}`, at - 0.06, { y: -46, s: 1.16, blur: 14, dur: 0.5, ease: 'power3.out' });
    cue(at, 'pop', { i: 2 + k * 2, x, what: `vault ${it.label}` });
  });
  if (b.lock) {
    const lt = pt(b, b.lock.at, b.until - 1.2, 'lock');
    html += `<div class="ctr" style="left:${fx + fw / 2}px;top:${fy - 36}px"><span id="${b.id}-lk" class="chip goldc" style="display:inline-flex;height:72px;font-size:30px;padding:0 34px">${icon('lock')}${esc(b.lock.text)}</span></div>`;
    focusIn(`#${b.id}-lk`, lt, { y: -70, s: 1.08, blur: 12, dur: 0.45, ease: 'power3.out' });
    add(`#${b.id}-fr`, lt + 0.38, 0.5, { boxShadow: '0 0 0px rgba(252,212,68,0)' }, { boxShadow: '0 0 60px rgba(252,212,68,0.45)' }, 'power2.out');
    cue(lt + 0.3, 'land', { what: 'vault locks' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
let topHtml = '';
R.endslate = b => {
  // the sign-off: the last frame dims (the bubble stays), a gold line draws from the centre, the line (a follow /
  // full-video call to action in a reel) focuses in above it with a small kicker, one glint, fade to black
  const yl = 1010, fs = Math.min(76, Math.floor(940 / (String(b.title ?? 'Follow for more').length * 0.7)));
  let html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${yl - 64 - fs}px;text-align:center;font-size:28px">${esc(b.kicker ?? '')}</div>
<div id="${b.id}-tw" style="position:absolute;left:0;right:0;top:${yl - 24 - fs * 1.1}px;text-align:center"><span id="${b.id}-tt" class="esTitle" style="font-size:${fs}px">${esc(b.title ?? 'Follow for more')}<i id="${b.id}-gl" class="esGlint"></i></span></div>
<div id="${b.id}-ln" class="esLine" style="left:${CX - 260}px;top:${yl}px;width:520px"></div>`;
  if (b.sub) html += `<div style="position:absolute;left:0;right:0;top:${yl + 40}px;text-align:center"><span id="${b.id}-sb" class="chip goldc" style="display:inline-flex;height:60px;font-size:26px">${icon(b.subIcon ?? 'arrow')}${esc(b.sub)}</span></div>`;
  add(`#${b.id}-ln`, b.t + 0.35, 0.6, { scaleX: 0.001 }, { scaleX: 1 }, 'power3.inOut');
  focusIn(`#${b.id}-tt`, b.t + 0.55, { y: 14, s: 0.97, blur: 14, dur: 0.6 });
  fadeUp(`#${b.id}-k`, b.t + 0.8, { y: 10 });
  if (b.sub) { popIn(`#${b.id}-sb`, b.t + 1.0, { y: 12 }); }
  add(`#${b.id}-gl`, b.t + 1.5, 1.0, { x: -160 }, { x: 1100 }, 'power2.inOut');
  set(`#${b.id}-gl`, b.t + 2.55, { opacity: 0 });
  cue(b.t + 0.6, 'chime', { what: 'end slate', gain: -3 });
  topHtml += `<div id="endBlack" style="position:absolute;inset:0;z-index:60;background:#000;opacity:0;pointer-events:none"></div>`;
  add('#endBlack', D - 0.8, 0.75, { opacity: 0 }, { opacity: 1 }, 'power1.inOut');
  b.until = D;
  set(`#${b.id}`, b.t, { opacity: 1 });
  add('#dim', b.t, 0.6, { opacity: 0 }, { opacity: 1 }, 'power2.out');
  add('#scr', b.t, 0.6, { filter: 'blur(0px)' }, { filter: 'blur(6px)' }, 'power2.out');
  return `<div id="${b.id}" class="ovl" style="z-index:9">${html}</div>`;
};

const beatHtml = beats.map(b => R[b.type](b)).join('\n');
{ // one shared dark backdrop for every takeover (instead of one heavy gradient per beat)
  tkWin.forEach(([a, b]) => {
    const opener = beats.find(o => o.tier === 'tko' && Math.abs(o.t - a) < 0.01);
    if (a > 0.05 && opener?.type !== 'title') sweepAt(a - 0.02, BUB_ONLY && CARD_BEATS.has(opener?.type) ? null : 'whoosh');   // titles sweep themselves
    if (a <= 0.05) set('#tkbg', 0, { opacity: 1 }); else add('#tkbg', a, 0.05, { opacity: 0 }, { opacity: 1 }, 'none');
    const ender = beats.find(o => o.tier === 'tko' && Math.abs(o.until - b) < 0.01);
    if (ender && ender.exitKind === 'fade') { if (b < D - 0.05) add('#tkbg', b - 0.22, 0.22, { opacity: 1 }, { opacity: 0 }, 'power1.in'); }
    else set('#tkbg', b, { opacity: 0 });
  });
}


// ------------------------------------------------------------------ base: brand background, hook headline, the app card
// Vertical base (top to bottom): the hook headline with his bubble beside it (y ~250-560), the app recording in a
// rounded card (y 600-~1160, the whole 16:9 app: never zoomed or cropped further, like Classic), the captions under
// it, and the bottom ~360 px left clear for the platform's interface.
const SCR = plan.screen;
if (!SCR?.src) die('plan.screen.src is required (the screen recording)');
const scrInfo = probe(SCR.src);
const [sx0, sy0, sw0, sh0] = SCR.crop ?? [0, 0, scrInfo.w, scrInfo.h];
const CARD = { x: 40, y: 600, w: 1000, ...(plan.card ?? {}) };
const kS = CARD.w / sw0; CARD.h = Math.round(sh0 * kS);
if (CARD.y + CARD.h > 1300) warn.push(`the app card ends at y ${CARD.y + CARD.h}: no room for the captions under it (use a wider crop or a smaller card)`);
const scrHtml = `<div id="card" style="left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;height:${CARD.h}px"><div id="scr"><video id="scrv" src="${esc(SCR.src)}" muted playsinline data-start="0" data-duration="${D}" data-track-index="1" data-media-start="${SCR.mediaStart ?? 0}" style="left:${(-sx0 * kS).toFixed(1)}px;top:${(-sy0 * kS).toFixed(1)}px;width:${(scrInfo.w * kS).toFixed(1)}px;height:${(scrInfo.h * kS).toFixed(1)}px"></video></div></div>`;
if (scrInfo.dur && scrInfo.dur - (SCR.mediaStart ?? 0) < D - 0.5) warn.push(`screen recording ends at ${(scrInfo.dur - (SCR.mediaStart ?? 0)).toFixed(1)} s, before the edit (${D} s)`);
const HL = plan.headline;
let hlHtml = '';
if (HL?.text) {
  const hw = HL.width ?? (plan.cam ? 670 : 960), fs = HL.size ?? Math.min(84, Math.floor(hw / (longestLine(HL.text) * 0.6)));
  hlHtml = `<div id="hdl" style="left:60px;top:${HL.top ?? 262}px;width:${hw}px">${HL.kicker ? `<div class="kick" style="font-size:26px;margin-bottom:14px">${esc(HL.kicker)}</div>` : ''}<div class="hdlT" style="font-size:${fs}px">${titleSpans('hdl', HL.text)}</div></div>`;
} else warn.push('no plan.headline: a reel needs its hook line on top (two short lines, from what he says)');
// the headline is base-layer text: it goes with the takeovers (like the captions) and comes back with the app
if (hlHtml) tkWin.forEach(([a, b]) => { if (a <= 0.05) set('#hdl', 0, { opacity: 0 }); else add('#hdl', a, 0.12, { opacity: 1 }, { opacity: 0 }, 'none'); if (b < D - 0.05) add('#hdl', b - 0.1, 0.15, { opacity: 0 }, { opacity: 1 }, 'none'); });

// ------------------------------------------------------------------ facecam bubble (top right, beside the headline)
const BUB = plan.cam ? { d: 250, pos: [770, 280], ...(plan.bubble ?? {}) } : null;
let bubHtml = '';
if (BUB) {
  const info = probe(plan.cam.src), d = BUB.d;
  if (!info.w) die(`cannot read the size of ${plan.cam.src}`);
  const [fx, fy, fsz] = BUB.face ?? [info.w / 2, info.h * 0.45, Math.min(info.w, info.h) * 0.75];
  const k = d / fsz, vw = info.w * k, vh = info.h * k, vx = d / 2 - fx * k, vy = d / 2 - fy * k;
  if (vx > 0.5 || vy > 0.5 || vx + vw < d - 0.5 || vy + vh < d - 0.5) warn.push('bubble.face crop runs outside the facecam frame: use a smaller face size or move the centre');
  const [left, top] = BUB.pos;
  if (left < 40 || left + d > 1040 || top < 230) warn.push(`the bubble (${left},${top}, ${d} px) leaves the safe area (x 40-1040, y from 230)`);
  const r = BUB.radius ?? (BUB.shape === 'squircle' ? d * 0.295 : d / 2);   // radius in reel px (prep-reel scales the footage's)
  const rad = sh => (sh === 'squircle' ? d * 0.295 : d / 2);
  bubHtml = `<div id="bub" style="left:${left}px;top:${top}px;width:${d}px;height:${d}px;transform-origin:50% 50%"><div id="bubSz" style="position:absolute;inset:0;transform-origin:50% 50%">
${BUB.glow === 'edge' || BUB.glow === false ? '' : `<div id="bubGlow" style="border-radius:${r + 26}px"></div>`}
<div id="bubClip" style="border-radius:${r.toFixed(1)}px${BUB.glow === 'edge' ? `;box-shadow:0 0 16px 3px ${RING}73` : ''}"><video id="camv" src="${esc(plan.cam.src)}" muted playsinline data-start="0" data-duration="${D}" data-track-index="2" data-media-start="${plan.cam.mediaStart ?? 0}" style="left:${vx.toFixed(1)}px;top:${vy.toFixed(1)}px;width:${vw.toFixed(1)}px;height:${vh.toFixed(1)}px"></video></div>
${BUB.ring === false ? '' : `<div id="bubRing" style="border-radius:${r + 7}px"></div>`}</div></div>`;
  if (info.dur && info.dur - (plan.cam.mediaStart ?? 0) < D - 0.5) warn.push(`facecam ends at ${(info.dur - (plan.cam.mediaStart ?? 0)).toFixed(1)} s, before the edit (${D} s)`);
  (BUB.hide ?? []).forEach(([a0, b0], k) => {
    const a = tm(a0, 0, `bubble.hide[${k}]`), b2 = tm(b0, 0, `bubble.hide[${k}]`); if (a == null || b2 == null) return;
    add('#bub', a, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.inOut'); add('#bub', b2, 0.3, { opacity: 0 }, { opacity: 1 }, 'power1.inOut');
  });
  // the footage's own bubble changes shape (rounded square <-> circle): switch the mask on that frame, with the sound
  (BUB.states ?? []).forEach((s, k) => {
    const at = tm(s.at, 0, `bubble.states[${k}]`); if (at == null || at >= D) return;
    const r2v = s.radius ?? rad(s.shape);
    set('#bubClip', at, { borderRadius: r2v });
    if (BUB.ring !== false) set('#bubRing', at, { borderRadius: r2v + 7 });
    cue(at, 'morph', { what: `bubble -> ${s.shape}`, gain: s.gain ?? 6 });
    dryRows.push({ t: at, what: `bubble -> ${s.shape} (r ${r2v.toFixed(0)})`, said: said(at) });
  });
}

// ------------------------------------------------------------------ captions (one big pill under the app card)
const CAP = plan.captions ?? {};
let capHtml = '';
const capTop = CAP.top ?? CARD.y + CARD.h + 64, capFs = CAP.size ?? 56;
if (CAP.enabled !== false) {
  const FIX = CAP.fixes ?? {}, KEYS = new Set((CAP.keywords ?? []).map(nrm));
  const fixText = t => { const core = t.replace(/[.,!?]+$/, ''), tail = t.slice(core.length); return FIX[t] ?? (FIX[core] != null ? FIX[core] + tail : t); };
  const joined = [];
  for (const w of words) { const l = joined[joined.length - 1]; if (l && /^[.,:\-%]/.test(w.text) && w.start - l.end < 0.4) { l.text += w.text; l.end = w.end; } else joined.push({ ...w }); }
  const ws = joined.map(w => ({ ...w, text: fixText(w.text) }));
  const MAXW = CAP.maxWords ?? 4, MAXC = CAP.maxChars ?? 22;
  const groups = []; let g = [];
  ws.forEach(w => {
    const len = [...g, w].map(x => x.text).join(' ').length;
    if (g.length && (g.length >= MAXW || len > MAXC || w.start - g[g.length - 1].end > 0.6)) { groups.push(g); g = []; }
    g.push(w);
    if (/[.?!]$/.test(w.text) || (/,$/.test(w.text) && g.length >= 3)) { groups.push(g); g = []; }
  });
  if (g.length) groups.push(g);
  capHtml = groups.map((gr, i) => {
    const id = `cp${i}`, t0 = gr[0].start - 0.04, next = groups[i + 1] ? groups[i + 1][0].start - 0.04 : D;
    const t1 = Math.min(next, gr[gr.length - 1].end + 0.7);
    set(`#${id}`, t0, { opacity: 1 }); set(`#${id}`, t1, { opacity: 0 });
    gr.forEach((w, k) => add(`#${id}-${k}`, w.start, 0.08, { opacity: 0.4 }, { opacity: 1 }, 'none'));
    return `<div id="${id}" class="cap">${gr.map((w, k) => `<span id="${id}-${k}" class="w${KEYS.has(nrm(w.text)) ? ' k' : ''}">${esc(w.text)}</span>`).join(' ')}</div>`;
  }).join('\n');
  tkWin.forEach(([a, b]) => { if (a <= 0.05) set('#caps', 0, { opacity: 0 }); else add('#caps', a, 0.12, { opacity: 1 }, { opacity: 0 }, 'none'); add('#caps', b - 0.1, 0.15, { opacity: 0 }, { opacity: 1 }, 'none'); });
  const wide = groups.filter(gr => textW(gr.map(x => x.text).join(' '), capFs, 0.56) > 920);
  if (wide.length) warn.push(`${wide.length} caption phrase(s) may be wider than 920 px: lower captions.maxChars`);
  if (capTop + 110 > 1580) warn.push(`captions at y ${capTop} sit in the platform's bottom interface (keep them above ~1470)`);
}
const voiceRel = plan.voice ?? plan.cam?.src;
if (!voiceRel || !existsSync(join(P, voiceRel))) die(`missing voice ${voiceRel} (set plan.voice)`);

// ------------------------------------------------------------------ dry run report + reel warnings
if (DRY) {
  console.log(`dry run: ${D} s, ${beats.length} beats, takeovers ${takeovers.length}, overlays ${overlays.length}`);
  dryRows.sort((a, b) => a.t - b.t).forEach(r => console.log(`  ${r.t.toFixed(2).padStart(8)}  ${r.what.padEnd(34)} "${r.said}"`));
}
if (D > 60.5) warn.push(`the reel is ${D.toFixed(1)} s: Shorts and Reels hold best at 30-60 s (keep the strongest lines)`);
if (beats.length && beats[0].t > 0.1) warn.push(`the first beat starts at ${beats[0].t.toFixed(2)} s: a reel opens on a designed beat in its first frame (hook or counter)`);
for (let k = 1; k < beats.length; k++) if (beats[k].t - beats[k - 1].until > 12) warn.push(`${(beats[k].t - beats[k - 1].until).toFixed(1)} s with no designed beat (${beats[k - 1].until.toFixed(1)}-${beats[k].t.toFixed(1)} s): a reel needs one every ~8-12 s`);

// ------------------------------------------------------------------ html
const css = readFileSync(join(HERE, '..', 'assets', 'reel-kit.css'), 'utf8')
  .replaceAll('__ACCENT2__', ACC2).replaceAll('__ACCENT__', ACC).replaceAll('__RING__', RING).replaceAll('__ARGB__', ARGB);
const firstOp = new Map();
for (const o of ops.slice().sort((a, b) => a.t - b.t)) if (!firstOp.has(o.sel)) firstOp.set(o.sel, o);
const init = [...firstOp.values()].filter(o => o.from && !o.sel.includes('.nv')).map(o => { const { filter, ...rest } = o.from; return { sel: o.sel, t: 0, set: rest }; }).filter(o => Object.keys(o.set).length);
const allOps = [...init, ...ops].sort((a, b) => a.t - b.t);
const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=${W}, height=${H}">
<title>${esc(plan.title ?? 'Ryan reel')}</title>
<style>${css}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="30" data-width="${W}" data-height="${H}">
<div id="bg"></div>
${hlHtml}
${scrHtml}
<div id="dim"></div>
<div id="tkbg"></div>
<div id="sweep"><i class="s1"></i><i class="s2"></i></div>
${topHtml}
${usesLeak ? '<div id="leak"><i class="l1"></i><i class="l2"></i><i class="l3"></i><div class="wh"></div></div>' : ''}
${beatHtml}
<div id="caps" style="top:${capTop}px">
${capHtml}
</div>
${bubHtml}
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
const stem = renderStem(cueList, D, { level: SFX.level ?? -5 });   // owner: element sounds -5 dB on Ryan edits
wav(join(P, 'work', 'audio', 'sfx.wav'), stem.L, stem.R);
const music = plan.music && plan.music !== false ? plan.music : null;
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
// True-peak limiting: the limiter runs at 4x the sample rate, so it also catches inter-sample peaks (the old
// sample-peak limiter let a -1.7 dBFS master reach -0.5 dBTP, and the AAC encode then lifted it to -0.6).
// The ceiling leaves headroom for the encode; the gain is re-measured until the loudness lands on the target.
const TPC = plan.truePeak ?? -2.5, LIM = Math.pow(10, TPC / 20).toFixed(3), mixOut = join(P, 'assets', 'audio', 'mix.wav');
let gain = LUFS - measure(premix).I, got = null;
for (let pass = 0; pass < 3; pass++) {
  const ln = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', premix, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${LIM}:attack=2:release=50:level=false,aresample=48000`,
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', mixOut], { encoding: 'utf8' });
  if (ln.status !== 0) die(`ffmpeg loudness pass failed:\n${String(ln.stderr).slice(-800)}`);
  got = measure(mixOut);
  if (Math.abs(got.I - LUFS) < 0.3) break;
  gain += LUFS - got.I;
}
console.log(`mix: ${got.I} LUFS (target ${LUFS}), true peak ${got.TP} dBTP (ceiling ${TPC})`);

writeFileSync(join(P, 'work', 'cues.json'), JSON.stringify({
  duration: D, takeovers, overlays,
  beats: beats.map(b => ({ i: b.i, type: b.type, t: b.t, until: b.until, tier: b.tier })),
  parts: dryRows.sort((a, b) => a.t - b.t),
  sfx: stem.placed,
}, null, 1) + '\n');
console.log(`built index.html  ${D}s  beats=${beats.length} takeovers=${takeovers.length} overlays=${overlays.length} captions=${(capHtml.match(/class="cap"/g) || []).length} sfx=${cueList.length}`);
console.log(warn.length ? `warnings:\n  ${warn.join('\n  ')}` : 'no warnings');
