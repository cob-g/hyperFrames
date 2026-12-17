// Original dark-synthwave score, synthesized deterministically from edit-plan.json.
// Default 100 BPM (the plan's), E minor (Em - C - G - D, one chord per bar).
// Sections follow the picture: quiet intro under the hero's voice, the DROP landing on the
// first time-stop (the picture freezes while the music explodes), a breath under
// "I feel power", a heartbeat-only inhale under the second time-stop, the climax groove
// with a lead for the GODLIKE/LEGENDARY run, and a pad-only outro under "So do I."
// Writes assets/audio/stems/{drums,bass,synth,fx}.wav and assets/audio/music-map.json.
// usage (from the project folder): node tools/score.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd(); // run from the project folder
const OUT = path.join(ROOT, 'assets/audio/stems');
fs.mkdirSync(OUT, { recursive: true });
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'edit-plan.json'), 'utf8'));
const voice = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/audio/voice-cues.json'), 'utf8')).cues;

const SR = 48000, B = plan.beat, S16 = B / 4, DUR = plan.duration, N = Math.ceil(DUR * SR), TAU = Math.PI * 2;
const at = (beat) => beat * B;

// ── deterministic noise ───────────────────────────────────────────────────────
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rnd = mulberry32(0x5e1e7a);
const noise = () => rnd() * 2 - 1;

