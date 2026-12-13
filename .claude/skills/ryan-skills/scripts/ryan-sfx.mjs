#!/usr/bin/env node
// Ryan-skills sound palette: one small, deterministic sound per animated element (no samples, no licences),
// pure Node, 48 kHz. build-ryan.mjs imports renderStem() and places one cue per animation contact:
//   whoosh   a card / takeover enters            out     it leaves (softer, falling)
//   swipe    a hook clip swaps                    slam    the name title lands (sub hit + air burst)
//   pop      a chip, pill or badge appears (pitch climbs a pentatonic scale across a beat)
//   tick     one step of an animated counter (the ladder climbs; build-ryan spaces them like the ease-out)
//   chime    a counter lands on its final number  cash    a money payoff (bright bell cluster + coin shimmer)
//   fill     a progress bar fills (a rising glide; `i` = fill length in tenths of a second)
//   draw     a line or arrow draws                land    an overlay card settles (soft thump + bell)
//   deny     a red X stamps                        check   a green check / a row is done
//   morph    the facecam bubble grows or changes shape
// Each sound has a `hit` (seconds from its start to its transient); a cue puts the hit on the visual contact.
// Sounds are peak-normalised; KINDS sets the level of each cue (voice-first: effects sit well under speech).
//
//   node .claude/skills/ryan-skills/scripts/ryan-sfx.mjs --palette <dir>   # write every sound as WAV to audition

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const SR = 48000;
let REFB = null;   // reference bubble files (useReferenceBubbles)
export function useReferenceBubbles(paths) { REFB = paths?.length ? paths : null; }
const TAU = Math.PI * 2;
const N = s => Math.max(1, Math.round(s * SR));

function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function noise(n, seed) { const r = rng(seed); const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = r() * 2 - 1; return x; }
// RBJ biquad; `fc` may be a function of the sample index (re-tuned every 32 samples) for sweeps.
function biquad(x, type, fc, q = 0.707) {
  const y = new Float32Array(x.length);
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const set = f => {
    const w = TAU * Math.min(Math.max(f, 20), SR * 0.45) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let B0, B1, B2;
    if (type === 'lp') { B0 = (1 - c) / 2; B1 = 1 - c; B2 = (1 - c) / 2; }
    else if (type === 'hp') { B0 = (1 + c) / 2; B1 = -(1 + c); B2 = (1 + c) / 2; }
    else { B0 = al; B1 = 0; B2 = -al; }
    const A0 = 1 + al; b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = -2 * c / A0; a2 = (1 - al) / A0;
  };
  const dyn = typeof fc === 'function';
  if (!dyn) set(fc);
  for (let i = 0; i < x.length; i++) {
    if (dyn && i % 32 === 0) set(fc(i));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
const bp2 = (x, fc, q) => biquad(biquad(x, 'bp', fc, q), 'bp', fc, q);
function tone(d, f, a, phase = 0) {
  const n = N(d), y = new Float32Array(n);
  let p = phase;
  for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * f(t) / SR; y[i] = Math.sin(p) * a(t); }
  return y;
}
const ad = (atk, tau) => t => (t < atk ? t / atk : Math.exp(-(t - atk) / tau));
function mix(n, ...parts) { const y = new Float32Array(n); for (const [x, g = 1, off = 0] of parts) { const o = N(off) - 1 + (off ? 1 : 0); for (let i = 0; i < x.length && i + o < n; i++) y[i + o] += x[i] * g; } return y; }
function scale(x, f) { for (let i = 0; i < x.length; i++) x[i] *= f(i / SR); return x; }
function room(x, wet = 0.2, size = 1, tail = 0.6) {
  const n = x.length + N(tail);
  const L = new Float32Array(n), R = new Float32Array(n);
  const combs = [1116, 1188, 1277, 1356].map(d => Math.round(d * size * SR / 44100));
  const run = spread => {
    const out = new Float32Array(n);
    for (const d0 of combs) {
      const d = d0 + spread, buf = new Float32Array(d); let idx = 0, lp = 0;
      for (let i = 0; i < n; i++) { const inp = i < x.length ? x[i] : 0; const o = buf[idx]; lp = o * 0.6 + lp * 0.4; buf[idx] = inp + lp * 0.8; idx = (idx + 1) % d; out[i] += o * 0.25; }
    }
    for (const d of [225, 556]) { const buf = new Float32Array(d); let idx = 0; for (let i = 0; i < n; i++) { const b = buf[idx]; const v = -out[i] + b; buf[idx] = out[i] + b * 0.5; out[i] = v; idx = (idx + 1) % d; } }
    return out;
  };
  const wl = run(0), wr = run(23);
  for (let i = 0; i < n; i++) { const dry = i < x.length ? x[i] : 0; L[i] = dry + wl[i] * wet; R[i] = dry + wr[i] * wet; }
  return [L, R];
}
const stereo = x => [x, x.slice()];
function norm([L, R], peak = 0.5) { let m = 1e-9; for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i])); const k = peak / m; for (let i = 0; i < L.length; i++) { L[i] *= k; R[i] *= k; } return [L, R]; }
function panSweep([L, R], from, to) { const n = L.length; for (let i = 0; i < n; i++) { const p = from + (to - from) * (i / n); const a = (p + 1) * Math.PI / 4; L[i] *= Math.cos(a) * 1.41; R[i] *= Math.sin(a) * 1.41; } return [L, R]; }
function fadeOut([L, R], d) { const n = L.length, k = N(d); for (let i = 0; i < k; i++) { const g = i / k; L[n - 1 - i] *= g; R[n - 1 - i] *= g; } return [L, R]; }

