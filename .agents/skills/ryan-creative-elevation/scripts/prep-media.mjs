#!/usr/bin/env node
// After cut.mjs: split the cut into the build's media, prepare the captions, and follow the footage's own bubble.
// Every step here was a mistake caught on a draft before it became a default:
//   - captions from Whisper times popped early: words come from a force-aligned transcript, mapped through the cut
//   - brand names misheard ("Vidora", "Fedora"), prompt tokens spoken out ("at clip one" -> "@clip1")
//   - Whisper split tokens ("7" ".50", "e" "-commerce") broke anchors and captions
//   - a cut join left "...QR code, So if I..." (a capital mid-sentence)
//   - the footage's bubble changes shape (rounded square <-> circle) and a fixed mask showed a square behind a circle
//
//   node .claude/skills/ryan-creative-elevation/scripts/prep-media.mjs <project> [--no-plan]
// work/edit.json (beside the cut options):
//   "split":    { "camCrop": [w, h, x, y], "extraHold": 0 }              the bubble's box in the raw; extra held tail (s)
//   "captions": { "aligned": "work/transcript-aligned.json",           MMS force-aligned words in RAW time (optional)
//                 "spell": { "Vidora": "Vidorra" },                    misheard words -> display spelling
//                 "merge": [["at clip one", "@clip1"], ["at character", "@character"]] }
// Writes assets/media/screen.mp4, assets/audio/voice.wav, assets/media/cam.mp4, assets/transcript.json,
// work/bubble-states.json, and (unless --no-plan, when the plan's bubble has "follow": true) elevation-plan.json's
// bubble.states.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const P = resolve(process.argv[2] ?? '.'), NOPLAN = process.argv.includes('--no-plan');
const E = JSON.parse(readFileSync(join(P, 'work/edit.json'), 'utf8'));
const CM = JSON.parse(readFileSync(join(P, 'work/cutmap.json'), 'utf8'));
const run = (a, o = {}) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: o.buffer ? 'buffer' : 'utf8', maxBuffer: 1 << 30 }); if (r.status !== 0) { console.error(String(r.stderr).slice(-800)); process.exit(1); } return r.stdout; };
const SP = E.split ?? {}, hold = SP.extraHold ?? 0, cut = join(P, 'assets/media/cut.mov');

// 1) media
run(['-i', cut, '-an', ...(hold ? ['-vf', `tpad=stop_mode=clone:stop_duration=${hold}`] : []), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '30', join(P, 'assets/media/screen.mp4')]);
run(['-i', cut, '-vn', ...(hold ? ['-af', `apad=pad_dur=${hold}`] : []), '-ar', '48000', '-ac', '1', join(P, 'assets/audio/voice.wav')]);
const [cw, ch, cx, cy] = SP.camCrop ?? [];
if (cw) run(['-i', join(P, 'assets/media/screen.mp4'), '-vf', `crop=${cw}:${ch}:${cx}:${cy}`, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', join(P, 'assets/media/cam.mp4')]);
const D = +(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(P, 'assets/media/screen.mp4')], { encoding: 'utf8' }).stdout);
console.log(`media: screen/voice${cw ? '/cam' : ''} ${D.toFixed(2)} s (cut ${CM.duration} s + extra hold ${hold} s)`);

// 2) captions: aligned words mapped through the cut, then spelling, merges, split tokens, capitals
const C = E.captions ?? {};
let words;
if (C.aligned && existsSync(join(P, C.aligned))) {
  const al = JSON.parse(readFileSync(join(P, C.aligned), 'utf8')); const aw = (al.words ?? al).filter(w => (w.type ?? 'word') === 'word');
  words = [];
  for (const w of aw) { const r = CM.ranges.find(r => w.start >= r.a - 0.001 && w.start < r.b); if (r) words.push({ text: String(w.text).trim(), start: +(r.o + w.start - r.a).toFixed(3), end: +(r.o + Math.min(w.end, r.b) - r.a).toFixed(3) }); }
  console.log(`captions: ${words.length} force-aligned words mapped through ${CM.ranges.length} cut ranges`);
} else { words = JSON.parse(readFileSync(join(P, 'assets/transcript.json'), 'utf8')).words; console.log('captions: no aligned transcript; using the cut\'s Whisper times (captions may pop early - align first)'); }
const low = s => String(s).toLowerCase().replace(/[^a-z0-9@]/g, ''), tail = s => (String(s).match(/[,.?!:;]+$/) ?? [''])[0];
const fx = {};
// merges: a spoken phrase -> one display token (keeps the last word's punctuation)
for (const [phrase, token] of C.merge ?? []) {
  const toks = phrase.split(/\s+/).map(low);
  for (let i = 0; i + toks.length <= words.length; i++) {
    if (toks.every((t, k) => low(words[i + k].text) === t || (t === 'one' && low(words[i + k].text) === '1'))) {
      words.splice(i, toks.length, { text: token + tail(words[i + toks.length - 1].text), start: words[i].start, end: words[i + toks.length - 1].end }); fx[token] = (fx[token] ?? 0) + 1;
    }
  }
}
for (const w of words) { const m = String(w.text).match(/^(.*?)([,.?!:;]*)$/); if (C.spell?.[m[1]]) { w.text = C.spell[m[1]] + m[2]; fx.spell = (fx.spell ?? 0) + 1; } }
const joined = [];
for (const w of words) { const l = joined[joined.length - 1]; if (l && /^[-.,]\w/.test(w.text) && w.start - l.end < 0.25) { l.text += w.text; l.end = w.end; fx.joined = (fx.joined ?? 0) + 1; } else joined.push({ ...w }); }
words = joined;
const joinT = (CM.joins ?? []).map(j => j.t);
for (let i = 1; i < words.length; i++) {
  const a = words[i - 1], b = words[i];
  if (/[.?!]$/.test(a.text) && /^[a-z]/.test(b.text) && !/^e-/.test(b.text)) { b.text = b.text[0].toUpperCase() + b.text.slice(1); fx.caps = (fx.caps ?? 0) + 1; }
  // a cut join between them and a capital starting the next phrase: close the previous sentence
  if (!/[.?!]$/.test(a.text) && /^(So|And|But|Now|Okay|Then|It|This|That|They|We|You)\b/.test(b.text) && joinT.some(t => t > a.end - 0.05 && t < b.start + 0.05)) { a.text = a.text.replace(/[,;:]?$/, '.'); fx.joinStop = (fx.joinStop ?? 0) + 1; }
}
writeFileSync(join(P, 'assets/transcript.json'), JSON.stringify({ words }));
console.log('captions fixed:', JSON.stringify(fx));

