#!/usr/bin/env node
// Hit-sync gate for music-driven edits.
// Reads the project's state plan (hype-plan.js or hype-plan.json) and hit map
// (assets/hits.json from scripts/hit-map.mjs) and checks that every visual state
// marked on:"hit" / on:"tick" lands within the frame tolerance of the audio.
// Also lists unused hits, states that flash by too fast, loop closure, and
// <video> data-start values in index.html that match no planned state.
//
// Usage: node scripts/validate-hit-sync.mjs <project> [--plan hype-plan.js] [--hits assets/hits.json] [--tolerance 1] [--json]
// Exit: 0 pass, 1 failures, 2 missing input.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
if (args.includes('--help')) {
  console.log('Usage: node scripts/validate-hit-sync.mjs <project> [--plan hype-plan.js] [--hits assets/hits.json] [--tolerance 1] [--json]');
  process.exit(0);
}
const project = resolve(args.find((a, i) => !a.startsWith('--') && !['--plan', '--hits', '--tolerance'].includes(args[i - 1])) ?? process.cwd());

export function loadPlan(file) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('.json')) return JSON.parse(text);
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error(`${file} must assign one object literal, e.g. window.HYPE_PLAN = {...};`);
  return JSON.parse(text.slice(start, end + 1));
}

export function validate(plan, hitMap, { tolerance = 1, html = '' } = {}) {
  const fps = plan.fps || hitMap.fps || 30;
  const frame = t => Math.round(t * fps);
  const hits = hitMap.hits.filter(h => h.kind === 'hit');
  const accents = hitMap.hits.filter(h => h.kind === 'hit' || h.kind === 'tick');
  const failures = [], warnings = [], rows = [];
  const states = [...plan.states].sort((a, b) => a.at - b.at);
  for (const s of states) {
    if (!Number.isFinite(s.at)) { failures.push(`${s.id}: missing numeric "at"`); continue; }
    const pool = s.on === 'hit' ? hits : s.on === 'tick' ? accents : null;
    let nearest = null;
    if (pool && pool.length) nearest = pool.reduce((b, h) => Math.abs(h.t - s.at) < Math.abs(b.t - s.at) ? h : b);
    const off = nearest ? frame(s.at) - frame(nearest.t) : null;
    const ok = !pool || (nearest && Math.abs(off) <= tolerance);
    rows.push({ id: s.id, at: s.at, on: s.on || 'free', nearest: nearest?.t ?? null, offsetFrames: off, ok });
    if (!ok) failures.push(`${s.id} at ${s.at}s is ${off} frames from the nearest ${s.on} (${nearest?.t}s)`);
  }
  const used = new Set(rows.filter(r => r.on === 'hit' && r.ok).map(r => r.nearest));
  const unused = hits.filter(h => !used.has(h.t) && h.t <= (plan.duration ?? Infinity));
  if (unused.length) warnings.push(`Hits with no state change: ${unused.map(h => h.t).join(', ')}`);
  for (let i = 1; i < states.length; i++) {
    const gap = frame(states[i].at) - frame(states[i - 1].at);
    if (gap < (plan.minStateFrames ?? 3)) warnings.push(`${states[i - 1].id} -> ${states[i].id} is only ${gap} frames`);
  }
  if (plan.loop) {
    const first = states[0], last = states.at(-1);
    if (!first || !last || first.shot !== plan.loop.shot || last.shot !== plan.loop.shot) failures.push(`Loop must open and close on shot "${plan.loop.shot}" (first ${first?.shot}, last ${last?.shot})`);
    if (plan.duration && last && plan.duration - last.at > (plan.loop.maxTail ?? 0.6)) warnings.push(`Loop return at ${last.at}s leaves ${(plan.duration - last.at).toFixed(2)}s before the end`);
  }
  const starts = [...html.matchAll(/<video\b[^>]*>/gi)].map(m => {
    const tag = m[0];
    return { id: tag.match(/\bid=["']([^"']+)/)?.[1], start: Number(tag.match(/\bdata-start=["']([^"']+)/)?.[1]), free: /\bdata-hm-free\b/.test(tag) };
  }).filter(v => Number.isFinite(v.start) && !v.free);
  for (const v of starts) if (!states.some(s => Math.abs(frame(s.at) - frame(v.start)) <= tolerance)) warnings.push(`video ${v.id} starts at ${v.start}s, which matches no planned state (mark data-hm-free if intended)`);
  return { fps, tolerance, rows, failures, warnings };
}

if (process.argv[1] && resolve(process.argv[1]).endsWith('validate-hit-sync.mjs')) {
  const planFile = [opt('--plan'), 'hype-plan.js', 'hype-plan.json'].filter(Boolean).map(p => join(project, p)).find(existsSync);
  const hitsFile = join(project, opt('--hits', 'assets/hits.json'));
  if (!planFile || !existsSync(hitsFile)) { console.error(`Need a plan (hype-plan.js/json) and ${hitsFile}. Run scripts/hit-map.mjs first.`); process.exit(2); }
  const htmlFile = join(project, 'index.html');
  const result = validate(loadPlan(planFile), JSON.parse(readFileSync(hitsFile, 'utf8')), { tolerance: Number(opt('--tolerance', 1)), html: existsSync(htmlFile) ? readFileSync(htmlFile, 'utf8') : '' });
  if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    for (const r of result.rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.at.toFixed(3).padStart(7)}s  ${r.on.padEnd(4)}  ${r.offsetFrames == null ? '      ' : ((r.offsetFrames > 0 ? '+' : '') + r.offsetFrames + 'f').padStart(6)}  ${r.id}`);
    for (const w of result.warnings) console.log(`warn ${w}`);
    for (const f of result.failures) console.log(`FAIL ${f}`);
    console.log(`${result.rows.length} states, ${result.failures.length} failures, ${result.warnings.length} warnings (tolerance ±${result.tolerance} frame)`);
  }
  process.exitCode = result.failures.length ? 1 : 0;
}
