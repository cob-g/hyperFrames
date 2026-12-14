#!/usr/bin/env node
// proof-first prep: from a walkthrough's cut (or raw) to the proof-first edit's media, in one step.
//   1. re-sequence: the lines you choose, in the order you choose (the proof line first), each kept whole - pauses
//      inside a line are NOT tightened again (a second trim clips word endings), 0.18 s of tail after each line so a
//      word's decay is never cut, 12 ms audio fades at every join, frames snapped, a short held last frame
//   2. split: screen.mp4, voice.wav (48 kHz mono), cam.mp4 (the footage's own bubble, 1 px inside its lime ring)
//   3. the bubble's shape changes (rounded square <-> circle) on their exact frames
//   4. captions: brand spellings, spoken tokens, split tokens, a capital where a new line starts, a full stop where a
//      join leaves "...code, So if I..."
//   5. proof-plan.json's media fields (16:9: the bubble at the footage's own size and corner), the jump-cut list for
//      the face punch-ins (work/cutmap.json), and work/prep-check.png to look at
//
//   node .claude/skills/proof-first/scripts/prep-proof.mjs <project>
// <project>/work/cut.json:
//   { "src": "work/source.mov" (video WITH the voice), "transcript": "work/transcript-source.json" (words in src time),
//     "hold": 3.0, "pad": 0.07, "tail": 0.18,
//     "segments": [ { "label": "proof (cold open)", "from": "Today, I have done", "to": "15 second videos", "after"?: 0 } ],
//     "spell": { "Vidora": "Vidorra" }, "merge": [["at clip one", "@clip1"]], "bubble": "auto" | false | [x, y, size] }
// "from" = the start of its first word, "to" = the end of its last word (first match after "after", in source seconds).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const P = resolve(process.argv[2] ?? '.');
const die = m => { console.error(`prep-proof: ${m}`); process.exit(1); };
const cfgPath = join(P, 'work', 'cut.json');
if (!existsSync(cfgPath)) die(`missing ${cfgPath} (segments, spellings, merges: see the header of this script)`);
const E = JSON.parse(readFileSync(cfgPath, 'utf8'));
const FPS = 30, snap = t => Math.round(t * FPS) / FPS, HOLD = E.hold ?? 3.0;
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
const pad = E.pad ?? 0.07, maxGap = E.maxGap ?? 5.0, keepGap = E.keepGap ?? 0.26;   // lines stay whole unless maxGap is set lower
const ranges = [];
for (const s of E.segments ?? []) {
  const [i0] = find(s.from, s.after ?? 0), [, i1] = find(s.to, rw[i0].start - 0.01);
  let a = rw[i0].start - (s.pad ?? pad);
  // opt-in `clamp` (s): never let the pad or tail take in the neighbouring word (keep this much off it; in a gap
  // narrower than 2 x clamp, cut in its middle). Ryan batch 1 #02: a fixed tail took in the onset of the next line.
  if (E.clamp != null && i0 > 0) { const pe = rw[i0 - 1].end, g = rw[i0].start - pe; a = Math.max(a, g > 2 * E.clamp ? pe + E.clamp : pe + g / 2); }
  for (let i = i0; i < i1; i++) {   // split where he pauses longer than maxGap (keep keepGap of the pause)
    const gap = rw[i + 1].start - rw[i].end;
    if (gap > maxGap) { ranges.push({ label: s.label, a, b: rw[i].end + keepGap / 2 }); a = rw[i + 1].start - keepGap / 2; }
  }
  let b = rw[i1].end + (s.tail ?? E.tail ?? 0.18);
  if (E.clamp != null && i1 + 1 < rw.length) { const ns = rw[i1 + 1].start, g = ns - rw[i1].end; b = Math.min(b, g > 2 * E.clamp ? ns - E.clamp : rw[i1].end + g / 2); }
  ranges.push({ label: s.label, a, b, last: true });
}
if (!ranges.length) die('no segments in work/cut.json');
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
writeFileSync(join(P, 'work', 'cutmap.json'), JSON.stringify({ duration: +(out + HOLD).toFixed(3), hold: HOLD, ranges, joins: joins.map(t => ({ t })), segJoins }, null, 1));   // joins as {t}: the builder's face punch-ins
console.log(`cut: ${ranges.length} ranges -> ${out.toFixed(2)} s + ${HOLD} s hold (${kept.length} words)`);
for (const s of E.segments) { const rs = ranges.filter(r => r.label === s.label); console.log(`  ${rs[0].o.toFixed(2).padStart(6)}  ${s.label}`); }