// D major pentatonic from D5: pops and ticks climb this, so a run of chips reads as a small rising phrase.
const SCALE = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760, 1975.53, 2349.32, 2637.02];
const note = i => SCALE[((i % SCALE.length) + SCALE.length) % SCALE.length];

const SOUNDS = {
  // Card / takeover in: rising band-passed air that peaks on the contact, a little sub under it.
  whoosh: () => {
    const d = 0.42, n = N(d);
    const x = bp2(noise(n, 21), k => 500 * Math.pow(5200 / 500, Math.pow(k / n, 1.3)), 1.5);
    scale(x, t => Math.pow(t / d, 2) * (t > d - 0.03 ? (d - t) / 0.03 : 1));
    const sub = tone(d, t => 60 + 50 * (t / d), t => Math.pow(t / d, 3) * 0.25);
    return { hit: d - 0.025, out: norm(panSweep(stereo(mix(n, [x, 1], [sub, 1])), -0.3, 0.3)) };
  },
  // Out: fast attack, falling tail.
  out: () => {
    const d = 0.5, n = N(d);
    const x = bp2(noise(n, 31), k => 3600 * Math.pow(500 / 3600, k / n), 1.3);
    scale(x, t => (t < 0.025 ? t / 0.025 : Math.exp(-(t - 0.025) / 0.14)));
    return { hit: 0.025, out: norm(panSweep(stereo(x), 0.25, -0.3)) };
  },
  // Hook clip swap: short, bright, tight.
  swipe: () => {
    const d = 0.22, n = N(d);
    const x = bp2(noise(n, 41), k => 1500 * Math.pow(7000 / 1500, k / n), 1.2);
    scale(x, t => Math.sin(Math.PI * Math.min(1, t / d)) ** 1.5);
    return { hit: 0.15, out: norm(panSweep(stereo(x), -0.5, 0.5)) };
  },
  // Name title: sub drop + a burst of air + a low knock; long tail.
  slam: () => {
    const sub = tone(1.2, t => 42 + 48 * Math.exp(-t / 0.045), ad(0.002, 0.3));
    const burst = biquad(noise(N(0.5), 51), 'lp', k => 9000 - 7000 * Math.min(1, k / N(0.5))); scale(burst, t => Math.exp(-t / 0.09));
    const knock = scale(biquad(noise(N(0.04), 52), 'bp', 240, 1.1), t => Math.exp(-t / 0.012));
    return { hit: 0.002, out: fadeOut(norm(room(mix(N(1.3), [sub, 1], [burst, 0.5], [knock, 0.8]), 0.18, 1.2, 0.9)), 0.3) };
  },
  // Chip / pill / badge in: a pitch-dropping "plip" with a glassy octave.
  // Bubble (cards popping up from the bottom): a short tone that glides UP in pitch - the "bloop" - with a fast attack,
  // a quick decay, a soft octave partial and a wide image (the right side 6 ms late). `i` steps it up per card, and the
  // later cards glide further and faster, like the reference's three pops (measured: 215->294, 280->361, 380->690 Hz).
  bubble: (i = 0) => {
    if (REFB) {   // the reference's own three card pops, lifted from its side channel (assets/sfx/ref-bubble-N.wav)
      const path = REFB[i % REFB.length];
      const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], { maxBuffer: 1 << 24 });
      if (r.status !== 0) throw new Error(`could not decode ${path}`);
      const b = Buffer.from(r.stdout), n = b.length >> 2, M = new Float32Array(n);
      for (let j = 0; j < n; j++) M[j] = b.readFloatLE(j * 4);
      return { hit: 0.004, out: norm([M, Float32Array.from(M)]) };
    }
    const k = Math.min(i, 6), f0 = 215 * Math.pow(1.3, k), ratio = 1.35 + 0.12 * k, T = Math.max(0.055, 0.08 - 0.007 * k), d = T + 0.07;
    const f = t => f0 * Math.pow(ratio, Math.min(1, t / T));
    const env = t => (t < 0.004 ? t / 0.004 : Math.exp(-(t - 0.004) / (T * 0.55)));
    const m = mix(N(d), [tone(d, f, env), 1], [tone(d, t => f(t) * 2, t => env(t) * 0.18), 1]);
    const dl = Math.round(0.006 * SR), L = new Float32Array(m.length + dl), R = new Float32Array(m.length + dl);
    for (let j = 0; j < m.length; j++) { L[j] += m[j]; R[j + dl] += m[j] * 0.92; }
    return { hit: 0.004, out: norm([L, R]) };
  },
  pop: (i = 0) => {
    const f = note(i) * 0.5;
    const body = tone(0.18, t => f * (1 + 0.6 * Math.exp(-t / 0.01)), ad(0.0015, 0.045));
    const glass = tone(0.1, () => f * 2.01, ad(0.001, 0.016));
    const air = scale(biquad(noise(N(0.004), 61 + i), 'hp', 3500), t => 1 - t / 0.004);
    return { hit: 0.002, out: norm(room(biquad(mix(N(0.18), [body, 1], [glass, 0.3], [air, 0.12]), 'lp', 9500), 0.1, 0.75, 0.3)) };
  },
  // Counter step: a short bright FM tick; `i` climbs the scale.
  tick: (i = 0) => {
    const fc = note(i) * 1.5, n = N(0.07);
    const y = new Float32Array(n); let pc = 0, pm = 0;
    for (let k = 0; k < n; k++) { const t = k / SR; pm += TAU * fc * 2 / SR; pc += TAU * fc / SR + 1.4 * Math.exp(-t / 0.006) * Math.sin(pm) * TAU * fc * 2 / SR; y[k] = Math.sin(pc) * ad(0.0006, 0.014)(t); }
    return { hit: 0.001, out: norm(stereo(y)) };
  },
  // Counter lands: two bells a fifth apart + sparkle.
  chime: () => {
    const bell = (f, off) => [mix(N(1.1), [tone(1.1, () => f, ad(0.002, 0.3)), 1], [tone(0.5, () => f * 2.76, ad(0.001, 0.05)), 0.12], [tone(0.7, () => f * 2, ad(0.001, 0.12)), 0.2]), 1, off];
    const sp = biquad(noise(N(0.3), 71), 'hp', 7000); scale(sp, t => Math.exp(-t / 0.08) * 0.15);
    return { hit: 0.002, out: norm(room(mix(N(1.2), bell(1174.66, 0), bell(1760, 0.04), [sp, 1]), 0.25, 1, 0.9)) };
  },
  // Money payoff: a bright metallic cluster (register-bell feel) and a falling coin shimmer.
  cash: () => {
    const fs = [2093, 2637, 3136, 4186];
    const bells = fs.map((f, k) => [mix(N(0.9), [tone(0.9, () => f, ad(0.001, 0.22 - k * 0.03)), 1], [tone(0.3, () => f * 2.41, ad(0.001, 0.03)), 0.15]), 0.5 - k * 0.07, k * 0.012]);
    const coins = [];
    for (let k = 0; k < 7; k++) coins.push([tone(0.12, () => 3500 + 400 * ((k * 5) % 7), ad(0.0005, 0.025)), 0.18, 0.09 + k * 0.045]);
    const thump = tone(0.3, t => 90 + 60 * Math.exp(-t / 0.02), ad(0.002, 0.06));
    return { hit: 0.002, out: norm(room(mix(N(1.1), ...bells, ...coins, [thump, 0.5]), 0.22, 0.9, 0.8)) };
  },
  // Progress fill: a soft rising sine glide over air; `i` = length in tenths of a second.
  fill: (i = 12) => {
    const d = Math.max(0.4, i / 10), n = N(d);
    const g = tone(d, t => 330 * Math.pow(4, t / d), t => Math.sin(Math.PI * Math.min(1, t / d * 0.92 + 0.04)) * 0.6);
    const g2 = tone(d, t => 660 * Math.pow(4, t / d), t => Math.sin(Math.PI * Math.min(1, t / d)) * 0.15);
    const air = bp2(noise(n, 81), k => 900 * Math.pow(6, k / n), 1.2); scale(air, t => Math.sin(Math.PI * t / d) * 0.35);
    return { hit: 0.02, out: norm(room(mix(n, [g, 1], [g2, 1], [air, 1]), 0.15, 0.9, 0.4)) };
  },
  // Line / arrow draws: a soft rising swish shaped like the stroke.
  draw: () => {
    const d = 0.38, n = N(d);
    const x = bp2(noise(n, 91), k => 1200 * Math.pow(4.5, k / n), 2.2);
    scale(x, t => Math.pow(Math.sin(Math.PI * t / d), 1.5));
    return { hit: 0.04, out: norm(panSweep(stereo(x), -0.35, 0.35)) };
  },
  // Overlay card settles: soft low thump + knock + a bell above.
  land: () => {
    const thump = tone(0.45, t => 60 + 40 * Math.exp(-t / 0.03), ad(0.002, 0.11));
    const knock = scale(biquad(noise(N(0.03), 101), 'bp', 420, 1.2), t => Math.exp(-t / 0.008));
    const bell = tone(0.5, () => note(8), ad(0.003, 0.14));
    return { hit: 0.002, out: norm(room(mix(N(0.6), [thump, 1], [knock, 0.6], [bell, 0.1]), 0.14, 1, 0.5)) };
  },
  // Red X stamp: a dull thud + two blips falling a fourth.
  deny: () => {
    const thud = tone(0.25, t => 110 * Math.exp(-t / 0.05) + 70, ad(0.001, 0.05));
    const blip = f => mix(N(0.14), [tone(0.14, () => f, ad(0.002, 0.04)), 1], [tone(0.14, () => f * 3, ad(0.002, 0.016)), 0.12]);
    return { hit: 0.001, out: norm(room(mix(N(0.36), [thud, 0.9], [blip(587.33), 0.7], [blip(440), 0.6, 0.09]), 0.1, 0.7, 0.3)) };
  },
  // Done: two marimba notes up a fourth.
  check: (i = 3) => {
    const a = note(i), b = note(i + 2);
    const m = (f, off) => [mix(N(0.4), [tone(0.4, () => f, ad(0.001, 0.1)), 1], [tone(0.2, () => f * 4.02, ad(0.001, 0.022)), 0.16], [tone(0.3, () => f * 2, ad(0.001, 0.05)), 0.2]), 1, off];
    return { hit: 0.001, out: norm(room(mix(N(0.5), m(a, 0), m(b, 0.07)), 0.16, 0.9, 0.45)) };
  },
  // Opening bed (reference: a low sub rumble under the whole cold open, cut right after the white flash).
  // `i` = length in tenths of a second. Wide stereo: two rumble seeds.
  drone: (i = 30) => {
    const d = Math.max(0.6, i / 10), n = N(d);
    const env = t => Math.min(1, t / 0.3) * (0.7 + 0.3 * t / d) * (t > d - 0.05 ? Math.max(0, (d - t) / 0.05) : 1);
    const sub = tone(d, t => 44 + 8 * (t / d), t => env(t) * 0.8);
    const fifth = tone(d, t => 66 + 12 * (t / d), t => env(t) * 0.22);
    const rum = s0 => scale(biquad(biquad(noise(n, s0), 'lp', 150), 'lp', 150), t => env(t) * 2.2);
    const air = s0 => scale(biquad(noise(n, s0), 'bp', k => 250 + 1100 * Math.pow(k / n, 2), 0.8), t => Math.pow(t / d, 2.5) * env(t) * 0.18);
    const L = mix(n, [sub, 1], [fifth, 1], [rum(121), 1], [air(123), 1]), R = mix(n, [sub, 1], [fifth, 1], [rum(122), 1], [air(124), 1]);
    return { hit: 0.0, out: norm([L, R]) };
  },
  // Hook clip swap (reference: a short bright tick near 2.8 kHz on every swap, like a shutter blip).
  shutter: () => {
    const blip = tone(0.07, t => 2850 - 500 * Math.min(1, t / 0.05), ad(0.0008, 0.016));
    const blip2 = tone(0.05, () => 4300, ad(0.0005, 0.008));
    const clk = scale(biquad(noise(N(0.004), 131), 'hp', 4500), t => 1 - t / 0.004);
    return { hit: 0.001, out: norm(room(mix(N(0.08), [blip, 1], [blip2, 0.35], [clk, 0.25]), 0.12, 0.6, 0.25)) };
  },
  // Name reveal (reference: a tone rising ~200 -> 650 Hz with air while the letters resolve).
  zip: () => {
    const d = 0.5, n = N(d);
    const g = tone(d, t => 210 * Math.pow(3.2, Math.pow(t / d, 0.8)), t => Math.sin(Math.PI * Math.min(1, t / d)) ** 0.8);
    const o = tone(d, t => 420 * Math.pow(3.2, Math.pow(t / d, 0.8)), t => Math.sin(Math.PI * Math.min(1, t / d)) * 0.25);
    const shim = scale(biquad(noise(n, 141), 'hp', 6000), t => Math.sin(Math.PI * t / d) * 0.12);
    return { hit: 0.02, out: norm(room(mix(n, [g, 1], [o, 1], [shim, 1]), 0.2, 1, 0.5)) };
  },
  // Build into the flash: rising band-passed air, loudest at its end (synth fallback for the sampled riser).
  // (reference: a mid band, ~600-1300 Hz, swelling for ~0.7 s into the flash): two rising tones a fifth apart
  // over band-passed air, crescendo to the end; the sampled riser is too low and gets lost under the bed.
  riser: () => {
    const d = 0.85, n = N(d), cres = t => Math.pow(t / d, 2.4);
    const t1 = tone(d, t => 520 * Math.pow(2.3, t / d), t => cres(t) * 0.55), t2 = tone(d, t => 780 * Math.pow(2.3, t / d), t => cres(t) * 0.3);
    const air = bp2(noise(n, 151), k => 600 * Math.pow(9, k / n), 1.3); scale(air, t => cres(t) * 1.1);
    const L = mix(n, [t1, 1], [t2, 1], [air, 1]), R = mix(n, [t1, 1], [t2, 1], [bp2(noise(n, 152), k => 600 * Math.pow(9, k / n), 1.3).map((v, k) => v * cres(k / SR) * 1.1), 1]);
    return { hit: d - 0.01, out: norm(room([L, R][0], 0.15, 1, 0.3).map((c, j) => j ? mix(c.length, [c, 0.5], [R, 0.5]) : c)) };
  },
  // White flash: a deep sub impact + a bright air burst (synth fallback).
  flash: () => {
    const sub = tone(0.9, t => 40 + 50 * Math.exp(-t / 0.04), ad(0.002, 0.22));
    const pff = scale(biquad(noise(N(0.35), 161), 'hp', 2500), t => Math.exp(-t / 0.07));
    return { hit: 0.002, out: fadeOut(norm(room(mix(N(1), [sub, 1], [pff, 0.35]), 0.2, 1.1, 0.7)), 0.25) };
  },
  // Bubble grows / changes shape: a short airy swell with a soft glint.
  morph: () => {
    const d = 0.55, n = N(d);
    const x = biquad(noise(n, 111), 'lp', k => 700 + 3800 * (k / n), 0.8);
    scale(x, t => (t < 0.4 ? Math.pow(t / 0.4, 2) : Math.exp(-(t - 0.4) / 0.08)));
    const glint = tone(0.4, () => note(7), ad(0.01, 0.12));
    return { hit: 0.4, out: norm(room(mix(n, [x, 1], [glint, 0.1, 0.38]), 0.18, 1, 0.5)) };
  },
};

