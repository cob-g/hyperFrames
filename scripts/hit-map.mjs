#!/usr/bin/env node
// Audio hit map: finds the transients an edit should land on (hits and ticks),
// digital silences, quiet build sections, and the repeating hit phrase.
//
// Usage:
//   node scripts/hit-map.mjs <audio-or-video> [--out hits.json] [--fps 30]
//        [--min-gap 0.1] [--sensitivity 1] [--all] [--json]
//
// hit = loud accent the picture should change on; tick = audible smaller accent
// (count-ins, rolls); texture = spectral change without a level rise (--all only).
//
// Signal analysis only: it does not replace listening to the track.

import { spawnSync } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 22050;
const WIN = 1024;
const HOP = 256;

export function decodeMono(file, sr = SR) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(sr), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`ffmpeg could not decode audio from ${file}: ${r.stderr}`);
  const buf = r.stdout;
  return new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
}

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

const db = x => 20 * Math.log10(Math.max(x, 1e-9));
const median = arr => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const round = (x, d = 3) => Number(x.toFixed(d));

/** Spectral-flux onset envelope plus a frame RMS envelope (dBFS). */
function envelopes(samples) {
  const frames = Math.max(0, Math.floor((samples.length - WIN) / HOP) + 1);
  const hann = Float64Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)));
  const flux = new Float64Array(frames), rms = new Float64Array(frames);
  let prev = new Float64Array(WIN / 2);
  const re = new Float64Array(WIN), im = new Float64Array(WIN);
  for (let f = 0; f < frames; f++) {
    let sq = 0;
    for (let i = 0; i < WIN; i++) { const s = samples[f * HOP + i]; sq += s * s; re[i] = s * hann[i]; im[i] = 0; }
    rms[f] = db(Math.sqrt(sq / WIN));
    fft(re, im);
    const mag = new Float64Array(WIN / 2);
    let sum = 0;
    for (let k = 1; k < WIN / 2; k++) {
      mag[k] = Math.log1p(100 * Math.hypot(re[k], im[k]));
      const d = mag[k] - prev[k];
      if (d > 0) sum += d;
    }
    flux[f] = sum; prev = mag;
  }
  const peak = Math.max(...flux, 1e-9);
  for (let f = 0; f < frames; f++) flux[f] /= peak;
  return { flux, rms, frames };
}

/** Move an onset to the first sample block where energy crosses half of the local peak. */
function refine(samples, t) {
  const blk = 32, from = Math.max(0, Math.floor((t - 0.04) * SR)), to = Math.min(samples.length - blk, Math.floor((t + 0.05) * SR));
  const e = [];
  for (let i = from; i < to; i += blk) { let s = 0; for (let j = 0; j < 128 && i + j < samples.length; j++) s += samples[i + j] ** 2; e.push([i, s]); }
  if (!e.length) return t;
  const peakE = Math.max(...e.map(x => x[1]));
  const floor = Math.min(...e.slice(0, Math.max(1, Math.floor(e.length / 3))).map(x => x[1]));
  const target = floor + (peakE - floor) * 0.25;
  const hit = e.find(x => x[1] >= target);
  return hit ? hit[0] / SR : t;
}

function findPeriods(times, minP = 0.25, maxP = 8) {
  if (times.length < 3) return [];
  const sigma = 0.02, scores = [];
  for (let p = minP; p <= maxP; p += 0.005) {
    let s = 0;
    for (let i = 0; i < times.length; i++) for (let j = i + 1; j < times.length; j++) {
      const d = times[j] - times[i] - p;
      if (d > 0.1) break;
      s += Math.exp(-(d * d) / (2 * sigma * sigma));
    }
    scores.push([p, s / (times.length - 1)]);
  }
  const peaks = [];
  for (let i = 1; i < scores.length - 1; i++) if (scores[i][1] > scores[i - 1][1] && scores[i][1] >= scores[i + 1][1] && scores[i][1] > 0.25) peaks.push(scores[i]);
  peaks.sort((a, b) => b[1] - a[1]);
  const kept = [];
  for (const [p, s] of peaks) if (!kept.some(k => Math.abs(k.seconds - p) < 0.06)) kept.push({ seconds: round(p), support: round(s, 2) });
  return kept.slice(0, 5);
}

