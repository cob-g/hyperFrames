#!/usr/bin/env node
// church-text-effect render audit: checks a rendered video against church-text/cues.json.
//   node ct-audit.mjs <project> <render.mp4>
// For every word it looks for the white box on its cue frame (a jump in near-white pixels inside
// the phrase's band) and for the box resolving into the word. It also checks the exit flashes,
// that each phrase is gone after its kill frame, the format, the audio, and black frames.
// Signal checks only: they prove the flashes landed on their frames, not that the frame is good.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const [projectArg, renderArg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!projectArg || !renderArg) {
  console.log('Usage: ct-audit.mjs <project> <render.mp4> [--voice <voice-only audio in caption time> [--voice-offset s]]');
  process.exit(2);
}
const PROJECT = path.resolve(projectArg);
const RENDER = path.resolve(PROJECT, renderArg);
const cues = JSON.parse(fs.readFileSync(path.join(PROJECT, 'church-text', 'cues.json'), 'utf8'));
const fails = [], warns = [], oks = [];
// Boxes are white by default; on a light ground (a white floor) they are dark. The audit counts
// pixels near the box's own brightness, and checks contrast the right way round for the ink.
const luma = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return null; const v = parseInt(m[1], 16); return 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255); };
const boxL = luma(cues.box) ?? 255, inkL = luma(cues.ink) ?? 255;
const DARK_BOX = boxL < 128, DARK_INK = inkL < 128;
const isBox = DARK_BOX ? (v => v <= Math.max(48, boxL + 30)) : (v => v >= 232);

// ---------------------------------------------------------------- format
const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,r_frame_rate', '-of', 'json', RENDER], { encoding: 'utf8' });
if (pr.status !== 0) { console.error(pr.stderr); process.exit(2); }
const info = JSON.parse(pr.stdout);
const vs = info.streams.find(s => s.codec_type === 'video');
const [rn, rd] = vs.r_frame_rate.split('/').map(Number);
const rfps = rn / rd;
if (vs.width !== cues.width || vs.height !== cues.height) fails.push(`render is ${vs.width}x${vs.height}, plan is ${cues.width}x${cues.height}`);
else oks.push(`format ${vs.width}x${vs.height}`);
if (Math.abs(rfps - cues.fps) > 0.01) fails.push(`render is ${rfps.toFixed(3)} fps, cues are ${cues.fps} fps; frame checks would be off`);
if (!info.streams.some(s => s.codec_type === 'audio')) fails.push('render has no audio stream');
const dur = Number(info.format.duration);
if (Math.abs(dur - cues.duration) > 0.15) warns.push(`render lasts ${dur.toFixed(2)} s, plan ${cues.duration.toFixed(2)} s`);

// ---------------------------------------------------------------- decode at quarter size
const K = 4;
const w = Math.round(cues.width / K), h = Math.round(cues.height / K);
const pad = Math.round(14 / K);
const bands = cues.phrases.map(p => ({
  x0: Math.max(0, Math.floor(p.band.x0 / K) - pad * 3), x1: Math.min(w, Math.ceil(p.band.x1 / K) + pad * 3),
  y0: Math.max(0, Math.floor(p.band.y0 / K) - pad * 2), y1: Math.min(h, Math.ceil(p.band.y1 / K) + pad * 3),
  from: p.firstBox - 8, to: p.kill + 4,
}));
const counts = bands.map(() => new Map());
const means = bands.map(() => new Map());
const dark = [];
const frameSize = w * h;
let buf = Buffer.alloc(0), n = 0;
const ff = spawn('ffmpeg', ['-v', 'error', '-i', RENDER, '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-']);
ff.stdout.on('data', chunk => {
  buf = Buffer.concat([buf, chunk]);
  while (buf.length >= frameSize) {
    const fr = buf.subarray(0, frameSize);
    let sum = 0;
    for (let i = 0; i < frameSize; i += 7) sum += fr[i];
    if (sum / Math.ceil(frameSize / 7) < 8) dark.push(n);
    bands.forEach((b, bi) => {
      if (n < b.from || n > b.to) return;
      let c = 0, sum = 0;
      for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) { const v = fr[y * w + x]; sum += v; if (isBox(v)) c++; }
      counts[bi].set(n, c);
      means[bi].set(n, sum / ((b.y1 - b.y0) * (b.x1 - b.x0)));
    });
    buf = buf.subarray(frameSize);
    n++;
  }
});
await new Promise(res => ff.on('close', res));

