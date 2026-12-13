#!/usr/bin/env node
// 16th-note grid accents for fast-paced music edits.
// Splits the track into three bands (kick 20-150 Hz, snare/clap 150-2000 Hz,
// hat 5-11 kHz), scores the onset strength of each band at every 16th-note slot
// of the hit map's phrase (phrase period / 32), and writes a dense accent map:
// the hit map's hits and ticks plus every grid slot whose strongest band scores
// at least --min (0-9) as an extra tick. validate-hit-sync accepts it with --hits.
//
// Usage:
//   node scripts/grid-accents.mjs <audio> --hits assets/hits.json --out assets/hits-dense.json [--min 5]
//
// The grid assumes the track is quantised (programmed drums at a steady tempo).
// Read the printed table against the music before trusting a slot.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeMono, fft } from './hit-map.mjs';

const SR = 22050, WIN = 1024, HOP = 128;
export const BANDS = { kick: [20, 150], snare: [150, 2000], hat: [5000, 11000] };

/** Per-band positive spectral flux, one value per hop. */
function bandFlux(samples) {
  const hann = Float64Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)));
  const frames = Math.max(0, Math.floor((samples.length - WIN) / HOP));
  const flux = {};
  for (const b in BANDS) flux[b] = new Float64Array(frames);
  let prev = null;
  for (let f = 0; f < frames; f++) {
    const re = new Float64Array(WIN), im = new Float64Array(WIN);
    for (let i = 0; i < WIN; i++) re[i] = samples[f * HOP + i] * hann[i];
    fft(re, im);
    const mag = new Float64Array(WIN / 2);
    for (let k = 0; k < WIN / 2; k++) mag[k] = Math.log1p(100 * Math.hypot(re[k], im[k]));
    for (const [b, [lo, hi]] of Object.entries(BANDS)) {
      const k0 = Math.floor(lo * WIN / SR), k1 = Math.ceil(hi * WIN / SR);
      let sum = 0;
      if (prev) for (let k = k0; k < k1; k++) sum += Math.max(0, mag[k] - prev[k]);
      flux[b][f] = sum / (k1 - k0);
    }
    prev = mag;
  }
  return { flux, frames };
}

/** Score every 16th slot of the map's phrase and merge strong slots into the accents. */
export function gridAccents(file, map, { min = 5 } = {}) {
  if (!map.phrase) throw new Error('The hit map found no phrase, so there is no grid to score. Plan this track on its hits and ticks.');
  const samples = decodeMono(file, SR), dur = samples.length / SR, fps = map.fps || 30;
  const { flux, frames } = bandFlux(samples);
  const norm = {};
  for (const b in BANDS) { const s = [...flux[b]].sort((x, y) => x - y); norm[b] = s[Math.floor(s.length * 0.995)] || 1; }
  const anchor = map.phrase.anchor, slot = map.phrase.period / 32, reach = Math.round(0.035 * SR / HOP);
  const rows = [];
  for (let k = 0; anchor + k * slot < dur - 0.02; k++) {
    const grid = anchor + k * slot, c = Math.round(grid * SR / HOP);
    const row = { k, grid: +grid.toFixed(3) };
    let best = -1, bestFrame = c;
    for (const b in BANDS) {
      let m = 0, mf = c;
      for (let f = Math.max(1, c - reach); f <= Math.min(frames - 1, c + reach); f++) if (flux[b][f] > m) { m = flux[b][f]; mf = f; }
      row[b] = Math.min(9, Math.round(9 * m / norm[b]));
      if (row[b] > best) { best = row[b]; bestFrame = mf; }
    }
    row.t = +((bestFrame * HOP + WIN / 2) / SR).toFixed(3);
    row.strength = best;
    rows.push(row);
  }
  const frame = t => Math.round(t * fps);
  const hits = map.hits.map(h => ({ ...h }));
  for (const r of rows) {
    if (r.strength < min || hits.some(h => Math.abs(frame(h.t) - frame(r.t)) <= 1)) continue;
    const band = Object.keys(BANDS).reduce((a, b) => r[b] > r[a] ? b : a);
    hits.push({ t: r.t, frame: frame(r.t), kind: 'tick', strength: +(r.strength / 9).toFixed(2), band, slot: r.k, source: 'grid' });
  }
  hits.sort((a, b) => a.t - b.t);
  return {
    ...map,
    note: `hit map plus 16th-grid band accents (strength >= ${min}/9) as ticks`,
    grid: { anchor, slot: +slot.toFixed(6), bpm: +(60 / (slot * 4)).toFixed(2), min, rows },
    hits,
  };
}

/** One line per slot: kick, snare, hat as # (6+), + (3-5), . (1-2). */
export function gridTable(dense) {
  const mark = n => n >= 6 ? '#' : n >= 3 ? '+' : n >= 1 ? '.' : ' ';
  return dense.grid.rows.map(r => `${String(r.k).padStart(3)} ${r.grid.toFixed(3).padStart(7)}  ${mark(r.kick)}${mark(r.snare)}${mark(r.hat)}${r.k % 32 === 0 ? '  phrase' : r.k % 4 === 0 ? '  -' : ''}`).join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const input = args.find((a, i) => !a.startsWith('--') && !['--hits', '--out', '--min'].includes(args[i - 1]));
  if (!input || !opt('--hits') || args.includes('--help')) {
    console.log('Usage: node scripts/grid-accents.mjs <audio> --hits assets/hits.json --out assets/hits-dense.json [--min 5] [--table]');
    process.exit(input ? 0 : 1);
  }
  for (const f of [input, opt('--hits')]) if (!existsSync(f)) { console.error(`Missing input: ${f}`); process.exit(2); }
  const dense = gridAccents(input, JSON.parse(readFileSync(opt('--hits'), 'utf8')), { min: Number(opt('--min') ?? 5) });
  if (opt('--out')) writeFileSync(opt('--out'), JSON.stringify(dense, null, 2) + '\n');
  if (args.includes('--table')) console.log('slot      t  KSH\n' + gridTable(dense));
  const added = dense.hits.filter(h => h.source === 'grid').length;
  console.log(`grid: ${dense.grid.rows.length} slots of ${dense.grid.slot}s (${dense.grid.bpm} BPM); ${dense.hits.length - added} accents + ${added} grid accents${opt('--out') ? `; wrote ${opt('--out')}` : ''}`);
}
