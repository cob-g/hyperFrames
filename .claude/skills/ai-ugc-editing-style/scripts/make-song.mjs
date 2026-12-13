// ai-ugc-editing-style: original modern pop / R&B-trap song + SFX, arranged FROM THE PLAN's picture events.
// Deterministic synthesis (seeded PRNG): no samples, loops, downloads or AI music services.
//
// Key F minor, 4-chord loop Fm9 | Dbmaj9 | Abmaj7 | Eb6/G; one beat = plan.beatFrames (14 frames @ 24 fps = 102.857 BPM).
// Form, derived from ugc-plan.json:
//   bars before the drop   INTRO: filtered chords + the vocal-chop hook "through a wall", riser, ~70 ms inhale
//   drop (first flash)     DROP: 808 + kick + clap + trap hats + pumping chords + hook (phrases alternate A/B)
//   push/fit-check bar     BEAT SWITCH: half-time, triplet hats, 808 hold, sparse hook answer, a "pop" per sticker
//   before the vwhip       snare roll (16ths -> 32nds) + riser; DROP 2 on the vwhip, hook up an octave
//   freeze                 hard stop of drums/808, muffled tails, shutter + heart pop; snap back on the resume
//   last downbeat          final hit; the song is CUT on the last frame so the video loops
//
// Usage: node make-song.mjs <project-dir> [--plan ugc-plan.json]
// Writes assets/audio/song_full.wav, stem_{drums,808,chords,hook,fx}.wav, sfx.wav (48 kHz / 24-bit).

import fs from "node:fs";
import path from "node:path";
import { loadPlan } from "./lib-plan.mjs";

const argv = process.argv.slice(2);
const projectDir = path.resolve(argv[0] || ".");
const P = loadPlan(projectDir, argv.includes("--plan") ? argv[argv.indexOf("--plan") + 1] : "ugc-plan.json");
const FPS = P.fps, BF = P.B;

const SR = 48000;
const BEAT = BF / FPS;
const BAR = BEAT * 4;
const TOTAL = P.end / FPS; // the song is cut on the last frame
const N = Math.ceil((TOTAL + 1.5) * SR);
const EV = P.events;
const FZ0 = EV.freeze ? EV.freeze.from / FPS : Infinity, FZ1 = EV.freeze ? EV.freeze.to / FPS : Infinity;
const DROP1 = (EV.drop ?? P.BAR) / FPS;
const DROP2 = EV.vwhip != null ? EV.vwhip / FPS : null;
const WHIPS = EV.whips.map((w) => ({ t: w.frame / FPS, dir: w.dir }));
const PILLS = EV.pills.map((f) => f / FPS);
const HEART = EV.heart != null ? EV.heart / FPS : null;
const DROP_BAR = Math.round(DROP1 / BAR);
const pushSeg = P.segs.find((s) => s.push) || (P.plan.fitCheck ? P.byId[P.plan.fitCheck.segment] : null);
const HALF_BAR = pushSeg && pushSeg.start % P.BAR === 0 ? pushSeg.start / P.BAR : null;
const FINAL_BAR = Math.floor((P.end - 1) / P.BAR);
const DROP2_BAR = DROP2 != null ? Math.floor(EV.vwhip / P.BAR) : null;
const DROP2_BEAT = DROP2 != null ? (EV.vwhip % P.BAR) / BF : null;

const outDir = path.join(projectDir, "assets/audio");
fs.mkdirSync(outDir, { recursive: true });

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261130);
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const stereo = () => [new Float32Array(N), new Float32Array(N)];
const drums = stereo(), bass808 = stereo(), chords = stereo(), hook = stereo(), fx = stereo(), sfx = stereo();
const add = (b, i, l, r) => { if (i >= 0 && i < N) { b[0][i] += l; b[1][i] += r; } };
const pan = (p) => [Math.cos(((p + 1) * Math.PI) / 4), Math.sin(((p + 1) * Math.PI) / 4)];
const T = (bar, beat) => bar * BAR + beat * BEAT; // straight 16ths (modern trap feel, no swing)
const frozen = (s) => s >= FZ0 - 0.003 && s < FZ1 - 0.003;

