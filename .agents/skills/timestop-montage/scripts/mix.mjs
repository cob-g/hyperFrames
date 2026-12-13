// Mix score stems + time-mapped game audio + voice lines into assets/audio/soundtrack.wav.
// Music and game sound duck under Selena's lines (and less under announcer calls); then a
// measured gain stage + limiter lands -14 LUFS integrated (YouTube) without dynamic loudnorm.
// usage (from the project folder): node tools/mix.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd(); // run from the project folder
const A = (p) => path.join(ROOT, 'assets/audio', p);
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'edit-plan.json'), 'utf8'));
const voice = JSON.parse(fs.readFileSync(A('voice-cues.json'), 'utf8')).cues;
const DUR = plan.duration, SR = 48000, N = Math.round(DUR * SR);

// Defaults suit a score-led edit; edit.json "mix" ({gain, duck}) overrides them per edit
// (e.g. a story cut where real game sound is the base and the score sits under it).
const GAIN = { drums: 0.42, bass: 0.4, synth: 0.36, fx: 0.38, game: 0.9, voice: 1.25, ...((plan.mix || {}).gain || {}) };
const DUCK = { hero: { music: 0.42, game: 0.3 }, call: { music: 0.7, game: 0.55 }, ...((plan.mix || {}).duck || {}) };

// Duck envelopes (linear gain), 60 ms attack before the line, 250 ms release after.
function envelope(bus) {
  const env = new Float32Array(N).fill(1);
  for (const c of voice) {
    if (!DUCK[c.kind] || !c.out) continue;  // e.g. "mute" cues place no audio
    const g = DUCK[c.kind][bus], a = Math.round((c.out[0] - 0.06) * SR), b = Math.round((c.out[1] + 0.05) * SR);
    const att = Math.round(0.06 * SR), rel = Math.round(0.25 * SR);
    for (let i = Math.max(0, a); i < Math.min(N, b + rel); i++) {
      const u = i < a + att ? (i - a) / att : i > b ? 1 - (i - b) / rel : 1;
      env[i] = Math.min(env[i], 1 - (1 - g) * Math.max(0, Math.min(1, u)));
    }
  }
  return env;
}
function writeEnv(file, env) {
  const data = Buffer.from(env.buffer), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32);
  h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}
writeEnv(A('duck-music.wav'), envelope('music'));
writeEnv(A('duck-game.wav'), envelope('game'));

function ff(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  return r.stderr;
}
const inputs = ['stems/drums.wav', 'stems/bass.wav', 'stems/synth.wav', 'stems/fx.wav', 'game-audio.wav', 'voice.wav', 'duck-music.wav', 'duck-game.wav'].map(A);
const graph = [
  '[0]aresample=48000,volume=' + GAIN.drums + '[d]', '[1]aresample=48000,volume=' + GAIN.bass + '[b]',
  '[2]aresample=48000,volume=' + GAIN.synth + '[s]', '[3]aresample=48000,volume=' + GAIN.fx + '[f]',
  '[d][b][s][f]amix=inputs=4:normalize=0[music0]',
  '[6]aformat=channel_layouts=stereo[dm]', '[music0][dm]amultiply[music]',
  '[4]aresample=48000,highpass=f=60,volume=' + GAIN.game + '[g0]', '[7]aformat=channel_layouts=stereo[dg]', '[g0][dg]amultiply[game]',
  '[5]aresample=48000,volume=' + GAIN.voice + '[v]',
  `[music][game][v]amix=inputs=3:normalize=0,atrim=0:${DUR},apad=whole_dur=${DUR}[pre]`,
];
const pre = A('soundtrack-premaster.wav');
ff([...inputs.flatMap((f) => ['-i', f]), '-filter_complex', graph.join(';'), '-map', '[pre]', '-c:a', 'pcm_f32le', pre]);

const measure = (f) => {
  const s = ff(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  return { I: +s.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0], TP: +s.match(/Peak:\s+(-?[\d.]+) dBFS/g).pop().match(/-?[\d.]+/)[0] };
};
const m = measure(pre), out = A('soundtrack.wav');
let gain = -14 - m.I, fin;
for (let pass = 0; pass < 4; pass++) {
  ff(['-i', pre, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:attack=1.5:release=80:level=false`, '-ar', '48000', '-c:a', 'pcm_s24le', out]);
  fin = measure(out);
  if (Math.abs(fin.I + 14) < 0.15) break;
  gain += -14 - fin.I;
}
fs.writeFileSync(A('mix.json'), JSON.stringify({ gains: GAIN, duck: DUCK, premaster: m, masterGainDb: +gain.toFixed(2), final: fin }, null, 1));
console.log(`premaster ${m.I} LUFS → gain ${gain.toFixed(2)} dB → soundtrack ${fin.I} LUFS, true peak ${fin.TP} dBTP`);