// ---------------------------------------------------------------- checks
const at = (bi, f) => counts[bi].get(f) ?? 0;
// The quietest of the frames before f: the frame before a phrase is often the previous phrase's
// exit flash, and the frame before a word is often its neighbour's box.
const quiet = (bi, f, k = 6) => Math.min(...Array.from({ length: k }, (_, i) => at(bi, f - 1 - i)));
let verified = 0, total = 0;
cues.phrases.forEach((p, bi) => {
  const b = bands[bi];
  const area = (b.x1 - b.x0) * (b.y1 - b.y0);
  const base = quiet(bi, p.firstBox);
  // White type needs a mid or dark background: measure the band before the phrase appears.
  // Luma above ~120 puts white type under 4.5:1 contrast. A phrase on frame 0 has no frame before
  // it, so it is measured just after it leaves.
  const pre = Array.from({ length: 6 }, (_, i) => p.firstBox - 1 - i).filter(f => means[bi].has(f));
  const quietFrame = pre.length ? pre.reduce((a, f) => (at(bi, f) < at(bi, a) ? f : a)) : p.kill + 2;
  const bg = means[bi].get(quietFrame);
  if (!DARK_INK && bg > 120) warns.push(`${p.id}: background luma ${Math.round(bg)} behind "${p.text}" gives white type under 4.5:1 contrast. Move the anchor onto darker space or set style.scrim`);
  if (DARK_INK && bg < 136) warns.push(`${p.id}: background luma ${Math.round(bg)} behind "${p.text}" gives dark type under 4.5:1 contrast. Move the anchor onto lighter space`);
  if (base > area * 0.2) warns.push(`${p.id}: the background behind "${p.text}" is ${DARK_BOX ? 'near-black' : 'near-white'}; boxes cannot be verified there and the words may not read`);
  const bad = [];
  p.words.forEach(wd => {
    if (wd.f >= p.exitAt) return;
    total++;
    const A = wd.estArea / (K * K);
    // A box is a state change exactly on its cue frame (the frame before may be blank, a
    // neighbour's box, or the previous block's exit flash, so only the change is tested), then a
    // drop when it resolves into the word. Area estimates run large for narrow words like "If".
    const box = at(bi, wd.f);
    const changed = Math.abs(box - at(bi, wd.f - 1)) >= 0.15 * A;
    const after = Math.min(at(bi, wd.reveal), at(bi, wd.reveal + 1));
    if (changed && box - after >= 0.12 * A) verified++;
    else bad.push(`${wd.text}@${wd.f}`);
  });
  if (bad.length) warns.push(`${p.id}: no clear box on ${bad.join(', ')}`);
  if (p.exit === 'flash' || p.exit === 'hero') {
    const jump = at(bi, p.exitAt) - at(bi, p.exitAt - 1);
    const all = p.words.reduce((s, wd) => s + wd.estArea / (K * K), 0);
    if (jump < 0.3 * all) fails.push(`${p.id}: no exit flash at frame ${p.exitAt} (+${jump} px, expected about ${Math.round(all)})`);
  }
  const gone = at(bi, p.kill + 1);
  // A block that leaves into black (the film's fade) cannot be measured: black reads as dark boxes.
  const intoBlack = dark.includes(p.kill + 1);
  if (p.exit !== 'hero' && !intoBlack && gone > base + 0.2 * p.words.reduce((s, wd) => s + wd.estArea / (K * K), 0)) {
    const later = cues.phrases.some(q => q !== p && q.firstBox <= p.kill + 1 && q.kill >= p.kill + 1);
    if (!later) fails.push(`${p.id}: still on screen after its kill frame ${p.kill}`);
  }
});
const ratio = total ? verified / total : 1;
const line = `${verified}/${total} word boxes verified on their cue frames (${Math.round(ratio * 100)}%)`;
if (ratio < 0.85) fails.push(line); else oks.push(line);
if (dark.length) warns.push(`${dark.length} near-black frame(s), first at ${(dark[0] / cues.fps).toFixed(2)} s`);
else oks.push('no black frames');

