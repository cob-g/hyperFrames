#!/usr/bin/env node
// An original, arranged music bed for the Proptix editing style: deterministic synthesis, no samples.
// 92 BPM in A major (A - F#m - D - E, one chord per bar), the tempo and key the reference's bed and the
// px-sfx palette share. The arrangement follows the chapters build-proptix.mjs passes in:
//   - hero: pad and keys only (an intro);
//   - navy statement chapters: pad, keys and a soft kick;
//   - lesson chapters: the full groove (pad, keys, sub, kick, shaker), with a plucked arpeggio for the
//     first two bars of each chapter (a lift);
//   - every chapter clear: the drums drop out for the pause (a breath) and an air swell leads into the
//     next chapter;
//   - the outro: drums out (breakdown) with the arpeggio;
//   - the end card: a final A add9 chord swells and rings out.
//
//   node .claude/skills/technology-tut-editing-style-v2/scripts/px-bed.mjs --demo <out.wav>   # 60 s demo arrangement
//
// renderBed() returns stereo Float32Arrays peak-normalised to -6 dBFS; the builder sets the mix level.

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SR, wav } from './px-sfx.mjs';

const TAU = Math.PI * 2;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Chords (MIDI): A, F#m, D, E, voiced close around the middle of the keyboard.
const CHORDS = [[57, 61, 64, 69], [54, 57, 61, 66], [50, 54, 57, 62], [52, 56, 59, 64]];
const ROOTS = [33, 30, 26, 28];
const ARP = [[69, 73, 76, 81], [66, 69, 73, 78], [62, 66, 69, 74], [64, 68, 71, 76]];