// ---------------- drums ----------------
const KICKS = [];
function kick(at, vel = 1) {
  KICKS.push(at);
  const s0 = Math.round(at * SR), len = Math.round(0.35 * SR);
  let ph = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    ph += (2 * Math.PI * (52 + 160 * Math.exp(-t / 0.025))) / SR;
    const click = t < 0.004 ? (rand() - 0.5) * 0.8 * (1 - t / 0.004) : 0;
    const v = (Math.tanh(Math.sin(ph) * 2.2) * Math.exp(-t / 0.11) + click) * vel * 0.6;
    add(drums, s0 + n, v, v);
  }
}
function clap(at, vel = 1) {
  // three quick noise bursts + a short bright tail, slightly wide
  for (const [off, g] of [[0, 0.7], [0.011, 0.8], [0.022, 1]]) {
    const s0 = Math.round((at + off) * SR), len = Math.round((off === 0.022 ? 0.22 : 0.012) * SR);
    let lp = 0, prev = 0, hp = 0;
    for (let n = 0; n < len; n++) {
      const t = n / SR, x = rand() * 2 - 1;
      lp += 0.45 * (x - lp); hp = 0.9 * (hp + lp - prev); prev = lp;
      const env = off === 0.022 ? Math.exp(-t / 0.055) : Math.exp(-t / 0.004);
      const v = hp * env * g * vel * 0.55;
      add(drums, s0 + n, v * 0.92, v);
    }
  }
}
function hat(at, vel = 1, open = false, p = 0.3) {
  const s0 = Math.round(at * SR), dec = open ? 0.12 : 0.022, len = Math.round(dec * 6 * SR);
  let hp = 0, prev = 0;
  const [gl, gr] = pan(p);
  for (let n = 0; n < len; n++) {
    const x = rand() * 2 - 1;
    hp = 0.55 * (hp + x - prev); prev = x;
    // metallic edge: ring-mod with two high partials
    const t = n / SR, ring = Math.sin(2 * Math.PI * 7300 * t) * Math.sin(2 * Math.PI * 10400 * t);
    const v = (hp * 0.8 + ring * 0.25) * Math.exp(-t / dec) * vel * 0.12;
    add(drums, s0 + n, v * gl, v * gr);
  }
}
function snare(at, vel = 1) {
  const s0 = Math.round(at * SR), len = Math.round(0.2 * SR);
  let lp = 0, hp = 0, prev = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    lp += 0.4 * (rand() * 2 - 1 - lp); hp = 0.9 * (hp + lp - prev); prev = lp;
    const v = (hp * Math.exp(-t / 0.06) + Math.sin(2 * Math.PI * 210 * t) * 0.4 * Math.exp(-t / 0.025)) * vel * 0.35;
    add(drums, s0 + n, v, v);
  }
}

// ---------------- 808 ----------------
function b808(at, midi, dur, vel = 1) {
  const f = mtof(midi), s0 = Math.round(at * SR), len = Math.round((dur + 0.08) * SR);
  let ph = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const fr = f * Math.pow(2, (7 * Math.exp(-t / 0.018)) / 12); // punchy pitch drop
    ph += (2 * Math.PI * fr) / SR;
    const env = Math.min(1, t / 0.003) * Math.exp(-t / 1.1) * (t > dur ? Math.exp(-(t - dur) / 0.03) : 1);
    // saturation puts 2nd/3rd harmonics where phone speakers can play them
    const v = Math.tanh(Math.sin(ph) * 3.0) * 0.62 * env * vel;
    add(bass808, s0 + n, v, v);
  }
}

// ---------------- chords: detuned supersaw pad ----------------
function sawPad(at, midis, dur, vel = 1) {
  const s0 = Math.round(at * SR), len = Math.round((dur + 0.35) * SR);
  const voices = [-14, -6, 0, 6, 14];
  for (const m of midis) {
    voices.forEach((cents, k) => {
      const f = mtof(m) * Math.pow(2, cents / 1200);
      let ph = rand();
      const [gl, gr] = pan(-0.7 + k * 0.35);
      for (let n = 0; n < len; n++) {
        const t = n / SR;
        ph += f / SR; ph -= Math.floor(ph);
        const env = Math.min(1, t / 0.025) * (t > dur ? Math.exp(-(t - dur) / 0.12) : 1) * (0.75 + 0.25 * Math.exp(-t / 0.4));
        const v = (2 * ph - 1) * env * vel * 0.018;
        add(chords, s0 + n, v * gl, v * gr);
      }
    });
  }
}

