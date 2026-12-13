#!/usr/bin/env node
// Cut the subject out of a clip and save it as a transparent VP9 WebM layer.
//
//   node cutout.mjs <clip.mp4> --out <name>.webm
//        [--mode foreground|person] [--instances all|largest|center]
//        [--matte <existing-matte-video>] [--fill <video>] [--invert]
//        [--smooth 3] [--feather 0.7] [--choke 0]
//
// macOS: the matte comes from Apple Vision (on-device, no download, no API).
// Elsewhere: supply --matte from any matting tool (white = subject).
// --fill  paints the subject shape with another clip (body-as-window, negative
//         silhouette). --invert keeps everything except the subject.
// The matte is kept next to the output as <name>.matte.mkv for reuse.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir, platform } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

export function probe(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe failed for ${file}: ${r.stderr}`);
  const j = JSON.parse(r.stdout), s = j.streams[0];
  return { width: s.width, height: s.height, fps: s.r_frame_rate, duration: Number(j.format.duration) };
}

export function visionBinary() {
  if (platform() !== 'darwin') throw new Error('Automatic mattes use Apple Vision on macOS. Elsewhere, create a matte video (white = subject) and pass --matte.');
  const source = join(here, 'vision-matte.swift');
  const hash = createHash('sha1').update(readFileSync(source)).digest('hex').slice(0, 12);
  const dir = join(tmpdir(), 'hyperframes-vision-matte', hash), bin = join(dir, 'vision-matte');
  if (!existsSync(bin)) {
    mkdirSync(dir, { recursive: true });
    console.error('Compiling the Apple Vision matte tool (first run only)...');
    const r = spawnSync('swiftc', ['-O', '-parse-as-library', source, '-o', bin], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`swiftc failed. Install Xcode Command Line Tools or pass --matte.\n${r.stderr}`);
  }
  return bin;
}

/** Run Vision on a clip and encode the matte (lossless gray FFV1). */
export function makeMatte(clip, matteOut, { mode = 'foreground', instances = 'all' } = {}) {
  const { width, height, fps } = probe(clip);
  return new Promise((ok, bad) => {
    const vision = spawn(visionBinary(), [clip, '--mode', mode, '--instances', instances], { stdio: ['ignore', 'pipe', 'inherit'] });
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${width}x${height}`, '-r', fps, '-i', '-', '-c:v', 'ffv1', matteOut], { stdio: ['pipe', 'inherit', 'inherit'] });
    vision.stdout.pipe(ff.stdin);
    vision.on('exit', code => { if (code !== 0) bad(new Error(`vision-matte exited with ${code}`)); });
    ff.on('exit', code => code === 0 ? ok(matteOut) : bad(new Error(`ffmpeg matte encode exited with ${code}`)));
  });
}

/**
 * Measure the subject in one source frame: bounding box of the whole matte and
 * of its top ("head") band, in source pixels. Used to anchor matched framing.
 */
export function measureSubject(src, t, { mode = 'foreground', instances = 'center', sample = 640 } = {}) {
  const info = probe(src);
  const scale = sample / info.width, w = sample, h = Math.round(info.height * scale / 2) * 2;
  const dir = join(tmpdir(), `hm-measure-${process.pid}-${Date.now()}`);
  mkdirSync(dir, { recursive: true });
  const still = join(dir, 'frame.mp4');
  try {
    const enc = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', src, '-frames:v', '3', '-vf', `scale=${w}:${h}`, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', still], { encoding: 'utf8' });
    if (enc.status !== 0) throw new Error(enc.stderr);
    const r = spawnSync(visionBinary(), [still, '--mode', mode, '--instances', instances], { maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`vision-matte failed: ${r.stderr}`);
    const px = r.stdout.subarray(0, w * h);
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[y * w + x] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    // Head: a head or helmet is roughly round, and on a circle the row width equals
    // twice the depth from the crown at the widest row. Scan down from the top and
    // stop there, before the shoulders. Works on shoulders and for a lone helmet.
    let headW = 0, sumX = 0, n = 0;
    for (let y = y0; y <= y1; y++) {
      const depth = y - y0 + 1;
      let a = -1, b = -1;
      for (let x = 0; x < w; x++) if (px[y * w + x] > 127) { if (a < 0) a = x; b = x; }
      if (a < 0) continue;
      const rowW = b - a + 1;
      headW = Math.max(headW, rowW); sumX += (a + b) / 2; n++;
      if (rowW <= 2 * depth) break;
    }
    const k = 1 / scale;
    return {
      frame: { width: info.width, height: info.height },
      box: { x: x0 * k, y: y0 * k, w: (x1 - x0 + 1) * k, h: (y1 - y0 + 1) * k },
      head: { cx: (n ? sumX / n : (x0 + x1) / 2) * k, top: y0 * k, w: headW * k },
      touchesBottom: y1 >= h - 2,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Build the transparent cutout from a clip and its matte. */
export function encodeCutout(input, matte, out, { fill, invert = false, smooth = 3, feather = 0.7, choke = 0 } = {}) {
  const info = probe(input);
  const m = [`[1:v]format=gray,scale=${info.width}:${info.height}`];
  if (smooth > 1) m.push(`tmix=frames=${smooth}`);
  if (choke) m.push(`lut=y='clip((val-${Math.round(choke * 2.55)})*255/(255-${Math.round(choke * 2.55)}),0,255)'`);
  if (feather > 0) m.push(`gblur=sigma=${feather}`);
  if (invert) m.push('negate');
  const colorIn = fill ? '2:v' : '0:v';
  const graph = `${m.join(',')}[m];[${colorIn}]scale=${info.width}:${info.height},setsar=1,format=yuv420p[c];[c][m]alphamerge,format=yuva420p[o]`;
  const args = ['-v', 'error', '-y', '-i', input, '-i', matte];
  if (fill) args.push('-stream_loop', '-1', '-i', fill);
  args.push('-filter_complex', graph, '-map', '[o]', '-an', '-t', String(info.duration), '-r', info.fps, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-auto-alt-ref', '0', out);
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const valueFlags = ['--out', '--mode', '--instances', '--matte', '--fill', '--smooth', '--feather', '--choke'];
  const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
  const input = args.find((a, i) => !a.startsWith('--') && !valueFlags.includes(args[i - 1]));
  if (!input || args.includes('--help') || !opt('--out')) {
    console.log('Usage: node cutout.mjs <clip> --out <name>.webm [--mode foreground|person] [--instances all|largest|center] [--matte file] [--fill clip] [--invert] [--smooth 3] [--feather 0.7] [--choke 0]');
    process.exit(input ? 0 : 1);
  }
  const out = resolve(opt('--out'));
  let matte = opt('--matte');
  try {
    if (!matte) matte = await makeMatte(input, out.replace(/\.webm$/i, '') + '.matte.mkv', { mode: opt('--mode', 'foreground'), instances: opt('--instances', 'all') });
    encodeCutout(input, matte, out, { fill: opt('--fill'), invert: args.includes('--invert'), smooth: Number(opt('--smooth', 3)), feather: Number(opt('--feather', 0.7)), choke: Number(opt('--choke', 0)) });
  } catch (e) {
    console.error(e.message);
    process.exit(platform() !== 'darwin' && !matte ? 2 : 1);
  }
  console.log(`cutout: ${out}\nmatte:  ${matte}`);
}
