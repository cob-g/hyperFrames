#!/usr/bin/env node
// ryan-reels prep: from the raw recording to the reel's media in one step.
//   1. cut: the lines chosen for the reel (phrases in the raw's force-aligned transcript), in order, pauses tightened,
//      12 ms audio fades at every join, frames snapped, a held last frame (silent) for the end card
//   2. split: screen.mp4 (picture), voice.wav (48 kHz mono), cam.mp4 (the footage's own bubble, 1 px inside its ring)
//   3. the bubble's shape changes (rounded square <-> circle) on their exact frames
//   4. captions: brand spellings, spoken prompt tokens ("at clip one" -> @clip1), split tokens, capitals, a sentence
//      closed where a join leaves "...code, So if I..."
//   5. the plan's media fields (a starter plan when there is none) + work/prep-check.png to look at
//      layout "split" (the default, Short 01 v4): split-plan.json + cam-bg.mp4 (his room, blurred) + the camera's
//      keep-outs (burned captions, his old bubble); layout "card" (the legacy layout): reel-plan.json + the app crop
//
//   node .claude/skills/ryan-reels/scripts/prep-reel.mjs <project>
// <project>/work/reel.json:
//   { "src": "assets/media/raw.mp4", "transcript": "work/transcript-aligned.json",
//     "pad": 0.07, "maxGap": 0.34, "keepGap": 0.14, "hold": 3.0,
//     "segments": [ { "label": "proof", "from": "Today, I have done", "to": "brand new account", "after": 0, "tail"?: 0.2,
//                     "maxGap"?: 2 (keep pauses: a result video's own speech) } ], "clamp"?: 0.03 (cuts stay off the next word),
//     "spell": { "Vidora": "Vidorra" }, "merge": [["at clip one", "@clip1"]],
//     "bubble": "auto" | false | [x, y, size], "layout": "split" | "card", "captionsY": 1112 (split: burned captions
//     start here in the recording; default 92.7% of its height), "crop": "auto" | [x, y, w, h], "d": 250, "pos": [770, 280] (card) }
// "from" = the start of its first word, "to" = the end of its last word (first match after "after", in raw seconds).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const P = resolve(process.argv[2] ?? '.');
const die = m => { console.error(`prep-reel: ${m}`); process.exit(1); };
const cfgPath = join(P, 'work', 'reel.json');
if (!existsSync(cfgPath)) die(`missing ${cfgPath} (segments, spellings, merges: see the header of this script)`);
const E = JSON.parse(readFileSync(cfgPath, 'utf8'));
const FPS = 30, snap = t => Math.round(t * FPS) / FPS, HOLD = E.hold ?? 3.0, LAYOUT = E.layout ?? 'split';
const GOP = ['-g', '15', '-keyint_min', '15'];   // a keyframe every 0.5 s: the renderer seeks cleanly (no frozen frames)
const ff = (a, buffer = false) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: buffer ? 'buffer' : 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0) die(`ffmpeg failed: ${String(r.stderr).slice(-800)}`);
  return r.stdout;
};
const probe = f => JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' }).stdout);
for (const d of ['assets/media', 'assets/audio', 'work']) mkdirSync(join(P, d), { recursive: true });

