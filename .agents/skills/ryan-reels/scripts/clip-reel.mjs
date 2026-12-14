#!/usr/bin/env node
// ryan-reels clip tool: a full-frame 9:16 clip (1080x1920) for the hook or the payoff, cut from the RAW recording
// (the app's video player, his phone, a result), centred on the subject, with his resting cursor / a player icon
// patched out and an optional slow-down, plus a strip to check it by eye. Learned on Short 01 v4 (2026-12-14):
// the owner wants the subject's FACE in the hook, centred; v1 cropped the left of the player and she sat 230 px off.
//
//   clip:  node clip-reel.mjs <src> <out.mp4> --at 40.88 (--len 1.31 | --dur 1.31) --w 600 --x 975 [--y 0]
//                [--speed 0.946] [--patch x,y,w,h@sx,sy]... [--feather 12] [--sharpen 0.35]
//   scan:  node clip-reel.mjs --scan <src> --at 39.2 --dur 3.4 --rect 760,0,1000,1200
//
// --w is the crop width in source px (height = w*16/9, must fit the source); --x/--y its top-left (default: centred).
// --len is the clip's length on the reel (source seconds = len x speed); --dur is source seconds.
// --patch covers a w x h box at (x, y) with the same-size box from (sx, sy) of the same frame (pick plain texture
// just above or beside it), feathered; repeatable. delogo / removelogo smear on patterned clothes: do not use them.
// --scan lists what stays put on screen over a range (a resting cursor, a play icon, a burned caption): pixels that
// are near-white in >= 90% of the frames, and the frames where a static icon appears or leaves.
// Every hook clip must play on 0.36 s past its swap (the next clip pops in over it): build that into --len.
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const die = m => { console.error(`clip-reel: ${m}`); process.exit(1); };
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const opts = k => argv.flatMap((a, i) => (a === `--${k}` ? [argv[i + 1]] : []));
const pos = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--') && argv[i - 1] !== '--scan'));
const run = (a, enc = 'utf8') => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { encoding: enc, maxBuffer: 1 << 30 }); if (r.status !== 0) die(String(r.stderr).slice(-600)); return r.stdout; };
const probe = f => { const j = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' }).stdout); return { w: j.streams[0].width, h: j.streams[0].height, dur: +j.format.duration }; };

// ------------------------------------------------------------------ scan mode
if (argv.includes('--scan')) {
  const src = argv[argv.indexOf('--scan') + 1];
  if (!src || !existsSync(src)) die('scan: give the source video after --scan');
  const at = +opt('at', 0), dur = +opt('dur', 3), [rx, ry, rw, rh] = (opt('rect') ?? '').split(',').map(Number);
  if (!rw) die('scan: --rect x,y,w,h (the area to watch, e.g. the player)');
  const sw = Math.round(rw / 2), sh = Math.round(rh / 2);   // half resolution is enough to find a cursor
  const buf = run(['-ss', String(at), '-t', String(dur), '-i', src, '-vf', `crop=${rw}:${rh}:${rx}:${ry},scale=${sw}:${sh},format=gray`, '-f', 'rawvideo', '-'], 'buffer');
  const F = sw * sh, n = Math.floor(buf.length / F);
  const cnt = new Uint16Array(F);
  for (let i = 0; i < n; i++) for (let k = 0; k < F; k++) if (buf[i * F + k] > 230) cnt[k]++;
  // connected blobs of "always white" pixels
  const seen = new Uint8Array(F), blobs = [];
  for (let k = 0; k < F; k++) {
    if (seen[k] || cnt[k] < n * 0.9) continue;
    const st = [k]; seen[k] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, c = 0;
    while (st.length) { const q = st.pop(), x = q % sw, y = (q / sw) | 0; c++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; const j = Y * sw + X; if (!seen[j] && cnt[j] >= n * 0.9) { seen[j] = 1; st.push(j); } } }
    if (c >= 6) blobs.push({ x: rx + x0 * 2, y: ry + y0 * 2, w: (x1 - x0 + 1) * 2, h: (y1 - y0 + 1) * 2, px: c });
  }
  console.log(`scan ${src} ${at.toFixed(2)}-${(at + dur).toFixed(2)} s, rect ${rx},${ry} ${rw}x${rh}: ${n} frames`);
  if (!blobs.length) console.log('  nothing stays white the whole time (no resting cursor / static icon in this range)');
  for (const b of blobs.sort((a, b) => b.px - a.px).slice(0, 8)) {
    // when is it there? per-frame white count inside its box
    const on = [];
    for (let i = 0; i < n; i++) { let m = 0; for (let y = (b.y - ry) / 2; y < (b.y - ry + b.h) / 2; y++) for (let x = (b.x - rx) / 2; x < (b.x - rx + b.w) / 2; x++) if (buf[i * F + y * sw + x] > 230) m++; on.push(m); }
    const full = Math.max(...on), first = on.findIndex(v => v >= full * 0.8), last = on.length - 1 - [...on].reverse().findIndex(v => v >= full * 0.8);
    console.log(`  static white blob at x ${b.x}-${b.x + b.w}, y ${b.y}-${b.y + b.h} (pad it ~6 px for --patch); present ${(at + first / 30).toFixed(2)}-${(at + last / 30).toFixed(2)} s`);
  }
  console.log('Patch a resting cursor with --patch x,y,w,h@sx,sy (copy plain texture from just above it); cut around a play icon instead.');
  process.exit(0);
}