// ── buffers ───────────────────────────────────────────────────────────────────
const stem = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const stems = { drums: stem(), bass: stem(), synth: stem(), fx: stem() };
const send = stem(), delaySend = stem();
function place(st, t, mono, gain = 1, pan = 0, rev = 0, dly = 0) {
  const s0 = Math.round(t * SR);
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = gain * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
  for (let i = 0; i < mono.length; i++) {
    const j = s0 + i; if (j < 0 || j >= N) continue;
    st.L[j] += mono[i] * gl; st.R[j] += mono[i] * gr;
    if (rev) { send.L[j] += mono[i] * gl * rev; send.R[j] += mono[i] * gr * rev; }
    if (dly) { delaySend.L[j] += mono[i] * gl * dly; delaySend.R[j] += mono[i] * gr * dly; }
  }
}
function biquad(type, f, q) {
  const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function filt(x, type, f, q = 0.707) {
  let k = biquad(type, typeof f === 'function' ? f(0) : f, q), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (typeof f === 'function' && i % 32 === 0) k = biquad(type, f(i), q);
    const y = k[0] * x[i] + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}
const buf = (sec) => new Float32Array(Math.max(1, Math.round(sec * SR)));
const sat = (v, d) => Math.tanh(v * d) / Math.tanh(d);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// ── instruments ───────────────────────────────────────────────────────────────
function kick(p = 1) {
  const x = buf(0.42); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; ph += TAU * (50 + 140 * Math.exp(-t / 0.028)) / SR;
    x[i] = sat(Math.sin(ph) * Math.exp(-t / 0.2) * p + (t < 0.003 ? noise() * 0.5 : 0), 1.6);
  }
  return x;
}
// Gated-reverb snare: body + noise into a dense tail that is cut hard at 210 ms.
function gatedSnare() {
  const x = buf(0.3); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; ph += TAU * 185 / SR;
    const gate = t < 0.21 ? 1 : Math.max(0, 1 - (t - 0.21) / 0.012);
    x[i] = (Math.sin(ph) * Math.exp(-t / 0.05) * 0.7 + noise() * (Math.exp(-t / 0.05) * 0.8 + 0.32)) * gate;
  }
  filt(x, 'hp', 220); filt(x, 'lp', 7500);
  return x;
}
function hat(open = false) {
  const x = buf(open ? 0.28 : 0.05);
  for (let i = 0; i < x.length; i++) x[i] = noise() * Math.exp(-(i / SR) / (open ? 0.09 : 0.014));
  return filt(filt(x, 'hp', 8000), 'hp', 8000);
}
function saw(freq, len, detunes = [-0.11, -0.05, 0, 0.05, 0.11], ph0 = 0) {
  const x = buf(len), ph = detunes.map((_, k) => (ph0 + k * 0.137) % 1);
  for (let i = 0; i < x.length; i++) {
    let v = 0;
    detunes.forEach((d, k) => { ph[k] = (ph[k] + hz(freq + d) / SR) % 1; v += ph[k] * 2 - 1; });
    x[i] = v / detunes.length;
  }
  return x;
}
function pad(midis, len, cutoff) {
  const x = buf(len);
  for (const m of midis) { const s = saw(m, len, [-0.14, -0.07, 0, 0.07, 0.14]); for (let i = 0; i < x.length; i++) x[i] += s[i] / midis.length; }
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] *= Math.min(1, t / 0.5) * Math.min(1, (len - t) / 0.6); }
  return filt(x, 'lp', cutoff, 0.8);
}
function pluck(m, len = 0.22, bright = 1) {
  const x = buf(len), s = saw(m, len, [-0.04, 0.04]);
  for (let i = 0; i < x.length; i++) x[i] = s[i] * Math.exp(-(i / SR) / 0.09);
  return filt(x, 'lp', (i) => 600 + 4200 * bright * Math.exp(-(i / SR) / 0.05), 1.2);
}
function bassNote(m, len) {
  const x = buf(len), s = saw(m, len, [-0.03, 0.03]); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; ph += TAU * hz(m - 12) / SR;
    x[i] = (s[i] * 0.55 + Math.sin(ph) * 0.6) * Math.min(1, t / 0.004) * Math.exp(-t / (len * 0.9));
  }
  return filt(x, 'lp', (i) => 300 + 1200 * Math.exp(-(i / SR) / 0.06), 1.1);
}
function lead(m, len) {
  const x = buf(len), s = saw(m, len, [-0.06, 0, 0.06]);
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, vib = 1 + 0.004 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3);
    x[i] = s[Math.min(x.length - 1, Math.floor(i * vib))] * Math.min(1, t / 0.02) * Math.min(1, (len - t) / 0.08);
  }
  return filt(x, 'lp', 3200, 0.9);
}
function riser(len) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] = noise() * u ** 2.4; }
  return filt(x, 'bp', (i) => 300 * 2 ** (5 * i / x.length), 1.3);
}
function revSwell(len) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) x[i] = noise() * (i / x.length) ** 3;
  return filt(x, 'hp', 2200);
}
function boom(len = 2.6, size = 1) {
  const x = buf(len); let ph = 0;
  for (let i = 0; i < x.length; i++) { const t = i / SR; ph += TAU * (32 + 50 * Math.exp(-t / 0.2)) / SR; x[i] = sat(Math.sin(ph) * Math.exp(-t / (0.9 * size)), 2) * 0.9; }
  const n = buf(0.6);
  for (let i = 0; i < n.length; i++) n[i] = noise() * Math.exp(-(i / SR) / 0.12);
  filt(n, 'lp', 1800);
  for (let i = 0; i < n.length; i++) x[i] += n[i] * 0.8 * size;
  return x;
}
function crash(len = 2.6) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) x[i] = noise() * Math.exp(-(i / SR) / 0.8) * Math.min(1, i / 96);
  return filt(x, 'hp', 4500);
}
function heartbeat() {
  const x = buf(0.6); let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR; ph += TAU * 48 / SR;
    x[i] = Math.sin(ph) * (Math.exp(-t / 0.06) + (t > 0.2 ? 0.7 * Math.exp(-(t - 0.2) / 0.07) : 0));
  }
  return x;
}
function rewindWhir(len) {
  const x = buf(len); let ph = 0, ph2 = 0;
  for (let i = 0; i < x.length; i++) {
    const u = i / x.length, f = 180 * 2 ** (u * 3.2);
    ph += TAU * f / SR; ph2 += TAU * f * 1.5 / SR;
    const chatter = 0.6 + 0.4 * Math.sin(TAU * (14 + 30 * u) * i / SR);
    x[i] = ((((ph / TAU) % 1) * 2 - 1) * 0.4 + Math.sin(ph2) * 0.3 + noise() * 0.25) * chatter * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.5;
  }
  filt(x, 'bp', (i) => 600 * 2 ** (3 * i / x.length), 0.9);
  const c = crash(len).reverse();
  for (let i = 0; i < x.length; i++) x[i] = x[i] * 0.9 + c[i] * 0.6;
  return x;
}
function tick() { const x = buf(0.03); for (let i = 0; i < x.length; i++) x[i] = noise() * Math.exp(-(i / SR) / 0.004); return filt(x, 'bp', 3800, 3); }
function whoosh(len = 0.5) {
  const x = buf(len);
  for (let i = 0; i < x.length; i++) x[i] = noise() * Math.sin(Math.PI * i / x.length) ** 2;
  return filt(x, 'bp', (i) => 400 + 3600 * Math.sin(Math.PI * i / x.length), 1.2);
}

