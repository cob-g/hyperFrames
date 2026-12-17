import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { hitMap } from '../scripts/hit-map.mjs';
import { gridAccents } from '../scripts/grid-accents.mjs';
import { validate, loadPlan } from '../scripts/validate-hit-sync.mjs';
import { framing } from '../.agents/skills/hype-mask-edit/scripts/prep-shots.mjs';

const root = resolve(import.meta.dirname, '..');
const HITS = [1.6, 2.0, 2.8, 3.2, 4.0, 4.4, 5.2, 5.6]; // phrase: every 1.2 s, offsets 0 and 0.4
const TICKS = [0.4, 0.7, 1.0, 1.3];
const SILENCE = [3.45, 3.85];

// Synthetic track: a low noise bed, quiet ticks, loud decaying bursts, and one digital silence.
function track() {
  const sr = 48000, n = sr * 6.5, s = new Float32Array(n);
  let seed = 7;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32 * 2 - 1; };
  for (let i = 0; i < n; i++) s[i] = rnd() * 0.01;
  const burst = (t0, amp, tau) => { for (let i = Math.round(t0 * sr), k = 0; k < sr * 0.25 && i < n; i++, k++) s[i] += rnd() * amp * Math.exp(-k / sr / tau); };
  TICKS.forEach(t => burst(t, 0.06, 0.02));
  HITS.forEach(t => burst(t, 0.9, 0.04));
  for (let i = Math.round(SILENCE[0] * sr); i < Math.round(SILENCE[1] * sr); i++) s[i] = 0;
  const pcm = Buffer.alloc(44 + n * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(sr, 24); pcm.writeUInt32LE(sr * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36); pcm.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s[i])) * 32767), 44 + i * 2);
  const file = join(mkdtempSync(join(tmpdir(), 'hype-mask-test-')), 'track.wav');
  writeFileSync(file, pcm);
  return file;
}

const wav = track();
const map = hitMap(wav, { fps: 30 });
const lead = t => Math.floor((Math.round(t * 30) - 1) / 30 * 1000) / 1000;
const plan = (states, extra = {}) => ({ fps: 30, duration: 6.5, minStateFrames: 3, states, ...extra });
const onHits = () => HITS.map((t, i) => ({ id: `s${i}`, at: lead(t), on: 'hit', shot: i ? 'b' : 'a' }));

test('hit map finds loud hits within a frame and classifies quiet accents as ticks', () => {
  const hits = map.hits.filter(h => h.kind === 'hit').map(h => h.t);
  assert.equal(hits.length, HITS.length, `hits: ${hits.join(', ')}`);
  HITS.forEach((t, i) => assert.ok(Math.abs(hits[i] - t) <= 1 / 30, `hit ${t} found at ${hits[i]}`));
  const ticks = map.hits.filter(h => h.kind === 'tick').map(h => h.t);
  for (const t of TICKS) assert.ok(ticks.some(x => Math.abs(x - t) <= 1 / 30), `tick ${t} missing from ${ticks.join(', ')}`);
});

test('hit map reports the digital silence and the repeating phrase', () => {
  assert.ok(map.silences.some(s => s.start <= 3.55 && s.end >= 3.75), JSON.stringify(map.silences));
  assert.ok(map.phrase, 'no phrase found');
  assert.ok(Math.abs(map.phrase.period - 1.2) < 0.02, `period ${map.phrase.period}`);
  assert.deepEqual(map.phrase.offsets.map(o => Math.round(o * 10) / 10), [0, 0.4]);
});

test('a plan that leads every hit by one frame passes the hit-sync gate', () => {
  const result = validate(plan(onHits()), map);
  assert.deepEqual(result.failures, []);
  assert.deepEqual(result.warnings, []);
  assert.ok(result.rows.every(r => r.offsetFrames === -1 || r.offsetFrames === 0));
});

test('a late state fails, and a skipped hit is reported', () => {
  const states = onHits();
  states[2].at += 3 / 30;
  states.pop();
  const result = validate(plan(states), map);
  assert.ok(result.failures.some(f => f.startsWith('s2 ')), result.failures.join('\n'));
  assert.ok(result.warnings.some(w => w.startsWith('Hits with no state change')), result.warnings.join('\n'));
});