// ---------------- hook: "vocal chop" lead (formant-filtered saw, pitch scoop) + pluck body ----------------
function vox(at, midi, dur, vel = 1, scoop = true) {
  const f = mtof(midi), s0 = Math.round(at * SR), len = Math.round((dur + 0.15) * SR);
  let ph = 0;
  // two resonant band-passes ~ "ah" formants
  const bp = [[820, 7, 1], [1250, 9, 0.8], [2600, 12, 0.35]].map(([fc, q, g]) => ({ fc, q, g, z1: 0, z2: 0 }));
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    const bend = scoop ? -1.2 * Math.exp(-t / 0.035) : 0;
    const vib = 0.12 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, Math.max(0, (t - 0.12) / 0.2));
    ph += (f * Math.pow(2, (bend + vib) / 12)) / SR; ph -= Math.floor(ph);
    const x = 2 * ph - 1;
    let y = 0;
    for (const b of bp) {
      // Chamberlin state-variable band-pass (stable at these settings); z1 is the band output
      const fcoef = 2 * Math.sin((Math.PI * b.fc) / SR), damp = 1 / b.q;
      const hp = x - b.z2 - damp * b.z1;
      b.z1 += fcoef * hp;
      b.z2 += fcoef * b.z1;
      y += b.z1 * b.g;
    }
    const env = Math.min(1, t / 0.008) * (t > dur ? Math.exp(-(t - dur) / 0.06) : 1) * (0.8 + 0.2 * Math.exp(-t / 0.15));
    const v = Math.tanh(y * 1.4) * env * vel * 0.2;
    add(hook, s0 + n, v * 0.96, v);
    // pluck body one octave down
    const body = Math.sin(2 * Math.PI * (f / 2) * t) * Math.exp(-t / 0.18) * vel * 0.07;
    add(hook, s0 + n, body, body);
  }
}

// ---------------- fx ----------------
function riser(end, dur, vel = 1) { // reverse-cymbal style swell into a drop
  const s0 = Math.round((end - dur) * SR), len = Math.round(dur * SR);
  let hp = 0, prev = 0;
  for (let n = 0; n < len; n++) {
    const p = n / len, x = rand() * 2 - 1;
    hp = 0.7 * (hp + x - prev); prev = x;
    const v = hp * Math.pow(p, 3) * vel * 0.2;
    add(fx, s0 + n, v * (1 - p * 0.4), v * (0.6 + p * 0.4));
  }
}
function impact(at, vel = 1) { // sub boom + noise air at a drop
  const s0 = Math.round(at * SR), len = Math.round(1.2 * SR);
  let ph = 0, lp = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    ph += (2 * Math.PI * (38 + 40 * Math.exp(-t / 0.08))) / SR;
    lp += 0.08 * (rand() * 2 - 1 - lp);
    const v = (Math.sin(ph) * Math.exp(-t / 0.45) * 0.5 + lp * Math.exp(-t / 0.25) * 0.6) * vel;
    add(fx, s0 + n, v, v);
  }
}
function shutter(at, vel) {
  for (const [off, g, f0] of [[0, 1.0, 3200], [0.055, 0.75, 2600]]) {
    const s0 = Math.round((at + off) * SR), len = Math.round(0.06 * SR);
    let lp = 0, hp = 0, prev = 0;
    for (let n = 0; n < len; n++) {
      const t = n / SR;
      lp += 0.55 * (rand() * 2 - 1 - lp); hp = 0.85 * (hp + lp - prev); prev = lp;
      const v = (hp + Math.sin(2 * Math.PI * f0 * t) * 0.35 * Math.exp(-t / 0.008)) * Math.exp(-t / 0.012) * g * vel * 0.5;
      add(sfx, s0 + n, v, v * 0.95);
    }
  }
}
function whoosh(cut, vel, dir, fall = false) {
  const pre = fall ? 0.3 : 0.26, post = 0.2, s0 = Math.round((cut - pre) * SR), len = Math.round((pre + post) * SR);
  let l1 = 0, l2 = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR - pre;
    const shape = t < 0 ? Math.pow(1 + t / pre, 2.1) : Math.exp(-t / 0.075);
    const fc = fall ? (t < 0 ? 4200 - 2600 * (1 + t / pre) : 1600 - 900 * Math.min(1, t / post)) : 500 + 3500 * shape;
    const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
    l1 += a * (rand() * 2 - 1 - l1); l2 += a * 0.5 * (l1 - l2);
    const v = (l1 - l2) * shape * vel;
    const [gl, gr] = fall ? [0.707, 0.707] : pan(Math.max(-0.8, Math.min(0.8, dir * (t / pre) * 0.8)));
    add(sfx, s0 + n, v * gl, v * gr);
  }
}
function pop(at, vel = 1, f0 = 620, f1 = 1250) { // sticker / like "pop"
  const s0 = Math.round(at * SR), len = Math.round(0.09 * SR);
  let ph = 0;
  for (let n = 0; n < len; n++) {
    const t = n / SR;
    ph += (2 * Math.PI * (f0 + (f1 - f0) * Math.min(1, t / 0.03))) / SR;
    const v = Math.sin(ph) * Math.exp(-t / 0.028) * Math.min(1, t / 0.002) * vel * 0.45;
    add(sfx, s0 + n, v, v);
  }
}

