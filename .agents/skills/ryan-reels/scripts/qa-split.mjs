#!/usr/bin/env node
// ryan-reels split-stage QA: the owner's rules on the plan and the build, then the render.
//
//   node .claude/skills/ryan-reels/scripts/qa-split.mjs <project>                                   (build checks)
//   node .claude/skills/ryan-reels/scripts/qa-split.mjs <project> --render renders/x-render.mp4 --out renders/x.mp4
//
// Build: the builder's warnings (camera keep-outs, caption length, beats every ~12 s, takeovers < 6.5 s, end card
// >= 2.3 s), formats once, a hook at 0 s with clips that play past each swap and never start black, the end card,
// no music, lint, and the layout check (qa-layout.mjs: every text / chip / row inside its card, nothing clipped or
// off the frame, measured in headless Chrome; --no-layout skips it). Render: remux the audio from assets/audio/mix.wav with Apple AAC (the renderer's AAC lifts the true
// peak ~1 dB), then length, size, fps, black frames, -14 LUFS +/- 0.5, true peak <= -2.0 dBTP, a non-black first
// frame, and strips to LOOK at in work/qa/: the hook (8 fps) and every transition from work/cues.json's marks.
// Lint and these checks never prove it looks right: look at every strip and watch the render.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = k => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : null; };
const P = resolve(argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--'))) ?? '.');
const errors = [], warns = [], notes = [];
const err = m => errors.push(m), wrn = m => warns.push(m), note = m => notes.push(m);
const sh = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 30, ...o });
const probe = f => { const j = JSON.parse(sh('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate:format=duration', '-of', 'json', f]).stdout || '{}'); return j; };
const planPath = join(P, 'split-plan.json');
if (!existsSync(planPath)) { console.error(`qa-split: missing ${planPath}`); process.exit(1); }
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
mkdirSync(join(P, 'work/qa'), { recursive: true });

