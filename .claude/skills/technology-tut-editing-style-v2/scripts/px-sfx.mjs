#!/usr/bin/env node
// Modern UI sound palette for the Proptix editing style: original, deterministic synthesis (no samples,
// no licences), pure Node, 48 kHz. build-proptix.mjs imports renderStem() to mix one cue per animation
// event (pops on entrances, whooshes on moves and clears, clicks on the cursor, checks and chimes on
// completion). Every sound is tuned to A major pentatonic so a row of entrances plays as a small rising
// phrase over the bed instead of a stack of identical blips.
//
//   node .claude/skills/technology-tut-editing-style-v2/scripts/px-sfx.mjs --palette <dir>   # write every sound as WAV to audition
//
// Each sound has a `hit` (seconds from its start to its transient or peak); a cue places the hit on the
// visual contact. Sounds are peak-normalised to -6 dBFS; cue gains are set by KINDS below.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SR = 48000;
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
// Two cascaded band-passes: a narrower band, so a sweep reads as movement rather than hiss.
const bp2 = (x, fc, q) => biquad(biquad(x, 'bp', fc, q), 'bp', fc, q);
// A sine whose frequency follows f(t) (Hz), amplitude follows a(t).
function tone(d, f, a, phase = 0) {
  const n = N(d), y = new Float32Array(n);
  let p = phase;
  for (let i = 0; i < n; i++) { const t = i / SR; p += TAU * f(t) / SR; y[i] = Math.sin(p) * a(t); }
  return y;
}
const ad = (atk, tau) => t => (t < atk ? t / atk : Math.exp(-(t - atk) / tau));
function mix(n, ...parts) { const y = new Float32Array(n); for (const [x, g = 1, off = 0] of parts) { const o = N(off) - 1 + (off ? 1 : 0); for (let i = 0; i < x.length && i + o < n; i++) y[i + o] += x[i] * g; } return y; }
function scale(x, f) { for (let i = 0; i < x.length; i++) x[i] *= f(i / SR); return x; }