test('loop closure and video starts are checked against the plan', () => {
  const states = onHits();
  assert.ok(validate(plan(states, { loop: { shot: 'a' } }), map).failures.some(f => f.startsWith('Loop must')));
  states.at(-1).shot = 'a';
  assert.deepEqual(validate(plan(states, { loop: { shot: 'a', maxTail: 1 } }), map).failures, []);
  const html = '<video id="v-x" data-start="2.5"></video><video id="v-y" data-start="2.5" data-hm-free></video>';
  const warnings = validate(plan(onHits()), map, { html }).warnings;
  assert.equal(warnings.filter(w => w.includes('matches no planned state')).length, 1);
});

test('anchored framing puts the measured head at the requested place and size', () => {
  const info = { width: 3840, height: 2160 };
  const measured = { head: { cx: 1700, top: 420, w: 760 }, box: { x: 1200, y: 420, w: 1400, h: 1740 } };
  const shot = { anchor: { by: 'head', x: 0.5, y: 0.45, size: 0.36 }, measured };
  const c = framing(shot, info, 1080, 608);
  assert.equal(c.note, 'anchor');
  assert.ok(Math.abs((1700 - c.x) / c.cw - 0.5) < 0.01);
  assert.ok(Math.abs(760 / c.cw - 0.36) < 0.01);
  assert.ok(Math.abs(c.cw / c.ch - 1080 / 608) < 0.01);
  const tight = framing({ ...shot, measured: { ...measured, head: { ...measured.head, w: 2000 } } }, info, 1080, 608);
  assert.match(tight.note, /anchor limited/);
  assert.ok(tight.x >= 0 && tight.x + tight.cw <= info.width && tight.y + tight.ch <= info.height);
});

test('the example plan is strict JSON with unique, ordered, typed states', () => {
  const example = loadPlan(join(root, '.agents/skills/hype-mask-edit/templates/example/hype-plan.js'));
  const ids = example.states.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  example.states.forEach((s, i) => {
    assert.ok(['hit', 'tick', 'free'].includes(s.on), s.id);
    if (i) assert.ok(s.at > example.states[i - 1].at, s.id);
  });
  assert.equal(example.states[0].shot, example.loop.shot);
  assert.equal(example.states.at(-1).shot, example.loop.shot);
});

test('grid accents score the phrase grid and add only new, ordered ticks', () => {
  const dense = gridAccents(wav, map);
  assert.ok(Math.abs(dense.grid.slot - map.phrase.period / 32) < 1e-6);
  const loudSlots = dense.grid.rows.filter(r => HITS.some(t => Math.abs(r.grid - t) < 0.02));
  assert.ok(loudSlots.length >= 4, `rows at hits: ${loudSlots.length}`);
  const others = dense.grid.rows.filter(r => !loudSlots.includes(r));
  const mean = rows => rows.reduce((a, r) => a + r.strength, 0) / rows.length;
  for (const r of loudSlots) assert.ok(r.strength >= 3, `slot ${r.k} at ${r.grid}s scored ${r.strength}`);
  assert.ok(mean(loudSlots) > mean(others) + 2, `hits ${mean(loudSlots).toFixed(1)} vs others ${mean(others).toFixed(1)}`);
  const added = dense.hits.filter(h => h.source === 'grid');
  for (const a of added) assert.ok(!map.hits.some(h => Math.abs(Math.round(h.t * 30) - a.frame) <= 1), `grid tick ${a.t} duplicates a mapped accent`);
  dense.hits.forEach((h, i) => { if (i) assert.ok(h.t >= dense.hits[i - 1].t); });
  assert.equal(dense.hits.length, map.hits.length + added.length);
});

test('the fast example plan is strict JSON with ordered, typed states that loop', () => {
  const fast = loadPlan(join(root, '.agents/skills/hype-mask-edit/templates/example-fast/hype-plan.js'));
  const ids = fast.states.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(fast.states.length >= 60, `${fast.states.length} states`);
  fast.states.forEach((s, i) => {
    assert.ok(['hit', 'tick', 'free'].includes(s.on), s.id);
    if (i) assert.ok(Math.round(s.at * fast.fps) - Math.round(fast.states[i - 1].at * fast.fps) >= fast.minStateFrames, s.id);
  });
  assert.equal(fast.states[0].shot, fast.loop.shot);
  assert.equal(fast.states.at(-1).shot, fast.loop.shot);
});
