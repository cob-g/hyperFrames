#!/usr/bin/env node
// Audit a render against the Proptix editing style's measurable rules.
//
//   node .claude/skills/proptix-editing-v5/scripts/px-audit.mjs <project> <render.mp4>
//
// Reads <project>/px/cues.json (written by build-proptix.mjs) for chapter times. Checks the format,
// black frames, the light page's brightness and saturation, the navy bookends, hard cuts, the rate
// of picture changes, the longest hold, loudness and true peak. The reference measured: light page
// luma 0.77-0.87 and saturation 0.03-0.05, navy luma 0.18-0.32, 2 hard cuts in 8:25, a change every
// 3.8 s, -16.2 LUFS. Prints PASS / WARN / FAIL lines; exits 1 on any FAIL.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [projectArg, renderArg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!projectArg || !renderArg || process.argv.includes('--help')) {
  console.log('Usage: node px-audit.mjs <project> <render.mp4>');
  process.exit(projectArg ? 0 : 1);
}
const project = resolve(projectArg);
const video = resolve(project, renderArg);
if (!existsSync(video)) { console.error(`missing ${video}`); process.exit(2); }
const cuesPath = join(project, 'px', 'cues.json');
if (!existsSync(cuesPath)) { console.error(`missing ${cuesPath}; build with build-proptix.mjs first`); process.exit(2); }
const cues = JSON.parse(readFileSync(cuesPath, 'utf8'));
const run = (cmd, a, enc = 'utf8') => {
  const r = spawnSync(cmd, a, { encoding: enc, maxBuffer: 1 << 30 });
  if (r.status !== 0) { console.error(`${cmd} failed: ${String(r.stderr).slice(-800)}`); process.exit(2); }
  return r;
};
const r2 = x => Math.round(x * 100) / 100;
let fails = 0;
const line = (level, what, detail) => { if (level === 'FAIL') fails++; console.log(`${level.padEnd(4)}  ${what}: ${detail}`); };

// Format and duration.
const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', video]).stdout);
const vs = probe.streams.find(s => s.codec_type === 'video');
const hasAudio = probe.streams.some(s => s.codec_type === 'audio');
const dur = Number(probe.format.duration);
const [fn, fd] = vs.r_frame_rate.split('/').map(Number);
const fps = fn / fd;
line(vs.width === 1920 && vs.height === 1080 ? 'PASS' : 'FAIL', 'format', `${vs.width}x${vs.height} at ${r2(fps)} fps`);
line(Math.abs(dur - cues.duration) <= 0.25 ? 'PASS' : 'FAIL', 'duration', `${r2(dur)} s (plan ${cues.duration} s)`);
line(hasAudio ? 'PASS' : 'FAIL', 'audio stream', hasAudio ? 'present' : 'missing');

// Black frames (the style never dips to black; navy is #04213D, luma ~0.12).
const black = [...run('ffmpeg', ['-hide_banner', '-i', video, '-vf', 'blackdetect=d=0.08:pic_th=0.97:pix_th=0.06', '-an', '-f', 'null', '-']).stderr.matchAll(/black_start:([\d.]+)/g)].map(m => r2(Number(m[1])));
line(black.length ? 'FAIL' : 'PASS', 'black frames', black.length ? `at ${black.join(', ')} s` : 'none');

// Tone per half second.
const tone = [];
let cur = null;
for (const l of run('ffmpeg', ['-hide_banner', '-i', video, '-vf', 'fps=2,signalstats,metadata=print', '-an', '-f', 'null', '-']).stderr.split('\n')) {
  const t = l.match(/pts_time:([\d.]+)/); if (t) { cur = { t: Number(t[1]) }; tone.push(cur); }
  const y = l.match(/lavfi\.signalstats\.YAVG=([\d.]+)/); if (y && cur) cur.luma = Number(y[1]) / 255;
  const s = l.match(/lavfi\.signalstats\.SATAVG=([\d.]+)/); if (s && cur) cur.sat = Number(s[1]) / 128;
}
const chapters = cues.chapters;
const spans = chapters.map((c, i) => ({ ...c, end: c.exitAt ?? (chapters[i + 1] ? chapters[i + 1].start : cues.duration) }));
const inSpan = (types) => tone.filter(p => spans.some(c => types.includes(c.type) && p.t >= c.start + 1 && p.t <= c.end - 0.3));
const mean = (a, k) => a.reduce((s, p) => s + (p[k] ?? 0), 0) / Math.max(1, a.length);
const lightPts = inSpan(['lesson']);
if (lightPts.length) {
  const L = mean(lightPts, 'luma'), S = mean(lightPts, 'sat');
  line(L >= 0.74 ? 'PASS' : 'FAIL', 'light page brightness', `luma ${r2(L)} (reference 0.77-0.87)`);
  line(S <= 0.09 ? 'PASS' : 'WARN', 'light page saturation', `${r2(S)} (reference 0.03-0.05; colour only in tiles and accents)`);
}
const darkPts = inSpan(['statement', 'outro', 'endcard']);
if (darkPts.length) {
  const L = mean(darkPts, 'luma');
  line(L <= 0.4 ? 'PASS' : 'WARN', 'navy bookends', `luma ${r2(L)} (reference 0.18-0.32)`);
}

