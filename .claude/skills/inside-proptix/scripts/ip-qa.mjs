#!/usr/bin/env node
// Checks a rendered Inside Proptix MP4 and builds review sheets.
//   node .claude/skills/inside-proptix/scripts/ip-qa.mjs <project-dir> <render.mp4> [--at 1.5,8.6,...]
// Reports: duration vs index.html, integrated loudness + true peak (target about -16 LUFS, peak below -1 dBTP),
// black frames (any is a fail), and writes two contact sheets into snapshots/qa-<render-name>/:
//   joins.png  - frames at -0.3, -0.05, 0, +0.05, +0.3 s around every scene start (the hand-off must be seamless)
//   heroes.png - frames at --at times (default: every 4 s)
// It does not judge the picture: open both sheets and look, then write VERIFY.md.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, join, basename } from 'node:path';

const [projArg, mp4Arg, ...rest] = process.argv.slice(2);
if (!projArg || !mp4Arg) { console.log('Usage: ip-qa.mjs <project-dir> <render.mp4> [--at t1,t2,...]'); process.exit(1); }
const proj = resolve(projArg), mp4 = resolve(proj, mp4Arg);
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
const runErr = (cmd, args) => { try { execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 1 << 26 }); return ''; } catch (e) { return e.stderr || ''; } };
const ffErr = args => { try { return execFileSync('ffmpeg', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); } catch (e) { return e.stderr || ''; } };

const html = readFileSync(join(proj, 'index.html'), 'utf8');
const want = Number((html.match(/id="main"[^>]*data-duration="([\d.]+)"/) || [])[1]);
const starts = [...html.matchAll(/<div[^>]*class="scene"[^>]*data-start="([\d.]+)"/g)].map(m => Number(m[1])).filter(t => t > 0);
const dur = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).trim());
const loud = execFileSync('sh', ['-c', `ffmpeg -nostats -i "${mp4}" -af ebur128=peak=true -f null - 2>&1 | tail -14`], { encoding: 'utf8' });
const I = (loud.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], TP = (loud.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
const black = execFileSync('sh', ['-c', `ffmpeg -nostats -i "${mp4}" -vf blackdetect=d=0.03:pix_th=0.06 -an -f null - 2>&1 | grep black_start || true`], { encoding: 'utf8' }).trim();

const out = join(proj, 'snapshots', `qa-${basename(mp4, '.mp4')}`);
mkdirSync(out, { recursive: true });
const grab = (t, f) => runErr('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(Math.max(0, t)), '-i', mp4, '-frames:v', '1', '-vf', 'scale=480:-2', join(out, f)]);
const sheet = (pattern, cols, rows, name) => runErr('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', join(out, pattern), '-vf', `tile=${cols}x${rows}`, join(out, name)]);

let n = 0;
for (const s of starts) for (const d of [-0.3, -0.05, 0, 0.05, 0.3]) grab(s + d, `j${String(n++).padStart(3, '0')}.png`);
if (starts.length) sheet('j*.png', 5, starts.length, 'joins.png');
const atArg = rest.indexOf('--at') >= 0 ? rest[rest.indexOf('--at') + 1] : null;
const heroes = atArg ? atArg.split(',').map(Number) : Array.from({ length: Math.floor(dur / 4) }, (_, i) => 1 + i * 4);
heroes.forEach((t, i) => grab(t, `h${String(i).padStart(3, '0')}.png`));
sheet('h*.png', 4, Math.ceil(heroes.length / 4), 'heroes.png');

const fails = [];
if (Math.abs(dur - want) > 0.05) fails.push(`duration ${dur}s, index.html says ${want}s`);
if (black) fails.push(`black frames:\n${black}`);
if (TP && Number(TP) > -1) fails.push(`true peak ${TP} dBFS (keep below -1)`);
if (I && Math.abs(Number(I) + 16) > 1.5) fails.push(`integrated ${I} LUFS (aim about -16)`);
console.log(`duration ${dur}s (index ${want}s) | ${I} LUFS, TP ${TP} dBFS | black frames: ${black ? 'YES' : 'none'}`);
console.log(`sheets: ${join(out, 'joins.png')} (scene starts ${starts.join(', ') || 'none'})  ${join(out, 'heroes.png')}`);
if (fails.length) { console.log('FAIL\n- ' + fails.join('\n- ')); process.exit(2); }
console.log('PASS (numbers only: now look at both sheets and listen to the joins)');
