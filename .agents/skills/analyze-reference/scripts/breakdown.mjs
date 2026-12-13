#!/usr/bin/env node
// Measure a reference video so its editing can be studied frame by frame.
//
//   node breakdown.mjs <url-or-file> --out <dir> [--strip-fps 15] [--fps 30]
//
// Writes into <dir>: reference.mp4 (when given a URL), strips/strip_NN.png
// (picture area, 6x8 tiles per sheet), sheets/frame_NN.png (full frame, layout),
// breakdown.json (measurements), and REFERENCE-ANALYSIS.md (measured facts plus
// the worksheet to fill in after viewing the strips).
// Measurements are signal analysis; watch the strips and listen before concluding.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { hitMap, summarize } = await import(pathToFileURL(resolve(here, '../../../../scripts/hit-map.mjs')).href);

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const input = args.find((a, i) => !a.startsWith('--') && !['--out', '--strip-fps', '--fps'].includes(args[i - 1]));
if (!input || !opt('--out') || args.includes('--help')) {
  console.log('Usage: node breakdown.mjs <url-or-file> --out <dir> [--strip-fps 15] [--fps 30]');
  process.exit(input ? 0 : 1);
}
const out = resolve(opt('--out'));
const stripFps = Number(opt('--strip-fps', 15));
mkdirSync(join(out, 'strips'), { recursive: true });
mkdirSync(join(out, 'sheets'), { recursive: true });

function run(cmd, a, extra = {}) {
  const r = spawnSync(cmd, a, { encoding: extra.encoding ?? 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`${cmd} ${a.slice(0, 3).join(' ')} failed:\n${String(r.stderr).slice(-1500)}`);
  return r;
}
const round = (x, d = 3) => Number(Number(x).toFixed(d));

let video = input;
if (/^https?:\/\//.test(input)) {
  if (spawnSync('yt-dlp', ['--version']).status !== 0) { console.error('yt-dlp is not installed. Download the video yourself and pass the file path.'); process.exit(2); }
  run('yt-dlp', ['-q', '-o', join(out, 'reference.%(ext)s'), '--write-info-json', '--merge-output-format', 'mp4', input]);
  video = join(out, readdirSync(out).find(f => /^reference\.(mp4|mkv|webm)$/.test(f)));
} else if (!existsSync(input)) { console.error(`Missing ${input}`); process.exit(2); }
else if (resolve(dirname(input)) !== out) { copyFileSync(input, join(out, 'reference' + (input.match(/\.\w+$/)?.[0] ?? '.mp4'))); }

const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', video]).stdout);
const vs = probe.streams.find(s => s.codec_type === 'video');
const [num, den] = vs.r_frame_rate.split('/').map(Number);
const fps = Number(opt('--fps', num / den));
const duration = Number(probe.format.duration);
const hasAudio = probe.streams.some(s => s.codec_type === 'audio');

// Picture area: the most common crop (letterboxed 16:9 inside 9:16, etc.).
const crops = {};
for (const m of run('ffmpeg', ['-hide_banner', '-i', video, '-vf', 'cropdetect=limit=24:round=2:reset=0', '-an', '-f', 'null', '-']).stderr.matchAll(/crop=(\d+:\d+:\d+:\d+)/g)) crops[m[1]] = (crops[m[1]] || 0) + 1;
const crop = Object.entries(crops).sort((a, b) => b[1] - a[1])[0]?.[0] ?? `${vs.width}:${vs.height}:0:0`;
const [cw, ch, cx, cy] = crop.split(':').map(Number);

// Per-frame visual change on a tiny grayscale proxy of the picture area.
const PW = 64, PH = Math.max(8, Math.round(64 * ch / cw));
const raw = run('ffmpeg', ['-v', 'error', '-i', video, '-vf', `crop=${crop},scale=${PW}:${PH},format=gray`, '-an', '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout;
const frames = Math.floor(raw.length / (PW * PH));
const change = [0];
for (let f = 1; f < frames; f++) {
  let s = 0;
  for (let i = 0; i < PW * PH; i++) s += Math.abs(raw[f * PW * PH + i] - raw[(f - 1) * PW * PH + i]);
  change.push(s / (PW * PH * 255));
}
const mean = change.reduce((a, b) => a + b, 0) / change.length;
const sd = Math.sqrt(change.reduce((a, b) => a + (b - mean) ** 2, 0) / change.length);
const events = [];
for (let f = 1; f < frames - 1; f++) {
  if (change[f] < mean + 1.2 * sd || change[f] < change[f - 1] || change[f] < change[f + 1]) continue;
  if (events.length && f - events.at(-1).frame < 4) { if (change[f] > events.at(-1).change) events[events.length - 1] = { frame: f, t: round(f / fps), change: round(change[f], 3) }; continue; }
  events.push({ frame: f, t: round(f / fps), change: round(change[f], 3) });
}
const hardCuts = [];
for (const m of run('ffmpeg', ['-hide_banner', '-i', video, '-vf', `crop=${crop},select='gt(scene,0.3)',metadata=print`, '-an', '-f', 'null', '-']).stderr.matchAll(/pts_time:([\d.]+)/g)) hardCuts.push(round(Number(m[1])));

// Brightness and saturation per second (is the base dark? do treated inserts spike?).
const tone = [];
const stats = run('ffmpeg', ['-hide_banner', '-i', video, '-vf', `crop=${crop},fps=2,signalstats,metadata=print`, '-an', '-f', 'null', '-']).stderr;
let cur = null;
for (const line of stats.split('\n')) {
  const t = line.match(/pts_time:([\d.]+)/); if (t) { cur = { t: round(Number(t[1]), 2) }; tone.push(cur); }
  const y = line.match(/lavfi\.signalstats\.YAVG=([\d.]+)/); if (y && cur) cur.luma = round(Number(y[1]) / 255, 2);
  const s = line.match(/lavfi\.signalstats\.SATAVG=([\d.]+)/); if (s && cur) cur.sat = round(Number(s[1]) / 128, 2);
}

// Strips of the picture area and full-frame sheets.
const perSheet = 48;
run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `crop=${crop},fps=${stripFps},scale=320:-2,tile=6x8:padding=4:color=white`, '-an', join(out, 'strips', 'strip_%02d.png')]);
run('ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', 'fps=2,scale=240:-2,tile=8x2:padding=4:color=white', '-an', join(out, 'sheets', 'frame_%02d.png')]);
const strips = readdirSync(join(out, 'strips')).filter(f => f.endsWith('.png')).sort().map((file, k) => ({ file: `strips/${file}`, from: round(k * perSheet / stripFps, 2), to: round(Math.min(duration, (k + 1) * perSheet / stripFps), 2), tileSeconds: round(1 / stripFps, 4) }));

