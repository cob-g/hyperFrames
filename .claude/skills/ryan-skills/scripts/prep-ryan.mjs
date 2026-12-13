#!/usr/bin/env node
// Ryan-skills media prep: run once after cut-silences + cut-mistakes. Turns the cut recording into the build's
// media, fixes the caption words, finds the footage's own facecam bubble and follows its shape, and writes the
// plan's media fields. Every step here was done by hand on Classic (video-projects/ryan-full-edit) and is now
// automatic, with the same commands and numbers:
//   - screen.mp4 = the cut + a held last frame (the end slate needs a few seconds after the last word)
//   - voice.wav  = the cut's audio + the same silent tail, 48 kHz mono
//   - cam.mp4    = the footage's own bubble, cropped 1 px inside its lime ring (never redraw a ring around it)
//   - the bubble changes shape in the footage (rounded square <-> circle): the mask switches on the same frame
//   - captions: brand spellings, spoken prompt tokens ("at clip one" -> @clip1), split tokens ("e" "-commerce"),
//     capitals after a cut, and a sentence closed where a cut join leaves "...code, So if I..."
//
//   node .claude/skills/ryan-skills/scripts/prep-ryan.mjs <project> [--cut work/raw.clean.mp4]
//        [--words work/source.mistakes-transcript.json] [--edl work/source.mistakes-edl.json] [--hold 5.6]
//
// Optional <project>/work/prep.json (all fields optional):
//   { "cut", "words", "edl", "hold": 5.6,
//     "spell": { "Vidora": "Vidorra" },                 misheard word -> display spelling (also a caption keyword)
//     "merge": [["at clip one", "@clip1"]],             spoken phrase -> one token (also a caption keyword)
//     "bubble": "auto" | false | [x, y, size],          the footage's bubble box (raw px); false = no baked bubble
//     "crop": "auto" | [x, y, w, h] }                   screen.crop; auto = the 16:9 area left of the bubble
// Writes assets/media/screen.mp4, assets/media/cam.mp4, assets/audio/voice.wav, assets/transcript.json,
// work/prep.json (what was found), work/prep-check.png (LOOK at it: the crop and bubble boxes on two frames), and
// the media fields of ryan-plan.json (creating a starter plan when there is none).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const P = resolve(args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--')) ?? '.');
const cfgPath = join(P, 'work', 'prep.json');
const C = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {};
const CUT = join(P, opt('--cut', C.cut ?? 'work/raw.clean.mp4'));
const WORDS = join(P, opt('--words', C.words ?? 'work/source.mistakes-transcript.json'));
const EDL = join(P, opt('--edl', C.edl ?? 'work/source.mistakes-edl.json'));
const HOLD = +opt('--hold', C.hold ?? 5.6);
const die = m => { console.error(`prep-ryan: ${m}`); process.exit(1); };
for (const [f, what] of [[CUT, 'the cut video (--cut)'], [WORDS, 'the cut transcript (--words)']]) if (!existsSync(f)) die(`missing ${what}: ${f}`);
const ff = (a, buffer = false) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: buffer ? 'buffer' : 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0) die(`ffmpeg failed: ${String(r.stderr).slice(-600)}`);
  return r.stdout;
};
const probe = f => JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' }).stdout);
mkdirSync(join(P, 'assets', 'media'), { recursive: true }); mkdirSync(join(P, 'assets', 'audio'), { recursive: true }); mkdirSync(join(P, 'work'), { recursive: true });

// ------------------------------------------------------------------ 1) screen + voice (the cut + a held tail)
const screen = join(P, 'assets/media/screen.mp4'), voice = join(P, 'assets/audio/voice.wav');
ff(['-i', CUT, '-an', '-vf', `tpad=stop_mode=clone:stop_duration=${HOLD}`, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '30', screen]);
ff(['-i', CUT, '-vn', '-af', `apad=pad_dur=${HOLD}`, '-ar', '48000', '-ac', '1', voice]);
const pc = probe(CUT), ps = probe(screen), RW = ps.streams[0].width, RH = ps.streams[0].height;
const cutDur = +pc.format.duration, D = +(cutDur + HOLD - 0.1).toFixed(2);   // 0.1 s of picture past the end: no black last frame
console.log(`media: screen ${RW}x${RH} + voice, cut ${cutDur.toFixed(2)} s + hold ${HOLD} s -> plan duration ${D} s`);