// Hard cuts: only the switch into the navy outro (and a hero wipe) may read as a cut.
const cuts = [...run('ffmpeg', ['-hide_banner', '-i', video, '-vf', "select='gt(scene,0.3)',metadata=print", '-an', '-f', 'null', '-']).stderr.matchAll(/pts_time:([\d.]+)/g)].map(m => r2(Number(m[1])));
let switches = 0;
chapters.forEach((c, i) => { if (i && (c.type === 'lesson') !== (chapters[i - 1].type === 'lesson')) switches++; });
line(cuts.length <= switches + 2 ? 'PASS' : 'FAIL', 'hard cuts', `${cuts.length} (${cuts.join(', ') || 'none'}); ${switches} page/navy switches`);

// Rate of change on a small grey proxy.
const PW = 64, PH = 36;
const raw = run('ffmpeg', ['-v', 'error', '-i', video, '-vf', `scale=${PW}:${PH},format=gray`, '-an', '-f', 'rawvideo', '-'], 'buffer').stdout;
const frames = Math.floor(raw.length / (PW * PH));
const change = [0];
for (let f = 1; f < frames; f++) {
  let s = 0;
  for (let i = 0; i < PW * PH; i++) s += Math.abs(raw[f * PW * PH + i] - raw[(f - 1) * PW * PH + i]);
  change.push(s / (PW * PH * 255));
}
const ev = [];
for (let f = 1; f < frames - 1; f++) {
  // Navy-on-navy entrances change only ~0.002 of a frame; static frames measure exactly 0.
  if (change[f] < 0.0018 || change[f] < change[f - 1] || change[f] < change[f + 1]) continue;
  if (ev.length && f - ev[ev.length - 1] < Math.round(fps * 0.5)) continue;
  ev.push(f);
}
const evT = ev.map(f => f / fps);
const endcard = chapters.find(c => c.type === 'endcard');
const until = endcard ? endcard.start : dur;
const body = evT.filter(t => t < until);
const per = body.length ? until / body.length : Infinity;
line(per >= 1.2 && per <= 6 ? 'PASS' : 'WARN', 'change rate', `a change every ${r2(per)} s (reference 3.8 s)`);
let hold = { len: 0, at: 0 };
[0, ...body, until].forEach((t, i, a) => { if (i && t - a[i - 1] > hold.len) hold = { len: t - a[i - 1], at: a[i - 1] }; });
line(hold.len <= 12 ? 'PASS' : 'WARN', 'longest hold', `${r2(hold.len)} s from ${r2(hold.at)} s (reference holds 2-4 s after a completion)`);

// Loudness.
if (hasAudio) {
  const lo = run('ffmpeg', ['-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
  const I = Number((lo.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop()?.match(/-?[\d.]+/)[0]);
  const P = Number((lo.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop()?.match(/-?[\d.]+/)[0]);
  line(Math.abs(I + 16) <= 1.5 ? 'PASS' : 'FAIL', 'loudness', `${I} LUFS (target -16, reference -16.2)`);
  line(P <= -1 ? 'PASS' : 'FAIL', 'true peak', `${P} dBTP (ceiling -1)`);
}
console.log(fails ? `\n${fails} FAIL: fix before delivery.` : '\nNo FAIL. Now read the strips, check the frames and listen (SKILL.md gate 4).');
process.exit(fails ? 1 : 0);