// Small stereo room (Schroeder): gives taps and bells a short, glassy tail.
function room(x, wet = 0.2, size = 1, tail = 0.6) {
  const n = x.length + N(tail);
  const L = new Float32Array(n), R = new Float32Array(n);
  const combs = [1116, 1188, 1277, 1356].map(d => Math.round(d * size * SR / 44100));
  const run = (spread) => {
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

// A major pentatonic from A5 up: entrances climb this scale within a beat.
const SCALE = [880, 987.77, 1108.73, 1318.51, 1479.98, 1760, 1975.53, 2217.46];
const note = i => SCALE[((i % SCALE.length) + SCALE.length) % SCALE.length];

// ------------------------------------------------------------------ the palette
const SOUNDS = {
  // Entrance: a soft "plip": pitch-dropping sine + glassy octave + a 2 ms air transient, short room.
  pop: (i = 0) => {
    const f = note(i) * 0.5;
    const body = tone(0.2, t => f * (1 + 0.55 * Math.exp(-t / 0.011)), ad(0.0015, 0.05));
    const glass = tone(0.12, t => f * 2.01, ad(0.001, 0.018));
    const air = scale(biquad(noise(N(0.004), 11 + i), 'hp', 3500), t => 1 - t / 0.004);
    return { hit: 0.002, out: norm(room(biquad(mix(N(0.2), [body, 1], [glass, 0.28], [air, 0.12]), 'lp', 9000), 0.12, 0.8, 0.35)) };
  },
  // Small state change (tag swap, outline, "you are here"): a quiet FM glass tick.
  tick: (i = 2) => {
    const fc = note(i) * 2, n = N(0.16);
    const y = new Float32Array(n); let pc = 0, pm = 0;
    for (let k = 0; k < n; k++) { const t = k / SR; pm += TAU * fc * 1.5 / SR; pc += TAU * fc / SR + 2.2 * Math.exp(-t / 0.01) * Math.sin(pm) * TAU * fc * 1.5 / SR; y[k] = Math.sin(pc) * ad(0.0008, 0.03)(t); }
    return { hit: 0.001, out: norm(room(y, 0.15, 0.7, 0.3)) };
  },
  // Trackpad click: press and release transients, dry.
  click: () => {
    const one = (seed, f, g) => mix(N(0.012), [scale(biquad(noise(N(0.0025), seed), 'bp', 4200, 1.4), t => 1 - t / 0.0025), 1], [tone(0.01, () => f, ad(0.0003, 0.0025)), 0.5 * g]);
    return { hit: 0.001, out: norm(stereo(mix(N(0.09), [one(3, 3400, 1), 1], [one(5, 2900, 0.7), 0.55, 0.055]))) };
  },
  // Done: two marimba notes up a fourth with a glassy shimmer.
  check: (i = 3) => {
    const a = note(i), b = note(i + 2);
    const m = (f, off) => [mix(N(0.4), [tone(0.4, () => f, ad(0.001, 0.11)), 1], [tone(0.2, () => f * 4.02, ad(0.001, 0.025)), 0.18], [tone(0.3, () => f * 2, ad(0.001, 0.06)), 0.22]), 1, off];
    return { hit: 0.001, out: norm(room(mix(N(0.5), m(a, 0), m(b, 0.075)), 0.18, 0.9, 0.5)) };
  },
  // "No": two soft triangle-ish blips falling a fourth.
  deny: () => {
    const blip = f => mix(N(0.16), [tone(0.16, () => f, ad(0.002, 0.05)), 1], [tone(0.16, () => f * 3, ad(0.002, 0.02)), 0.12]);
    return { hit: 0.002, out: norm(room(mix(N(0.32), [blip(659.25), 1], [blip(493.88), 0.9, 0.11]), 0.1, 0.7, 0.3)) };
  },
  // Rising air into a contact (modal, push-in, chips aligning): peaks at its end.
  whoosh: () => {
    const d = 0.46, n = N(d);
    const x = bp2(noise(n, 21), k => 450 * Math.pow(4200 / 450, Math.pow(k / n, 1.4)), 1.6);
    scale(x, t => Math.pow(t / d, 2.2) * (t > d - 0.035 ? (d - t) / 0.035 : 1));
    const sh = biquad(noise(n, 22), 'hp', 6500); scale(sh, t => Math.pow(t / d, 4) * 0.25);
    return { hit: d - 0.03, out: norm(panSweep(stereo(mix(n, [x, 1], [sh, 1])), -0.35, 0.3)) };
  },
  // Air leaving (stage clears, things drifting away): fast in, long falling tail.
  whooshOut: () => {
    const d = 0.55, n = N(d);
    const x = bp2(noise(n, 31), k => 3200 * Math.pow(600 / 3200, k / n), 1.3);
    scale(x, t => (t < 0.03 ? t / 0.03 : Math.exp(-(t - 0.03) / 0.16)));
    return { hit: 0.03, out: norm(panSweep(stereo(x), 0.2, -0.35)) };
  },
  // Cursor travel: a very soft low swish shaped like the glide.
  glide: () => {
    const d = 0.5, n = N(d);
    const x = bp2(noise(n, 41), k => 700 + 1500 * Math.sin(Math.PI * k / n), 2);
    scale(x, t => Math.pow(Math.sin(Math.PI * t / d), 2));
    return { hit: 0.25, out: norm(panSweep(stereo(x), -0.2, 0.2)) };
  },
  // Strike: a quick marker "sshk" with grain.
  swish: () => {
    const d = 0.32, n = N(d), r = rng(51);
    const x = biquad(noise(n, 52), 'bp', k => 2400 * Math.pow(6800 / 2400, k / n), 1.3);
    let g = 1; scale(x, t => { if ((t * SR) % 600 < 1) g = 0.55 + r() * 0.45; return g * (t < 0.02 ? t / 0.02 : Math.exp(-(t - 0.02) / 0.12)); });
    return { hit: 0.02, out: norm(panSweep(stereo(x), -0.45, 0.45)) };
  },
  // Headline / reveal: a quick pentatonic sparkle climbing over soft air.
  rise: () => {
    const n = N(0.9);
    const notes = [0, 2, 3, 5].map((s, k) => [mix(N(0.5), [tone(0.5, () => note(s + 1), ad(0.004, 0.13)), 1], [tone(0.3, () => note(s + 1) * 2, ad(0.002, 0.04)), 0.15]), 0.6 + k * 0.12, k * 0.045]);
    const air = biquad(noise(N(0.4), 61), 'hp', 5000); scale(air, t => Math.sin(Math.PI * t / 0.4) * 0.08);
    return { hit: 0.004, out: norm(room(mix(n, ...notes, [air, 1]), 0.25, 1, 0.8)) };
  },
  // A rule lands (callout banner, big card): soft low thump + a bell above it.
  land: () => {
    const thump = tone(0.5, t => 55 + 45 * Math.exp(-t / 0.03), ad(0.002, 0.12));
    const knock = scale(biquad(noise(N(0.03), 71), 'bp', 380, 1.2), t => Math.exp(-t / 0.008));
    const bell = tone(0.6, () => note(5), ad(0.003, 0.18));
    return { hit: 0.002, out: norm(room(mix(N(0.7), [thump, 1], [knock, 0.6], [bell, 0.12]), 0.15, 1, 0.6)) };
  },
  // Completion (a timeline turns green): a strummed A major add9 bell chord with a soft sub.
  complete: () => {
    const bell = f => mix(N(1.4), [tone(1.4, () => f, ad(0.004, 0.38)), 1], [tone(0.6, () => f * 2.76, ad(0.002, 0.05)), 0.1]);
    const sub = tone(0.6, () => 55, ad(0.004, 0.18));
    const fs = [440, 554.37, 659.25, 987.77, 1318.51];
    return { hit: 0.004, out: norm(room(mix(N(1.5), ...fs.map((f, k) => [bell(f), 0.5 - k * 0.05, k * 0.028]), [sub, 0.35]), 0.3, 1.1, 1.2)) };
  },
  // Hard cut into navy: a deep soft impact with an air tail.
  hit: () => {
    const sub = tone(1.2, t => 38 + 30 * Math.exp(-t / 0.05), ad(0.002, 0.32));
    const air = biquad(noise(N(0.9), 81), 'lp', 1800); scale(air, t => Math.exp(-t / 0.2) * 0.3);
    return { hit: 0.002, out: fadeOut(norm(room(mix(N(1.3), [sub, 1], [air, 1]), 0.2, 1.2, 1)), 0.3) };
  },
  // Navy to page dissolve: an airy swell that peaks as the page settles.
  swell: () => {
    const d = 0.9, n = N(d);
    const x = biquad(noise(n, 91), 'lp', k => 900 + 5200 * (k / n), 0.8);
    scale(x, t => (t < 0.6 ? Math.pow(t / 0.6, 2) : Math.exp(-(t - 0.6) / 0.12)));
    const glint = tone(0.6, () => note(5), ad(0.01, 0.2));
    return { hit: 0.6, out: norm(room(mix(n, [x, 1], [glint, 0.12, 0.58]), 0.2, 1, 0.6)) };
  },
  // Hero wipe: a deep, wide whoosh with a sub swell, peaking mid-slide.
  wipe: () => {
    const d = 0.75, n = N(d);
    const x = bp2(noise(n, 101), k => 220 * Math.pow(2600 / 220, Math.pow(k / n, 0.8)), 1.3);
    scale(x, t => Math.pow(Math.sin(Math.PI * Math.min(1, t / d)), 1.6));
    const sub = tone(d, t => 50 + 20 * (t / d), t => Math.pow(Math.sin(Math.PI * t / d), 2) * 0.12);
    return { hit: 0.36, out: norm(panSweep(stereo(mix(n, [x, 1], [sub, 1])), -0.7, 0.4)) };
  },
  // End card: the impact plus the completion chord, long tail.
  resolve: () => {
    const h = SOUNDS.hit().out, c = SOUNDS.complete().out;
    const n = Math.max(h[0].length, c[0].length) + N(0.4);
    const L = mix(n, [h[0], 0.8], [c[0], 0.9, 0.02]), R = mix(n, [h[1], 0.8], [c[1], 0.9, 0.02]);
    return { hit: 0.002, out: fadeOut(norm([L, R]), 0.6) };
  },
};

// Cue kinds: the sound, its level (dB) and its priority when cues crowd together. Three tiers, so the
// payoffs stand out: payoff (completion, callouts, cuts, the end card) > reveal (entrances, clicks,
// strikes, whooshes) > texture (ticks, clears, cursor travel), which sits low.
export const KINDS = {
  // payoff
  complete: { sound: 'complete', gain: -8, pri: 5 },
  resolve: { sound: 'resolve', gain: -8, pri: 5 },
  hit: { sound: 'hit', gain: -8, pri: 5 },
  wipe: { sound: 'wipe', gain: -10, pri: 5 },
  land: { sound: 'land', gain: -9, pri: 4 },
  swell: { sound: 'swell', gain: -15, pri: 4 },
  check: { sound: 'check', gain: -11, pri: 3 },
  // reveal
  pop: { sound: 'pop', gain: -12, pri: 2 },
  click: { sound: 'click', gain: -13, pri: 3 },
  swish: { sound: 'swish', gain: -12, pri: 3 },
  deny: { sound: 'deny', gain: -12, pri: 3 },
  whoosh: { sound: 'whoosh', gain: -14, pri: 2 },
  rise: { sound: 'rise', gain: -17, pri: 2 },
  // texture
  tick: { sound: 'tick', gain: -21, pri: 1 },
  out: { sound: 'whooshOut', gain: -23, pri: 1 },
  glide: { sound: 'glide', gain: -26, pri: 1 },
};

const cache = new Map();
export function sound(name, i = 0) {
  const key = `${name}:${i}`;
  if (!cache.has(key)) {
    if (!SOUNDS[name]) throw new Error(`unknown sound ${name}`);
    cache.set(key, SOUNDS[name](i));
  }
  return cache.get(key);
}

// Thin crowded cues: keep at most `maxPer` cues per `window` s (highest priority, then earliest),
// and never repeat a kind within `gap` s. Texture cues (pri 1) also keep 0.6 s apart from each other.
export function thin(cues, { window = 0.35, maxPer = 2, gap = 0.15 } = {}) {
  const sorted = cues.slice().sort((a, b) => a.t - b.t);
  const kept = [];
  for (const c of sorted) {
    if (kept.some(k => k.kind === c.kind && Math.abs(k.t - c.t) < gap)) continue;
    if (KINDS[c.kind].pri === 1 && kept.some(k => KINDS[k.kind].pri === 1 && Math.abs(k.t - c.t) < 0.6)) continue;
    const near = kept.filter(k => Math.abs(k.t - c.t) < window);
    if (near.length >= maxPer) {
      const weakest = near.reduce((w, k) => (KINDS[k.kind].pri < KINDS[w.kind].pri ? k : w));
      if (KINDS[weakest.kind].pri < KINDS[c.kind].pri) kept.splice(kept.indexOf(weakest), 1);
      else continue;
    }
    kept.push(c);
  }
  return kept.sort((a, b) => a.t - b.t);
}

// Render a stereo SFX stem: each cue's `hit` lands at cue.t; `x` (0-1920) pans, `i` picks the pitch.
export function renderStem(cues, duration, { level = 0 } = {}) {
  const n = N(duration + 2);
  const L = new Float32Array(n), R = new Float32Array(n);
  const placed = [];
  for (const c of cues) {
    const k = KINDS[c.kind];
    if (!k) throw new Error(`unknown cue kind ${c.kind}`);
    const s = sound(k.sound, c.i ?? 0);
    const g = Math.pow(10, (k.gain + (c.gain ?? 0) + level) / 20);
    const pan = c.x == null ? 0 : Math.max(-0.6, Math.min(0.6, (c.x / 1920 - 0.5) * 1.2));
    const a = (pan + 1) * Math.PI / 4, gl = Math.cos(a) * Math.SQRT2, gr = Math.sin(a) * Math.SQRT2;
    const start = Math.round((c.t - s.hit) * SR);
    const [sl, sr] = s.out;
    for (let j = 0; j < sl.length; j++) { const p = start + j; if (p < 0 || p >= n) continue; L[p] += sl[j] * g * gl; R[p] += sr[j] * g * gr; }
    placed.push({ t: Math.round(c.t * 1000) / 1000, kind: c.kind, sound: k.sound, pitch: c.i ?? 0, gainDb: k.gain + (c.gain ?? 0) + level, pan: Math.round(pan * 100) / 100, event: c.what });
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

// CLI: write the palette for auditioning.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--palette');
  if (i < 0) { console.log('Usage: node px-sfx.mjs --palette <dir>'); process.exit(0); }
  const dir = resolve(process.argv[i + 1] || 'px-sfx-palette');
  mkdirSync(dir, { recursive: true });
  for (const name of Object.keys(SOUNDS)) {
    const s = sound(name, name === 'pop' || name === 'check' ? 0 : name === 'tick' ? 2 : 0);
    wav(join(dir, `${name}.wav`), s.out[0], s.out[1]);
  }
  // A pop run up the scale, the way a five-row list sounds.
  const run = renderStem([0, 1, 2, 3, 4].map(k => ({ t: 0.1 + k * 0.45, kind: 'pop', i: k })), 2.4).L;
  wav(join(dir, 'pop-run.wav'), run, run);
  console.log(`wrote ${Object.keys(SOUNDS).length + 1} sounds to ${dir}`);
}