// ------------------------------------------------------------------ sampled palette (modern UI sounds)
// The kit's bundled HyperFrames SFX (raw-media/hyperframes-audio/sfx, Pixabay Content License; see its
// CREDITS.md) are recorded, designed sounds. When they are installed, the element sounds are built from them:
// layered, trimmed, pitch-stepped, transients aligned. Without them the synthesized versions above are used.
const LIB = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../raw-media/hyperframes-audio/sfx');
export const SAMPLES = existsSync(join(LIB, 'ping.mp3'));
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
function sample(name, { start = 0, dur = null, rate = 1, fade = 0.04 } = {}) {
  const af = [`atrim=start=${start}${dur ? `:duration=${dur}` : ''}`, 'asetpts=PTS-STARTPTS', 'aresample=48000',
    ...(rate !== 1 ? [`asetrate=${Math.round(48000 * rate)}`, 'aresample=48000'] : []),
    ...(dur ? [`afade=t=out:st=${Math.max(0, dur / rate - fade).toFixed(3)}:d=${fade}`] : [])].join(',');
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', join(LIB, `${name}.mp3`), '-af', af, '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`could not decode ${name}.mp3`);
  const b = Buffer.from(r.stdout), n = b.length >> 3, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = b.readFloatLE(i * 8); R[i] = b.readFloatLE(i * 8 + 4); }
  return [L, R];
}
const peakAt = ([L, R], within = 0.35) => { let m = 0, k = 0; const lim = Math.min(L.length, N(within)); for (let i = 0; i < lim; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (v > m) { m = v; k = i; } } return k; };
// layers: [[stereo, gain], ...] aligned on their own transients; returns { hit, out }
function layer(...parts) {
  const hits = parts.map(([x]) => peakAt(x)), H = Math.max(...hits);
  const n = Math.max(...parts.map(([x], j) => x[0].length + H - hits[j]));
  const L = new Float32Array(n), R = new Float32Array(n);
  parts.forEach(([x, g], j) => { const o = H - hits[j]; for (let i = 0; i < x[0].length; i++) { L[i + o] += x[0][i] * g; R[i + o] += x[1][i] * g; } });
  return { hit: H / SR, out: norm([L, R]) };
}
const semi = k => Math.pow(2, k / 12);
// where each file's sound actually starts (measured with silencedetect at -40 dB)
const ONSET = { ping: 0.30, error: 0.59, notification: 0.075, pop: 0.03, 'whoosh-short': 0.055, whoosh: 0.055, 'impact-bass-1': 0.03, sparkle: 0 };
const smp = (name, o = {}) => sample(name, { ...o, start: (ONSET[name] ?? 0) + (o.start ?? 0) });
const SAMPLED = {
  // chip / pill / badge: a bright glassy ping on a soft low "bloop" body; pitch climbs inside a beat
  pop: (i = 0) => layer([smp('ping', { dur: 0.42, rate: semi(PENTA[i % PENTA.length] - 5), fade: 0.3 }), 0.55], [smp('pop', { dur: 0.35, fade: 0.2 }), 0.9]),
  // counter step: a very short ping, climbing
  tick: (i = 0) => layer([smp('ping', { dur: 0.09, rate: semi(PENTA[i % PENTA.length] - 2), fade: 0.06 }), 1]),
  whoosh: () => layer([smp('whoosh-short', { dur: 0.55, fade: 0.15 }), 1]),
  out: () => layer([smp('whoosh-short', { dur: 0.5, rate: 0.82, fade: 0.2 }), 1]),
  swipe: () => layer([smp('whoosh-short', { dur: 0.4, rate: 1.3, fade: 0.12 }), 1]),
  draw: () => layer([smp('whoosh-short', { dur: 0.36, rate: 1.6, fade: 0.12 }), 1]),
  slam: () => layer([smp('impact-bass-1', { dur: 1.5, fade: 0.5 }), 1], [smp('whoosh', { dur: 0.5, fade: 0.2 }), 0.45]),
  chime: () => layer([smp('sparkle', { dur: 1.0, fade: 0.5 }), 0.7], [smp('ping', { dur: 0.8, rate: semi(7), fade: 0.5 }), 0.6]),
  cash: () => layer([smp('sparkle', { dur: 1.1, fade: 0.5 }), 0.8], [smp('ping', { dur: 0.7, rate: semi(12), fade: 0.4 }), 0.6], [smp('pop', { dur: 0.35, fade: 0.2 }), 0.7]),
  land: () => layer([smp('pop', { dur: 0.4, fade: 0.25 }), 1], [smp('whoosh-short', { start: 0.1, dur: 0.3, rate: 0.9, fade: 0.2 }), 0.35]),
  deny: () => layer([smp('error', { dur: 0.6, fade: 0.25 }), 1]),
  check: () => layer([smp('notification', { dur: 0.7, fade: 0.35 }), 1]),
  // flash: a short deep impact + a sparkle transient + bright air (the reference's loudest intro moment)
  flash: () => {
    const imp = smp('impact-bass-1', { dur: 0.65, fade: 0.4 }), sp = smp('sparkle', { dur: 0.45, fade: 0.3 });
    const r = layer([imp, 1], [sp, 0.45]);
    const pff = scale(biquad(noise(N(0.3), 171), 'hp', 3000), t => Math.exp(-t / 0.06));
    const o = Math.round(r.hit * SR); for (let i = 0; i < pff.length && i + o < r.out[0].length; i++) { r.out[0][i + o] += pff[i] * 0.12; r.out[1][i + o] += pff[i] * 0.12; }
    return { hit: r.hit, out: norm(r.out) };
  },
};

