#!/usr/bin/env node
// technology-tut-editing-style-v2 builder.
// v2 = full-width recording + top bar + calm base camera (v2.1: highlight first, zoom rarely):
//   - the screen recording fills the whole width and everything under a slim white top bar (logo, step
//     badge, note pills, step rail); only the caption pill sits over the app, at its bottom;
//   - the camera stays on a BASE (the whole app) and highlights with outline rings; it zooms only for small
//     body text, gently (<= 1.6x, 1.2 s sine), holds, and returns to base (auto-return; "hold" / "stay");
//   - the brand logo sits top-left in the top bar, on the cold open and on the recap;
//   - optional "presenter": a talking-head clip (an avatar or a filmed host) whose own audio IS the voice.
//     It plays as one continuous muted video in sync with the voice; the edit cuts between the presenter
//     (a framed portrait card + a side title, on the page colour) and the app, so the lips always match.
//     "pip" (the standard for avatar lessons, owner-approved on Tutorial 01): between segments the card
//     shrinks into a round talking bubble in the empty top-right corner (name tag under it, a glow that
//     follows the voice); after the last segment it stays a bubble, grows beside the recap while she says
//     the last line, and holds her last frame to the end ("holdLast");
//   - "music": false leaves out the bed (voice + UI effects only).
// Reads <project>/tut-plan.json (events in VOICE time), rects and cursor-free plates; writes one paused,
// seekable GSAP timeline, the mix and work/cues.json.
//
//   node .claude/skills/technology-tut-editing-style-v2/scripts/build-tut-v2.mjs <project> [--dry]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILLS = resolve(HERE, '../..');
const KIT = resolve(SKILLS, '../..');
const SOUND = HERE;                                            // own copy of the synthesized UI palette + bed (px-sfx, px-bed)
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const projArg = args.find(a => !a.startsWith('--'));
if (!projArg) { console.error('usage: build-tut-v2.mjs <project> [--dry]'); process.exit(1); }
const P = resolve(projArg);
const die = m => { console.error(`build-tut-v2: ${m}`); process.exit(1); };
const planPath = join(P, 'tut-plan.json');
if (!existsSync(planPath)) die(`missing ${planPath} (start from templates/tut-plan.example.json)`);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const warn = [];

// ------------------------------------------------------------------ geometry
const OFF = plan.offset ?? 1.6;
const RECAP = plan.recap.at;
const HOLD = plan.recap.hold ?? 4.3;
const D = +(OFF + RECAP + HOLD + 0.4).toFixed(2);
const T = v => +(v + OFF).toFixed(3);
const PW = plan.plateSize?.w ?? 1920, PH = plan.plateSize?.h ?? 984;
const HEADER = plan.header !== false;                         // v2.2: "header": false = no top bar (owner: not needed)
const BAR = HEADER ? (plan.bar ?? 96) : 0;                    // top bar height
const VW = 1920, VH = 1080 - BAR;                             // camera viewport = everything under the bar
const COVER = Math.max(VW / PW, VH / PH);                     // smallest scale that fills the stage
// base framing: the whole app, or "base": [x0, x1] / [x0, y0, x1] (plate px) to crop empty side margins
// and sit a little closer (v2.2: [140, 1780] -> 1.17x, anchored at the top so the nav stays in view)
const BASE_CROP = plan.base ?? null;
const SB = BASE_CROP ? Math.max(COVER, VW / (BASE_CROP[BASE_CROP.length - 1] - BASE_CROP[0])) : COVER;
const SMAX = plan.maxZoom ?? 1.6;                             // gentle: the owner found 2x+ zooms dizzying
const CAPZ = plan.captionZone ?? 190;                         // bottom px of the viewport the caption may cover
const SAFE = { x0: 40, y0: 24, x1: VW - 40, y1: VH - CAPZ };  // where zoom subjects are placed
if (!plan.base && Math.abs(PW / PH - VW / VH) > 0.08) warn.push(`plate aspect ${(PW / PH).toFixed(3)} differs from the viewport ${(VW / VH).toFixed(3)}: base crops ${(SB * PW - VW > 1 ? 'the sides' : 'top/bottom')}`);
const rectsPath = join(P, plan.rects ?? 'work/rects.json');
if (!existsSync(rectsPath)) die(`missing rects file ${rectsPath}`);
const R = JSON.parse(readFileSync(rectsPath, 'utf8'));
const PLATES = plan.plates;
const plateDir = plan.plateDir ?? 'assets/plates';
for (const p of PLATES) if (!existsSync(join(P, plateDir, `${p}.png`))) die(`missing plate ${p}.png`);
const logo = plan.brand?.logo;
if (logo && !existsSync(join(P, logo))) die(`missing logo ${logo}`);
let logoAR = 3.9;                                             // width / height, read from the PNG header
if (logo && /\.png$/i.test(logo)) { const b = readFileSync(join(P, logo)); logoAR = b.readUInt32BE(16) / b.readUInt32BE(20); }
const PRES = plan.presenter ?? null;                          // { src, size: [w, h], card: [x, y, h], segments: [...] }
if (PRES && !existsSync(join(P, PRES.src))) die(`missing presenter video ${PRES.src}`);
const rect = k => {
  if (Array.isArray(k)) return k;
  if (!R[k]) die(`unknown rect "${k}"`);
  return R[k].r ?? R[k];
};
const clampF = (sc, tx, ty) => ({
  x: +Math.min(0, Math.max(VW - sc * PW, tx)).toFixed(2),
  y: +Math.min(0, Math.max(VH - sc * PH, ty)).toFixed(2),
  s: +sc.toFixed(4),
});
const BASEF = BASE_CROP
  ? clampF(SB, -BASE_CROP[0] * SB - (VW - SB * (BASE_CROP[BASE_CROP.length - 1] - BASE_CROP[0])) / 2, -(BASE_CROP.length === 3 ? BASE_CROP[1] : 0) * SB)
  : clampF(SB, (VW - SB * PW) / 2, (VH - SB * PH) / 2);