// ---------------------------------------------------------------- sync against the voice (--voice)
// The checks above prove each box lands on its cue frame; they cannot tell if the cue matches the
// speech. With the voice alone (no music) in the captions' time, find every point where the voice
// starts after 0.15 s of silence and compare it with the nearest box: early boxes make the captions
// feel rushed, and Whisper-style word times are often early. Fix with scripts/align-words.py.
const vi = process.argv.indexOf('--voice');
if (vi > 0) {
  const vfile = path.resolve(PROJECT, process.argv[vi + 1]);
  const oi = process.argv.indexOf('--voice-offset');
  const off = oi > 0 ? Number(process.argv[oi + 1]) : 0;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(off), '-i', vfile, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) fails.push(`--voice: cannot decode ${vfile}`);
  else {
    const x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length - (r.stdout.length % 4)));
    const db = [];
    for (let i = 0; i + 160 <= x.length; i += 160) { let e = 0; for (let j = i; j < i + 160; j++) e += x[j] * x[j]; db.push(10 * Math.log10(e / 160 + 1e-12)); }
    const loud = [...db].sort((p, q) => p - q)[Math.floor(db.length * 0.9)];
    const quiet = loud - 34, on = loud - 24;               // silence and onset thresholds, from the voice's own level
    const boxes = cues.phrases.flatMap(p => p.words.map(wd => ({ text: wd.text, f: wd.f })));
    const diffs = [];
    for (let k = 15; k < db.length; k++) {
      if (db[k] <= on || db[k - 1] > on) continue;           // an onset: crossing up through the onset level...
      let silent = true;
      for (let j = k - 15; j < k - 1; j++) if (db[j] > quiet) { silent = false; break; }
      if (!silent) continue;                                // ...after 0.15 s of silence
      const fOn = (k / 100) * cues.fps;
      const near = boxes.filter(b => b.f > fOn - 0.6 * cues.fps && b.f < fOn + 0.3 * cues.fps)
        .sort((p, q) => Math.abs(p.f - fOn) - Math.abs(q.f - fOn))[0];
      if (near) diffs.push({ text: near.text, d: near.f - fOn });
    }
    // A box that pops while the speaker is silent for the next quarter second was placed before its word.
    const fps = cues.fps, mute = [];
    for (const bx of boxes) {
      let mx = -200;
      for (let k = Math.round(((bx.f + 1) / fps) * 100); k <= Math.round(((bx.f + 8) / fps) * 100) && k < db.length; k++) mx = Math.max(mx, db[k]);
      if (mx < quiet) mute.push(bx);
    }
    const muteMsg = `voice sync: ${mute.length}/${boxes.length} boxes pop while the voice is silent for the next 0.23 s${mute.length ? ` (${mute.slice(0, 8).map(v => `${v.text}@${v.f}`).join(', ')})` : ''}`;
    if (mute.length > Math.max(2, boxes.length * 0.03)) warns.push(`${muteMsg}. Those words come before the speaker says them: run scripts/align-words.py on the transcript and rebuild.`);
    else oks.push(muteMsg);
    if (diffs.length < 3) warns.push(`voice sync: only ${diffs.length} voice onsets after silence near a caption box; nothing to judge`);
    else {
      const ds = diffs.map(v => v.d).sort((p, q) => p - q);
      const med = ds[Math.floor(ds.length / 2)];
      const early = diffs.filter(v => v.d < -4), late = diffs.filter(v => v.d > 2);
      const msg = `voice sync: ${diffs.length} onsets after silence; box minus voice onset median ${med.toFixed(1)} frames (target about -1)` +
        (early.length ? `; early by >4 frames: ${early.slice(0, 6).map(v => `${v.text} ${v.d.toFixed(0)}`).join(', ')}` : '') +
        (late.length ? `; late by >2 frames: ${late.slice(0, 6).map(v => `${v.text} +${v.d.toFixed(0)}`).join(', ')}` : '');
      if (med < -3 || med > 1.5 || early.length + late.length > diffs.length * 0.2) warns.push(`${msg}. The word times are off the speech: run scripts/align-words.py on the transcript and rebuild.`);
      else oks.push(msg);
    }
  }
}

console.log(`church-text audit: ${path.relative(process.cwd(), RENDER)}`);
oks.forEach(m => console.log(`  ok    ${m}`));
warns.forEach(m => console.log(`  WARN  ${m}`));
fails.forEach(m => console.log(`  FAIL  ${m}`));
console.log(fails.length ? `${fails.length} failure(s). Fix before delivery.` : 'No failures. Now watch it: the audit cannot judge placement, faces, or reading time.');
process.exitCode = fails.length ? 1 : 0;