// 3) the footage's own bubble: rounded square vs circle per frame (lime ring pixels in the crop's corners)
if (cw && SP.ringColor !== false) {
  const raw = run(['-i', join(P, 'assets/media/cam.mp4'), '-vf', 'fps=10', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { buffer: true });
  const F = cw * ch * 3, n = Math.floor(raw.length / F), lime = (r, g, b) => g > 140 && r > 100 && b < 150 && g - b > 45, k = Math.round(cw * 0.13);
  const shape = [];
  for (let f = 0; f < n; f++) {
    let c = 0;
    for (const [ox, oy] of [[0, 0], [cw - k - 4, 0], [0, ch - k - 4], [cw - k - 4, ch - k - 4]]) for (let x = ox + 4; x < ox + k; x += 2) for (let y = oy + 4; y < oy + k; y += 2) { const i = (y * cw + x) * 3; if (lime(raw[f * F + i], raw[f * F + i + 1], raw[f * F + i + 2])) c++; }
    shape.push(c > 8 ? 'S' : 'C');
  }
  // smooth: a run shorter than 1 s is a hand or a reflection crossing the corner, not a shape change
  const runs = []; for (let f = 0; f < n; f++) { const l = runs[runs.length - 1]; if (l && l.s === shape[f]) l.e = f; else runs.push({ s: shape[f], b: f, e: f }); }
  const keep = []; for (const r of runs) { const l = keep[keep.length - 1]; if (l && (r.e - r.b + 1 < 10 || l.s === r.s)) l.e = r.e; else keep.push({ ...r }); }
  // snap each change to the exact frame at 30 fps (the first 30 fps frame of the new shape near the 10 fps estimate)
  const plan = existsSync(join(P, 'elevation-plan.json')) ? JSON.parse(readFileSync(join(P, 'elevation-plan.json'), 'utf8')) : null;
  const d = plan?.bubble?.d ?? 278, rS = plan?.bubble?.squircleRadius ?? Math.round(d * 0.295);
  const states = keep.slice(1).map(r => ({ at: +((r.b - 1) / 10 + 0.0).toFixed(3), radius: r.s === 'C' ? d / 2 : rS, shape: r.s === 'C' ? 'circle' : 'rounded square' }));
  for (const st of states) {   // exact frame
    const t0 = Math.max(0, st.at - 0.2), buf = run(['-ss', String(t0), '-t', '0.6', '-i', join(P, 'assets/media/cam.mp4'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { buffer: true });
    const m = Math.floor(buf.length / F);
    for (let f = 0; f < m; f++) { let c = 0; for (const [ox, oy] of [[0, 0], [cw - k - 4, 0], [0, ch - k - 4], [cw - k - 4, ch - k - 4]]) for (let x = ox + 4; x < ox + k; x += 2) for (let y = oy + 4; y < oy + k; y += 2) { const i = (y * cw + x) * 3; if (lime(buf[f * F + i], buf[f * F + i + 1], buf[f * F + i + 2])) c++; } if ((c > 8 ? 'S' : 'C') === (st.radius === d / 2 ? 'C' : 'S')) { st.at = +(t0 + f / 30).toFixed(3); break; } }
  }
  const first = keep[0]?.s === 'C' ? 'circle' : 'rounded square';
  writeFileSync(join(P, 'work/bubble-states.json'), JSON.stringify({ first, states }, null, 1));
  console.log(`bubble: starts as a ${first}; ${states.length} shape change(s): ${states.map(s => `${s.at}s -> ${s.shape}`).join(', ') || 'none'}`);
  if (plan && !NOPLAN && plan.bubble?.follow !== false) {
    plan.bubble = { ...plan.bubble, radius: first === 'circle' ? d / 2 : rS, states: states.map(s => ({ at: s.at, radius: s.radius })) };
    plan.duration = +D.toFixed(2);
    writeFileSync(join(P, 'elevation-plan.json'), JSON.stringify(plan, null, 1));
    console.log('elevation-plan.json: bubble.radius/states and duration updated');
  }
}