// ------------------------------------------------------------------ clip mode
const [src, out] = pos;
if (!src || !out) die('usage: clip-reel.mjs <src> <out.mp4> --at <s> (--len <s> | --dur <s>) --w <px> [--x <px>] [--y <px>] [--speed <f>] [--patch x,y,w,h@sx,sy]');
if (!existsSync(src)) die(`missing ${src}`);
const S = probe(src);
const at = +opt('at', NaN), speed = +opt('speed', 1);
if (!Number.isFinite(at)) die('--at <source seconds> is required');
const dur = opt('len') ? +opt('len') * speed : +opt('dur', NaN);
if (!Number.isFinite(dur)) die('--len <reel seconds> or --dur <source seconds> is required');
const w = Math.round(+opt('w', Math.floor(S.h * 9 / 16))) & ~1, h = Math.round(w * 16 / 9) & ~1;
const x = Math.round(+opt('x', (S.w - w) / 2)), y = Math.round(+opt('y', 0));
if (h > S.h || x < 0 || y < 0 || x + w > S.w || y + h > S.h) die(`crop ${w}x${h} at ${x},${y} does not fit the ${S.w}x${S.h} source (lower --w or move --x/--y)`);
if (at + dur > S.dur + 0.01) die(`--at ${at} + ${dur.toFixed(3)} s runs past the source (${S.dur.toFixed(2)} s)`);
const feather = +opt('feather', 12), sharpen = +opt('sharpen', 0.35);
let chain = '[0:v]', n = 0;
const parts = [];
for (const p of opts('patch')) {
  const m = p.match(/^(\d+),(\d+),(\d+),(\d+)@(\d+),(\d+)$/);
  if (!m) die(`--patch ${p}: use x,y,w,h@sx,sy`);
  const [px, py, pw, ph, sx, sy] = m.slice(1).map(Number), f = feather;
  const W2 = pw + 2 * f, H2 = ph + 2 * f;
  parts.push(`${chain}split[b${n}][s${n}];[s${n}]crop=${W2}:${H2}:${sx - f}:${sy - f},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(min(min(X\\,${W2 - 1}-X)\\,min(Y\\,${H2 - 1}-Y))/${Math.max(1, f)}\\,0\\,1)'[p${n}];[b${n}][p${n}]overlay=${px - f}:${py - f}[o${n}]`);
  chain = `[o${n}]`; n++;
}
const tail = `crop=${w}:${h}:${x}:${y},scale=1080:1920:flags=lanczos${sharpen > 0 ? `,unsharp=5:5:${sharpen}` : ''},setpts=(PTS-STARTPTS)/${speed},fps=30,setsar=1[v]`;
const fc = parts.length ? `${parts.join(';')};${chain}${tail}` : `[0:v]${tail}`;
mkdirSync(dirname(resolve(out)), { recursive: true });
run(['-ss', String(at), '-t', dur.toFixed(3), '-i', src, '-an', '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '15', '-preset', 'slow', '-g', '15', '-keyint_min', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
const O = probe(out);
// first frame: never black (a player's loading frame, a cut onto black)
const fb = run(['-i', out, '-vf', 'select=eq(n\\,0),scale=32:57,format=gray', '-frames:v', '1', '-f', 'rawvideo', '-'], 'buffer');
const mean = fb.reduce((a, v) => a + v, 0) / fb.length;
const strip = out.replace(/\.mp4$/i, '') + '-strip.png';
run(['-i', out, '-vf', `fps=${(6 / Math.max(O.dur, 0.5)).toFixed(3)},scale=180:-1,drawbox=x=89:y=0:w=2:h=ih:color=yellow@0.8:t=fill,tile=6x1`, '-frames:v', '1', strip]);
console.log(`${out}: ${O.dur.toFixed(3)} s on the reel (source ${at}-${(at + dur).toFixed(3)} s${speed !== 1 ? ` at ${speed}x` : ''}), crop ${w}x${h} at ${x},${y} (${(1080 / w).toFixed(2)}x)${n ? `, ${n} patch(es)` : ''}`);
console.log(`first frame mean luma ${mean.toFixed(1)}${mean < 12 ? '  <-- BLACK: start later (a player often has a black frame where the video starts)' : ''}`);
console.log(`look at ${strip}: the subject's face on the yellow centre line in every frame, eyes in frame, no cursor / play icon / bubble / burned caption`);
