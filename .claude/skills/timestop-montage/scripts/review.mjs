// Review an encoded render: black frames, transition/impact frame strips,
// audio hit alignment against the soundtrack, and delivered loudness.
// Usage (from the project folder): node review.mjs renders/draft.mp4 (from the project folder)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd(); // run from the project folder
const file = path.resolve(process.argv[2]);
const name = path.basename(file, '.mp4');
const OUT = path.join(ROOT, 'analysis', `review-${name}`);
fs.mkdirSync(OUT, { recursive: true });
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'edit-plan.json'), 'utf8'));
const sh = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });

// 1. Stream facts.
const probe = JSON.parse(sh('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,start_time:format=duration', '-of', 'json', file]).stdout);
console.log('streams:', probe.streams.map((s) => `${s.codec_type}/${s.codec_name} ${s.width ? `${s.width}x${s.height}@${s.r_frame_rate}` : ''} start ${s.start_time} dur ${s.duration}`).join(' | '));

// 2. Black frames (expect only deliberate fades from/to black).
const bd = sh('ffmpeg', ['-hide_banner', '-i', file, '-vf', 'blackdetect=d=0.03:pix_th=0.06', '-an', '-f', 'null', '-']).stderr;
const blacks = [...bd.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
console.log('black segments:', blacks.length ? blacks.map(([a, b]) => `${a.toFixed(2)}–${b.toFixed(2)}`).join(', ') : 'none');

// 3. Frame strips around every clip seam, major impact, and freeze boundary.
const marks = [...new Set([...plan.clips.map((c) => c.start).filter((t) => t > 0),
  ...plan.clips.flatMap((c) => c.impacts.filter((i) => i.s >= 1).map((i) => i.t)),
  ...plan.clips.flatMap((c) => c.freeze || [])].map((t) => +t.toFixed(3)))].sort((a, b) => a - b);
for (const t of marks) {
  const fr = [-2, 0, 2, 6].map((d) => (t + d / 60).toFixed(4));
  const pngs = fr.map((ft, i) => { const p = path.join(OUT, `t${t.toFixed(2)}_${i}.png`); sh('ffmpeg', ['-v', 'error', '-y', '-ss', ft, '-i', file, '-frames:v', '1', '-vf', 'scale=480:-1', p]); return p; });
  sh('ffmpeg', ['-v', 'error', '-y', ...pngs.flatMap((p) => ['-i', p]), '-filter_complex', 'hstack=4', path.join(OUT, `seam-${t.toFixed(2)}.png`)]);
  pngs.forEach((p) => fs.rmSync(p));
}
console.log(`frame strips (-2, 0, +2, +6 frames) at ${marks.join(', ')} → ${path.relative(ROOT, OUT)}`);

// 4. Audio: hit map of the render vs the soundtrack.
const hm = (f, out) => { sh('node', [path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../scripts/hit-map.mjs'), f, '--out', out, '--fps', '60']); return JSON.parse(fs.readFileSync(out, 'utf8')); };
const a = hm(path.join(ROOT, 'assets/audio/soundtrack.wav'), path.join(OUT, 'hits-soundtrack.json'));
const b = hm(file, path.join(OUT, 'hits-render.json'));
const big = (h) => h.hits.filter((e) => e.kind === 'hit' || e.type === 'hit' || e.strength === 'hit');
const A = (big(a).length ? big(a) : a.hits).map((e) => e.t), Bt = (big(b).length ? big(b) : b.hits).map((e) => e.t);
const offsets = A.map((t) => { const n = Bt.reduce((m, x) => (Math.abs(x - t) < Math.abs(m - t) ? x : m), Infinity); return +((n - t) * 60).toFixed(2); });
console.log(`hits soundtrack ${A.length} / render ${Bt.length}; render offset in frames per soundtrack hit: ${offsets.join(' ')}`);

// 5. Delivered loudness (encoded AAC).
const lu = sh('ffmpeg', ['-hide_banner', '-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
console.log('render loudness:', (lu.match(/I:\s+-?[\d.]+ LUFS/g) || []).pop(), '| true peak', (lu.match(/Peak:\s+-?[\d.]+ dBFS/g) || []).pop());
fs.writeFileSync(path.join(OUT, 'review.json'), JSON.stringify({ file: path.relative(ROOT, file), streams: probe.streams, blacks, marks, offsets }, null, 1));