// ------------------------------------------------------------------ 1) the cut
const tr = JSON.parse(readFileSync(join(P, E.transcript ?? 'work/transcript-aligned.json'), 'utf8'));
const rw = (tr.words ?? tr).filter(w => (w.type ?? 'word') === 'word').map(w => ({ text: String(w.text).trim(), start: +w.start, end: +w.end }));
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
const WN = rw.map(w => nrm(w.text));
function find(phrase, after) {
  const toks = phrase.split(/\s+/).map(nrm).filter(Boolean);
  for (let i = 0; i < WN.length; i++) { if (rw[i].start < after) continue; if (toks.every((t, k) => WN[i + k] === t)) return [i, i + toks.length - 1]; }
  die(`phrase not found after ${after} s: "${phrase}"`);
}
const pad = E.pad ?? 0.07, maxGap = E.maxGap ?? 0.34, keepGap = E.keepGap ?? 0.14;
const ranges = [];
for (const s of E.segments ?? []) {
  const [i0] = find(s.from, s.after ?? 0), [, i1] = find(s.to, rw[i0].start - 0.01);
  let a = rw[i0].start - (s.pad ?? pad);
  // opt-in `clamp` (s): the pad and tail never take in the neighbouring word (keep this much off it; in a gap
  // narrower than 2 x clamp, cut in its middle). Ryan batch 1: a fixed tail took in the onset of the next line.
  if (E.clamp != null && i0 > 0) { const pe = rw[i0 - 1].end, g = rw[i0].start - pe; a = Math.max(a, g > 2 * E.clamp ? pe + E.clamp : pe + g / 2); }
  for (let i = i0; i < i1; i++) {   // split where he pauses longer than maxGap (keep keepGap of the pause)
    const gap = rw[i + 1].start - rw[i].end;
    if (gap > (s.maxGap ?? maxGap)) { ranges.push({ label: s.label, a, b: rw[i].end + keepGap / 2 }); a = rw[i + 1].start - keepGap / 2; }
  }
  let b = rw[i1].end + (s.tail ?? E.tail ?? pad);
  if (E.clamp != null && i1 + 1 < rw.length) { const ns = rw[i1 + 1].start, g = ns - rw[i1].end; b = Math.min(b, g > 2 * E.clamp ? ns - E.clamp : rw[i1].end + g / 2); }
  ranges.push({ label: s.label, a, b, last: true });
}
if (!ranges.length) die('no segments in work/reel.json');
let out = 0;
for (const r of ranges) { r.a = snap(Math.max(0, r.a)); r.b = snap(r.b); r.o = out; out = +(out + (r.b - r.a)).toFixed(4); }
const kept = [];
// a word that starts within a frame before the cut is kept (snapping can move a clamped cut past its onset)
for (const r of ranges) for (const w of rw) if (w.start >= r.a - 1.01 / FPS && w.end <= r.b + 0.03 && w.end > r.a + 0.04) kept.push({ text: w.text, start: +(r.o + Math.max(w.start, r.a) - r.a).toFixed(3), end: +(r.o + Math.min(w.end, r.b) - r.a).toFixed(3) });
const F = 0.012, cut = join(P, 'work', 'cut.mov');
const parts = ranges.map((r, i) => `[0:v]trim=start=${r.a}:end=${r.b},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=start=${r.a}:end=${r.b},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${(r.b - r.a - F).toFixed(4)}:d=${F}[a${i}]`);
const filter = parts.join(';') + ';' + ranges.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${ranges.length}:v=1:a=1[vc][ac];[vc]tpad=stop_mode=clone:stop_duration=${HOLD}[v];[ac]apad=pad_dur=${HOLD}[a]`;
ff(['-i', join(P, E.src ?? 'assets/media/raw.mp4'), '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-r', String(FPS), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', cut]);
const joins = ranges.slice(1).map(r => +r.o.toFixed(3));
// joins where a new line starts (between segments), not the pause trims inside one sentence
const segJoins = ranges.slice(1).filter((r, i) => ranges[i].last).map(r => +r.o.toFixed(3));
writeFileSync(join(P, 'work', 'cutmap.json'), JSON.stringify({ duration: +(out + HOLD).toFixed(3), hold: HOLD, ranges, joins, segJoins }, null, 1));
console.log(`cut: ${ranges.length} ranges -> ${out.toFixed(2)} s + ${HOLD} s hold (${kept.length} words)`);
for (const s of E.segments) { const rs = ranges.filter(r => r.label === s.label); console.log(`  ${rs[0].o.toFixed(2).padStart(6)}  ${s.label}`); }

// ------------------------------------------------------------------ 2) screen + voice
// split + "crop": screen.mp4 is only the app window (a browser on a desktop); the bubble is found in the full frame
const WIN = LAYOUT === 'split' && Array.isArray(E.crop) ? E.crop : null;
const screen = join(P, WIN ? 'work/full.mp4' : 'assets/media/screen.mp4'), voice = join(P, 'assets/audio/voice.wav');
ff(['-i', cut, '-an', '-c:v', 'libx264', '-crf', '14', ...GOP, '-pix_fmt', 'yuv420p', '-r', '30', screen]);
ff(['-i', cut, '-vn', '-ar', '48000', '-ac', '1', voice]);
const ps = probe(screen), RW = ps.streams[0].width, RH = ps.streams[0].height, sDur = +ps.format.duration, D = +(sDur - 0.1).toFixed(2);

// ------------------------------------------------------------------ 3) the footage's own bubble (same detection as ryan-skills' prep)
const lime = (r, g, b) => g > 140 && r > 100 && b < 150 && g - b > 45;
let box = null, first = 'C', states = [], crop = Array.isArray(E.crop) ? E.crop : null;
if (E.bubble !== false) {
  if (Array.isArray(E.bubble)) box = { x: E.bubble[0], y: E.bubble[1], s: E.bubble[2] };
  else {
    const step = Math.max(0.5, (sDur - 0.5) / 24), buf = ff(['-i', screen, '-vf', `fps=1/${step.toFixed(3)}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true);
    const Fr = RW * RH * 3, n = Math.floor(buf.length / Fr), cnt = new Uint16Array(RW * RH), ys = Math.floor(RH * 0.3), xs = Math.floor(RW * 0.5);
    for (let f = 0; f < n; f++) for (let y = ys; y < RH; y++) for (let x = xs; x < RW; x++) { const i = f * Fr + (y * RW + x) * 3; if (lime(buf[i], buf[i + 1], buf[i + 2])) cnt[y * RW + x]++; }
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, c = 0;
    for (let y = ys; y < RH; y++) for (let x = xs; x < RW; x++) if (cnt[y * RW + x] >= Math.max(2, 0.6 * n)) { c++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (c > 100 && Math.abs(w - h) <= 4 && w >= 60) { let s = Math.min(w, h) - 2; if (s % 2) s -= 1; box = { x: Math.round((x0 + x1 + 1) / 2 - s / 2), y: Math.round((y0 + y1 + 1) / 2 - s / 2), s, ring: [x0, y0, w, h] }; }
    else console.log(c > 100 ? `bubble: steady lime pixels but not a square ring (${w}x${h}); set "bubble": [x, y, size]` : 'bubble: no lime ring found; set "bubble": [x, y, size] or false');
  }
}
if (box) {
  const cam = join(P, 'assets/media/cam.mp4'), cw = box.s;
  ff(['-i', screen, '-vf', `crop=${cw}:${cw}:${box.x}:${box.y}`, '-c:v', 'libx264', '-crf', '12', ...GOP, '-pix_fmt', 'yuv420p', cam]);
  if (LAYOUT === 'split') {   // the lower stage: his own room behind the face circle, blurred (it reads as depth, not a flat fill)
    ff(['-i', cam, '-vf', 'crop=iw*0.714:ih*0.614:iw*0.143:ih*0.193,scale=1080:928,gblur=sigma=26,eq=brightness=-0.06:saturation=0.9', '-c:v', 'libx264', '-crf', '18', ...GOP, '-pix_fmt', 'yuv420p', join(P, 'assets/media/cam-bg.mp4')]);
  }
  const k = Math.round(cw * 0.13), Fr = cw * cw * 3, corners = [[0, 0], [cw - k - 4, 0], [0, cw - k - 4], [cw - k - 4, cw - k - 4]];
  const shapeOf = (buf, f) => { let c = 0; for (const [ox, oy] of corners) for (let x = ox + 4; x < ox + k; x += 2) for (let y = oy + 4; y < oy + k; y += 2) { const i = f * Fr + (y * cw + x) * 3; if (lime(buf[i], buf[i + 1], buf[i + 2])) c++; } return c > 8 ? 'S' : 'C'; };
  const raw = ff(['-i', cam, '-vf', 'fps=10', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true), n = Math.floor(raw.length / Fr);
  const shape = Array.from({ length: n }, (_, f) => shapeOf(raw, f));
  const runs = []; for (let f = 0; f < n; f++) { const l = runs[runs.length - 1]; if (l && l.s === shape[f]) l.e = f; else runs.push({ s: shape[f], b: f, e: f }); }
  const keep = []; for (const r of runs) { const l = keep[keep.length - 1]; if (l && (r.e - r.b + 1 < 10 || l.s === r.s)) l.e = r.e; else keep.push({ ...r }); }
  first = keep[0]?.s ?? 'C';
  states = keep.slice(1).map(r => ({ at: +((r.b - 1) / 10).toFixed(3), s: r.s }));
  for (const st of states) {
    const t0 = Math.max(0, Math.floor((st.at - 0.2) * 30) / 30), buf = ff(['-ss', t0.toFixed(4), '-t', '0.7', '-i', cam, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true), m = Math.floor(buf.length / Fr);
    for (let f = 0; f < m; f++) if (shapeOf(buf, f) === st.s) { st.at = +(t0 + f / 30).toFixed(2); break; }
  }
  // in a reel the cut joins can land inside a different shape: keep only real changes (a run that lasts >= 1 s)
  console.log(`bubble: cam crop ${cw}x${cw} at ${box.x},${box.y}; starts as a ${first === 'S' ? 'rounded square' : 'circle'}; ${states.length} shape change(s)${states.length ? ': ' + states.map(s => `${s.at} s -> ${s.s === 'S' ? 'rounded square' : 'circle'}`).join(', ') : ''}`);
  if (!crop) { const w0 = box.x - 12; crop = [0, 0, w0, Math.round(w0 * 9 / 16)]; }
}

// ------------------------------------------------------------------ 4) caption words
let words = kept.slice();
const low = s => String(s).toLowerCase().replace(/[^a-z0-9@]/g, ''), tail = s => (String(s).match(/[,.?!:;]+$/) ?? [''])[0];
const fx = {};
for (const [phrase, token] of E.merge ?? []) {
  const toks = phrase.split(/\s+/).map(low);
  for (let i = 0; i + toks.length <= words.length; i++) {
    if (toks.every((t, k) => low(words[i + k].text) === t || (t === 'one' && low(words[i + k].text) === '1'))) {
      words.splice(i, toks.length, { text: token + tail(words[i + toks.length - 1].text), start: words[i].start, end: words[i + toks.length - 1].end }); fx[token] = (fx[token] ?? 0) + 1;
    }
  }
}
for (const w of words) { const m = String(w.text).match(/^(.*?)(\W*)$/); if (E.spell?.[m[1]]) { w.text = E.spell[m[1]] + m[2]; fx.spell = (fx.spell ?? 0) + 1; } }
const joined = [];
for (const w of words) { const l = joined[joined.length - 1]; if (l && /^[-.]\w/.test(w.text) && w.start - l.end < 0.25) { l.text += w.text; l.end = w.end; fx.joined = (fx.joined ?? 0) + 1; } else joined.push({ ...w }); }
words = joined;
for (let i = 1; i < words.length; i++) {
  const a = words[i - 1], b = words[i];
  if (/[.?!]$/.test(a.text) && /^[a-z]/.test(b.text) && !/^e-/.test(b.text)) { b.text = b.text[0].toUpperCase() + b.text.slice(1); fx.caps = (fx.caps ?? 0) + 1; }
  if (!/[.?!]$/.test(a.text) && /^(So|And|But|Now|Okay|Then|It|This|That|They|We|You|What|Here|I)\b/.test(b.text) && segJoins.some(t => t > a.end - 0.05 && t < b.start + 0.05)) { a.text = a.text.replace(/[,;:]?$/, '.'); fx.joinStop = (fx.joinStop ?? 0) + 1; }
}
// a segment that starts mid-sentence starts with a capital
if (words[0] && /^[a-z]/.test(words[0].text)) words[0].text = words[0].text[0].toUpperCase() + words[0].text.slice(1);
for (const j of segJoins) { const w = words.find(x => x.start >= j - 0.05); if (w && /^[a-z]/.test(w.text) && !/^e-/.test(w.text)) { w.text = w.text[0].toUpperCase() + w.text.slice(1); fx.caps = (fx.caps ?? 0) + 1; } }
writeFileSync(join(P, 'assets/transcript.json'), JSON.stringify({ words }));
console.log(`captions: ${words.length} words; fixed ${JSON.stringify(fx)}`);

// ------------------------------------------------------------------ 5) the plan's media fields
let keepOut = { bottom: E.captionsY ?? Math.round(RH * 0.927), rects: box?.ring ? [[box.ring[0] - 11, box.ring[1] - 12, RW, RH, 'his old bubble']] : box ? [[box.x - 12, box.y - 12, RW, RH, 'his old bubble']] : [] };
let SW = RW, SH = RH, shot = screen;
if (WIN) {   // the window: keep-outs move into its coordinates; the ones outside it drop
  const [cx0, cy0, cw0, ch0] = WIN;
  shot = join(P, 'assets/media/screen.mp4');
  ff(['-i', screen, '-vf', `crop=${cw0}:${ch0}:${cx0}:${cy0}`, '-c:v', 'libx264', '-crf', '14', ...GOP, '-pix_fmt', 'yuv420p', shot]);
  SW = cw0; SH = ch0;
  const bottom = (E.captionsY ?? RH) - cy0;
  keepOut = { ...(bottom < ch0 ? { bottom } : {}), rects: keepOut.rects.map(r => [r[0] - cx0, r[1] - cy0, Math.min(r[2], cx0 + cw0) - cx0, Math.min(r[3], cy0 + ch0) - cy0, r[4]]).filter(r => r[0] < cw0 && r[1] < ch0) };
}
if (LAYOUT === 'split') {
  const sp = join(P, 'split-plan.json');
  const plan = existsSync(sp) ? JSON.parse(readFileSync(sp, 'utf8'))
    : { title: '', duration: D, captions: { maxChars: 16, keywords: [], fix: {} }, camera: [], beats: [] };
  plan.duration = D; plan.transcript = 'assets/transcript.json'; plan.voice = 'assets/audio/voice.wav';
  plan.screen = { ...(plan.screen ?? {}), src: 'assets/media/screen.mp4', size: [SW, SH], keepOut: plan.screen?.keepOut ?? keepOut, ...(WIN ? { window: WIN } : {}) };
  if (box) plan.face = { d: 500, top: 1150, zoom: 1.1666, punch: 1.13, joins: 'auto', ...(plan.face ?? {}), src: 'assets/media/cam.mp4', bg: 'assets/media/cam-bg.mp4' };
  const kw = new Set(plan.captions?.keywords ?? []);
  Object.values(E.spell ?? {}).filter(v => /^[A-Z0-9]/.test(v)).forEach(v => kw.add(v));   // brands; a lowercase fix ("Haas" -> "also") is not one (E.merge ?? []).forEach(([, t]) => kw.add(t));
  plan.captions = { ...(plan.captions ?? {}), keywords: [...kw] };
  writeFileSync(sp, JSON.stringify(plan, null, 1) + '\n');
  writeFileSync(join(P, 'work', 'prep-found.json'), JSON.stringify({ size: [SW, SH], full: [RW, RH], window: WIN, duration: D, box, keepOut, first, states, joins }, null, 1) + '\n');
  console.log(`split-plan.json: duration ${D} s, screen ${SW}x${SH}${WIN ? ` (the window ${WIN.join(',')} of ${RW}x${RH})` : ''} (camera keep-outs: ${[...(keepOut.bottom != null ? [`y > ${keepOut.bottom}`] : []), ...keepOut.rects.map(r => `${r[4]} from ${r[0]},${r[1]}`)].join(', ') || 'none'}), voice, transcript${box ? ', face + cam-bg' : ''} written`);
  const draw = [...(keepOut.bottom != null ? [`drawbox=x=0:y=${keepOut.bottom}:w=${SW}:h=${SH - keepOut.bottom}:color=0xFF3060@0.35:t=fill`] : []), ...keepOut.rects.map(r => `drawbox=x=${r[0]}:y=${r[1]}:w=${r[2] - r[0]}:h=${r[3] - r[1]}:color=0xFF3060@0.35:t=fill`)];
  if (box && !WIN) draw.push(`drawbox=x=${box.x}:y=${box.y}:w=${box.s}:h=${box.s}:color=0x00B4FF@0.9:t=3`);
  const vf = (draw.length ? draw.join(',') + ',' : '') + 'scale=960:-2', a = join(P, 'work', 'prep-a.png'), b = join(P, 'work', 'prep-b.png');
  ff(['-ss', String(Math.min(3, sDur / 4)), '-i', shot, '-frames:v', '1', '-vf', vf, a]);
  ff(['-ss', String(sDur * 0.7), '-i', shot, '-frames:v', '1', '-vf', vf, b]);
  ff(['-i', a, '-i', b, '-filter_complex', 'vstack=2', join(P, 'work', 'prep-check.png')]);
  console.log('look at work/prep-check.png: red = where the camera must never look (his burned captions must sit inside the bottom band, his old bubble inside the corner), blue = the face crop');
  process.exit(0);
}
const planPath = join(P, 'reel-plan.json');
const plan = existsSync(planPath) ? JSON.parse(readFileSync(planPath, 'utf8'))
  : { title: '', duration: D, accent: '#FCD444', ring: '#A4CC74', headline: { kicker: '', text: '' }, captions: { maxWords: 4, maxChars: 22, keywords: [], fixes: { '7.50': '7:50', 'p.m.': 'PM' } }, beats: [] };
plan.duration = D;
plan.screen = { ...(plan.screen ?? {}), src: 'assets/media/screen.mp4', ...(crop ? { crop } : {}) };
plan.voice = 'assets/audio/voice.wav'; plan.transcript = 'assets/transcript.json';
if (box) {
  const d = E.d ?? plan.bubble?.d ?? 250, rS = Math.round(d * 0.295);
  plan.cam = { src: 'assets/media/cam.mp4' };
  plan.bubble = { ...(plan.bubble ?? {}), d, pos: E.pos ?? plan.bubble?.pos ?? [770, 280], shape: first === 'S' ? 'squircle' : 'circle',
    face: [box.s / 2, box.s / 2, box.s], ring: false, glow: 'edge', radius: first === 'S' ? rS : d / 2,
    states: states.map(s => (s.s === 'C' ? { at: s.at, shape: 'circle', radius: d / 2 } : { at: s.at, shape: 'squircle', radius: rS })) };
}
const kw = new Set(plan.captions?.keywords ?? []);
Object.values(E.spell ?? {}).filter(v => /^[A-Z0-9]/.test(v)).forEach(v => kw.add(v));   // brands; a lowercase fix ("Haas" -> "also") is not one (E.merge ?? []).forEach(([, t]) => kw.add(t));
plan.captions = { ...(plan.captions ?? {}), keywords: [...kw] };
writeFileSync(planPath, JSON.stringify(plan, null, 1) + '\n');
writeFileSync(join(P, 'work', 'prep-found.json'), JSON.stringify({ size: [RW, RH], duration: D, box, crop, first, states, joins }, null, 1) + '\n');
console.log(`reel-plan.json: duration ${D} s, screen${crop ? ` (crop ${crop.join(',')})` : ''}, voice, transcript${box ? ', cam, bubble' : ''} written`);

// ------------------------------------------------------------------ 6) a picture to check by eye
{
  const draw = [];
  if (crop) draw.push(`drawbox=x=${crop[0]}:y=${crop[1]}:w=${crop[2]}:h=${crop[3]}:color=0x00B4FF@0.9:t=3`);
  if (box) draw.push(`drawbox=x=${box.x}:y=${box.y}:w=${box.s}:h=${box.s}:color=0xFF3060@0.9:t=2`);
  const vf = (draw.length ? draw.join(',') + ',' : '') + 'scale=960:-2', a = join(P, 'work', 'prep-a.png'), b = join(P, 'work', 'prep-b.png');
  ff(['-ss', String(Math.min(3, sDur / 4)), '-i', screen, '-frames:v', '1', '-vf', vf, a]);
  ff(['-ss', String(sDur * 0.7), '-i', screen, '-frames:v', '1', '-vf', vf, b]);
  ff(['-i', a, '-i', b, '-filter_complex', 'vstack=2', join(P, 'work', 'prep-check.png')]);
  console.log('look at work/prep-check.png: blue = the app card crop (no burned captions, no bubble), red = the bubble crop');
}