// ------------------------------------------------------------------ 2) screen + voice
const screen = join(P, 'assets/media/screen.mp4'), voice = join(P, 'assets/audio/voice.wav');
ff(['-i', cut, '-an', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '30', screen]);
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
  ff(['-i', screen, '-vf', `crop=${cw}:${cw}:${box.x}:${box.y}`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', cam]);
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
  // a re-sequenced cut can land a line inside a different shape: the mask switches on that frame too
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

// ------------------------------------------------------------------ 5) proof-plan.json media fields (16:9)
const planPath = join(P, 'proof-plan.json');
const plan = existsSync(planPath) ? JSON.parse(readFileSync(planPath, 'utf8'))
  : { title: '', duration: D, accent: '#FCD444', ring: '#A4CC74', music: false, captions: { maxWords: 6, maxChars: 34, highlight: true, keywords: [], fixes: { '7.50': '7:50', 'p.m.': 'PM' } }, beats: [] };
plan.duration = D;
plan.screen = { ...(plan.screen ?? {}), src: 'assets/media/screen.mp4', ...(crop ? { crop } : {}) };
plan.voice = 'assets/audio/voice.wav'; plan.transcript = 'assets/transcript.json';
plan.punch = plan.punch ?? { screen: 1, cam: 1.08 };   // the face pushes in at jump cuts; the app is never zoomed
if (box) {
  const k = 1920 / RW, d = Math.round(box.s * k), rS = Math.round(d * 0.295);
  plan.cam = { src: 'assets/media/cam.mp4' };
  plan.bubble = { ...(plan.bubble ?? {}), d, margin: Math.round((RH - (box.y + box.s)) * k), shape: first === 'S' ? 'squircle' : 'circle',
    radius: first === 'S' ? rS : d / 2, face: [box.s / 2, box.s / 2, box.s], ring: false, glow: 'edge',
    states: states.map(s => ({ at: s.at, radius: s.s === 'C' ? d / 2 : rS })) };
}
const kw = new Set(plan.captions?.keywords ?? []);
Object.values(E.spell ?? {}).forEach(v => kw.add(v)); (E.merge ?? []).forEach(([, t]) => kw.add(t));
plan.captions = { ...(plan.captions ?? {}), keywords: [...kw] };
writeFileSync(planPath, JSON.stringify(plan, null, 1) + '\n');
writeFileSync(join(P, 'work', 'prep-found.json'), JSON.stringify({ size: [RW, RH], duration: D, box, crop, first, states, joins }, null, 1) + '\n');
console.log(`proof-plan.json: duration ${D} s, screen${crop ? ` (crop ${crop.join(',')})` : ''}, voice, transcript${box ? ', cam, bubble' : ''}, punch written`);

// ------------------------------------------------------------------ 6) a picture to check by eye
{
  const draw = [];
  if (crop) draw.push(`drawbox=x=${crop[0]}:y=${crop[1]}:w=${crop[2]}:h=${crop[3]}:color=0x00B4FF@0.9:t=3`);
  if (box) draw.push(`drawbox=x=${box.x}:y=${box.y}:w=${box.s}:h=${box.s}:color=0xFF3060@0.9:t=2`);
  const vf = (draw.length ? draw.join(',') + ',' : '') + 'scale=960:-2', a = join(P, 'work', 'prep-a.png'), b = join(P, 'work', 'prep-b.png');
  ff(['-ss', String(Math.min(3, sDur / 4)), '-i', screen, '-frames:v', '1', '-vf', vf, a]);
  ff(['-ss', String(sDur * 0.7), '-i', screen, '-frames:v', '1', '-vf', vf, b]);
  ff(['-i', a, '-i', b, '-filter_complex', 'vstack=2', join(P, 'work', 'prep-check.png')]);
  console.log('look at work/prep-check.png: blue = screen.crop (no burned captions, no bubble inside), red = the bubble crop (ring just inside)');
}