// ---------------- arrangement ----------------
const LOOP = [
  { root: 29, notes: [53, 56, 60, 63, 67] }, // Fm9    (808 F1)
  { root: 37, notes: [49, 53, 56, 60, 63] }, // Dbmaj9 (808 Db2)
  { root: 32, notes: [56, 60, 63, 67] },     // Abmaj7 (808 Ab1)
  { root: 31, notes: [55, 58, 60, 63] },     // Eb6/G  (808 G1)
];
const chordOf = (bar) => LOOP[bar % 4];
// hook phrases (beat, midi, length-in-beats)
const A = [[0, 72, 0.4], [0.5, 68, 0.2], [0.75, 72, 0.2], [1, 75, 0.6], [1.75, 72, 0.2], [2, 70, 0.4], [2.5, 68, 0.4], [3, 65, 0.8]];
const B = [[0, 72, 0.4], [0.5, 68, 0.2], [0.75, 72, 0.2], [1, 77, 0.45], [1.5, 75, 0.4], [2, 72, 0.4], [2.5, 70, 0.4], [3, 68, 0.8]];
const ANSWER = [[0.5, 75, 0.3], [1, 72, 0.3], [2.5, 68, 0.3], [3, 70, 0.6]]; // sparse over the fit check

function playHook(bar, phrase, transpose = 0, vel = 1, from = 0, to = 4) {
  phrase.forEach(([b, m, d]) => {
    if (b < from || b >= to) return;
    const at = T(bar, b);
    if (frozen(at) || at >= TOTAL) return;
    vox(at, m + transpose, d * BEAT, vel);
  });
}
const inRollWindow = (t) => DROP2 != null && t >= DROP2 - BEAT - 1e-6 && t < DROP2 - 1e-6;

// INTRO bars
for (let bar = 0; bar < DROP_BAR; bar++) {
  sawPad(T(bar, 0), chordOf(bar).notes, BAR * 0.97, 0.9);
  playHook(bar, A, 0, 0.7);
  if (bar === DROP_BAR - 1) [3, 3.25, 3.5].forEach((b) => hat(T(bar, b), 0.5));
}
riser(DROP1 - 0.07, 1.6, 1.0); // swell, then ~70 ms of silence before the drop (the inhale)

for (let bar = DROP_BAR; bar <= FINAL_BAR; bar++) {
  const c = chordOf(bar);
  const halfTime = bar === HALF_BAR;
  const final = bar === FINAL_BAR;
  const live = (b) => !frozen(T(bar, b)) && T(bar, b) < TOTAL;

  if (!final) sawPad(T(bar, 0), c.notes, BAR * 0.98, halfTime ? 0.75 : 1);
  else sawPad(T(bar, 0), c.notes, BEAT * 0.6, 1);

  if (final) { kick(T(bar, 0), 1); b808(T(bar, 0), c.root, BEAT * 0.55, 1); clap(T(bar, 0), 0.6); vox(T(bar, 0), 77, BEAT * 0.5, 0.9, false); continue; }

  if (halfTime) {
    kick(T(bar, 0), 1); kick(T(bar, 2.75), 0.6);
    b808(T(bar, 0), c.root, BEAT * 2.6, 0.95);
    b808(T(bar, 2.75), c.root + 12, BEAT * 1.1, 0.6);
    clap(T(bar, 2), 1);
    for (let k = 0; k < 12; k++) hat(T(bar, k / 3), k % 3 === 0 ? 0.85 : 0.45, false, -0.25);
    playHook(bar, ANSWER, 0, 0.75);
    continue;
  }

  // 808 + kick (trap: 1, a-of-2, and-of-3)
  [[0, 1.4, 1], [1.75, 0.6, 0.8], [2.5, 1.2, 0.9]].forEach(([b, d, v]) => {
    if (!live(b)) return;
    kick(T(bar, b), v);
    b808(T(bar, b), c.root + (b === 2.5 && bar % 2 === 0 ? 12 : 0), d * BEAT, v);
  });
  [1, 3].forEach((b) => { if (live(b)) clap(T(bar, b), 1); });

  // trap hats: 16ths with accents; triplet roll at the end of the bar before a special bar
  const rollBar = bar + 1 === HALF_BAR || bar + 1 === FINAL_BAR;
  for (let k = 0; k < 16; k++) {
    const b = k / 4;
    if (!live(b) || inRollWindow(T(bar, b))) continue;
    if (rollBar && b >= 3.5) { for (let r = 0; r < 3; r++) hat(T(bar, b + r / 12), 0.5 + r * 0.15); continue; }
    hat(T(bar, b), k % 4 === 0 ? 0.9 : k % 2 === 0 ? 0.65 : 0.4, k === 14 && bar === DROP_BAR);
  }

  // hook: A/B alternate; the drop-2 bar answers in A, then everything after drop 2 is up an octave
  if (DROP2_BAR != null && bar === DROP2_BAR) {
    playHook(bar, A, 0, 0.9, 0, Math.max(0, DROP2_BEAT - 1));
    playHook(bar, A, 12, 1, DROP2_BEAT, 4);
  } else if (DROP2_BAR != null && bar > DROP2_BAR) {
    playHook(bar, (bar - DROP2_BAR) % 2 === 1 ? B : A, 12, 0.9);
  } else {
    playHook(bar, (bar - DROP_BAR) % 2 === 0 ? A : B, 0, 1);
  }
}
// the snap-back after the freeze
if (EV.freeze && FZ1 < TOTAL) { const fb = Math.floor(FZ1 / BAR); kick(FZ1, 1); b808(FZ1, chordOf(fb).root, BEAT * 0.9, 1); }

