#!/usr/bin/env node
// proof-first QA: combined's checks (from ryan-depth-style's qa-depth.mjs) + the benchmark rules (P1-P8): run after every build (static checks) and after every render (--render). Each check targets
// a defect that actually shipped in a draft of this style. Writes <project>/work/qa/QA-REPORT.md and frame sheets of
// every transition window for a human look; exits 1 when any ERROR is found.
//
//   node .claude/skills/proof-first/scripts/qa-proof.mjs <project>                         # static: page, plan, media, lint, preflight, layout (S10)
//   node .claude/skills/proof-first/scripts/qa-proof.mjs <project> --render renders/x.mp4  # + video frames + audio
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const P = resolve(args.find(a => !a.startsWith('--')) ?? '.');
const ri = args.indexOf('--render'), RENDER = ri >= 0 ? resolve(P, args[ri + 1]) : null;
const SKIP_LINT = args.includes('--no-lint');
const SKIP_LAYOUT = args.includes('--no-layout');   // S10 takes a few minutes: it seeks the whole page in headless Chrome
const out = [], E = [], Wn = [];
const err = (id, m) => { E.push(`[${id}] ${m}`); };
const wrn = (id, m) => { Wn.push(`[${id}] ${m}`); };
const ok = (id, m) => out.push(`- ok   [${id}] ${m}`);
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...o });

const htmlPath = join(P, 'index.html');
if (!existsSync(htmlPath)) { console.error('qa-proof: no index.html - build first'); process.exit(2); }
const html = readFileSync(htmlPath, 'utf8');
const plan = JSON.parse(readFileSync(join(P, 'proof-plan.json'), 'utf8'));
const cues = existsSync(join(P, 'work', 'cues.json')) ? JSON.parse(readFileSync(join(P, 'work', 'cues.json'), 'utf8')) : null;
const OPS = JSON.parse(html.match(/var OPS = (\[.*?\]);\n/s)?.[1] ?? '[]');
const D = +(html.match(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/)?.[1] ?? 0);