// ── harmony ───────────────────────────────────────────────────────────────────
// Em, C, G, D (pads in octave 3-4, bass roots in octave 2)
const CH = [{ pad: [52, 55, 59, 64], root: 40, arp: [64, 67, 71, 76] }, { pad: [48, 52, 55, 60], root: 36, arp: [60, 64, 67, 72] },
  { pad: [50, 55, 59, 62], root: 43, arp: [62, 67, 71, 74] }, { pad: [50, 54, 57, 62], root: 38, arp: [62, 66, 69, 74] }];
const chordAt = (beat) => CH[Math.floor(beat / 4) % 4];

// ── section map (beats) ───────────────────────────────────────────────────────
// Structure comes from the plan: the first time-stop (a freeze before its impact) is the
// DROP, the second is the heartbeat INHALE, a clip with role 'breath' thins the arrangement,
// and role 'outro' takes the drums out. Every other major impact gets a hit.
const toBeat = (t) => Math.round((t / B) * 4) / 4;
const majorsAfter = (c, t0) => c.impacts.filter((i) => i.s >= 1 && i.t >= t0 - 1e-6).map((i) => i.t);
const stops = plan.clips.filter((c) => c.freeze && majorsAfter(c, c.freeze[0]).length);
if (!stops.length) throw new Error('score.mjs needs at least one clip with a freeze before its impact');
const drop = toBeat(stops[0].freeze[0]);
const imp1 = toBeat(majorsAfter(stops[0], stops[0].freeze[0])[0]);
const inhale = stops[1] ? [toBeat(stops[1].freeze[0]), toBeat(majorsAfter(stops[1], stops[1].freeze[0])[0])] : [Infinity, Infinity];
const imp2 = inhale[1];
const br = plan.clips.find((c) => c.role === 'breath');
const breath = br ? [br.startBeat, br.startBeat + br.beats] : [Infinity, Infinity];
const O = plan.clips.find((c) => c.role === 'outro');
const end = O ? O.startBeat : plan.totalBeats;
const minorHits = plan.clips.flatMap((c) => c.impacts.filter((i) => i.s >= 1).map((i) => toBeat(i.t))).filter((b) => b !== imp1 && b !== imp2);
// plan.score.pulse: [fromBeat, toBeat] ranges that play a half-time pulse instead of the quiet intro.
const pulse = (plan.score && plan.score.pulse) ? (Array.isArray(plan.score.pulse[0]) ? plan.score.pulse : [plan.score.pulse]) : [];
const inPulse = (b) => pulse.some(([a, z]) => b >= a && b < z);
const mode = (b) => b < drop ? (inPulse(b) ? 'half' : 'intro') : b < imp1 ? 'groove' : (b >= breath[0] && b < breath[1]) ? 'breath'
  : b < inhale[0] ? 'groove' : b < imp2 ? 'inhale' : b < end ? 'climax' : 'outro';
