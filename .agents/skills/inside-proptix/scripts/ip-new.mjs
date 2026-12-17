#!/usr/bin/env node
// Scaffold an Inside Proptix film project (or a new part of one).
//   node .claude/skills/inside-proptix/scripts/ip-new.mjs <project-dir> [--duration 64] [--title "Inside Proptix: first minute (draft)"]
// Creates: DESIGN.md, index.html (root with VOICE / AUDIO-MIX / CAPTIONS markers), meta.json, hyperframes.json,
// assets/{fonts,brand,photo,audio,plates}, compositions/, renders/, snapshots/, work/{vo,briefs,archive}.
// Never overwrites an existing file.
import { existsSync, mkdirSync, copyFileSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(SKILL, '../../..');
const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith('--')) { console.log('Usage: ip-new.mjs <project-dir> [--duration N] [--title T]'); process.exit(1); }
const dir = resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const duration = Number(opt('--duration', 64));
const title = opt('--title', 'Inside Proptix (draft)');

const put = (rel, content) => { const p = join(dir, rel); if (existsSync(p)) return console.log(`keep ${rel}`); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, content); console.log(`new  ${rel}`); };
const cp = (src, rel) => { const p = join(dir, rel); if (existsSync(p)) return; mkdirSync(dirname(p), { recursive: true }); copyFileSync(src, p); };

for (const d of ['compositions', 'renders', 'snapshots', 'assets/audio', 'assets/plates', 'work/vo', 'work/briefs', 'work/archive', 'work/photo-raw']) mkdirSync(join(dir, d), { recursive: true });
for (const f of readdirSync(join(SKILL, 'assets/fonts'))) cp(join(SKILL, 'assets/fonts', f), `assets/fonts/${f}`);
for (const f of readdirSync(join(SKILL, 'assets/photo'))) cp(join(SKILL, 'assets/photo', f), `assets/photo/${f}`);
cp(join(SKILL, 'assets/brand/proptix-mark.png'), 'assets/brand/proptix-mark.png');
cp(join(SKILL, 'assets/gsap.min.js'), 'assets/gsap.min.js');
put('DESIGN.md', readFileSync(join(SKILL, 'assets/DESIGN.template.md'), 'utf8'));
const hf = join(ROOT, 'video-projects/inside-proptix/hyperframes.json');
put('hyperframes.json', existsSync(hf) ? readFileSync(hf, 'utf8') : '{}\n');
put('meta.json', JSON.stringify({ id: basename(dir), name: title, width: 1920, height: 1080, fps: 30 }, null, 2) + '\n');
put('index.html', readFileSync(join(SKILL, 'templates/index.template.html'), 'utf8').replaceAll('__DURATION__', String(duration)).replaceAll('__TITLE__', title));
put('work/lines.json', readFileSync(join(SKILL, 'templates/lines.example.json'), 'utf8'));
put('work/mix.json', readFileSync(join(SKILL, 'templates/mix.example.json'), 'utf8'));
for (const f of readdirSync(join(SKILL, 'templates/briefs'))) put(`work/briefs/${f}`, readFileSync(join(SKILL, 'templates/briefs', f), 'utf8').replaceAll('<PROJECT>', dir));
console.log(`\nNext: write SCRIPT-STORYBOARD.md, list the voice lines in work/lines.json, then run ip-tts.py and ip-timing.py.`);