function phraseOf(times, period) {
  const tol = 0.045;
  const has = t => times.some(x => Math.abs(x - t) < tol);
  const anchor = times.find(t => has(t + period));
  if (anchor == null) return null;
  const offsets = [];
  for (const t of times) {
    if (t < anchor - tol) continue;
    const off = ((t - anchor) % period + period) % period;
    const o = off > period - tol ? 0 : off;
    const c = offsets.find(x => Math.abs(x.offset - o) < tol);
    if (c) { c.count++; c.sum += o; } else offsets.push({ offset: o, count: 1, sum: o });
  }
  const steady = offsets.filter(o => o.count >= 2).map(o => round(o.sum / o.count)).sort((a, b) => a - b);
  const starts = [];
  for (let s = anchor; s <= times.at(-1) + tol; s += period) if (has(s)) starts.push(round(s));
  return { period: round(period), anchor: round(anchor), offsets: steady, starts };
}

export function hitMap(file, { fps = 30, minGap = 0.1, sensitivity = 1, all = false } = {}) {
  const samples = decodeMono(file);
  const duration = samples.length / SR;
  const { flux, rms, frames } = envelopes(samples);
  const sec = f => (f * HOP + WIN / 2) / SR;
  const half = Math.round(0.25 * SR / HOP), gap = Math.max(1, Math.round(minGap * SR / HOP));
  const delta = 0.06 / sensitivity, floorAbs = 0.08 / sensitivity;
  const onsets = [];
  for (let f = 1; f < frames - 1; f++) {
    const lo = Math.max(0, f - half), hi = Math.min(frames, f + half + 1);
    const thr = median(flux.subarray(lo, hi)) + delta;
    if (flux[f] < thr || flux[f] < floorAbs) continue;
    let isPeak = true;
    for (let g = Math.max(0, f - gap); g <= Math.min(frames - 1, f + gap); g++) if (flux[g] > flux[f]) { isPeak = false; break; }
    if (isPeak && (!onsets.length || f - onsets.at(-1) >= gap)) onsets.push(f);
  }
  const maxDb = Math.max(...rms);
  const at = (t0, t1, fn) => { const a = Math.max(0, Math.floor((t0 * SR - WIN / 2) / HOP)), b = Math.min(frames - 1, Math.ceil((t1 * SR - WIN / 2) / HOP)); const v = []; for (let f = a; f <= b; f++) v.push(rms[f]); return v.length ? fn(v) : -120; };
  const hits = onsets.map(f => {
    const t = refine(samples, sec(f));
    const peakDb = at(t, t + 0.08, v => Math.max(...v));
    const beforeDb = at(t - 0.07, t - 0.015, v => v.reduce((a, b) => a + b, 0) / v.length);
    const rise = peakDb - beforeDb;
    const kind = peakDb >= maxDb - 9 && rise >= 6 ? 'hit' : rise >= 2 ? 'tick' : 'texture';
    return { t: round(t), frame: Math.round(t * fps), kind, strength: round(flux[f], 2), peakDb: round(peakDb, 1), riseDb: round(Math.min(rise, 60), 1) };
  }).filter(h => all || h.kind !== 'texture');
  const silences = [];
  let s0 = null;
  for (let f = 0; f <= frames; f++) {
    const quiet = f < frames && rms[f] < -50;
    if (quiet && s0 == null) s0 = f;
    if (!quiet && s0 != null) { const a = sec(s0), b = sec(f - 1); if (b - a >= 0.06) silences.push({ start: round(a), end: round(b) }); s0 = null; }
  }
  const smooth = Array.from(rms, (_, f) => { const a = Math.max(0, f - 13), b = Math.min(frames, f + 14); let m = -200; for (let g = a; g < b; g++) m = Math.max(m, rms[g]); return m; });
  const quietLimit = median(smooth) - 8;
  const quietSections = [];
  let q0 = null;
  for (let f = 0; f <= frames; f++) {
    const quiet = f < frames && smooth[f] < quietLimit && rms[f] > -50;
    if (quiet && q0 == null) q0 = f;
    if (!quiet && q0 != null) { const a = sec(q0), b = sec(f - 1); if (b - a >= 0.5) quietSections.push({ start: round(a), end: round(b), level: round(at(a, b, v => v.reduce((x, y) => x + y, 0) / v.length), 1) }); q0 = null; }
  }
  const hitTimes = hits.filter(h => h.kind === 'hit').map(h => h.t);
  const periods = findPeriods(hitTimes);
  let phrase = null;
  for (const c of periods) {
    const p = phraseOf(hitTimes, c.seconds);
    if (p && p.offsets.length >= 2) { phrase = p; break; }
  }
  return {
    source: basename(file), duration: round(duration), fps,
    analysis: { sampleRate: SR, window: WIN, hop: HOP, minGap, sensitivity, note: 'Signal analysis only; confirm by listening.' },
    loudestFrameDb: round(maxDb, 1),
    hits, silences, quietSections, periods, phrase,
  };
}