const cues = [];
const cue = (beat, what, why) => cues.push({ t: +at(beat).toFixed(3), beat, what, why });

// Pads: every bar; brightness follows the section.
for (let bar = 0; bar < plan.totalBeats / 4; bar++) {
  const b = bar * 4, m = mode(b), c = chordAt(b);
  const cut = { intro: 900 + 140 * bar, half: 1800, groove: 2600, breath: 1400, inhale: 700, climax: 3400, outro: Math.max(500, 2000 - (b - end) * 150) }[m];
  const g = { intro: 0.55, half: 0.45, groove: 0.4, breath: 0.6, inhale: 0.55, climax: 0.42, outro: 0.6 }[m];
  place(stems.synth, at(b), pad(c.pad, 4 * B + 0.5, cut), g, 0, 0.35);
}
// Arp: 16ths up the chord with a dotted-eighth delay; filtered open in the intro.
for (let s = 0; s < plan.totalBeats * 4; s++) {
  const b = s / 4, m = mode(b); if (m === 'inhale') continue;
  const c = chordAt(b), note = c.arp[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]] + (m === 'climax' && s % 16 >= 8 ? 12 : 0);
  const bright = { intro: Math.min(1, 0.15 + b / 22), half: 0.6, groove: 1, breath: 0.35, climax: 1, outro: Math.max(0.1, 0.6 - (b - end) * 0.06) }[m];
  const g = { intro: 0.22, half: 0.18, groove: 0.2, breath: 0.16, climax: 0.2, outro: 0.16 }[m];
  place(stems.synth, at(b), pluck(note, 0.24, bright), g, s % 2 ? 0.35 : -0.35, 0.12, 0.35);
}
// Bass: 8th-note pulse on the root (octave jump on the off-beat) in grooves.
for (let s = 0; s < plan.totalBeats * 2; s++) {
  const b = s / 2, m = mode(b);
  if (m === 'intro' && b < 8) continue;
  if (m === 'inhale' || m === 'outro') continue;
  const c = chordAt(b), g = m === 'intro' ? 0.25 : m === 'half' ? 0.35 : m === 'breath' ? 0.3 : 0.5;
  place(stems.bass, at(b), bassNote(c.root + (s % 2 ? 12 : 0), B / 2 * 0.9), g);
}
// Drums.
for (let s = 0; s < plan.totalBeats * 4; s++) {
  const b = s / 4, m = mode(b), pos = s % 16;
  if (m === 'groove' || m === 'climax') {
    if (pos % 4 === 0) place(stems.drums, at(b), kick(), 0.95);
    if (pos === 4 || pos === 12) place(stems.drums, at(b), gatedSnare(), 0.55, 0, 0.3);
    if (pos % 2 === 0) place(stems.drums, at(b), hat(), pos % 4 === 2 ? 0.26 : 0.14, 0.3);
    if (m === 'climax' && pos % 4 === 2) place(stems.drums, at(b), hat(true), 0.12, -0.3);
    if (m === 'climax' && pos % 2 === 1) place(stems.drums, at(b), hat(), 0.08, 0.3);
  } else if (m === 'half') {  // half-time pulse: kick on 1, gated snare on 3, quarter hats
    if (pos === 0) place(stems.drums, at(b), kick(0.9), 0.8);
    if (pos === 8) place(stems.drums, at(b), gatedSnare(), 0.4, 0, 0.35);
    if (pos % 4 === 2) place(stems.drums, at(b), hat(), 0.12, 0.3);
  } else if (m === 'breath' && pos === 0) place(stems.drums, at(b), kick(0.8), 0.7);
  else if (m === 'inhale') {
    if (pos === 0 || pos === 8) place(stems.drums, at(b), heartbeat(), 0.8);
    if (b >= inhale[1] - 4) place(stems.drums, at(b), tick(), 0.05 + 0.25 * (b - (inhale[1] - 4)) / 4, 0.2);
  }
}
// Lead for the climax: eight bars of a falling-then-rising figure in E minor.
const LEAD = [[0, 76, 1.5], [1.5, 74, 0.5], [2, 71, 2], [4, 72, 1.5], [5.5, 71, 0.5], [6, 67, 2], [8, 74, 1.5], [9.5, 72, 0.5], [10, 71, 2], [12, 69, 1], [13, 71, 1], [14, 74, 2],
  [16, 76, 1.5], [17.5, 79, 0.5], [18, 78, 2], [20, 76, 3], [23, 74, 1], [24, 71, 2], [26, 74, 2], [28, 76, 4]];