// build into drop 2: snare roll (16ths -> 32nds) + short riser + impact
if (DROP2 != null) {
  [-1, -0.75, -0.5, -0.375, -0.25, -0.125].forEach((o, i) => snare(DROP2 + o * BEAT, 0.35 + i * 0.12));
  riser(DROP2 - 0.02, 0.9, 0.8);
  impact(DROP2, 0.8);
}
impact(DROP1, 0.9);

// SFX on picture events
shutter(DROP1 - 0.01, 0.55);
if (EV.freeze) shutter(FZ0 - 0.01, 1.0);
WHIPS.forEach((w) => whoosh(w.t, 0.5, w.dir));
if (DROP2 != null) whoosh(DROP2, 0.55, 0, true);
PILLS.forEach((t, i) => pop(t, 0.8, 600 + i * 60, 1200 + i * 120));
if (HEART != null) pop(HEART, 1.0, 380, 900);

// ---------------- processing ----------------
function lowpass(buf, fcAt) {
  for (const ch of buf) { let y = 0; for (let i = 0; i < N; i++) { const a = 1 - Math.exp((-2 * Math.PI * fcAt(i / SR)) / SR); y += a * (ch[i] - y); ch[i] = y; } }
}
function highpass(buf, fc) {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  for (const ch of buf) { let y = 0, px = 0; for (let i = 0; i < N; i++) { y = a * (y + ch[i] - px); px = ch[i]; ch[i] = y; } }
}
// intro "through a wall" filter on chords + hook, opens at the drop
const introFc = (s) => (s < DROP1 ? 700 + 600 * (s / DROP1) : 9000);
lowpass(hook, (s) => (frozen(s) ? 900 : introFc(s)));
lowpass(chords, (s) => (frozen(s) ? 500 : s < DROP1 ? introFc(s) : 3200));
highpass(chords, 140);
highpass(hook, 180);

// sidechain pump: chords and hook duck hard on every kick (the modern "breathing")
const kicks = KICKS.filter((k) => k >= DROP1 - 1e-6);
const pumpAt = (s) => { let g = 1; for (const k of kicks) { const d = s - k; if (d >= 0 && d < 0.35) g = Math.min(g, 1 - 0.6 * Math.exp(-d / 0.11)); } return g; };
for (let i = 0; i < N; i++) {
  const g = pumpAt(i / SR), gh = 1 - (1 - g) * 0.35;
  for (let ch = 0; ch < 2; ch++) { chords[ch][i] *= g; hook[ch][i] *= gh; }
}

// freeze: hard stop of drums/808 (anything ringing in), keys/hook only as muffled tails
for (let i = 0; i < N; i++) {
  const s = i / SR;
  if (frozen(s)) { for (let ch = 0; ch < 2; ch++) { drums[ch][i] = 0; bass808[ch][i] *= 0.0; } }
}