export function summarize(map) {
  const lines = [`${map.source}: ${map.duration}s, ${map.hits.filter(h => h.kind === 'hit').length} hits, ${map.hits.filter(h => h.kind === 'tick').length} ticks`];
  const width = 72, row = Array(width).fill('.');
  for (const s of map.silences) for (let i = Math.floor(s.start / map.duration * width); i <= Math.min(width - 1, Math.floor(s.end / map.duration * width)); i++) row[i] = ' ';
  for (const h of map.hits) { const i = Math.min(width - 1, Math.floor(h.t / map.duration * width)); row[i] = h.kind === 'hit' ? '|' : (row[i] === '|' ? '|' : "'"); }
  lines.push(`[${row.join('')}]  | hit  ' tick  (blank) silence`);
  lines.push('hits:  ' + map.hits.filter(h => h.kind === 'hit').map(h => h.t.toFixed(2)).join(' '));
  if (map.silences.length) lines.push('silence: ' + map.silences.map(s => `${s.start}-${s.end}`).join(', '));
  if (map.quietSections.length) lines.push('quiet build: ' + map.quietSections.map(s => `${s.start}-${s.end} (${s.level} dB)`).join(', '));
  if (map.periods.length) lines.push('periods: ' + map.periods.map(p => `${p.seconds}s (${p.support})`).join(', '));
  if (map.phrase) lines.push(`phrase: every ${map.phrase.period}s from ${map.phrase.anchor}s, hit offsets [${map.phrase.offsets.join(', ')}], starts ${map.phrase.starts.join(', ')}`);
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const input = args.find((a, i) => !a.startsWith('--') && !['--out', '--fps', '--min-gap', '--sensitivity'].includes(args[i - 1]));
  if (!input || args.includes('--help')) {
    console.log('Usage: node scripts/hit-map.mjs <audio-or-video> [--out hits.json] [--fps 30] [--min-gap 0.1] [--sensitivity 1] [--all] [--json]');
    process.exit(input ? 0 : 1);
  }
  if (!existsSync(input)) { console.error(`Missing input: ${input}`); process.exit(2); }
  const map = hitMap(input, { fps: Number(opt('--fps') ?? 30), minGap: Number(opt('--min-gap') ?? 0.1), sensitivity: Number(opt('--sensitivity') ?? 1), all: args.includes('--all') });
  const out = opt('--out');
  if (out) writeFileSync(out, JSON.stringify(map, null, 2) + '\n');
  console.log(args.includes('--json') ? JSON.stringify(map, null, 2) : summarize(map) + (out ? `\nwrote ${out}` : ''));
}