// ------------------------------------------------------------------ S1 elements that show before their entrance
// The builder pre-sets every element to the "from" state of its first tween. If that state is visible but the
// element was authored hidden (inline opacity:0 or a class whose CSS says opacity: 0), it sits on screen from the
// container's start until its animation - the ring pulses, sparks, shimmer and timeline dot all did this.
const css = (html.match(/<style>([\s\S]*?)<\/style>/) ?? ['', ''])[1];
const hiddenClass = new Set();
for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) if (/(^|;)\s*opacity:\s*0\s*(;|$)/.test(m[2])) m[1].split(',').map(s => s.trim()).forEach(s => { if (/^\.[\w-]+$/.test(s)) hiddenClass.add(s.slice(1)); });
const EL = new Map(), dupIds = new Set();
for (const m of html.matchAll(/<([a-z0-9]+)\s([^>]*?)>/gi)) {
  const id = m[2].match(/\bid="([^"]+)"/)?.[1]; if (!id) continue;
  if (EL.has(id)) dupIds.add(id);
  const cls = (m[2].match(/\bclass="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
  const inlineHidden = /\bstyle="[^"]*(^|;|")\s*opacity:\s*0\s*(;|")/.test(m[2]) || /style="[^"]*;opacity:0(;|")/.test(m[2]) || /style="opacity:0(;|")/.test(m[2]);
  EL.set(id, { tag: m[1], hidden: inlineHidden || cls.some(c => hiddenClass.has(c)) });
}
const bySel = new Map(); OPS.forEach(o => { if (!bySel.has(o.sel)) bySel.set(o.sel, []); bySel.get(o.sel).push(o); });
const same = (a, b) => JSON.stringify(Object.keys(a).sort().map(k => [k, a[k]])) === JSON.stringify(Object.keys(b).sort().map(k => [k, b[k]]));
let s1 = 0;
for (const [sel, ops] of bySel) {
  const m = sel.match(/^#([\w-]+)$/); if (!m || !EL.get(m[1])?.hidden) continue;
  const tw = ops.find(o => !o.set); if (!tw || tw.t <= 0.1) continue;
  const { filter, ...from } = tw.from ?? {};
  const init = ops.find(o => o.set && o.t === 0 && same(o.set, from));
  const explicitHide = ops.some(o => o.set && o.t <= tw.t && o !== init && o.set.opacity === 0);
  if (init && (init.set.opacity ?? 1) > 0.05 && !explicitHide) { err('S1', `${sel} is authored hidden but shows (opacity ${init.set.opacity ?? 1}) from the start until its first animation at ${tw.t.toFixed(2)} s - add set('${sel}', 0, { opacity: 0 }) before its tween`); s1++; }
}
if (!s1) ok('S1', 'no element shows before its entrance');

// ------------------------------------------------------------------ S2 duplicate ids, S3 dangling selectors
if (dupIds.size) err('S2', `duplicate element ids (one tween drives two elements, or one silently does nothing): ${[...dupIds].slice(0, 12).join(', ')}`); else ok('S2', 'element ids are unique');
const dangling = [...bySel.keys()].filter(s => /^#[\w-]+$/.test(s) && !EL.has(s.slice(1)));
if (dangling.length) wrn('S3', `tweens target ids that do not exist (GSAP ignores them silently): ${dangling.slice(0, 12).join(', ')}`); else ok('S3', 'every tween target exists');

// ------------------------------------------------------------------ S4 two opacity authorities at once (flicker)
let s4 = 0;
for (const [sel, ops] of bySel) {
  const tw = ops.filter(o => !o.set && o.to && 'opacity' in o.to).sort((a, b) => a.t - b.t);
  for (let i = 1; i < tw.length; i++) for (let j = 0; j < i; j++) {
    const a = tw[j], b = tw[i];
    if (b.t < a.t + a.dur - 0.02 && Math.abs(a.to.opacity - b.to.opacity) > 0.05) { wrn('S4', `${sel}: two opacity tweens overlap at ${b.t.toFixed(2)} s (to ${a.to.opacity} and ${b.to.opacity}) - a flicker risk; let one finish first`); s4++; }
  }
}
if (!s4) ok('S4', 'no overlapping opacity tweens');

// ------------------------------------------------------------------ S5 mix-blend-mode inside phones/cards (greyed the X stamp)
const blends = [...css.matchAll(/([^{}]+)\{[^}]*mix-blend-mode:\s*(?!normal)[\w-]+/g)].map(m => m[1].trim()).filter(s => !/#leak|\.flash/.test(s));
if (blends.length) wrn('S5', `mix-blend-mode on ${blends.join(', ')}: blend layers rendered onto the wrong layer in this pipeline (the X stamp went grey); prefer filter on the media`); else ok('S5', 'no blend modes on content layers');

// ------------------------------------------------------------------ S6 timing sanity
const late = OPS.filter(o => o.t > D + 0.05);
if (late.length) wrn('S6', `${late.length} tween(s) start after the end (${D} s), e.g. ${late[0].sel} at ${late[0].t}`); else ok('S6', 'all tweens start inside the composition');
if (cues) {
  const tk = cues.beats.filter(b => b.tier === 'tko').sort((a, b) => a.t - b.t);
  const tkMax = b => b.type === 'coldopen' ? 12 : 9;   // the approved 02 cold open runs 9.5 s (his whole claim, the picture changing on every part)
  tk.forEach(b => { if (b.type !== 'outro' && b.until - b.t > tkMax(b)) wrn('S6', `takeover ${b.type} at ${b.t.toFixed(1)} s lasts ${(b.until - b.t).toFixed(1)} s (keep < ${tkMax(b)} s)`); });
}

// ------------------------------------------------------------------ S7 media: ids, files, player borders in clips
const vids = [...html.matchAll(/<video\s([^>]*)>/g)].map(m => m[1]);
const noId = vids.filter(v => !/\bid="/.test(v));
if (noId.length) err('S7', `${noId.length} <video> without an id (the renderer freezes them)`);
const srcs = new Set([...html.matchAll(/\b(?:src|url\(')([^"')]+\.(?:mp4|mov|png|jpe?g|webp|wav))/g)].map(m => m[1]));
const missing = [...srcs].filter(s => !existsSync(join(P, s)));
if (missing.length) err('S7', `missing media: ${missing.join(', ')}`); else ok('S7', `${srcs.size} media files present${noId.length ? '' : ', every video has an id'}`);
const planMedia = new Set(JSON.stringify(plan.beats ?? []).match(/assets\/[^"]+\.(?:mp4|png|jpe?g|webp)/g) ?? []);
let s7b = 0;
for (const f of planMedia) {
  if (!existsSync(join(P, f))) continue;
  const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', join(P, f)]).stdout || '{}').streams?.[0]; if (!pr) continue;
  const buf = run('ffmpeg', ['-v', 'error', ...(/\.mp4$/.test(f) ? ['-ss', '1'] : []), '-i', join(P, f), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { encoding: 'buffer' }).stdout;
  if (!buf?.length) continue;
  const w = pr.width, h = pr.height, row = y => { let s = 0; for (let x = 0; x < w; x++) s += buf[y * w + x]; return s / w; }, col = x => { let s = 0; for (let y = 0; y < h; y++) s += buf[y * w + x]; return s / h; };
  const edges = [['top', row(0), row(12)], ['bottom', row(h - 1), row(h - 13)], ['left', col(0), col(12)], ['right', col(w - 1), col(w - 13)]].filter(([, e, i]) => Math.abs(e - i) > 30);
  if (edges.length) { wrn('S7', `${f}: edge ${edges.map(e => `${e[0]} ${e[1].toFixed(0)} vs ${e[2].toFixed(0)} inside`).join(', ')} - looks like a player border; crop 3 px inside`); s7b++; }
}
if (!s7b && planMedia.size) ok('S7', `no player borders on ${planMedia.size} clip/still edges`);

// ------------------------------------------------------------------ S8 owner rules
if (plan.music && plan.music !== false) wrn('S8', 'plan.music is set - the owner rejected background music; only use a track he supplies');
if (plan.bed) wrn('S8', 'plan.bed is set - the owner rejected the synthesized music bed');
if (/bounce\.out|back\.out|elastic/.test(html.match(/var OPS = .*?;\n/s)?.[0] ?? '')) wrn('S8', 'bounce/back/elastic eases in the timeline - the style uses overshoot-and-settle, never bounce'); else ok('S8', 'no bounce eases; no music');

// ------------------------------------------------------------------ S9 kit gates: preflight + lint
if (!SKIP_LINT) {
  const pf = run('node', [join(KIT, 'scripts', 'preflight.mjs'), P]);
  if (pf.status !== 0 || /✗|fail/i.test(pf.stdout + pf.stderr)) err('S9', `preflight failed:\n${(pf.stdout + pf.stderr).trim().split('\n').slice(-6).join('\n')}`); else ok('S9', 'preflight passed');
  const ln = run('npx', ['hyperframes', 'lint'], { cwd: P });
  const sum = (ln.stdout + ln.stderr).replace(/\x1b\[[0-9;]*m/g, '').match(/(\d+) errors?(?:\(s\))?, (\d+) warnings?(?:\(s\))?/);   // the CLI now prints "0 error(s), 1 warning(s)"
  if (!sum) wrn('S9', 'could not read the lint summary');
  else if (+sum[1] > 0) err('S9', `hyperframes lint: ${sum[1]} errors, ${sum[2]} warnings`);
  else if (+sum[2] > 0) wrn('S9', `hyperframes lint: ${sum[2]} warnings`); else ok('S9', 'lint 0 errors, 0 warnings');
}

// ------------------------------------------------------------------ S10 layout on screen: nothing spills out of its card
// The static checks read the plan and the page source; they never saw the 03 "Before Vidorra" chips sticking out of
// their card (the owner did, after delivery). qa-layout.mjs measures the real page in headless Chrome every 0.5 s.
if (!SKIP_LAYOUT) {
  const lj = join(P, 'work', 'qa', 'layout.json');
  const lr = run('node', [join(HERE, 'qa-layout.mjs'), P, '--out', lj]);
  if (!existsSync(lj) || lr.status === 2) wrn('S10', `layout check did not run: ${(lr.stdout + lr.stderr).trim().split('\n').slice(-2).join(' ')}`);
  else {
    const L = JSON.parse(readFileSync(lj, 'utf8')).issues, fmt = i => `${i.from.toFixed(1)}-${i.to.toFixed(1)} s ${i.beat} ${i.own}${i.text ? ` "${i.text}"` : ''}${i.by ? ` ${i.by} px outside ${i.in}` : ''}${i.shown ? ` (${i.shown})` : ''}`;
    for (const i of L.filter(i => i.kind !== 'overlap')) err('S10', `${i.kind}: ${fmt(i)}`);
    for (const i of L.filter(i => i.kind === 'overlap')) wrn('S10', `overlap: ${fmt(i)}${i.with ? ` (with ${i.with})` : ''}`);
    if (!L.length) ok('S10', 'layout on screen: nothing spills out of its card, nothing clipped, off frame or overlapping (every 0.5 s)');
  }
}

// ------------------------------------------------------------------ P: the benchmark rules (proof-first)
// Each rule comes from the benchmark study (references/benchmark.md): the best-performing talks open on the claim, prove
// every claim on screen, run on a numbered spine, keep the picture changing, and end short.
{
  const tw = JSON.parse(readFileSync(join(P, plan.transcript ?? 'assets/transcript.json'), 'utf8'));
  const words = (tw.words ?? tw).map(w => ({ text: String(w.text), start: +w.start, end: +w.end }));
  const open3 = words.filter(w => w.start < 3).map(w => w.text).join(' ').toLowerCase();
  if (/\b(hey|hi|hello|welcome|what's up|whats up|my name is|it is \w+ \d|today is)\b/.test(open3)) err('P1', `the first 3 s are a greeting/intro ("${open3.slice(0, 60)}"): open on the proof line (re-sequence the cut)`);
  else ok('P1', `opens on: "${open3.slice(0, 70)}"`);
  const B = (cues?.beats ?? []).slice().sort((a, b) => a.t - b.t);
  if (!B.length || B[0].t > 0.1 || B[0].tier !== 'tko') wrn('P2', 'the first frame is not a designed proof scene (counter, phones, result): the number or the result belongs in frame 1');
  else ok('P2', `frame 1 is the ${B[0].type}`);
  const pts = B.filter(b => b.type === 'point');
  if (pts.length < 3) wrn('P3', `${pts.length} point card(s): give the body a numbered spine of 3-5 points`); else ok('P3', `numbered spine: ${pts.length} point cards`);
  pts.filter(b => b.until - b.t > 3.2).forEach(b => wrn('P3', `point card at ${b.t.toFixed(1)} s holds ${(b.until - b.t).toFixed(1)} s over the app (keep 1.5-3 s)`));
  if (!plan.captions?.highlight) wrn('P4', 'captions.highlight is off: one gold key word per phrase lets a muted viewer read the argument'); else ok('P4', 'caption key-word highlight on');
  if (D < 300 || D > 600) wrn('P5', `${(D / 60).toFixed(1)} min: the benchmark's best performers run 5-10 min; tighten repetition, not speech`); else ok('P5', `${(D / 60).toFixed(1)} min`);
  let gap = 0, at = 0; for (let k = 1; k < B.length; k++) { const g = B[k].t - B[k - 1].until; if (B[k].t > 60 && g > gap) { gap = g; at = B[k - 1].until; } }
  if (gap > 45) wrn('P6', `${gap.toFixed(0)} s without a designed beat from ${at.toFixed(0)} s: put a proof insert, pill or point there`); else ok('P6', `longest stretch without a designed beat after 1:00: ${gap.toFixed(0)} s`);
  if (B.some(b => b.type === 'title' && b.t < 10)) wrn('P7', 'a name title in the first 10 s: nobody knows the name yet; put it in a pill after the proof'); else ok('P7', 'no name card in the hook');
  // the end card: an endslate, or the thanks inside an outro (its endT)
  const es = B.find(b => b.type === 'endslate') ?? B.filter(b => b.endT != null).map(b => ({ ...b, t: b.endT }))[0];
  if (es && D - es.t > 3.6) wrn('P8', `the end card holds ${(D - es.t).toFixed(1)} s: end on the last strong line + ~2-3 s`); else if (es) ok('P8', `short end (${(D - es.t).toFixed(1)} s)`);
  else if (B.some(b => b.type === 'outro')) ok('P8', 'no end card: it ends on his last line (outro)');
  // P9 owner rule (02 v4): everything he types is shown big. "going to say / gonna say / could say" and type/paste words
  // marked every typing moment in 02 and nothing else; each needs a prompt beat (look: it may be only speech)
  const prompts = B.filter(b => b.type === 'prompt');
  const tok = words.map(w => w.text.toLowerCase().replace(/[^\w']/g, ''));
  const hints = [];
  tok.forEach((t, i) => {
    const ctx = tok.slice(Math.max(0, i - 3), i + 1).join(' ');
    if (!/^(type|typing|typed|paste|pasted)$/.test(t) && !/\b(gonna|going to|could|can|i'll|will) say$/.test(ctx)) return;
    if (hints.length && words[i].start - hints[hints.length - 1].t < 10) return;
    hints.push({ t: words[i].start, text: words.slice(Math.max(0, i - 3), i + 5).map(w => w.text).join(' ') });
  });
  const bare = hints.filter(h => !prompts.some(b => h.t >= b.t - 4 && h.t <= b.until + 1));
  bare.forEach(h => wrn('P9', `${h.t.toFixed(1)} s "${h.text}": if he types here, show it big with a prompt beat (owner: everything he types)`));
  if (!bare.length) ok('P9', `every typing cue has a prompt beat (${prompts.length})`);
  // P10 the approved close (02 v3/v4): his face in the centre on the app background, the HD face, no thanks card
  const ob = (plan.beats ?? []).find(b => b.type === 'outro');
  if (!ob) wrn('P10', 'no outro: close with his face in the centre and his closing words animated (owner, 02 v3/v4)');
  else if (plan.cam && !plan.cam.hd) wrn('P10', 'no cam.hd: the face circles blow up the ~200 px facecam; run scripts/upscale-face.py (owner: "a little blurry")');
  else if ((ob.bg ?? 'app') !== 'app') wrn('P10', `outro bg "${ob.bg}": the owner rejected the gold room ("gradient yellow background"); use bg "app"`);
  else if (ob.end) wrn('P10', 'outro has a "Thanks for watching" end: the owner said it is not needed; end on his last line');
  else ok('P10', 'outro: face centre on the app, HD face, ends on his last line');
}

// ------------------------------------------------------------------ R: the rendered video
if (RENDER) {
  if (!existsSync(RENDER)) { err('R0', `render not found: ${RENDER}`); }
  else {
    const fmt = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', RENDER]).stdout).format;
    if (Math.abs(+fmt.duration - D) > 0.15) err('R0', `render is ${(+fmt.duration).toFixed(2)} s, composition ${D} s`); else ok('R0', `duration ${(+fmt.duration).toFixed(2)} s matches`);
    const FW = 96, FH = 54, raw = run('ffmpeg', ['-v', 'error', '-i', RENDER, '-vf', `fps=30,scale=${FW}:${FH},format=gray`, '-f', 'rawvideo', '-'], { encoding: 'buffer', maxBuffer: 1 << 30 }).stdout;
    const N = Math.floor(raw.length / (FW * FH)), px = FW * FH, mean = [], sd = [];
    for (let f = 0; f < N; f++) { let s = 0, q = 0; for (let i = 0; i < px; i++) { const v = raw[f * px + i]; s += v; q += v * v; } const m = s / px; mean.push(m); sd.push(Math.sqrt(Math.max(0, q / px - m * m))); }
    const diff = (a, b) => { let s = 0; for (let i = 0; i < px; i++) s += Math.abs(raw[a * px + i] - raw[b * px + i]); return s / px; };
    const flashT = (cues?.sfx ?? []).filter(c => /^white flash$/.test(c.event ?? '')).map(c => c.t);
    const nearFlash = t => flashT.some(x => Math.abs(x - t) < 0.5);
    const spans = (pred) => { const r = []; let s = -1; for (let f = 0; f <= N; f++) { const p = f < N && pred(f); if (p && s < 0) s = f; if (!p && s >= 0) { r.push([s / 30, f / 30]); s = -1; } } return r; };
    // an end slate fades to black in its last second: that black is planned (v1 and v2 of the full edit flagged it)
    const endFade = Math.max((plan.beats ?? []).some(b => b.type === 'endslate' || (b.type === 'outro' && b.end)) ? 1.2 : 0, plan.fadeOut ? plan.fadeOut + 0.2 : 0);   // the planned fade to black
    const black = spans(f => mean[f] < 6 && sd[f] < 4).filter(([a]) => a < D - endFade);
    if (black.length) err('R1', `black frames at ${black.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')} (a layer went missing)`); else ok('R1', 'no black frames');
    const white = spans(f => mean[f] > 236 && sd[f] < 10).filter(([a, b]) => !nearFlash((a + b) / 2));
    if (white.length) err('R2', `white frames outside the planned flash at ${white.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')}`); else ok('R2', `no stray white frames (${flashT.length} planned flash${flashT.length === 1 ? '' : 'es'})`);
    const pops = [];
    for (let f = 1; f < N - 1; f++) { const a = diff(f - 1, f), b = diff(f, f + 1); if (a > 24 && b > 24 && diff(f - 1, f + 1) < 7) pops.push(f / 30); }
    if (pops.length) err('R3', `one-frame pops (a frame unlike both neighbours) at ${pops.slice(0, 12).map(t => t.toFixed(2)).join(', ')} s`); else ok('R3', 'no one-frame pops');
    // R4 a takeover window that never shows anything (empty dark frames for > 1 s inside a takeover)
    if (cues) {
      const empty = [];
      cues.beats.filter(b => b.tier === 'tko').forEach(b => { const s = spans(f => f / 30 > b.t + 0.8 && f / 30 < b.until - 0.3 && sd[f] < 9 && mean[f] < 40).filter(([a, c]) => c - a > 1); if (s.length) empty.push(`${b.type} ${s[0][0].toFixed(1)}-${s[0][1].toFixed(1)} s`); });
      if (empty.length) err('R4', `takeovers with an empty dark screen for over 1 s: ${empty.join(', ')}`); else ok('R4', 'every takeover has content on screen');
    }
    // R5 audio
    const lr = run('ffmpeg', ['-hide_banner', '-i', RENDER, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
    const I = +((lr.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN), PK = +((lr.match(/Peak:\s+(-?[\d.]+) dBFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
    if (!(PK < -1.0)) err('R5', `true peak ${PK} dBFS (must stay below -1.0)`); else ok('R5', `true peak ${PK} dBFS`);
    if (!(I > -16.5 && I < -13.5)) wrn('R5', `integrated loudness ${I} LUFS (aim -15 +/- 1.5)`); else ok('R5', `loudness ${I} LUFS`);
    // R6 frame sheets of every transition window, for a human look (30 fps contiguous frames)
    const qd = join(P, 'work', 'qa'); mkdirSync(qd, { recursive: true });
    const wins = [];
    (cues?.beats ?? []).filter(b => b.tier === 'tko').forEach(b => { wins.push([b.t - 0.2, `${b.type}-in`]); wins.push([b.until - 0.35, `${b.type}-out`]); });
    let k = 0;
    for (const [t, name] of wins) { if (t < 0 || t > D - 0.5) continue; run('ffmpeg', ['-v', 'error', '-y', '-ss', String(t.toFixed(2)), '-t', '0.8', '-i', RENDER, '-vf', 'fps=30,scale=240:-1,tile=8x3', '-frames:v', '1', join(qd, `${String(++k).padStart(2, '0')}-${name}-${t.toFixed(1)}s.png`)]); }
    run('ffmpeg', ['-v', 'error', '-y', '-i', RENDER, '-vf', 'fps=2,scale=320:-1,tile=6x8', join(qd, 'strip_%02d.png')]);
    ok('R6', `${k} transition sheets + 2 fps strips in work/qa/ - LOOK at them: one smooth gesture each, no stop-then-move, no pop`);
  }
}

// ------------------------------------------------------------------ report
const rep = [`# QA report (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '', `Project: ${P.split('/').slice(-2).join('/')}${RENDER ? `  Render: ${RENDER.split('/').slice(-2).join('/')}` : '  (static only: pass --render <file> after rendering)'}`, '',
  `## ${E.length} error(s)`, ...E.map(e => `- ERROR ${e}`), '', `## ${Wn.length} warning(s)`, ...Wn.map(w => `- warn  ${w}`), '', '## passed', ...out, '',
  'Measured, not watched or heard: read the work/qa sheets and listen before delivering.'].join('\n');
mkdirSync(join(P, 'work', 'qa'), { recursive: true });
writeFileSync(join(P, 'work', 'qa', 'QA-REPORT.md'), rep + '\n');
console.log(rep);
process.exit(E.length ? 1 : 0);