// stereo ping-pong delay (dotted 8th) + plate-ish reverb on the hook; reverb on chords and claps
function delay(buf, time, fb, mix) {
  const d = Math.round(time * SR);
  const out = stereo();
  for (let i = 0; i < N; i++) {
    const l = i >= d ? out[1][i - d] * fb + buf[0][i - d] : 0;
    const r = i >= d ? out[0][i - d] * fb + buf[1][i - d] : 0;
    out[0][i] = l; out[1][i] = r;
  }
  for (let ch = 0; ch < 2; ch++) for (let i = 0; i < N; i++) buf[ch][i] += out[ch][i] * mix;
}
function reverb(src, send) {
  const out = stereo();
  for (let ch = 0; ch < 2; ch++) {
    const sp = ch ? 23 : 0;
    const cs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ d: d + sp, b: new Float32Array(d + sp), i: 0, lp: 0 }));
    const as = [225, 556, 441].map((d) => ({ d, b: new Float32Array(d), i: 0 }));
    for (let n = 0; n < N; n++) {
      const x = src[ch][n] * send;
      let y = 0;
      for (const c of cs) { const o = c.b[c.i]; c.lp = o * 0.55 + c.lp * 0.45; c.b[c.i] = x + c.lp * 0.8; c.i = (c.i + 1) % c.d; y += o; }
      y /= cs.length;
      for (const a of as) { const o = a.b[a.i]; const v = -y + o; a.b[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.d; y = v; }
      out[ch][n] = y;
    }
  }
  return out;
}
delay(hook, BEAT * 0.75, 0.32, 0.28);
const rh = reverb(hook, 0.55), rc = reverb(chords, 0.3), rd = reverb(drums, 0.12), rs = reverb(sfx, 0.2);
for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) { hook[ch][n] += rh[ch][n]; chords[ch][n] += rc[ch][n]; drums[ch][n] += rd[ch][n]; sfx[ch][n] += rs[ch][n]; }

// ---------------- mix + write ----------------
const gains = { drums: 1.15, b808: 0.64, chords: 3.1, hook: 0.6, fx: 0.55 };
const mix = stereo();
for (let ch = 0; ch < 2; ch++)
  for (let n = 0; n < N; n++)
    mix[ch][n] = Math.tanh(1.15 * (drums[ch][n] * gains.drums + bass808[ch][n] * gains.b808 + chords[ch][n] * gains.chords + hook[ch][n] * gains.hook + fx[ch][n] * gains.fx)) / 1.15;

// ends: 8 ms fade-in; the song is cut (not faded) at the last frame, with a 25 ms de-click
function ends(buf) {
  for (let ch = 0; ch < 2; ch++) for (let n = 0; n < N; n++) {
    const s = n / SR;
    let g = Math.min(1, s / 0.008);
    if (s > TOTAL - 0.025) g *= Math.max(0, (TOTAL - s) / 0.025);
    buf[ch][n] *= g;
  }
}
[mix, drums, bass808, chords, hook, fx, sfx].forEach(ends);

let pk = 0;
for (const ch of mix) for (const v of ch) pk = Math.max(pk, Math.abs(v));
const norm = 0.8 / pk;
function writeWav(file, buf, g) {
  const len = Math.round(TOTAL * SR), data = Buffer.alloc(len * 6);
  let o = 0;
  for (let n = 0; n < len; n++) for (let ch = 0; ch < 2; ch++) { data.writeIntLE(Math.round(Math.max(-1, Math.min(1, buf[ch][n] * g)) * 8388607), o, 3); o += 3; }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * 6, 28); h.writeUInt16LE(6, 32); h.writeUInt16LE(24, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
  console.log("wrote", file);
}
writeWav(path.join(outDir, "song_full.wav"), mix, norm);
// stems carry 3 dB of headroom below the mix scale (summing them at +3 dB recreates the pre-saturation mix)
const STEM = norm * 0.7079;
writeWav(path.join(outDir, "stem_drums.wav"), drums, STEM * gains.drums);
writeWav(path.join(outDir, "stem_808.wav"), bass808, STEM * gains.b808);
writeWav(path.join(outDir, "stem_chords.wav"), chords, STEM * gains.chords);
writeWav(path.join(outDir, "stem_hook.wav"), hook, STEM * gains.hook);
writeWav(path.join(outDir, "stem_fx.wav"), fx, STEM * gains.fx);
writeWav(path.join(outDir, "sfx.wav"), sfx, STEM);