// Cue kinds: sound, level (dB, before the stem level) and priority when cues crowd together.
export const KINDS = {
  slam: { sound: 'slam', gain: -12, pri: 5 },
  cash: { sound: 'cash', gain: -15, pri: 5 },
  chime: { sound: 'chime', gain: -16, pri: 4 },
  land: { sound: 'land', gain: -16, pri: 4 },
  deny: { sound: 'deny', gain: -15, pri: 4 },
  check: { sound: 'check', gain: -16, pri: 3 },
  whoosh: { sound: 'whoosh', gain: -19, pri: 3 },
  swipe: { sound: 'swipe', gain: -19, pri: 3 },
  pop: { sound: 'pop', gain: -17, pri: 2 },
  bubble: { sound: 'bubble', gain: -15, pri: 3 },
  fill: { sound: 'fill', gain: -24, pri: 2 },
  draw: { sound: 'draw', gain: -23, pri: 2 },
  morph: { sound: 'morph', gain: -24, pri: 2 },
  tick: { sound: 'tick', gain: -21, pri: 1 },
  // opening (reference intro): rumble bed, swap ticks, name zip, riser into the white flash, the flash hit
  drone: { sound: 'drone', gain: -19, pri: 0 },
  shutter: { sound: 'shutter', gain: -19, pri: 2 },
  zip: { sound: 'zip', gain: -18, pri: 3 },
  riser: { sound: 'riser', gain: -20, pri: 3 },
  flash: { sound: 'flash', gain: -11, pri: 5 },
  out: { sound: 'out', gain: -25, pri: 1 },
};

