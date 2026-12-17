// Source for hype-plan.js. Each state sits on an accent in assets/hits-dense.json (a measured
// hit or tick, or a 16th-grid band accent from scripts/grid-accents.mjs) or on a bare 16th
// slot, then leads it by one frame. Run: node plan-src.mjs  (rewrites hype-plan.js)
import { readFileSync, writeFileSync } from 'node:fs';

const FPS = 30;
const map = JSON.parse(readFileSync(new URL('./assets/hits-dense.json', import.meta.url), 'utf8'));
const { anchor, slot } = map.grid;
const lead = t => Math.floor((Math.round(t * FPS) - 1) / FPS * 1000) / 1000;
const accentNear = t => map.hits.find(h => Math.abs(Math.round(h.t * FPS) - Math.round(t * FPS)) <= 1);

// [id, where, on, shot, move]. where: 'kNN' = 16th slot NN, or seconds of a measured hit/tick.
// on: hit | tick (validated against the dense accents) | free (deliberate off-accent step).
const S = [
  // A. Ignition: one rider, one slow camera glide; every effect until the drop is a look of this shot
  ['impact', 0.056, 'hit', 'hero', 'flash + punch; slow glide around the seated rider at sunset'],
  ['glint', 'k4', 'tick', 'hero', 'thermal strip across his visor'],
  ['glint-2', 'k6', 'tick', 'hero', 'negative strip across the tank'],
  // B. Colour slats: each tick slides in a bar of the same shot in another look
  ['slat-1', 0.784, 'tick', 'hero', 'slat: thermal'],
  ['slat-2', 0.969, 'tick', 'hero', 'slat: neon'],
  ['slat-3', 1.149, 'tick', 'hero', 'slat: negative'],
  ['slat-4', 1.333, 'tick', 'hero', 'slat: fiery'],
  ['slat-5', 1.511, 'tick', 'hero', 'slat: RGB split'],
  ['slat-6', 'k18', 'tick', 'hero', 'slat: crimson'],
  // C. Break-up
  ['glitch', 1.876, 'tick', 'hero', 'slats shatter into thermal and mosaic blocks that jump every 16th'],
  ['strobe', 2.06, 'tick', 'hero', '2-frame negative'],
  // D. Inhale
  ['inhale', 2.28, 'tick', 'hero', 'letterbox closes to a slit on his visor; push in'],
  ['jolt', 2.572, 'tick', 'hero', 'slit snaps tighter'],
  // E. Drop: the same rider rides off in slow motion; accents ride on top of one continuous shot
  ['drop', 2.963, 'hit', 'ride-slow', 'bars slam open on the slow-motion ride, flash, shake'],
  ['ride-neg', 'k34', 'free', 'ride-slow', '2-frame negative'],
  ['eyes', 'k36', 'tick', 'ride-slow', 'thermal strips across his helmet and the wheels'],
  ['echo', 3.507, 'hit', 'ride-slow', 'cyan and pink echoes trail the rider'],
  ['ride-rgb', 'k40', 'tick', 'ride-slow', '2-frame RGB split'],
  ['helmet', 'k41', 'tick', 'towers-helm', 'his helmet, slow orbit'],
  ['hd-rgb', 'k43', 'tick', 'towers-helm', 'RGB split jolt'],
  ['thermal', 4.053, 'hit', 'towers-helm', 'thermal helmet'],
  ['dive-1', 'k45', 'free', 'towers-helm', 'zoom step into the visor'],
  ['dive-2', 'k46', 'free', 'towers-helm', 'zoom step'],
  ['dive-3', 'k47', 'free', 'towers-helm', 'zoom step'],
  // F. Freeze (true silence): time stops on his helmet
  ['void', 4.433, 'free', 'helm-still', 'freeze frame, drained of colour, slow push'],
  ['dot-1', 4.533, 'free', 'helm-still', 'cyan dot on the visor'],
  ['dot-2', 4.633, 'free', 'helm-still', 'pink dot on the visor'],
  // G. Slam: the letterbox breaks for the first time
  ['slam', 4.785, 'hit', 'smoke-v', 'full 9:16 frame, flash, heavy shake'],
  ['stack', 'k56', 'tick', 'wheelie', 'three stacked bands'],
  ['stack-2', 'k58', 'tick', 'wheelie', 'outer bands swap'],
  ['collapse', 5.514, 'tick', 'wheelie', 'outer bands shut; cross window behind the rider'],
  ['wipe', 5.649, 'tick', 'wheelie', 'dark rider sweeps across'],
  // H. Phrase two
  ['visor', 5.871, 'hit', 'visor', 'visor close-up'],
  ['micro', 'k66', 'free', 'visor', 'tracked thermal micro-mask on the visor'],
  ['spill', 'k68', 'tick', 'visor', 'thermal spills out to the whole band'],
  ['body', 6.417, 'hit', 'side', 'body-as-window over trees'],
  ['body-2', 'k72', 'tick', 'side', 'world swap behind the silhouette: city'],
  ['body-3', 'k74', 'tick', 'side', 'world swap: light trails'],
  ['stoppie', 6.962, 'hit', 'stoppie', 'night stoppie, tilt right'],
  ['tilt', 'k78', 'free', 'stoppie-close', 'closer wheel, tilt left'],
  ['spin', 'k80', 'tick', 'spin', 'level; rider faces camera'],
  ['spin-red', 'k81', 'tick', 'spin', 'crimson frame'],
  ['spin-neg', 'k82', 'tick', 'spin', 'negative frame'],
  ['pass', 7.689, 'hit', 'pass', 'pass-by'],
  ['freeze', 'k86', 'tick', 'pass', 'negative world, white-outlined frozen rider'],
  ['pills', 'k88', 'tick', 'pass', 'pills rise with the highway'],
  ['roll-1', 8.396, 'tick', 'highway', 'pills full, zoom step'],
  ['roll-2', 8.535, 'tick', 'highway', 'negative, zoom step'],
  ['roll-3', 8.657, 'tick', 'highway', 'zoom step'],
  // I. Phrase three
  ['highway', 8.781, 'hit', 'highway-slow', 'zoom resets; the highway drops into slow motion and the view pans'],
  ['strip', 'k100', 'tick', 'highway', 'kaleidoscope strip'],
  ['kaleido', 9.326, 'hit', 'kaleido', 'mirror world with negative twins'],
  ['twins-swap', 'k104', 'tick', 'kaleido', 'twins swap sides, hue shift'],
  ['triptych', 9.871, 'hit', 'kaleido', 'real rider drops in'],
  ['trip-hue', 'k110', 'tick', 'kaleido', 'world hue flips'],
  ['grid', 'k112', 'tick', 'burn', '2x2 grid builds one cell per 16th'],
  ['slashes', 10.598, 'hit', 'ride', 'slashes reveal the ride'],
  ['slash-full', 'k118', 'tick', 'ride', 'ride full'],
  ['duo', 'k120', 'tick', 'duo', 'duo wheelies'],
  ['stutter-1', 'k121', 'free', 'toward', 'zoom step toward camera'],
  ['stutter-2', 'k123', 'tick', 'toward', 'zoom step, negative'],
  ['stutter-3', 11.332, 'tick', 'toward', 'zoom step'],
  ['stutter-4', 11.465, 'tick', 'toward', 'zoom step, crimson'],
  ['stutter-5', 'k127', 'free', 'toward', 'zoom step'],
  // J. Phrase four
  ['pop', 11.689, 'hit', 'wheelie-sq', 'rider breaks out of the band'],
  ['pop-world', 'k130', 'tick', 'wheelie-sq', 'thermal world behind the rider'],
  ['stack-b', 'k132', 'tick', 'wheelie-sq', 'stacked bands open behind the rider'],
  ['card', 12.235, 'hit', 'dusk-hwy', 'tilted card behind the frozen negative rider'],
  ['card-2', 'k136', 'tick', 'dusk-hwy', 'second card'],
  ['card-3', 'k138', 'tick', 'dusk-hwy', 'third card'],
  ['torn', 12.78, 'hit', 'sitter', 'torn window behind the profile; slow pan across him until the blinds'],
  ['torn-2', 13.026, 'tick', 'sitter', 'torn window swaps to light trails'],
  ['glow', 'k144', 'tick', 'sitter', 'cyan glow outline, world dims'],
  ['glow-2', 13.239, 'tick', 'sitter', 'pink glow'],
  ['neon', 13.507, 'hit', 'sitter', 'neon world'],
  ['neon-shake', 'k149', 'tick', 'sitter', 'shake'],
  ['strobe-a', 'k152', 'tick', 'sitter', 'RGB frame'],
  ['strobe-b', 'k153', 'tick', 'sitter', 'inverted frame'],
  ['blinds', 14.204, 'tick', 'hero', 'blinds close to the first frame'],
  ['loop', 14.475, 'tick', 'hero', 'first frame'],
];