// ------------------------------------------------------------------ build checks
const dry = sh('node', [join(HERE, 'build-split.mjs'), P, '--dry']);
if (dry.status !== 0) err(`build-split --dry failed: ${(dry.stderr || dry.stdout).trim().split('\n').pop()}`);
const wl = (dry.stdout.split('\nwarnings:\n')[1] ?? '').split('\n').map(s => s.trim()).filter(Boolean);
wl.forEach(w => (/camera .* shows (y|his)|burned|bubble/.test(w) ? err(`build: ${w}`) : wrn(`build: ${w}`)));
const beats = plan.beats ?? [];
const hook = beats.find(b => b.type === 'hook');
if (!hook) err('no hook beat: open on a full-frame hook at 0 s (the subject\'s face, centred, eyes in frame)');
else {
  for (const [i, c] of (hook.clips ?? []).entries()) {
    const f = join(P, c.src);
    if (!existsSync(f)) { err(`hook clip ${c.src} missing`); continue; }
    const pr = probe(f), v = pr.streams?.find(s => s.codec_type === 'video');
    if (v && (v.width !== 1080 || v.height !== 1920)) wrn(`hook clip ${c.src} is ${v.width}x${v.height} (cut it with clip-reel.mjs: 1080x1920)`);
    const fb = sh('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'select=eq(n\\,0),scale=32:57,format=gray', '-frames:v', '1', '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout;
    const mean = fb?.length ? fb.reduce((a, x) => a + x, 0) / fb.length : 0;
    if (mean < 12) err(`hook clip ${c.src} starts on a black frame (mean ${mean.toFixed(1)}): start it later`);
  }
  note(`hook: ${(hook.clips ?? []).length} clips; look at work/qa/strip-hook.png (face centred, eyes in frame, no cursor / play icon / bubble)`);
}
if (!beats.some(b => b.type === 'endcard')) err('no end card ("COMMENT <word>")');
const counts = {}; beats.forEach(b => { counts[b.type] = (counts[b.type] ?? 0) + 1; });
Object.entries(counts).forEach(([t, n]) => { if (n > 1 && t !== 'ring') err(`format "${t}" used ${n} times (each format once)`); });
if (plan.music) err('music in the plan: Ryan reels are voice + effects only');
if (existsSync(join(P, 'index.html'))) {
  const lint = sh('npx', ['hyperframes', 'lint'], { cwd: P });
  const m = (lint.stdout + lint.stderr).match(/(\d+) errors?(?:\(s\))?, (\d+) warnings?(?:\(s\))?/);   // "0 errors, 0 warnings" (current CLI) or "0 error(s), 0 warning(s)"
  if (m) { if (+m[1]) err(`lint: ${m[1]} error(s)`); if (+m[2]) wrn(`lint: ${m[2]} warning(s) (run npx hyperframes lint)`); note(`lint: ${m[1]} errors, ${m[2]} warnings`); }
  else wrn('lint: could not read the result');
  // what a viewer sees: every text, chip and row inside its card, nothing clipped or off the frame (headless Chrome)
  if (!process.argv.includes('--no-layout')) {
    const lay = sh('node', [join(HERE, 'qa-layout.mjs'), P]);
    const head = (lay.stdout.match(/layout check: .*/) || [])[0];
    const lines = lay.stdout.split('\n').filter(l => /^\s+(spill|clipped|offframe|overlap)/.test(l)).map(l => l.trim());
    if (!head) wrn(`layout: the check did not run (${(lay.stderr || '').trim().split('\n').pop()})`);
    else {
      lines.filter(l => !l.startsWith('overlap')).forEach(l => err(`layout: ${l} (work/qa/layout.json)`));
      lines.filter(l => l.startsWith('overlap')).forEach(l => wrn(`layout: ${l}`));
      note(head);
    }
  }
} else err('index.html missing: run build-split.mjs');

// ------------------------------------------------------------------ render checks
const rIn = opt('render'), rOut = opt('out');
if (rIn) {
  const src = join(P, rIn);
  if (!existsSync(src)) { console.error(`qa-split: missing ${src}`); process.exit(1); }
  let fin = src;
  if (rOut) {
    fin = join(P, rOut);
    const mixw = join(P, 'assets/audio/mix.wav');
    let r = sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-i', mixw, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac_at', '-b:a', '192k', '-shortest', '-movflags', '+faststart', fin]);
    if (r.status !== 0) { wrn('aac_at (Apple AAC) not available: remuxed with ffmpeg aac 256k; check the true peak'); r = sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-i', mixw, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', fin]); }
    if (r.status !== 0) err(`remux failed: ${r.stderr.slice(-300)}`);
    else note(`remuxed: ${rOut} (video copied, audio from mix.wav)`);
  }
  const pr = probe(fin), v = pr.streams?.find(s => s.codec_type === 'video'), a = pr.streams?.find(s => s.codec_type === 'audio');
  const dur = +pr.format?.duration, D = plan.duration;
  if (!v || v.width !== 1080 || v.height !== 1920) err(`render is ${v?.width}x${v?.height} (want 1080x1920)`);
  if (v && v.r_frame_rate !== '30/1') wrn(`render fps ${v.r_frame_rate}`);
  if (!a) err('render has no audio');
  if (D && Math.abs(dur - D) > 0.1) err(`render is ${dur.toFixed(2)} s, plan ${D} s`);
  const bd = sh('ffmpeg', ['-hide_banner', '-i', fin, '-vf', 'blackdetect=d=0.06:pix_th=0.06', '-an', '-f', 'null', '-']).stderr.match(/black_start:\S+ black_end:\S+/g) ?? [];
  if (bd.length) err(`black frames: ${bd.join('; ')}`); else note('blackdetect: none');
  const e = sh('ffmpeg', ['-hide_banner', '-i', fin, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
  const I = +((e.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop() ?? 'x -70').match(/-?[\d.]+/)[0];
  const TP = +((e.match(/Peak:\s+(-?[\d.]+) dBFS/g) ?? []).pop() ?? 'x 0').match(/-?[\d.]+/)[0];
  if (Math.abs(I + 14) > 0.5) err(`loudness ${I} LUFS (want -14)`);
  if (TP > -1.0) err(`true peak ${TP} dBTP (want <= -2.0; remux with --out)`); else if (TP > -2.0) wrn(`true peak ${TP} dBTP (want <= -2.0)`);
  note(`audio: ${I} LUFS, true peak ${TP} dBTP`);
  const f0 = sh('ffmpeg', ['-v', 'error', '-i', fin, '-vf', 'select=eq(n\\,0),scale=32:57,format=gray', '-frames:v', '1', '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout;
  const m0 = f0?.length ? f0.reduce((s, x) => s + x, 0) / f0.length : 0;
  if (m0 < 12) err(`the first frame is black (mean ${m0.toFixed(1)}): the hook must show on frame 1`);
  // strips to look at
  const Q = join(P, 'work/qa');
  const cues = existsSync(join(P, 'work/cues.json')) ? JSON.parse(readFileSync(join(P, 'work/cues.json'), 'utf8')) : {};
  const hookEnd = (cues.marks ?? []).find(m => /white flash/.test(m.what))?.t ?? 2.6;
  sh('ffmpeg', ['-v', 'error', '-y', '-ss', '0', '-t', String(hookEnd + 0.4), '-i', fin, '-vf', 'fps=8,scale=150:-1,tile=24x1', '-frames:v', '1', join(Q, 'strip-hook.png')]);
  let k = 0;
  for (const m of cues.marks ?? []) {
    if (m.t < 0.2) continue;
    const slug = m.what.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
    sh('ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.max(0, m.t - 0.15)), '-t', '0.6', '-i', fin, '-vf', 'scale=216:-1,tile=18x1', '-frames:v', '1', join(Q, `strip-${String(++k).padStart(2, '0')}-${slug}.png`)]);
  }
  sh('ffmpeg', ['-v', 'error', '-y', '-i', fin, '-vf', 'fps=1,scale=180:-1,tile=10x4', '-frames:v', '1', join(Q, 'sheet.png')]);
  note(`strips: work/qa/strip-hook.png + ${k} transition strips + sheet.png (1 frame/s): LOOK at every one`);
}

const out = { project: P, errors, warnings: warns, notes };
writeFileSync(join(P, 'work/qa/qa-split.json'), JSON.stringify(out, null, 1) + '\n');
for (const n of notes) console.log(`  · ${n}`);
for (const w of warns) console.log(`  ! ${w}`);
for (const e2 of errors) console.log(`  ✗ ${e2}`);
console.log(errors.length ? `qa-split: ${errors.length} error(s), ${warns.length} warning(s)` : `qa-split: no errors, ${warns.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