const cache = new Map();
export function sound(name, i = 0) {
  const key = `${name}:${i}`;
  if (!cache.has(key)) { const fn = (SAMPLES && SAMPLED[name]) || SOUNDS[name]; if (!fn) throw new Error(`unknown sound ${name}`); cache.set(key, fn(i)); }
  return cache.get(key);
}

// Thin crowded cues: at most `maxPer` per `window` s (highest priority wins), never the same kind within
// `gap` s. Counter ticks are exempt from the window (a ladder is one gesture) but keep 50 ms apart.
export function thin(cues, { window = 0.3, maxPer = 2, gap = 0.12 } = {}) {
  const kept = [];
  for (const c of cues.slice().sort((a, b) => a.t - b.t)) {
    if (c.kind === 'tick') { if (!kept.some(k => k.kind === 'tick' && Math.abs(k.t - c.t) < 0.05)) kept.push(c); continue; }
    if (c.kind === 'drone') { kept.push(c); continue; }   // a bed, not a cue: never thinned
    if (c.kind === 'bubble') { if (!kept.some(k => k.kind === 'bubble' && Math.abs(k.t - c.t) < 0.08)) kept.push(c); continue; }   // a run of card pops is one gesture
    if (kept.some(k => k.kind === c.kind && Math.abs(k.t - c.t) < gap)) continue;
    const near = kept.filter(k => k.kind !== 'tick' && k.kind !== 'drone' && Math.abs(k.t - c.t) < window);
    if (near.length >= maxPer) {
      const weakest = near.reduce((w, k) => (KINDS[k.kind].pri < KINDS[w.kind].pri ? k : w));
      if (KINDS[weakest.kind].pri < KINDS[c.kind].pri) kept.splice(kept.indexOf(weakest), 1); else continue;
    }
    kept.push(c);
  }
  return kept.sort((a, b) => a.t - b.t);
}