let audio = null, alignment = [];
if (hasAudio) {
  audio = hitMap(video, { fps });
  for (const h of audio.hits.filter(x => x.kind === 'hit')) {
    const f0 = Math.round(h.t * fps);
    let best = null;
    for (let f = Math.max(1, f0 - 3); f <= Math.min(frames - 1, f0 + 3); f++) if (!best || change[f] > change[best]) best = f;
    alignment.push({ hit: h.t, visualFrame: best, offsetFrames: best - f0, change: round(change[best], 3), matched: change[best] >= mean + 0.8 * sd });
  }
}

const info = existsSync(join(out, 'reference.info.json')) ? JSON.parse(readFileSync(join(out, 'reference.info.json'), 'utf8')) : null;
const result = {
  source: /^https?:/.test(input) ? input : basename(input),
  creator: info ? { uploader: info.uploader ?? null, channel: info.channel ?? null, description: info.description ?? null } : null,
  duration: round(duration), fps, width: vs.width, height: vs.height,
  pictureArea: { width: cw, height: ch, x: cx, y: cy, aspect: round(cw / ch, 3), letterboxed: cw !== vs.width || ch !== vs.height },
  hardCuts, visualEvents: events,
  pace: { events: events.length, secondsPerEvent: events.length ? round(duration / events.length, 2) : null },
  tone, audio, hitAlignment: alignment, strips,
};
writeFileSync(join(out, 'breakdown.json'), JSON.stringify(result, null, 2) + '\n');

const matched = alignment.filter(a => a.matched).length;
const md = `# Reference analysis

Source: ${result.source}${result.creator?.uploader ? ` (${result.creator.uploader})` : ''}
Measured by analyze-reference/scripts/breakdown.mjs. Fill the worksheet after viewing every strip.

## Measured facts

- ${result.duration}s, ${fps} fps, ${vs.width}x${vs.height}; picture area ${cw}x${ch} at y=${cy}${result.pictureArea.letterboxed ? ' (letterboxed)' : ''}.
- Hard cuts (scene score > 0.3): ${hardCuts.length ? hardCuts.join(', ') : 'none'}.
- Visual change events: ${events.length} (about ${result.pace.secondsPerEvent}s each): ${events.map(e => e.t).join(', ')}.
- Average luma ${round(tone.reduce((a, b) => a + (b.luma ?? 0), 0) / Math.max(1, tone.length), 2)}, saturation ${round(tone.reduce((a, b) => a + (b.sat ?? 0), 0) / Math.max(1, tone.length), 2)} (0-1 scales).
${audio ? `- Audio:\n\n\`\`\`text\n${summarize(audio)}\n\`\`\`\n\n- Hits with a visual change within 3 frames: ${matched}/${alignment.length}.` : '- No audio stream.'}

Strips: ${strips.map(s => `[${s.from}-${s.to}s](${s.file})`).join(', ')}. Each tile is ${round(1 / stripFps, 3)}s.

## Timeline

| Time | Picture (frame, subject, layers, mask shape, look) | Sound (hit, tick, silence) |
| --- | --- | --- |
|  |  |  |

## Why it works

Answer each from the strips, citing timestamps (see analyze-reference/references/worksheet.md):
1. How does it change state (cuts, masks, matched frames, object wipes)?
2. What stays anchored (subject position, scale, framing)?
3. How many layers are stacked, and what order?
4. Which shape family do the masks share? How often does a move repeat?
5. How do base grade and treated inserts differ?
6. How tightly do picture changes follow the sound? What is the phrase?
7. Where are the builds, silences, and slams?
8. Where does it breathe (holds)?
9. Format choices (letterbox, safe areas, text or none)?
10. How does it end (loop, button, cut to black)?

## Transferable rules

## Limits

Signal measurements only. Note what was watched in real time and what was listened to.
`;
writeFileSync(join(out, 'REFERENCE-ANALYSIS.md'), md);
console.log(`Wrote ${join(out, 'breakdown.json')} and REFERENCE-ANALYSIS.md\n${events.length} visual events, ${hardCuts.length} hard cuts, picture ${cw}x${ch}${audio ? `\n${summarize(audio)}\nhits matched by a visual change: ${matched}/${alignment.length}` : ''}`);