export function renderBed({ duration, bpm = 92, sections = [], endAt = null }) {
  const beat = 60 / bpm, bar = beat * 4;
  const n = Math.ceil((duration + 0.5) * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  const r = rng(7);
  // Section lookup: the type of chapter playing at time t, whether t is inside a clear (pause), and
  // whether t is within the first two bars of a lesson chapter (arp lift).
  const at = t => { let s = sections[0] || { start: 0, type: 'lesson' }; for (const x of sections) if (x.start <= t) s = x; return s; };
  const inPause = t => sections.some(x => x.pauseFrom != null && t >= x.pauseFrom && t < x.start);
  const lift = t => { const s = at(t); return s.type === 'lesson' && t - s.start < bar * 2; };
  const add = (i, l, rr = l) => { if (i >= 0 && i < n) { L[i] += l; R[i] += rr; } };

  // Pad: three detuned saws per chord tone through a slowly breathing low-pass; one chord per bar,
  // crossfaded so changes are seamless.
  {
    const ph = new Float64Array(CHORDS[0].length * 3);
    for (let i = 0; i < n; i++) {
      const t = i / SR, b = Math.floor(t / bar), ch = CHORDS[b % 4], frac = (t % bar) / bar;
      const nextCh = CHORDS[(b + 1) % 4];
      const xf = frac > 0.92 ? (frac - 0.92) / 0.08 : 0;
      let s = 0;
      for (let v = 0; v < ch.length; v++) {
        const f0 = mtof(ch[v] - 12) * (1 - xf) + mtof(nextCh[v] - 12) * xf;
        for (let d = 0; d < 3; d++) {
          const k = v * 3 + d; ph[k] += f0 * (1 + (d - 1) * 0.0045) / SR; ph[k] -= Math.floor(ph[k]);
          s += (2 * ph[k] - 1) * 0.08;
        }
      }
      const sec = at(t), endSwell = endAt != null && t > endAt ? Math.min(1.6, 1 + (t - endAt) * 0.25) : 1;
      const lvl = (sec.type === 'hero' ? 0.75 : sec.type === 'outro' ? 0.9 : 0.6) * endSwell;
      const wob = 0.5 + 0.5 * Math.sin(TAU * t / (bar * 2));
      const y = lp1Apply(s, 520 + 380 * wob, i) * 1.6;
      add(i, y * lvl * 0.9, y * lvl);
    }
  }

  // Keys: soft FM electric-piano stabs on beat 1 and the "and" of 2.
  {
    const hits = [];
    for (let t = 0; t < duration; t += bar) hits.push([t, 1], [t + beat * 1.5, 0.55]);
    for (const [t0, v] of hits) {
      const sec = at(t0);
      if (inPause(t0) && sec.type !== 'hero') continue;
      const ch = CHORDS[Math.floor(t0 / bar + 1e-6) % 4];
      const len = Math.floor(1.6 * SR), i0 = Math.floor(t0 * SR);
      for (let k = 0; k < ch.length; k++) {
        const f = mtof(ch[k]), pan = (k - 1.5) * 0.25;
        for (let j = 0; j < len; j++) {
          const tt = j / SR, env = Math.exp(-tt / 0.45) * Math.min(1, tt / 0.004);
          const s = Math.sin(TAU * f * tt + 1.6 * Math.exp(-tt / 0.15) * Math.sin(TAU * f * tt)) * env * 0.05 * v;
          add(i0 + j, s * (1 - pan), s * (1 + pan));
        }
      }
    }
  }

  // Sub bass and kick on beats 1 and 3; shaker on eighths (sixteenths during a lift). Drums sit out in
  // the hero, the outro and every pause.
  {
    for (let t0 = 0; t0 < duration; t0 += beat) {
      const sec = at(t0), b = Math.floor(t0 / bar + 1e-6), pos = Math.round((t0 % bar) / beat) % 4;
      const drums = !inPause(t0) && (sec.type === 'lesson' || sec.type === 'statement') && (endAt == null || t0 < endAt);
      const i0 = Math.floor(t0 * SR);
      if (drums && (pos === 0 || pos === 2)) {
        const kv = sec.type === 'statement' ? 0.5 : 0.8;
        for (let j = 0; j < Math.floor(0.35 * SR); j++) { const tt = j / SR; const s = Math.sin(TAU * (48 * tt + 30 * 0.03 * (1 - Math.exp(-tt / 0.03)))) * Math.exp(-tt / 0.11) * 0.55 * kv; add(i0 + j, s, s); }
        if (sec.type === 'lesson') {
          const f = mtof(ROOTS[b % 4] + 12);
          for (let j = 0; j < Math.floor(0.6 * SR); j++) { const tt = j / SR; const s = Math.sin(TAU * f * tt) * Math.exp(-tt / 0.3) * Math.min(1, tt / 0.01) * 0.22; add(i0 + j, s, s); }
        }
      }
      if (drums && sec.type === 'lesson') {
        const subdiv = lift(t0) ? 4 : 2;
        for (let q = 0; q < subdiv; q++) {
          const ti = Math.floor((t0 + q * beat / subdiv) * SR), acc = q % 2 ? 0.55 : 1;
          let hp = 0, prev = 0;
          for (let j = 0; j < Math.floor(0.05 * SR); j++) { const x = r() * 2 - 1; hp = 0.85 * (hp + x - prev); prev = x; const s = hp * Math.exp(-j / SR / 0.012) * 0.05 * acc; add(ti + j, s * 0.8, s); }
        }
      }
    }
  }

  // Plucked arpeggio: eighth notes up the chord, during lifts, the hero and the outro.
  {
    for (let t0 = 0; t0 < duration; t0 += beat / 2) {
      const sec = at(t0);
      const on = lift(t0) || sec.type === 'hero' || sec.type === 'outro';
      if (!on || (endAt != null && t0 >= endAt)) continue;
      const b = Math.floor(t0 / bar + 1e-6), step = Math.round((t0 % bar) / (beat / 2)) % 8;
      const f = mtof(ARP[b % 4][[0, 1, 2, 3, 2, 1, 2, 3][step]]);
      const i0 = Math.floor(t0 * SR), pan = step % 2 ? 0.3 : -0.3;
      for (let j = 0; j < Math.floor(0.5 * SR); j++) {
        const tt = j / SR, env = Math.exp(-tt / 0.16) * Math.min(1, tt / 0.002);
        const s = (Math.sin(TAU * f * tt) + 0.25 * Math.sin(TAU * 2 * f * tt) * Math.exp(-tt / 0.05)) * env * 0.045;
        add(i0 + j, s * (1 - pan), s * (1 + pan));
      }
    }
  }

  // Air swell into each chapter after a pause.
  for (const sec of sections) {
    if (sec.pauseFrom == null) continue;
    const d = Math.min(1.2, sec.start - sec.pauseFrom), i0 = Math.floor((sec.start - d) * SR);
    let y = 0;
    for (let j = 0; j < Math.floor(d * SR); j++) { const x = r() * 2 - 1; y = 0.97 * y + 0.03 * x; const s = y * Math.pow(j / (d * SR), 2.5) * 0.6; add(i0 + j, s, s * 0.9); }
  }

  // End card: an A add9 chord swells and rings out.
  if (endAt != null) {
    const i0 = Math.floor(endAt * SR), len = n - i0;
    [57, 64, 69, 71, 73, 76].forEach((m, k) => {
      const f = mtof(m), pan = (k - 2.5) * 0.15;
      for (let j = 0; j < len; j++) { const tt = j / SR; const s = Math.sin(TAU * f * tt + 0.8 * Math.sin(TAU * f * 2 * tt) * Math.exp(-tt / 0.4)) * Math.min(1, tt / 0.6) * Math.exp(-tt / 3.5) * 0.06; add(i0 + j, s * (1 - pan), s * (1 + pan)); }
    });
  }

  // Fades and peak normalisation to -6 dBFS.
  const fi = Math.floor(1.2 * SR), fo = Math.floor(3 * SR), end = Math.floor(duration * SR);
  let m = 1e-9;
  for (let i = 0; i < n; i++) {
    let g = 1;
    if (i < fi) g *= i / fi;
    if (i > end - fo) g *= Math.max(0, (end - i) / fo);
    L[i] *= g; R[i] *= g; m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  }
  for (let i = 0; i < n; i++) { L[i] *= 0.5 / m; R[i] *= 0.5 / m; }
  return { L, R };
}

// A time-varying two-pole (two cascaded one-pole) low-pass for the pad: 12 dB/oct keeps the saws warm.
let lpA = 0, lpB = 0;
function lp1Apply(x, fc, i) { if (i === 0) { lpA = 0; lpB = 0; } const a = Math.exp(-TAU * fc / SR); lpA = (1 - a) * x + a * lpA; lpB = (1 - a) * lpA + a * lpB; return lpB; }

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--demo');
  if (i < 0) { console.log('Usage: node px-bed.mjs --demo <out.wav>'); process.exit(0); }
  const out = resolve(process.argv[i + 1] || 'px-bed-demo.wav');
  const { L, R } = renderBed({
    duration: 60, endAt: 52,
    sections: [{ start: 0, type: 'hero' }, { start: 10, type: 'lesson', pauseFrom: 8.5 }, { start: 26, type: 'lesson', pauseFrom: 24 }, { start: 40, type: 'outro', pauseFrom: 38.5 }],
  });
  wav(out, L, R);
  console.log(`wrote ${out}`);
}