// ------------------------------------------------------------------ 2) the footage's own bubble (lime ring)
const lime = (r, g, b) => g > 140 && r > 100 && b < 150 && g - b > 45;   // the ring #A4CC74 and its anti-aliased edge
let box = null, first = null, states = [], crop = null;
if (C.bubble !== false) {
  if (Array.isArray(C.bubble)) box = { x: C.bubble[0], y: C.bubble[1], s: C.bubble[2] };
  else {
    // the ring's outer box. Other lime pixels come and go (burned caption highlights, app UI); the ring sits in the
    // same place in every frame, so keep only pixels that are lime in >= 60 % of ~24 frames. Its rounded-square and
    // circle shapes share the same outer box (the side midpoints), so the box holds through shape changes.
    const step = Math.max(1, (cutDur - 1) / 24), buf = ff(['-i', screen, '-vf', `fps=1/${step.toFixed(3)}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true);
    const F = RW * RH * 3, n = Math.floor(buf.length / F), cnt = new Uint16Array(RW * RH);
    const ys = Math.floor(RH * 0.3), xs = Math.floor(RW * 0.5);
    for (let f = 0; f < n; f++) for (let y = ys; y < RH; y++) for (let x = xs; x < RW; x++) { const i = f * F + (y * RW + x) * 3; if (lime(buf[i], buf[i + 1], buf[i + 2])) cnt[y * RW + x]++; }
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, c = 0;
    for (let y = ys; y < RH; y++) for (let x = xs; x < RW; x++) if (cnt[y * RW + x] >= Math.max(2, 0.6 * n)) { c++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    // the crop: 1 px inside the ring's smaller side, centred in the ring box (anti-aliasing makes it 1 px uneven)
    if (c > 100 && Math.abs(w - h) <= 4 && w >= 60) { let s = Math.min(w, h) - 2; if (s % 2) s -= 1; box = { x: Math.round((x0 + x1 + 1) / 2 - s / 2), y: Math.round((y0 + y1 + 1) / 2 - s / 2), s, ring: [x0, y0, w, h] }; }
    else if (c > 100) console.log(`bubble: steady lime pixels found but not a square ring (${w}x${h} at ${x0},${y0}); set work/prep.json "bubble": [x, y, size]`);
    else console.log('bubble: no lime ring found (no baked bubble?): set work/prep.json "bubble": [x, y, size] or false');
  }
}
if (box) {
  const cam = join(P, 'assets/media/cam.mp4'), cw = box.s;
  ff(['-i', screen, '-vf', `crop=${cw}:${cw}:${box.x}:${box.y}`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', cam]);
  // shape per frame: lime ring pixels in the crop's corners = rounded square, none = circle
  const k = Math.round(cw * 0.13), F = cw * cw * 3;
  const corners = [[0, 0], [cw - k - 4, 0], [0, cw - k - 4], [cw - k - 4, cw - k - 4]];
  const shapeOf = (buf, f) => { let c = 0; for (const [ox, oy] of corners) for (let x = ox + 4; x < ox + k; x += 2) for (let y = oy + 4; y < oy + k; y += 2) { const i = f * F + (y * cw + x) * 3; if (lime(buf[i], buf[i + 1], buf[i + 2])) c++; } return c > 8 ? 'S' : 'C'; };
  const raw = ff(['-i', cam, '-vf', 'fps=10', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true), n = Math.floor(raw.length / F);
  const shape = Array.from({ length: n }, (_, f) => shapeOf(raw, f));
  // a run shorter than 1 s is a hand or a reflection crossing a corner, not a shape change
  const runs = []; for (let f = 0; f < n; f++) { const l = runs[runs.length - 1]; if (l && l.s === shape[f]) l.e = f; else runs.push({ s: shape[f], b: f, e: f }); }
  const keep = []; for (const r of runs) { const l = keep[keep.length - 1]; if (l && (r.e - r.b + 1 < 10 || l.s === r.s)) l.e = r.e; else keep.push({ ...r }); }
  first = keep[0]?.s ?? 'C';
  states = keep.slice(1).map(r => ({ at: +((r.b - 1) / 10).toFixed(3), s: r.s }));
  for (const st of states) {   // snap to the exact 30 fps frame of the change
    const t0 = Math.max(0, Math.floor((st.at - 0.2) * 30) / 30), buf = ff(['-ss', t0.toFixed(4), '-t', '0.7', '-i', cam, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], true);
    const m = Math.floor(buf.length / F);
    for (let f = 0; f < m; f++) if (shapeOf(buf, f) === st.s) { st.at = +(t0 + f / 30).toFixed(2); break; }
  }
  console.log(`bubble: ring box ${box.ring ? box.ring.join(',') : 'given'} -> cam crop ${cw}x${cw} at ${box.x},${box.y}; starts as a ${first === 'S' ? 'rounded square' : 'circle'}; ${states.length} shape change(s)${states.length ? ': ' + states.map(s => `${s.at} s -> ${s.s === 'S' ? 'rounded square' : 'circle'}`).join(', ') : ''}`);
}
// screen crop: the largest 16:9 area left of the bubble and above the burned captions, from the top-left corner
if (Array.isArray(C.crop)) crop = C.crop;
else if (box) { const cw = box.x - 12; crop = [0, 0, cw, Math.round(cw * 9 / 16)]; }

// ------------------------------------------------------------------ 3) caption words
const tr = JSON.parse(readFileSync(WORDS, 'utf8'));
let words = (tr.words ?? tr).filter(w => (w.type ?? 'word') === 'word').map(w => ({ text: String(w.text).trim(), start: +w.start, end: +w.end }));
const low = s => String(s).toLowerCase().replace(/[^a-z0-9@]/g, ''), tail = s => (String(s).match(/[,.?!:;]+$/) ?? [''])[0];
const fx = {};
for (const [phrase, token] of C.merge ?? []) {   // a spoken phrase -> one display token (keeps the last word's punctuation)
  const toks = phrase.split(/\s+/).map(low);
  for (let i = 0; i + toks.length <= words.length; i++) {
    if (toks.every((t, k) => low(words[i + k].text) === t || (t === 'one' && low(words[i + k].text) === '1'))) {
      words.splice(i, toks.length, { text: token + tail(words[i + toks.length - 1].text), start: words[i].start, end: words[i + toks.length - 1].end }); fx[token] = (fx[token] ?? 0) + 1;
    }
  }
}
for (const w of words) { const m = String(w.text).match(/^(.*?)(\W*)$/); if (C.spell?.[m[1]]) { w.text = C.spell[m[1]] + m[2]; fx.spell = (fx.spell ?? 0) + 1; } }
const joined = [];
for (const w of words) { const l = joined[joined.length - 1]; if (l && /^[-.]\w/.test(w.text) && w.start - l.end < 0.25) { l.text += w.text; l.end = w.end; fx.joined = (fx.joined ?? 0) + 1; } else joined.push({ ...w }); }
words = joined;
// cut joins on the cut timeline (from the cut-mistakes list: each deleted range lands where the earlier ones end)
let removed = 0; const joinT = [];
if (existsSync(EDL)) for (const r of (JSON.parse(readFileSync(EDL, 'utf8')).delete_ranges ?? []).slice().sort((a, b) => a.start - b.start)) { joinT.push(r.start - removed); removed += r.end - r.start; }
for (let i = 1; i < words.length; i++) {
  const a = words[i - 1], b = words[i];
  if (/[.?!]$/.test(a.text) && /^[a-z]/.test(b.text) && !/^e-/.test(b.text)) { b.text = b.text[0].toUpperCase() + b.text.slice(1); fx.caps = (fx.caps ?? 0) + 1; }
  // a join between them and the next phrase starts with a capital: close the previous sentence
  if (!/[.?!]$/.test(a.text) && /^(So|And|But|Now|Okay|Then|It|This|That|They|We|You)\b/.test(b.text) && joinT.some(t => t > a.end - 0.05 && t < b.start + 0.05)) { a.text = a.text.replace(/[,;:]?$/, '.'); fx.joinStop = (fx.joinStop ?? 0) + 1; }
}
writeFileSync(join(P, 'assets/transcript.json'), JSON.stringify({ words }, null, 0));
console.log(`captions: ${words.length} words; fixed ${JSON.stringify(fx)}`);

// ------------------------------------------------------------------ 4) the plan's media fields
const planPath = join(P, 'ryan-plan.json');
const plan = existsSync(planPath) ? JSON.parse(readFileSync(planPath, 'utf8'))
  : { title: '', duration: D, accent: '#FCD444', ring: '#A4CC74', captions: { maxWords: 6, maxChars: 34, keywords: [], fixes: { '7.50': '7:50', 'p.m.': 'PM' } }, beats: [] };
plan.duration = D;
plan.screen = { ...(plan.screen ?? {}), src: 'assets/media/screen.mp4', ...(crop ? { crop } : {}) };
plan.voice = 'assets/audio/voice.wav'; plan.transcript = 'assets/transcript.json';
if (box) {
  const k = 1920 / RW, d = Math.round(box.s * k), rS = Math.round(d * 0.295);
  plan.cam = { src: 'assets/media/cam.mp4' };
  plan.bubble = { ...(plan.bubble ?? {}), d, margin: Math.round((RH - (box.y + box.s)) * k), shape: first === 'S' ? 'squircle' : 'circle',
    face: [box.s / 2, box.s / 2, box.s], ring: false, glow: 'edge', radius: first === 'S' ? rS : d / 2,
    states: states.map(s => (s.s === 'C' ? { at: s.at, shape: 'circle', instant: true } : { at: s.at, shape: 'squircle', radius: rS, instant: true })) };
}
const kw = new Set(plan.captions?.keywords ?? []);
Object.values(C.spell ?? {}).forEach(v => kw.add(v)); (C.merge ?? []).forEach(([, t]) => kw.add(t));
plan.captions = { ...(plan.captions ?? {}), keywords: [...kw] };
writeFileSync(planPath, JSON.stringify(plan, null, 1) + '\n');
writeFileSync(cfgPath, JSON.stringify({ ...C, found: { size: [RW, RH], cutDur: +cutDur.toFixed(3), hold: HOLD, duration: D, box, crop, first, states, joins: joinT.map(t => +t.toFixed(2)) } }, null, 1) + '\n');
console.log(`ryan-plan.json: duration, screen${crop ? ` (crop ${crop.join(',')})` : ''}, voice, transcript${box ? ', cam, bubble' : ''} written`);

// ------------------------------------------------------------------ 5) a picture to check by eye
{
  const draw = [];
  if (crop) draw.push(`drawbox=x=${crop[0]}:y=${crop[1]}:w=${crop[2]}:h=${crop[3]}:color=0x00B4FF@0.9:t=3`);
  if (box) draw.push(`drawbox=x=${box.x}:y=${box.y}:w=${box.s}:h=${box.s}:color=0xFF3060@0.9:t=2`);
  const vf = (draw.length ? draw.join(',') + ',' : '') + 'scale=960:-2';
  const a = join(P, 'work', 'prep-a.png'), b = join(P, 'work', 'prep-b.png');
  ff(['-ss', String(Math.min(30, cutDur / 4)), '-i', screen, '-frames:v', '1', '-vf', vf, a]);
  ff(['-ss', String(cutDur * 0.7), '-i', screen, '-frames:v', '1', '-vf', vf, b]);
  ff(['-i', a, '-i', b, '-filter_complex', 'vstack=2', join(P, 'work', 'prep-check.png')]);
  console.log('look at work/prep-check.png: blue = screen.crop (no burned captions, no bubble inside), red = the bubble crop (ring just inside)');
}