const states = S.map(([id, where, on, shot, move]) => {
  let t = typeof where === 'number' ? where : anchor + Number(where.slice(1)) * slot;
  if (on !== 'free' && typeof where === 'string') {
    const a = accentNear(t);
    if (!a) throw new Error(`${id}: no accent near slot ${where} (${t.toFixed(3)}s); mark it free or move it`);
    t = a.t;
  }
  return { id, at: on === 'free' && typeof where === 'number' ? where : lead(t), on, shot, move };
});
for (let i = 1; i < states.length; i++) if (states[i].at <= states[i - 1].at) throw new Error(`${states[i].id} is not after ${states[i - 1].id}`);

const plan = { fps: FPS, duration: 14.6, audio: 'assets/audio/track.wav', hits: 'assets/hits-dense.json', loop: { shot: 'hero', maxTail: 0.4 }, minStateFrames: 2, states };
const lines = states.map(s => '    ' + JSON.stringify(s));
writeFileSync(new URL('./hype-plan.js', import.meta.url), `window.HYPE_PLAN = ${JSON.stringify({ ...plan, states: [] }, null, 2).replace('"states": []', `"states": [\n${lines.join(',\n')}\n  ]`)};\n`);
console.log(`${states.length} states, ${(states.length / plan.duration).toFixed(1)} per second`);