function frame(r, { s = null, cy = null, cx = null, pad = 24 } = {}) {
  if (r === 'BASE' || r === 'WIDE') return BASEF;
  const [x0, y0, x1, y1] = rect(r);
  const w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  let sc = s ?? Math.min((SAFE.x1 - SAFE.x0) / w, (SAFE.y1 - SAFE.y0) / h);
  sc = Math.max(SB, Math.min(SMAX, sc));
  const mx = cx ?? (x0 + x1) / 2, my = cy ?? (y0 + y1) / 2;
  return clampF(sc, (SAFE.x0 + SAFE.x1) / 2 - sc * mx, (SAFE.y0 + SAFE.y1) / 2 - sc * my);
}
const view = f => [-f.x / f.s, -f.y / f.s, (VW - f.x) / f.s, (VH - f.y) / f.s];
const isBase = f => Math.abs(f.s - BASEF.s) < 1e-3 && Math.abs(f.x - BASEF.x) < 1 && Math.abs(f.y - BASEF.y) < 1;

// ------------------------------------------------------------------ events
const STEPS = plan.steps;
const N = STEPS.length;
const camReq = [], plateEv = [], rings = [], clicks = [], heads = [], notes = [], rail = [];
const railState = fn => STEPS.map((_, j) => fn(j));
for (const e of plan.timeline) {
  const t = e.t;
  if (e.plate) plateEv.push({ t, name: e.plate });
  if (e.cam !== undefined) camReq.push({ t, f: frame(e.cam, e), dur: e.dur ?? (frame(e.cam, e) === BASEF ? (plan.camera?.returnDur ?? 1.1) : (plan.camera?.zoomDur ?? 1.2)), blur: !!e.blur, hold: e.hold, stay: !!e.stay, label: typeof e.cam === 'string' ? e.cam : JSON.stringify(e.cam) });
  if (e.ring) rings.push({ t, until: e.until, r: e.ring, tone: e.tone ?? 'blue' });
  if (e.rings) e.rings.forEach((r, i) => {
    const ti = t + i * (e.stagger ?? 0.1);
    rings.push({ t: ti, until: e.until, r, tone: e.tone ?? 'blue' });
    if (e.railWalk) rail.push({ t: ti, states: railState(j => (j < i ? 'on' : j === i ? (e.railWalk === 'cumulative' ? 'on' : 'lit') : 'idle')) });
  });
  if (e.ringsAt) e.ringsAt.forEach((ti, i) => {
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
[camReq, plateEv, rings, clicks, heads, notes, rail].forEach(sortT);
if (!plateEv.length || !camReq.length) die('timeline needs a "plate" and a "cam" event at t = -offset');

// Base-return camera: after each zoom has held, go back to the whole app, unless the next move comes
// soon (then go straight there) or the event says "stay". Default hold 2.4 s after the zoom lands.
const BASE_HOLD = plan.camera?.hold ?? 2.4, BASE_DUR = plan.camera?.returnDur ?? 1.1, MIN_BASE = plan.camera?.minBase ?? 0.9;
const cams = [];
camReq.forEach((c, i) => {
  cams.push(c);
  if (isBase(c.f) || c.stay) return;
  const next = camReq[i + 1];
  if (next && isBase(next.f)) return;            // the plan already returns to base
  const back = c.t + c.dur + (c.hold ?? BASE_HOLD);
  const limit = next ? next.t : RECAP - 0.2;
  if (limit - (back + BASE_DUR) >= MIN_BASE) cams.push({ t: back, f: BASEF, dur: BASE_DUR, blur: false, auto: true, label: 'BASE (auto)' });
});
sortT(cams);

// ------------------------------------------------------------------ captions
const trPath = join(P, plan.transcript ?? 'assets/transcript.json');
if (!existsSync(trPath)) die(`missing transcript ${trPath}`);
const tr = JSON.parse(readFileSync(trPath, 'utf8'));
const words = (Array.isArray(tr) ? tr : tr.words).map(w => ({ ...w }));
const cap = plan.captions ?? {};
const FIX = cap.fixes ?? {}, ONSET = cap.onsets ?? {};
words.forEach((w, i) => {
  const k = w.start.toFixed(2);
  if (ONSET[k] != null) w.start = ONSET[k];
  w.text = (cap.contextFixes ?? {})[`${words[i - 1]?.text ?? ''} ${w.text}`] ?? FIX[w.text] ?? w.text;
});
const kw = (cap.keywords ?? []).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const KEYS = kw.length ? new RegExp(`^(${kw.join('|')})[.,:?!]?$`) : null;
const MAXC = cap.maxChars ?? 88;
const groups = [];
{
  const sentences = []; let cur = [];
  const SPLIT = (cap.splitAt ?? []).map(Number);              // voice times of words that must start a new caption
  for (const w of words) {
    if (cur.length && SPLIT.some(x => Math.abs(x - w.start) < 0.03)) { sentences.push(cur); cur = []; }
    cur.push(w); if (/[.?!]$/.test(w.text)) { sentences.push(cur); cur = []; }
  }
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
if (RECAP < voiceEnd && !PRES?.pip?.recap) warn.push(`recap.at ${RECAP} is before the last word ends (${voiceEnd.toFixed(2)})`);

// Said vs shown (owner, 2026-11-24, after a proptix-editing-v5 chip popped on an earlier mention of its word:
// "Indicative" at 1:33 instead of its own line at 1:50). The "_" comment of a ring / note / click / step event
// quotes the spoken words (text up to the first , ; : or "("). Warn when those words are not spoken within
// 1.5 s of the event, and when they are said more than once within 40 s (check the time is on the right
// mention; write "#2" etc. in the comment once checked). Comments that are not a quote are skipped.
{
  const nw = s => String(s).toLowerCase().replace(/[^a-z0-9$%']+/g, '');
  const WT = words.map(w => nw(w.text));
  const occ = toks => { const out = []; for (let i = 0; i + toks.length <= WT.length; i++) if (toks.every((x, k) => WT[i + k] === x)) out.push(words[i].start); return out; };
  const f2 = x => x.toFixed(2);
  const quoted = [];                                   // { e, t0, key, hits, near }
  for (const e of plan.timeline) {
    if (typeof e._ !== 'string' || !(e.ring || e.rings || e.ringsAt || e.note || e.click || e.step !== undefined)) continue;
    const phrase = e._.split(/[,;:(]/)[0].trim();
    let toks = phrase.split(/\s+/).map(nw).filter(Boolean);
    if (!toks.length) continue;
    let hits = occ(toks);
    if (!hits.length && toks.length > 3) { toks = toks.slice(0, 3); hits = occ(toks); }
    if (!hits.length) continue;
    const t0 = e.ringsAt ? e.ringsAt[0] : e.t;
    const near = hits.filter(s => Math.abs(s - t0) <= 1.5);
    if (!near.length) {
      const closest = [...hits].sort((a, b) => Math.abs(a - t0) - Math.abs(b - t0)).slice(0, 3).sort((a, b) => a - b);
      warn.push(`said vs shown: event at ${f2(t0)} ("${e._}") but "${toks.join(' ')}" is spoken at ${closest.map(f2).join(', ')} s; check the time`);
    } else quoted.push({ e, t0, key: toks.join(' '), hits, near: near[0] });
  }
  // A phrase said twice where only one mention has an event: the event may sit on the wrong mention.
  // (Rings on every mention, the usual list-then-explain pattern, are fine and stay quiet.)
  for (const q of quoted) {
    if (/#\d/.test(q.e._)) continue;
    const covered = new Set(quoted.filter(o => o.key === q.key).map(o => f2(o.near)));
    const bare = q.hits.filter(s => Math.abs(s - q.t0) <= 40 && !covered.has(f2(s)));
    if (bare.length) warn.push(`said vs shown: "${q.key}" is also said at ${bare.map(f2).join(', ')} s with no event; the event at ${f2(q.t0)} is on the mention at ${f2(q.near)}; make sure that is the one it belongs to, then add "#n" to its "_" comment`);
  }
  // rings walked in one event must go forward in time
  for (const e of plan.timeline) if (e.ringsAt) for (let i = 1; i < e.ringsAt.length; i++) if (e.ringsAt[i] < e.ringsAt[i - 1])
    warn.push(`ringsAt at ${f2(e.t)}: ring ${i} (${e.targets?.[i]}) at ${f2(e.ringsAt[i])} comes before ring ${i - 1} at ${f2(e.ringsAt[i - 1])}; the walk goes out of its listed order`);
}

// ------------------------------------------------------------------ checks
// camera framing in effect at time t (after a move lands)
function camAt(t) { let c = cams[0]; for (const k of cams) if (k.t + k.dur <= t + 0.05 || k === cams[0]) c = k; return c.f; }
function camLanding(t) { let c = cams[0]; for (const k of cams) if (k.t <= t + 0.6) c = k; return c.f; }
for (const g of rings) {
  const f = camLanding(g.t), [x0, y0, x1, y1] = rect(g.r), v = view(f);
  if (x0 < v[0] - 4 || y0 < v[1] - 4 || x1 > v[2] + 4 || y1 > v[3] + 4) warn.push(`ring ${g.r} at ${g.t} is partly outside the camera view`);
  const capTop = VH - CAPZ + 40;
  const atBaseScale = f.s <= SB + 1e-3;                         // base, or a same-scale slide (v2.2)
  if (!atBaseScale && (y1 * f.s + f.y) > capTop) warn.push(`ring ${g.r} at ${g.t} sits under the caption zone`);
  if (atBaseScale && (y1 * f.s + f.y) > VH - 120) warn.push(`ring ${g.r} at ${g.t} (base) may sit behind the caption pill`);
  if (g.until <= g.t) warn.push(`ring ${g.r} at ${g.t} ends before it starts`);
}
for (const r of plan.avoid ?? []) {
  for (let i = 0; i < cams.length; i++) {
    if (r.ignoreBase && isBase(cams[i].f)) continue;
    const v = view(cams[i].f), [x0, y0, x1, y1] = r.r;
    const pl = plateEv.filter(p => p.t <= cams[i].t + cams[i].dur).map(p => p.name).pop();
    if (r.plate && r.plate !== pl) continue;
    if (x0 < v[2] && x1 > v[0] && y0 < v[3] && y1 > v[1]) warn.push(`camera at ${cams[i].t.toFixed(2)} (${cams[i].label}) shows avoided region "${r.why}"`);
  }
}
const presEv = PRES ? PRES.segments.flatMap(g => [{ t: g.t }, { t: g.until }]) : [];
const ev = sortT([...cams, ...rings, ...heads, ...notes, ...plateEv, ...presEv].map(e => ({ t: e.t }))).map(e => e.t);
const holds = [];
const inPres = (x, y) => (PRES?.segments ?? []).some(g => x >= g.t - 0.05 && y <= g.until + 0.05);   // a talking head is not a still frame
for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > 5.5 && !inPres(ev[i - 1], ev[i])) holds.push(`${ev[i - 1].toFixed(1)}-${ev[i].toFixed(1)}`);
if (holds.length) warn.push(`picture holds > 5.5 s (voice time): ${holds.join(', ')}`);
const autoN = cams.filter(c => c.auto).length;

if (DRY) {
  console.log(`duration ${D}s  offset ${OFF}s  recap ${RECAP}s  bar ${BAR}px  viewport ${VW}x${VH}  base s=${SB.toFixed(3)}  max ${SMAX}`);
  console.log('\nHEADS'); heads.forEach(h => console.log(`  ${h.t.toFixed(2).padStart(7)}  ${h.letter}  ${h.kicker} / ${h.title}`));
  const zooms = cams.filter(c => c.f.s > SB + 1e-3).length;   // same-scale slides / scrolls are not zooms
  console.log(`\nCAMERA (${cams.length} moves: ${zooms} zooms = ${(zooms / (D / 60)).toFixed(1)} per minute, ${autoN} automatic returns to base)`);
  cams.forEach(c => console.log(`  ${c.t.toFixed(2).padStart(7)}  s=${c.f.s.toFixed(2)}  ${c.label}${c.blur ? '  (blur)' : ''}`));
  if (PRES) { console.log('\nPRESENTER'); PRES.segments.forEach(g => console.log(`  ${g.t.toFixed(2).padStart(7)} - ${g.until.toFixed(2)}  ${g.title ?? ''}`)); }
  console.log(`\nRINGS ${rings.length}  CLICKS ${clicks.length}  NOTES ${notes.length}  CAPTIONS ${caps.length}`);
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
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k] ?? ICON.dot}</svg>`;
const TONE = { blue: '#1D6DE8', green: '#1BA571', amber: '#E08A00', rose: '#DE4468' };
const HALO = { blue: 'rgba(29,109,232,.20)', green: 'rgba(27,165,113,.22)', amber: 'rgba(237,154,18,.24)', rose: 'rgba(222,68,104,.22)' };
// Rings live in plate space, so they scale with the camera. Stroke is sized for the zoom they are seen
// at; at base (s ~1) a 3 px stroke at the zoom becomes thinner, so keep a floor of 2 px on screen at base.
// A snapped rect ("hug": true, from tut-snap.py) is the element's exact edge: the ring is drawn ON that
// edge with the element's own corner radius (stroke outside, a faint halo beyond it), so it traces the
// real button instead of a padded box around it.
const ringEls = rings.map((g, i) => {
  const meta = typeof g.r === 'string' ? R[g.r] : null;
  // unsnapped rings keep clearance around the element; text-only targets use "ringPad": 14 (owner: "make it breathe")
  const [x0, y0, x1, y1] = rect(g.r), s = camLanding(g.t).s, sw = Math.max(3 / s, 2.6 / SB), p = (meta?.ringPad ?? 7) / s;
  if (meta && meta.band) {
    // "band": a soft selected-row tint with an accent bar on the left, for rows packed tightly in a list or
    // dropdown, where an outline would run into the scrollbar or the next row (owner, Favouriting 0:37)
    const BAND = { blue: 'rgba(29,109,232,.13)', green: 'rgba(27,165,113,.14)', amber: 'rgba(237,154,18,.18)', rose: 'rgba(222,68,104,.14)' };
    return `<div id="rg${i}" class="ring" style="left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;width:${(x1 - x0).toFixed(1)}px;height:${(y1 - y0).toFixed(1)}px;border-radius:${(meta.radius ?? 6).toFixed(1)}px;background:${BAND[g.tone]};box-shadow:inset ${Math.max(4 / s, 3.5).toFixed(2)}px 0 0 ${TONE[g.tone]}"></div>`;
  }
  if (meta && meta.hug) {
    // inset 1 plate px (rect "inset" overrides): the stroke then covers the element's own anti-aliased rim,
    // so no light sliver shows between the ring and a filled pill (owner, scoreboard "7.7/10")
    const ins = meta.inset ?? 1, rad = Math.max(0, (meta.radius ?? 8) - ins); // the shadow spread grows it to radius + stroke
    return `<div id="rg${i}" class="ring" style="left:${(x0 + ins).toFixed(1)}px;top:${(y0 + ins).toFixed(1)}px;width:${(x1 - x0 - 2 * ins).toFixed(1)}px;height:${(y1 - y0 - 2 * ins).toFixed(1)}px;border-radius:${rad.toFixed(1)}px;box-shadow:0 0 0 ${sw.toFixed(2)}px ${TONE[g.tone]},0 0 0 ${(sw + 4 / s).toFixed(2)}px ${HALO[g.tone]}"></div>`;
  }
  return `<div id="rg${i}" class="ring" style="left:${(x0 - p).toFixed(1)}px;top:${(y0 - p).toFixed(1)}px;width:${(x1 - x0 + 2 * p).toFixed(1)}px;height:${(y1 - y0 + 2 * p).toFixed(1)}px;border:${sw.toFixed(2)}px solid ${TONE[g.tone]};border-radius:${(10 / s).toFixed(1)}px;box-shadow:0 0 0 ${(5 / s).toFixed(2)}px ${HALO[g.tone]}"></div>`;
}).join('\n');
const clickEls = clicks.map((c, i) => {
  const [x0, y0, x1, y1] = rect(c.r), s = camLanding(c.t).s, d = 54 / s;
  return `<div id="ck${i}" class="click" style="left:${((x0 + x1) / 2 - d / 2).toFixed(1)}px;top:${((y0 + y1) / 2 - d / 2).toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;border-width:${(3 / s).toFixed(2)}px"></div>`;
}).join('\n');
const headEls = heads.map((h, i) => `<div id="hd${i}" class="head"><div class="badge">${esc(h.letter)}</div><div class="htext"><div class="kick">${esc(h.kicker)}</div><div class="title">${esc(h.title)}</div></div></div>`).join('\n');
const noteEls = notes.map((n, i) => `<div id="nt${i}" class="note n-${n.tone}"><span class="ni">${svg(n.icon)}</span><span>${esc(n.text)}</span></div>`).join('\n');
const railEls = plan.rail === false ? '' : STEPS.map((s, i) => `<div class="chip" id="chip${i}"><span>${esc(s.letter)}</span></div>`).join('');
const capEls = caps.map((c, i) => `<div id="cap${i}" class="cap"><div class="capin">${c.html}</div></div>`).join('\n');
const logoImg = logo ? `<img class="logo" src="${logo}" alt="">` : `<span class="brandtxt">${esc(plan.brand?.name ?? '')}</span>`;

// ------------------------------------------------------------------ timeline ops
const ops = [];
const add = (sel, t, dur, from, to, ease = 'power2.out') => ops.push({ sel, t: +t.toFixed(3), dur, from, to, ease });
const set = (sel, t, v) => ops.push({ sel, t: +t.toFixed(3), set: v });
const sfx = [];
const cue = (t, kind, x = 960, extra = {}) => sfx.push({ t: +t.toFixed(3), kind, x, ...extra });
const COLD = plan.cold ?? null;
if (COLD) {
  add('#cold', 0.05, 0.55, { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  add('#cold', OFF - 0.15, 0.45, { opacity: 1, y: 0, filter: 'blur(0px)' }, { opacity: 0, y: -14, filter: 'blur(8px)' }, 'power1.in');
  cue(0.12, 'swell'); cue(0.3, 'land');
}
add('#stage', Math.max(0, OFF - 0.05), 0.7, { opacity: 0, scale: 1.03, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)' });
if (HEADER) add('#bar', Math.max(0, OFF - 0.1), 0.55, { opacity: 0, y: -BAR }, { opacity: 1, y: 0 });
// stage-in whoosh, unless a presenter card opens the lesson: its own swish lands 0.25 s earlier and the
// second sound was "annoying" (owner, Open Report market signals, 0:01-0:03)
if (!(PRES && PRES.segments.some(g => g.t <= 0.5))) cue(OFF, 'whoosh');
set('#world', 0, { x: cams[0].f.x, y: cams[0].f.y, scale: cams[0].f.s });
let prev = cams[0].f;
for (let i = 1; i < cams.length; i++) {
  const c = cams[i], t0 = T(c.t);
  add('#world', t0, c.dur, { x: prev.x, y: prev.y, scale: prev.s }, { x: c.f.x, y: c.f.y, scale: c.f.s }, isBase(c.f) ? (plan.camera?.returnEase ?? 'sine.inOut') : (plan.camera?.ease ?? 'sine.inOut'));
  if (c.blur) {
    add('#world', t0, c.dur / 2, { filter: 'blur(0px)' }, { filter: 'blur(7px)' }, 'power1.in');
    add('#world', t0 + c.dur / 2, c.dur / 2, { filter: 'blur(7px)' }, { filter: 'blur(0px)' }, 'power1.out');
  }
  const big = Math.hypot(c.f.x - prev.x, c.f.y - prev.y) + Math.abs(c.f.s - prev.s) * 900 > 160;
  if (big) cue(t0 + 0.1, c.auto ? 'out' : 'glide', 960);
  prev = c.f;
}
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
if (HEADER) heads.forEach((h, i) => {
  const t0 = T(h.t), t1 = i + 1 < heads.length ? T(heads[i + 1].t) : D + 1;
  add(`#hd${i} .badge`, t0, 0.42, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }, 'back.out(1.6)');
  add(`#hd${i} .kick`, t0 + 0.05, 0.4, { opacity: 0, x: -12, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
  add(`#hd${i} .title`, h.titleAt ? T(h.titleAt) : t0 + 0.12, 0.45, { opacity: 0, y: 10, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  if (t1 < D) add(`#hd${i}`, t1 - 0.3, 0.3, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }, 'power1.in');
  if (i > 0) cue(t0, 'swish', 500);
});
if (HEADER) notes.forEach((n, i) => {
  add(`#nt${i}`, T(n.t) - 0.05, 0.4, { opacity: 0, y: -10, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
  add(`#nt${i}`, T(n.until), 0.3, { opacity: 1, y: 0, filter: 'blur(0px)' }, { opacity: 0, y: 0, filter: 'blur(6px)' }, 'power1.in');
  cue(T(n.t), n.tone === 'rose' ? 'deny' : 'pop', 1300, { i: 3 });
});
const CHIP = { idle: { backgroundColor: '#FFFFFF', color: '#7B8EAE', borderColor: '#C0CFE9' },
  on: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  done: { backgroundColor: '#E6EFFF', color: '#1556C4', borderColor: '#9CB6D9' },
  lit: { backgroundColor: '#1D6DE8', color: '#FFFFFF', borderColor: '#1D6DE8' } };
if (HEADER && plan.rail !== false) {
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
// presenter geometry: the portrait card, and (optional "pip") the round bubble it shrinks into between
// segments so the presenter keeps talking in a corner while the app plays
const PG = (() => {
  if (!PRES) return null;
  const [vw, vh] = PRES.size ?? [814, 1080];
  const [cx, cy, ch] = PRES.card ?? [150, 64, 820];
  const cw = Math.round(ch * vw / vh), f = ch / vh;
  const full = { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px round 30px)' };
  let pip = null;
  if (PRES.pip) {
    const d = PRES.pip.d ?? 160, [px, py] = PRES.pip.at ?? [1920 - 38 - d, 12];   // default: top right
    const [fx, fy, S] = PRES.pip.face ?? [vw / 2, vh * 0.4, vw * 0.55];
    const sc = S * f, l = Math.max(0, fx * f - sc / 2), t = Math.max(0, fy * f - sc / 2);
    const r = Math.max(0, cw - (l + sc)), b = Math.max(0, ch - (t + sc));
    // no trailing ".0": a value like "123.0px" left GSAP unable to blend the clip (card jumped to a circle)
    const q = v => String(+v.toFixed(1));
    const stateAt = (X, Y, DD) => { const k = DD / sc; return { x: +(X - cx - k * l).toFixed(2), y: +(Y - cy - k * t).toFixed(2), scale: +k.toFixed(4),
      clipPath: `inset(${q(t)}px ${q(r)}px ${q(b)}px ${q(l)}px round ${q(sc / 2)}px)` }; };
    pip = { px, py, d, state: stateAt(px, py, d) };
    if (PRES.pip.recap) { const [rx, ry] = PRES.pip.recap.at, rd = PRES.pip.recap.d; pip.recap = { card: stateAt(rx, ry, rd), bub: { x: rx - px, y: ry - py, scale: +(rd / d).toFixed(4) } }; }
  }
  return { cx, cy, cw, ch, full, pip };
})();
if (PRES) {
  // the card + side title cut in over the app; the clip itself never stops, so it stays lip-synced.
  // With "pip", leaving a segment morphs the card into a round bubble in a corner (she keeps talking there)
  // and the next segment grows it back; without it the card fades out and in.
  const segs = PRES.segments, M = PRES.pip?.dur ?? 0.85, pipEase = 'power3.inOut';
  const pipWin = [];
  segs.forEach((g, i) => {
    const a = T(g.t), b = T(g.until), fade = g.fade ?? 0.45;
    const fromPip = PG.pip && i > 0, toPip = PG.pip && (i < segs.length - 1 || PRES.pip.end != null);
    if (fromPip) {
      add('#pres', a, 0.55, { opacity: 0 }, { opacity: 1 }, 'sine.inOut');
      add('#pring', a - 0.05, 0.25, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.92 }, 'power1.in');
      add('#pcard', a, M, { ...PG.pip.state }, { ...PG.full }, pipEase);
    } else {
      add('#pres', a, fade, { opacity: 0 }, { opacity: 1 }, 'sine.inOut');
      add('#pwrap', a, fade, { opacity: 0 }, { opacity: 1 }, 'sine.inOut');
      add('#pcard', a, 0.7, { ...PG.full, scale: 0.97, x: PG.cw * 0.015, y: 24 }, { ...PG.full }, 'power2.out');
    }
    const d0 = fromPip ? 0.35 : 0;
    set(`#ps${i}`, a - 0.01, { opacity: 1 });
    add(`#ps${i} .pk`, a + 0.15 + d0, 0.45, { opacity: 0, x: -14, filter: 'blur(6px)' }, { opacity: 1, x: 0, filter: 'blur(0px)' });
    add(`#ps${i} .pt`, a + 0.27 + d0, 0.5, { opacity: 0, y: 14, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)' });
    if (g.sub) add(`#ps${i} .pu`, Math.max(g.subAt != null ? T(g.subAt) : a + 0.45, a + 0.45 + d0), 0.45, { opacity: 0, y: 10 }, { opacity: 1, y: 0 });
    (g.chips ?? []).forEach((c, j) => {
      add(`#ps${i} .pc${j}`, T(c.t), 0.4, { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1 });
      cue(T(c.t), c.tone === 'rose' ? 'deny' : 'pop', 1300, { i: 2 });
    });
    // the last card ends right before the recap: go straight from the card to the recap bubble (a stop in
    // the corner would overlap the recap move: Tutorial 07, owner saw the empty ring move without her face)
    const direct = toPip && i === segs.length - 1 && PG.pip.recap && T(RECAP) - b < 1.6;
    if (toPip) {
      add(`#ps${i}`, b, 0.3, { opacity: 1 }, { opacity: 0 }, 'power1.in');
      add('#pres', b + 0.1, 0.55, { opacity: 1 }, { opacity: 0 }, 'sine.inOut');
      if (direct) set('#pbub', b - 0.01, { ...PG.pip.recap.bub });
      add('#pcard', b, M, { ...PG.full }, { ...(direct ? PG.pip.recap.card : PG.pip.state) }, pipEase);
      add('#pring', b + M - 0.15, 0.3, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1 }, 'back.out(1.6)');
      const wEnd = i < segs.length - 1 ? T(segs[i + 1].t) - 0.05 : T(PRES.pip.end);
      pipWin.push([b + M, wEnd]);
      if (PRES.pip.tag) {
        add('#ptag', b + M - 0.05, 0.35, { opacity: 0, y: -6 }, { opacity: 1, y: 0 }, 'power2.out');
        if (!(i === segs.length - 1 && PRES.pip.holdLast)) add('#ptag', wEnd - 0.25, 0.2, { opacity: 1, y: 0 }, { opacity: 0, y: -6 }, 'power1.in');
      }
      if (i === segs.length - 1) {
        // hold the bubble through the recap: grow it to the recap's side while she says the last line
        if (PG.pip.recap && !direct) {
          const tm = T(RECAP) + 0.1;
          add('#pcard', tm, 0.95, { ...PG.pip.state }, { ...PG.pip.recap.card }, pipEase);
          add('#pbub', tm, 0.95, { x: 0, y: 0, scale: 1 }, { ...PG.pip.recap.bub }, pipEase);
        }
        // holdLast: the bubble stays to the end on the clip's last frame (a still under the video)
        if (!PRES.pip.holdLast) add('#pwrap', wEnd, 0.45, { opacity: 1 }, { opacity: 0 }, 'power1.in');
      }
    } else {
      add('#pres', b, fade, { opacity: 1 }, { opacity: 0 }, 'sine.inOut');
      add('#pwrap', b, fade, { opacity: 1 }, { opacity: 0 }, 'sine.inOut');
      set(`#ps${i}`, b + fade + 0.02, { opacity: 0 });
    }
    if (g.t > -0.5) cue(a, 'swish', 700);
    if (g.until < RECAP - 0.3) cue(b, 'swish', 1200);
  });
  // dock (pip.dock): the bubble sits where the app's own logo is, so cover that logo block with the header
  // colour and set the brand logo beside the bubble (in page space: it scrolls away with the header)
  if (PG.pip && PRES.pip.dock) pipWin.forEach(([w0, w1]) => {
    add('#pdock', w0 - 0.2, 0.3, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    add('#pdock', w1 - 0.3, 0.25, { opacity: 1 }, { opacity: 0 }, 'power1.in');
  });
  // speaking glow: a soft halo around the bubble that follows the voice level (10 steps a second)
  if (PG.pip && PRES.pip.glow !== false && pipWin.length) {
    const vsrc = join(P, plan.voice ?? 'assets/audio/vo.wav'), SR = 8000;
    const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', vsrc, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { maxBuffer: 1 << 28 }).stdout;
    const n = raw.length >> 1, level = vt => {
      const i0 = Math.max(0, Math.floor((vt - 0.05) * SR)), i1 = Math.min(n, Math.floor((vt + 0.05) * SR));
      let e = 0; for (let i = i0; i < i1; i++) { const v = raw.readInt16LE(i * 2) / 32768; e += v * v; }
      const db = 10 * Math.log10(e / Math.max(1, i1 - i0) + 1e-12);
      return Math.max(0, Math.min(1, (db + 42) / 26));
    };
    pipWin.forEach(([w0, w1]) => {
      let prevL = 0;
      set('#pglow', w0, { opacity: 0.15, scale: 1 });
      for (let t = w0; t < w1 - 0.1; t += 0.1) {
        const L = level(t + 0.1 - OFF), s = 1 + 0.09 * L, o = 0.15 + 0.65 * L;
        add('#pglow', t, 0.1, { opacity: 0.15 + 0.65 * prevL, scale: 1 + 0.09 * prevL }, { opacity: +o.toFixed(3), scale: +s.toFixed(4) }, 'none');
        prevL = L;
      }
      add('#pglow', w1 - 0.1, 0.2, { opacity: 0.15 + 0.65 * prevL, scale: 1 + 0.09 * prevL }, { opacity: 0, scale: 1 }, 'power1.in');
    });
  }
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
const recapHtml = `<div id="recap">${logo ? `<div class="rlogo" style="background-image:url('${logo}')"></div>` : ''}${plan.recap.lines.map((l, i) => `<div class="rl" id="rl${i}"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>${l}</span></div>`).join('')}${plan.recap.next ? `<div id="next"><span>${esc(plan.recap.next)}</span><span class="arr">→</span></div>` : ''}</div>`;
function dockHtml() {
  const dk = PRES?.pip?.dock; if (!dk) return '';
  const [x0, y0, x1, y1] = dk.r, [lx, ly, lh] = dk.logo ?? [x1 - 280, y0 + 15, 46];
  return `    <div id="pdock" style="position:absolute;left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;background:${dk.color ?? '#FDFDFD'};opacity:0">${logo ? `<div style="position:absolute;left:${lx - x0}px;top:${ly - y0}px;height:${lh}px;width:${(lh * logoAR).toFixed(1)}px;background:url('${logo}') left center / contain no-repeat"></div>` : ''}</div>`;
}
function presHtml() {
  const { cx, cy, cw, ch, pip } = PG;
  const voiceLen = words[words.length - 1].end + 0.5;
  const vdur = Math.min(PRES.duration ?? voiceLen, D - OFF).toFixed(2);
  const side = PRES.segments.map((g, i) => `<div class="pside" id="ps${i}" style="left:${cx + cw + 110}px">${logo ? `<div class="plogo" style="background-image:url('${logo}')"></div>` : ''}${g.kicker ? `<div class="pk">${esc(g.kicker)}</div>` : ''}<div class="pt">${g.title ?? ''}</div>${g.sub ? `<div class="pu">${g.sub}</div>` : ''}${(() => { const cs = (g.chips ?? []).map((c, j) => `<div class="pchip pc${j} n-${c.tone ?? 'blue'}">${esc(c.text)}</div>`).join(''); return g.chipsRow ? `<div class="prow">${cs}</div>` : cs; })()}</div>`).join('');
  const tg = PRES.pip?.tag, tw = tg?.w ?? 200;
  const tagHtml = tg ? `<div id="ptag" style="left:${((pip.d - tw) / 2).toFixed(1)}px;top:${pip.d + 12}px;width:${tw}px;opacity:0"><b>${esc(tg.name)}</b>${tg.role ? `<span>${esc(tg.role)}</span>` : ''}</div>` : '';
  const ring = pip ? `<div id="pbub" style="left:${pip.px}px;top:${pip.py}px;width:${pip.d}px;height:${pip.d}px"><div id="pglow" style="opacity:0"></div><div id="pring" style="opacity:0"></div>${tagHtml}</div>` : '';
  return `<div id="pres" style="opacity:0">${side}</div>
<div id="pwrap" style="opacity:0"><div id="pcard" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px;clip-path:inset(0px 0px 0px 0px round 30px)${PRES.pip?.holdLast ? `;background:url('${PRES.pip.holdLast}') center / 100% 100% no-repeat` : ''}"><video id="pvid" src="${PRES.src}" muted playsinline data-start="${OFF.toFixed(2)}" data-duration="${vdur}" data-track-index="6"${PRES.mediaStart ? ` data-media-start="${PRES.mediaStart}"` : ''} style="width:${cw}px;height:${ch}px"></video></div>${ring}</div>`;
}
const css = readFileSync(join(HERE, '..', 'assets', 'tut-kit-v2.css'), 'utf8')
  .replaceAll('__LOGOAR__', logoAR.toFixed(4)).replaceAll('__BAR__', BAR).replaceAll('__VH__', VH).replaceAll('__PW__', PW).replaceAll('__PH__', PH);
// per-plan recap layout (presenter lessons keep the right side free for the bubble)
const localCss = `
${plan.recap.fontSize ? `#recap .rl { font-size: ${plan.recap.fontSize}px; }` : ''}
${plan.recap.padLeft != null ? `#recap { padding-left: ${plan.recap.padLeft}px; padding-right: ${plan.recap.padRight ?? 300}px; }` : ''}`;
const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=1920, height=1080">
<title>${esc(plan.title ?? 'Tutorial')}</title>
<style>${css}${localCss}</style></head>
<body>
<div id="main" data-composition-id="main" data-start="0" data-duration="${D}" data-fps="30" data-width="1920" data-height="1080">
<div id="bg" class="clip" data-start="0" data-duration="${D}" data-track-index="0"></div>
<div id="stage" class="clip" data-start="0" data-duration="${D}" data-track-index="1" style="opacity:0">
  <div id="vp"><div id="world">
${PLATES.map(p => `    <img id="pl-${p}" class="plate" src="${plateDir}/${p}.png" alt="">`).join('\n')}
${dockHtml()}
${ringEls}
${clickEls}
  </div>${recapHtml}</div>
</div>
${PRES ? presHtml() : ''}
${HEADER ? `<div id="bar" class="clip" data-start="0" data-duration="${D}" data-track-index="2" style="opacity:0">
  <div class="brand">${logoImg}</div><div class="sep"></div>
${headEls}
${noteEls}
  <div id="rail">${railEls}</div>
</div>` : ''}
${COLD ? `<div id="cold" class="clip" data-start="0" data-duration="${Math.max(OFF + 0.6, 1.2).toFixed(2)}" data-track-index="3">${logo ? `<div class="clogo" style="background-image:url('${logo}')"></div>` : ''}<div class="ck2">${esc(COLD.kicker ?? '')}</div><div class="q">${COLD.question}</div></div>` : ''}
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
  if (!existsSync(g)) die('assets/gsap.min.js is missing and node_modules/gsap is not installed');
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
const NOBED = plan.music === false;                           // "music": false = no bed (voice + effects)
const music = plan.music || {};
const bedPath = music.src ? resolve(P, music.src) : join(P, 'work', 'audio', 'bed.wav');
if (!music.src && !NOBED) { const bed = renderBed({ duration: D, bpm: music.bpm ?? 92, sections, endAt: tR + 1.9 }); wav(bedPath, bed.L, bed.R); }
const vd = Math.round(OFF * 1000);
const voiceSrc = join(P, plan.voice ?? 'assets/audio/vo.wav');
if (!existsSync(voiceSrc)) die(`missing voice ${voiceSrc}`);
const filter = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,adelay=${vd}|${vd},apad,atrim=0:${D},asplit=3[v][vk1][vk2];` +
  `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${music.gainDb ?? -15}dB,atrim=0:${D},afade=t=out:st=${(D - 1.6).toFixed(2)}:d=1.6[b0];[b0][vk1]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=450:knee=4[b];` +
  `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.06:ratio=2.5:attack=4:release=180:knee=4[s];` +
  `[v][b][s]amix=inputs=3:duration=first:normalize=0[m];[m]loudnorm=I=-16:TP=-1.5:LRA=11[o]`;
const filterNoBed = `[0:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,adelay=${vd}|${vd},apad,atrim=0:${D},asplit=2[v][vk2];` +
  `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${D}[s0];[s0][vk2]sidechaincompress=threshold=0.06:ratio=2.5:attack=4:release=180:knee=4[s];` +
  `[v][s]amix=inputs=2:duration=first:normalize=0[m];[m]loudnorm=I=-16:TP=-1.5:LRA=11[o]`;
const mixIn = NOBED ? ['-i', voiceSrc, '-i', join(P, 'work', 'audio', 'sfx.wav')]
  : ['-i', voiceSrc, ...(music.src ? ['-stream_loop', '-1'] : []), '-i', bedPath, '-i', join(P, 'work', 'audio', 'sfx.wav')];
const mix = spawnSync('ffmpeg', ['-v', 'error', '-y', ...mixIn,
  '-filter_complex', NOBED ? filterNoBed : filter, '-map', '[o]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', join(P, 'assets', 'audio', 'mix.wav')], { encoding: 'utf8' });
if (mix.status !== 0) die(`ffmpeg mix failed:\n${String(mix.stderr).slice(-1200)}`);

writeFileSync(join(P, 'work', 'cues.json'), JSON.stringify({
  duration: D, offset: OFF, bar: BAR, viewport: { w: VW, h: VH }, base: BASEF,
  heads: heads.map(h => ({ t: T(h.t), title: h.title })),
  cams: cams.map(c => ({ t: T(c.t), dur: c.dur, label: c.label, auto: !!c.auto, ...c.f })),
  rings: rings.map(g => ({ t: T(g.t), until: T(g.until), r: g.r })),
  clicks: clicks.map(c => ({ t: T(c.t), r: c.r })),
  captions: caps.map(c => ({ t: c.t, out: c.out, text: c.text })),
  sfx: stem.placed,
}, null, 1) + '\n');
console.log(`built index.html  ${D}s  cams=${cams.length} (${autoN} auto base returns) rings=${rings.length} clicks=${clicks.length} captions=${caps.length} sfx=${cueList.length}`);
console.log(warn.length ? `warnings:\n  ${warn.join('\n  ')}` : 'no warnings');