// Render a stereo SFX stem: each cue's `hit` lands at cue.t; `x` (0-1920) pans, `i` picks pitch / length.
export function renderStem(cues, duration, { level = 0 } = {}) {
  const n = N(duration + 2);
  const L = new Float32Array(n), R = new Float32Array(n);
  const placed = [];
  for (const c of cues) {
    const k = KINDS[c.kind];
    if (!k) throw new Error(`unknown cue kind ${c.kind}`);
    const s = sound(k.sound, c.i ?? (k.sound === 'fill' ? 12 : k.sound === 'drone' ? 30 : 0));
    const g = Math.pow(10, (k.gain + (c.gain ?? 0) + level) / 20);
    const pan = c.x == null ? 0 : Math.max(-0.5, Math.min(0.5, (c.x / 1920 - 0.5)));
    const a = (pan + 1) * Math.PI / 4, gl = Math.cos(a) * Math.SQRT2, gr = Math.sin(a) * Math.SQRT2;
    const start = Math.round((c.t - s.hit) * SR);
    const [sl, sr] = s.out;
    for (let j = 0; j < sl.length; j++) { const p = start + j; if (p < 0 || p >= n) continue; L[p] += sl[j] * g * gl; R[p] += sr[j] * g * gr; }
    placed.push({ t: Math.round(c.t * 1000) / 1000, kind: c.kind, pitch: c.i ?? 0, gainDb: k.gain + (c.gain ?? 0) + level, pan: Math.round(pan * 100) / 100, event: c.what });
  }
  return { L, R, placed };
}

