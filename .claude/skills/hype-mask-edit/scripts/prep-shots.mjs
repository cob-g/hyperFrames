#!/usr/bin/env node
// Conform raw footage into band-sized shot clips, treated looks, and cutouts.
//
//   node prep-shots.mjs <project-dir> [--shots shots.json] [--only id1,id2] [--force]
//
// shots.json (paths relative to the project):
// {
//   "width": 1080, "height": 608, "fps": 30, "out": "assets/shots",
//   "shots": [{
//     "id": "helmet-a", "src": "assets/footage/raw/clip.mp4", "in": 0.5, "dur": 0.6,
//     "speed": 1, "interpolate": false, "reverse": false, "flip": false, "freeze": false,
//     "focus": [0.5, 0.45], "zoom": 1,                 // manual framing, or:
//     "anchor": { "by": "head", "x": 0.5, "y": 0.4, "size": 0.3 },
//     "grade": "moody", "looks": ["thermal", "negative"],
//     "cutout": { "instances": "center", "fills": ["negative"], "fillFrom": ["trails"] }
//   }]
// }
// Outputs in <out>/: <id>.mp4, <id>.<look>.mp4, <id>.cut.webm, <id>.cut.<look>.webm,
// <id>.cut.<other-shot-id>.webm, and framing.json (crop and anchor per shot).
//
// anchor (macOS, Apple Vision) places the subject at the same spot and scale in
// every shot that uses the same anchor, which is what makes hard swaps read as
// transformations. by: "head" (top of the subject; helmets, faces), "height", or
// "width" (whole subject box). x/y are band fractions; size is the fraction of
// band width (head/width) or band height (height).

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeCutout, makeMatte, measureSubject, probe } from './cutout.mjs';

export const GRADES = {
  none: '',
  moody: 'eq=contrast=1.12:brightness=-0.03:saturation=0.82:gamma=0.95,colorbalance=rs=-0.04:bs=0.05:rh=0.05:gh=0.01:bh=-0.04,vignette=PI/5',
  cold: 'eq=contrast=1.1:brightness=-0.02:saturation=0.7,colorbalance=rs=-0.05:bs=0.08:bm=0.03:rh=-0.02',
  warm: 'eq=contrast=1.1:saturation=1.05,colorbalance=rs=0.02:rh=0.09:gh=0.03:bh=-0.07,vignette=PI/5',
  dusk: 'eq=contrast=1.15:brightness=-0.04:saturation=0.9,colorbalance=rs=-0.06:bs=0.06:rh=0.1:gh=0.02:bh=-0.08,vignette=PI/4',
  night: 'eq=contrast=1.18:brightness=-0.05:saturation=0.75:gamma=0.9,colorbalance=rs=-0.06:bs=0.1:bm=0.04,vignette=PI/4',
  // Lifts dark street-lamp night footage so it reads in 3-6 frame cuts, keeping the orange.
  sodium: 'eq=contrast=1.12:brightness=0.03:saturation=0.95:gamma=1.2,colorbalance=rh=0.04:bh=-0.04,vignette=PI/5',
  // Pulls bright daylight footage (sky, white helmets) down to sit with dusk plates.
  shade: 'eq=contrast=1.15:brightness=-0.07:saturation=0.8:gamma=0.85,colorbalance=rs=-0.05:bs=0.06:rh=0.03:bh=-0.02,vignette=PI/4',
};