for (const [b, m, len] of LEAD) { const gb = imp2 + 4 + b; if (gb < end) place(stems.synth, at(gb), lead(m, len * B * 0.95), 0.32, 0.1, 0.3, 0.25); }

// FX and impacts.
const riserFrom = Math.max(4, drop - ((plan.score && plan.score.riser_max_beats) || 16));
place(stems.fx, at(riserFrom), riser(at(drop) - at(riserFrom) - S16), 0.35); cue(riserFrom, 'riser', 'build into the drop');
place(stems.fx, at(drop - 1.25), revSwell(B), 0.4);
place(stems.fx, at(drop), boom(3, 1.2), 0.9); place(stems.fx, at(drop), crash(3), 0.5, 0, 0.3);
place(stems.fx, at(drop), whoosh(0.7), 0.4); cue(drop, 'DROP', 'time stops mid-flight; the music arrives');
place(stems.fx, at(imp1 - 3), riser(at(3) - S16), 0.3);
place(stems.fx, at(imp1), boom(2.6, 1.1), 0.9); place(stems.fx, at(imp1), crash(), 0.5, 0, 0.3); cue(imp1, 'impact', 'first time-stop lands');
for (const h of minorHits) { place(stems.fx, at(h), boom(1.6, 0.7), 0.6); place(stems.fx, at(h), crash(1.6), 0.35, 0, 0.3); cue(h, 'hit', 'kill'); }
if (Number.isFinite(inhale[0])) {
  place(stems.fx, at(inhale[0]), boom(2.2, 0.9), 0.6); cue(inhale[0], 'freeze', 'second time-stop: heartbeat only');
  place(stems.fx, at(inhale[1] - 4), riser(at(4) - S16), 0.45);
  place(stems.fx, at(inhale[1] - 1.25), revSwell(B), 0.5);
}
if (Number.isFinite(imp2)) { place(stems.fx, at(imp2), boom(3, 1.3), 1.0); place(stems.fx, at(imp2), crash(3), 0.55, 0, 0.35); cue(imp2, 'SLAM', 'second time-stop lands; climax'); }
place(stems.fx, at(end), boom(3.4, 1.2), 0.8); place(stems.fx, at(end), crash(3.4), 0.4, 0, 0.5); cue(end, 'outro', 'drums out, pad + arp under the closing line');
for (const c of plan.clips.slice(1)) place(stems.fx, at(c.startBeat) - 0.25, whoosh(0.5), 0.22);
// plan.sfx: extra cues from edit.json, e.g. {"type": "rewind", "beat": 9, "beats": 1}.
for (const fx of plan.sfx || []) {
  const t = at(fx.beat), len = at(fx.beats || 1);
  if (fx.type === 'rewind') place(stems.fx, t, rewindWhir(len), fx.gain ?? 0.7);
  else if (fx.type === 'riser') place(stems.fx, t, riser(len), fx.gain ?? 0.45);
  else if (fx.type === 'boom') place(stems.fx, t, boom(len, 1), fx.gain ?? 0.8);
  else if (fx.type === 'whoosh') place(stems.fx, t, whoosh(len), fx.gain ?? 0.4);
  cue(fx.beat, fx.type, fx.why || 'edit.json sfx');
}