export function wav(path, L, R) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  writeFileSync(path, buf);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--palette');
  if (i < 0) { console.log('Usage: node ryan-sfx.mjs --palette <dir>'); process.exit(0); }
  const dir = resolve(process.argv[i + 1] || 'ryan-sfx-palette');
  mkdirSync(dir, { recursive: true });
  for (const name of Object.keys(SOUNDS)) { const s = sound(name, name === 'fill' ? 12 : 0); wav(join(dir, `${name}.wav`), s.out[0], s.out[1]); }
  const popRun = renderStem([0, 1, 2, 3, 4].map(k => ({ t: 0.1 + k * 0.4, kind: 'pop', i: k })), 2.4);
  wav(join(dir, 'pop-run.wav'), popRun.L, popRun.R);
  console.log(SAMPLES ? 'sampled palette (bundled HyperFrames SFX)' : 'synthesized palette (bundled SFX not installed)');
  // A counter ladder the way build-ryan spaces it (ease-out: quick at first, slowing), then the landing chime.
  const lad = []; for (let k = 0; k < 12; k++) lad.push({ t: 0.1 + 1.6 * (1 - Math.pow(1 - k / 12, 0.5)) , kind: 'tick', i: k });
  lad.push({ t: 1.8, kind: 'chime' });
  const st = renderStem(lad, 3);
  wav(join(dir, 'counter-ladder.wav'), st.L, st.R);
  console.log(`wrote ${Object.keys(SOUNDS).length + 1} sounds to ${dir}`);
}