export const LOOKS = {
  thermal: () => 'format=yuv444p,pseudocolor=preset=turbo,eq=saturation=1.15:contrast=1.05',
  fiery: () => 'format=yuv444p,pseudocolor=preset=fiery,eq=saturation=1.2',
  negative: () => 'negate,eq=saturation=0.55:contrast=1.05,colorbalance=rm=0.12:gm=0.04:bm=-0.04:rh=0.08:bh=-0.06',
  solarize: () => "format=rgb24,lutrgb=r='if(gt(val,128),2*(255-val),2*val)':g='if(gt(val,128),2*(255-val),2*val)':b='if(gt(val,140),2*(255-val),2*val)',eq=saturation=1.4",
  icy: () => "format=rgb24,curves=r='0/0 1/0.3':g='0/0.02 0.5/0.45 1/0.8':b='0/0.12 0.5/0.7 1/1',eq=contrast=1.2",
  mirror: () => 'crop=iw/2:ih:0:0,split[l][r0];[r0]hflip[r];[l][r]hstack',
  kaleido: () => 'crop=iw/2:ih/2:0:0,split[a][b0];[b0]hflip[b];[a][b]hstack,split[c][d0];[d0]vflip[d];[c][d]vstack',
  // Wrap-around levels: brightness becomes rainbow contour bands (the psychedelic "neon world").
  neon: () => "format=rgb24,geq=r='mod(r(X,Y)*5,256)':g='mod(g(X,Y)*4,256)':b='mod(b(X,Y)*6,256)',eq=saturation=1.6",
  mosaic: () => 'pixelize=w=20:h=20',
  smear: () => 'tmix=frames=6',
  // Channel split for 1-3 frame hit accents.
  rgb: () => 'rgbashift=rh=-18:rv=3:bh=18:bv=-3,eq=contrast=1.08:saturation=1.2',
  // Light trails: bright parts linger (lamps, headlights, sparks) as the shot moves.
  trail: () => 'lagfun=decay=0.93,eq=contrast=1.05',
  // Red monochrome strobe frame.
  crimson: () => "hue=s=0,eq=contrast=1.3:gamma=1.6,format=rgb24,lutrgb=r='min(255,val*1.15)':g='val*0.16':b='val*0.24'",
  zoomburst: (w, h) => `split=4[z0][z1][z2][z3];[z1]scale=${Math.round(w * 1.05)}:-2,crop=${w}:${h}[y1];[z2]scale=${Math.round(w * 1.11)}:-2,crop=${w}:${h}[y2];[z3]scale=${Math.round(w * 1.18)}:-2,crop=${w}:${h}[y3];[z0][y1][y2][y3]mix=inputs=4:weights='3 2 2 2'`,
};

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`${cmd} failed:\n${(r.stderr || '').slice(-2000)}`);
  return r.stdout;
}