// ── reverb + delay returns into fx ────────────────────────────────────────────
function reverb(inp, sp) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => Math.round((d + sp) * SR / 44100));
  const aps = [556, 441, 341, 225].map((d) => Math.round((d + sp) * SR / 44100));
  const out = new Float32Array(N), cb = combs.map((d) => ({ b: new Float32Array(d), i: 0, s: 0 })), ab = aps.map((d) => ({ b: new Float32Array(d), i: 0 }));
  for (let n = 0; n < N; n++) {
    let acc = 0; const x = inp[n] * 0.015;
    for (const c of cb) { const y = c.b[c.i]; c.s = y * 0.75 + c.s * 0.25; c.b[c.i] = x + c.s * 0.86; c.i = (c.i + 1) % c.b.length; acc += y; }
    for (const a of ab) { const y = a.b[a.i]; a.b[a.i] = acc + y * 0.5; acc = y - acc; a.i = (a.i + 1) % a.b.length; }
    out[n] = acc;
  }
  return out;
}
const rvL = reverb(send.L, 0), rvR = reverb(send.R, 23);
const dt = Math.round(B * 0.75 * SR);
for (let i = 0; i < N; i++) {
  stems.fx.L[i] += rvL[i] * 3; stems.fx.R[i] += rvR[i] * 3;
  if (i >= dt) { delaySend.L[i] += delaySend.R[i - dt] * 0.45; delaySend.R[i] += delaySend.L[i - dt] * 0.45; }
  stems.synth.L[i] += delaySend.L[i] * 0.5; stems.synth.R[i] += delaySend.R[i] * 0.5;
}

// ── sidechain pump on bass + synth from the kick grid; true silence before slams ──
for (let s = 0; s < plan.totalBeats; s++) {
  const m = mode(s); if (m !== 'groove' && m !== 'climax') continue;
  const i0 = Math.round(at(s) * SR), len = Math.round(0.18 * SR);
  for (const name of ['bass', 'synth']) for (const ch of ['L', 'R']) for (let i = 0; i < len && i0 + i < N; i++) stems[name][ch][i0 + i] *= 0.45 + 0.55 * (i / len) ** 0.7;
}
for (const b of [drop, imp1, imp2].filter(Number.isFinite)) {
  const g0 = Math.round((at(b) - S16) * SR), g1 = Math.round(at(b) * SR) - 1, r = Math.round(0.004 * SR);
  for (const st of Object.values(stems)) for (const ch of ['L', 'R']) for (let j = g0 - r; j < g1; j++) {
    if (j < 0) continue;
    st[ch][j] *= j < g0 ? 1 - (j - (g0 - r)) / r : j > g1 - r ? (j - (g1 - r)) / r : 0;
  }
  cue(b - 0.25, 'silence 1/16', 'inhale');
}
// Fade the tail.
const F = Math.round(1.4 * SR);
for (const st of Object.values(stems)) for (const ch of ['L', 'R']) for (let i = 0; i < F; i++) st[ch][N - 1 - i] *= (i / F) ** 1.5;

function writeWav(file, L, R) {
  const data = Buffer.alloc(N * 8);
  for (let i = 0; i < N; i++) { data.writeFloatLE(L[i], i * 8); data.writeFloatLE(R[i], i * 8 + 4); }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32);
  h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}
for (const [name, st] of Object.entries(stems)) writeWav(path.join(OUT, `${name}.wav`), st.L, st.R);
const sections = [];
for (let s = 0; s < plan.totalBeats * 4; s++) { const m = mode(s / 4); if (!sections.length || sections.at(-1).mode !== m) sections.push({ from: +at(s / 4).toFixed(2), mode: m }); }
fs.writeFileSync(path.join(ROOT, 'assets/audio/music-map.json'), JSON.stringify({ bpm: plan.bpm, key: 'E minor', duration: DUR, sections, cues: cues.sort((a, b) => a.t - b.t), voice: voice.map((v) => ({ id: v.id, out: v.out })) }, null, 1));
console.log(sections.map((s) => `${s.from}:${s.mode}`).join('  '));