const fresh = (out, ...inputs) => existsSync(out) && inputs.every(i => statSync(i).mtimeMs <= statSync(out).mtimeMs);
const enc = fps => ['-an', '-r', String(fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-g', '15', '-movflags', '+faststart'];

/** Crop rectangle (source pixels) from manual focus/zoom or a measured anchor. */
export function framing(shot, info, W, H) {
  const aspect = W / H;
  let cw = info.width, ch = Math.round(cw / aspect);
  if (ch > info.height) { ch = info.height; cw = Math.round(ch * aspect); }
  const maxW = cw;
  let px, py, note = 'focus';
  if (shot.anchor && shot.measured) {
    const a = shot.anchor, m = shot.measured;
    let size, ax, ay;
    if ((a.by || 'head') === 'head') { size = m.head.w; ax = m.head.cx; ay = m.head.top + m.head.w * 0.55; cw = size / (a.size || 0.3); }
    else if (a.by === 'width') { size = m.box.w; ax = m.box.x + m.box.w / 2; ay = m.box.y + m.box.h / 2; cw = size / (a.size || 0.5); }
    else { size = m.box.h; ax = m.box.x + m.box.w / 2; ay = m.box.y + m.box.h / 2; cw = (size / (a.size || 0.8)) * aspect; }
    note = 'anchor';
    if (cw > maxW) { note = `anchor limited: the subject is already larger than size ${a.size}, so the full frame is used`; cw = maxW; }
    ch = cw / aspect;
    px = ax - (a.x ?? 0.5) * cw; py = ay - (a.y ?? 0.45) * ch;
  } else {
    const zoom = shot.zoom || 1, [fx, fy] = shot.focus || [0.5, 0.5];
    cw /= zoom; ch /= zoom;
    px = fx * info.width - cw / 2; py = fy * info.height - ch / 2;
  }
  cw = Math.round(cw / 2) * 2; ch = Math.round(ch / 2) * 2;
  const x = Math.round(Math.min(Math.max(px, 0), info.width - cw)), y = Math.round(Math.min(Math.max(py, 0), info.height - ch));
  const shifted = Math.abs(x - px) > 2 || Math.abs(y - py) > 2;
  return { cw, ch, x, y, note: shifted ? `${note}; shifted to stay inside the frame` : note };
}

export function conform(project, shot, cfg) {
  const { width: W, height: H, fps } = cfg;
  const src = resolve(project, shot.src), info = probe(src);
  const speed = shot.speed || 1, span = shot.freeze ? 0.1 : shot.dur * speed, start = shot.in || 0;
  if (start + span > info.duration + 0.05) throw new Error(`${shot.id}: needs ${span.toFixed(2)}s from ${start}s but ${shot.src} is ${info.duration.toFixed(2)}s`);
  const crop = framing(shot, info, W, H);
  const chain = [`crop=${crop.cw}:${crop.ch}:${crop.x}:${crop.y}`, `scale=${W}:${H}:flags=lanczos`, 'setsar=1'];
  if (shot.flip) chain.push('hflip');
  if (shot.freeze) chain.push('trim=end_frame=1', `tpad=stop_mode=clone:stop_duration=${shot.dur + 0.2}`);
  else if (speed !== 1) {
    chain.push(`setpts=PTS/${speed}`);
    // Slow motion from 24-30 fps footage repeats frames and stutters; synthesize the in-betweens.
    if (shot.interpolate) chain.push(`minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`);
  }
  if (shot.reverse) chain.push('reverse');
  const grade = GRADES[shot.grade ?? 'moody'];
  if (grade == null) throw new Error(`${shot.id}: unknown grade ${shot.grade}. Known: ${Object.keys(GRADES).join(', ')}`);
  if (grade) chain.push(grade);
  chain.push(`fps=${fps}`, 'tpad=stop_mode=clone:stop_duration=0.2');
  const out = join(resolve(project, cfg.out), `${shot.id}.mp4`);
  if (cfg.force || !fresh(out, src)) {
    run('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(span + 0.1), '-i', src, '-vf', chain.join(','), '-t', String(shot.dur), ...enc(fps), out]);
  }
  return { out, crop };
}

export function look(base, name, cfg, force) {
  const make = LOOKS[name];
  if (!make) throw new Error(`Unknown look ${name}. Known: ${Object.keys(LOOKS).join(', ')}`);
  const out = base.replace(/\.mp4$/, `.${name}.mp4`);
  if (!force && fresh(out, base)) return out;
  const graph = `[0:v]${make(cfg.width, cfg.height)},scale=${cfg.width}:${cfg.height},setsar=1,format=yuv420p[o]`;
  run('ffmpeg', ['-v', 'error', '-y', '-i', base, '-filter_complex', graph, '-map', '[o]', ...enc(cfg.fps), out]);
  return out;
}

export async function cutouts(base, shot, cfg, dir) {
  const c = shot.cutout, made = [];
  const matte = base.replace(/\.mp4$/, '.cut.matte.mkv');
  if (cfg.force || !fresh(matte, base)) await makeMatte(base, matte, { mode: c.mode || 'foreground', instances: c.instances || 'all' });
  const opts = { smooth: c.smooth ?? 3, feather: c.feather ?? 0.7, choke: c.choke ?? 0 };
  const plain = base.replace(/\.mp4$/, '.cut.webm');
  if (cfg.force || !fresh(plain, matte)) encodeCutout(base, matte, plain, opts);
  made.push(plain);
  const fills = [...(c.fills || []).map(l => [l, look(base, l, cfg, cfg.force)]), ...(c.fillFrom || []).map(id => [id, join(dir, `${id}.mp4`)])];
  for (const [name, fill] of fills) {
    if (!existsSync(fill)) throw new Error(`${shot.id}: fill source ${fill} is missing; list that shot earlier in shots.json`);
    const out = base.replace(/\.mp4$/, `.cut.${name}.webm`);
    if (cfg.force || !fresh(out, matte, fill)) encodeCutout(base, matte, out, { ...opts, fill });
    made.push(out);
  }
  return made;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const project = args.find((a, i) => !a.startsWith('--') && !['--shots', '--only'].includes(args[i - 1]));
  if (!project || args.includes('--help')) { console.log('Usage: node prep-shots.mjs <project-dir> [--shots shots.json] [--only id1,id2] [--force]'); process.exit(project ? 0 : 1); }
  const shotsFile = resolve(project, opt('--shots') || 'shots.json');
  const cfg = { width: 1080, height: 608, fps: 30, out: 'assets/shots', ...JSON.parse(readFileSync(shotsFile, 'utf8')) };
  cfg.force = args.includes('--force');
  const dir = resolve(project, cfg.out);
  mkdirSync(dir, { recursive: true });
  const framingFile = join(dir, 'framing.json');
  const record = existsSync(framingFile) ? JSON.parse(readFileSync(framingFile, 'utf8')) : {};
  const only = opt('--only')?.split(',');
  for (const shot of cfg.shots) {
    if (only && !only.includes(shot.id)) continue;
    const t0 = Date.now();
    if (shot.anchor) {
      const src = resolve(project, shot.src);
      shot.measured = measureSubject(src, shot.anchor.at ?? shot.in ?? 0, { instances: shot.anchor.instances || 'center' });
      if (!shot.measured) console.warn(`${shot.id}: no subject found for anchor; using focus/zoom`);
    }
    const { out: base, crop } = conform(project, shot, cfg);
    const made = [base];
    for (const l of shot.looks || []) made.push(look(base, l, cfg, cfg.force));
    if (shot.cutout) made.push(...await cutouts(base, shot, cfg, dir));
    record[shot.id] = { src: shot.src, in: shot.in ?? 0, dur: shot.dur, crop, anchor: shot.anchor ?? null, measured: shot.measured ?? null };
    console.log(`${shot.id}: ${made.length} files, crop ${crop.cw}x${crop.ch}+${crop.x}+${crop.y} (${crop.note}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  writeFileSync(framingFile, JSON.stringify(record, null, 2) + '\n');
}
