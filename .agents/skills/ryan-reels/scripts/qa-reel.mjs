#!/usr/bin/env node
// ryan-reels QA: the check layer after generation, for vertical reels in the Classic Ryan style. Run after every
// build (static + style + layout) and after every render (--render). Same page and render checks as ryan-skills'
// qa-ryan.mjs, with the reel's rules: open on a designed beat in the first frame under a hook headline, a beat every
// ~12 s, takeovers back to the app on the white flash or gold light, a follow end card, text clear of the platform's
// interface, 30-60 s. Writes <project>/work/qa/QA-REPORT.md and beat snapshots; exits 1 on any ERROR.
//
//   node .claude/skills/ryan-reels/scripts/qa-reel.mjs <project>                          # after the build
//   node .claude/skills/ryan-reels/scripts/qa-reel.mjs <project> --render renders/x.mp4   # after the render
//   flags: --no-lint, --no-shots
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const P = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--render') ?? '.');
const ri = args.indexOf('--render'), RENDER = ri >= 0 ? resolve(P, args[ri + 1]) : null;
const SKIP_LINT = args.includes('--no-lint'), SKIP_SHOTS = args.includes('--no-shots');
const out = [], E = [], Wn = [];
const err = (id, m) => { E.push(`[${id}] ${m}`); };
const wrn = (id, m) => { Wn.push(`[${id}] ${m}`); };
const ok = (id, m) => out.push(`- ok   [${id}] ${m}`);
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...o });
const QD = join(P, 'work', 'qa'); mkdirSync(QD, { recursive: true });

const htmlPath = join(P, 'index.html');
if (!existsSync(htmlPath)) { console.error('qa-reel: no index.html - build first'); process.exit(2); }
const html = readFileSync(htmlPath, 'utf8');
const plan = JSON.parse(readFileSync(join(P, 'reel-plan.json'), 'utf8'));
const cues = existsSync(join(P, 'work', 'cues.json')) ? JSON.parse(readFileSync(join(P, 'work', 'cues.json'), 'utf8')) : null;
if (!cues) { console.error('qa-reel: no work/cues.json - run the full build (not --dry) first'); process.exit(2); }
const OPS = JSON.parse(html.match(/var OPS = (\[.*?\]);\n/s)?.[1] ?? '[]');
const D = +(html.match(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/)?.[1] ?? 0);
const beats = cues.beats.slice().sort((a, b) => a.t - b.t);
const tr = JSON.parse(readFileSync(join(P, plan.transcript ?? 'assets/transcript.json'), 'utf8'));
const words = (Array.isArray(tr) ? tr : tr.words ?? []).map(w => ({ text: String(w.text ?? w.word ?? '').trim(), start: +w.start, end: +w.end }));
const lastWord = words[words.length - 1]?.end ?? 0;
const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ================================================================== S: the page (from ryan-depth-style's QA)
const css = (html.match(/<style>([\s\S]*?)<\/style>/) ?? ['', ''])[1];
const hiddenClass = new Set();
for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) if (/(^|;)\s*opacity:\s*0\s*(;|$)/.test(m[2])) m[1].split(',').map(s => s.trim()).forEach(s => { if (/^\.[\w-]+$/.test(s)) hiddenClass.add(s.slice(1)); });
const EL = new Map(), dupIds = new Set();
for (const m of html.matchAll(/<([a-z0-9]+)\s([^>]*?)>/gi)) {
  const id = m[2].match(/\bid="([^"]+)"/)?.[1]; if (!id) continue;
  if (EL.has(id)) dupIds.add(id);
  const cls = (m[2].match(/\bclass="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
  const inlineHidden = /style="[^"]*(^|;|")\s*opacity:\s*0\s*(;|")/.test(m[2]) || /style="[^"]*;opacity:0(;|")/.test(m[2]) || /style="opacity:0(;|")/.test(m[2]);
  EL.set(id, { tag: m[1], hidden: inlineHidden || cls.some(c => hiddenClass.has(c)) });
}
const bySel = new Map(); OPS.forEach(o => { if (!bySel.has(o.sel)) bySel.set(o.sel, []); bySel.get(o.sel).push(o); });
const same = (a, b) => JSON.stringify(Object.keys(a).sort().map(k => [k, a[k]])) === JSON.stringify(Object.keys(b).sort().map(k => [k, b[k]]));
let s1 = 0;
for (const [sel, ops] of bySel) {   // S1 authored hidden, but pre-set visible by its first tween's "from"
  const m = sel.match(/^#([\w-]+)$/); if (!m || !EL.get(m[1])?.hidden) continue;
  const tw = ops.find(o => !o.set); if (!tw || tw.t <= 0.1) continue;
  const { filter, ...from } = tw.from ?? {};
  const init = ops.find(o => o.set && o.t === 0 && same(o.set, from));
  const explicitHide = ops.some(o => o.set && o.t <= tw.t && o !== init && o.set.opacity === 0);
  if (!init || (init.set.opacity ?? 1) <= 0.05 || explicitHide) continue;
  // inside a beat container (hidden until its beat): visible from the beat's start, not from 0
  const bm = m[1].match(/^b(\d+)-/), beat = bm ? cues.beats.find(b => b.i === +bm[1]) : null;
  if (beat && tw.t <= beat.until + 0.05) { if (tw.t - beat.t > 0.3) wrn('S1', `${sel} shows from its beat's start (${beat.t.toFixed(2)} s) until its animation at ${tw.t.toFixed(2)} s - intended? (Classic's hub ring does this and reads as the hub's edge)`); }
  else { err('S1', `${sel} is authored hidden but shows from the start until ${tw.t.toFixed(2)} s`); s1++; }
}
if (!s1) ok('S1', 'no element shows before its entrance');
if (dupIds.size) err('S2', `duplicate element ids: ${[...dupIds].slice(0, 12).join(', ')}`); else ok('S2', 'element ids are unique');
const dangling = [...bySel.keys()].filter(s => /^#[\w-]+$/.test(s) && !EL.has(s.slice(1)));
if (dangling.length) wrn('S3', `tweens target ids that do not exist: ${dangling.slice(0, 12).join(', ')}`); else ok('S3', 'every tween target exists');
let s4 = 0;
for (const [sel, ops] of bySel) {
  const tw = ops.filter(o => !o.set && o.to && 'opacity' in o.to).sort((a, b) => a.t - b.t);
  for (let i = 1; i < tw.length; i++) for (let j = 0; j < i; j++) { const a = tw[j], b = tw[i]; if (b.t < a.t + a.dur - 0.02 && Math.abs(a.to.opacity - b.to.opacity) > 0.05) { wrn('S4', `${sel}: two opacity tweens overlap at ${b.t.toFixed(2)} s (flicker risk)`); s4++; } }
}
if (!s4) ok('S4', 'no overlapping opacity tweens');
const late = OPS.filter(o => o.t > D + 0.05);
if (late.length) wrn('S5', `${late.length} tween(s) start after the end (${D} s)`); else ok('S5', 'all tweens start inside the composition');
const vids = [...html.matchAll(/<video\s([^>]*)>/g)].map(m => m[1]);
const noId = vids.filter(v => !/\bid="/.test(v));
if (noId.length) err('S6', `${noId.length} <video> without an id (the renderer freezes them)`);
const srcs = new Set([...html.matchAll(/\b(?:src|url\(')([^"')]+\.(?:mp4|mov|png|jpe?g|webp|wav))/g)].map(m => m[1]));
const missing = [...srcs].filter(s => !existsSync(join(P, s)));
if (missing.length) err('S6', `missing media: ${missing.join(', ')}`); else if (!noId.length) ok('S6', `${srcs.size} media files present, every video has an id`);
const planMedia = new Set(JSON.stringify(plan.beats ?? []).match(/assets\/[^"]+\.(?:mp4|png|jpe?g|webp)/g) ?? []);
let s6b = 0;
for (const f of planMedia) {   // a bright line on a clip's edge = the app player's border (owner caught it on a night clip)
  if (!existsSync(join(P, f))) continue;
  const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', join(P, f)]).stdout || '{}').streams?.[0]; if (!pr) continue;
  const buf = run('ffmpeg', ['-v', 'error', ...(/\.mp4$/.test(f) ? ['-ss', '1'] : []), '-i', join(P, f), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { encoding: 'buffer' }).stdout;
  if (!buf?.length) continue;
  const w = pr.width, h = pr.height, row = y => { let s = 0; for (let x = 0; x < w; x++) s += buf[y * w + x]; return s / w; }, col = x => { let s = 0; for (let y = 0; y < h; y++) s += buf[y * w + x]; return s / h; };
  const edges = [['top', row(0), row(12)], ['bottom', row(h - 1), row(h - 13)], ['left', col(0), col(12)], ['right', col(w - 1), col(w - 13)]].filter(([, e, i]) => Math.abs(e - i) > 30);
  if (edges.length) { wrn('S6', `${f}: ${edges.map(e => e[0]).join('/')} edge differs from 12 px inside - a player border? crop 3 px inside`); s6b++; }
}
if (!s6b && planMedia.size) ok('S6', `no player borders on ${planMedia.size} clip/still edges`);

// ================================================================== C: the Classic style (owner rules)
// C1 every graphic lands on its own word: the builder's dry run must be clean
const dry = run('node', [join(HERE, 'build-reel.mjs'), P, '--dry']);
const dw = (dry.stdout.split('\nwarnings:\n')[1] ?? '').split('\n').map(s => s.trim()).filter(Boolean);
if (dry.status !== 0) err('C1', `dry run failed: ${(dry.stderr || dry.stdout).trim().split('\n').slice(-3).join(' | ')}`);
else if (dw.length) dw.forEach(w => err('C1', `dry run: ${w}`)); else ok('C1', 'dry run clean: every beat and part resolves on its spoken words');

// C2 one use per graphic format per video (owner: "two animation be seen is off"); pins may repeat
const ONCE = new Set(['hook', 'title', 'counter', 'progress', 'compare', 'phones', 'timeline', 'chapters', 'hub', 'checks', 'prompt', 'vault', 'tip', 'flow', 'payoff', 'stairs', 'endslate']);
const counts = {}; beats.forEach(b => { counts[b.type] = (counts[b.type] ?? 0) + 1; });
const rep = Object.entries(counts).filter(([t, n]) => ONCE.has(t) && n > 1);
if (rep.length) rep.forEach(([t, n]) => err('C2', `"${t}" is used ${n} times: each format once per video (use another format, same branding)`));
else ok('C2', `each format used once (${Object.entries(counts).map(([t, n]) => `${t}${n > 1 ? ' x' + n : ''}`).join(', ')})`);

// C3 the hook: a designed beat in the first frame (the scroll stops there) and the hook headline on top
const first = beats[0];
if (!first || first.t > 0.1 || first.tier !== 'tko') err('C3', `the reel must open on a takeover in its first frame (hook, counter or title)${first ? `; it opens on ${first.type} at ${first.t.toFixed(2)} s` : ''}`);
else ok('C3', `opens on ${first.type} at 0 s`);
if (!plan.headline?.text) err('C3', 'no headline: write the hook line on top (two short lines, from what he says, *gold* on the number)');
else ok('C3', `headline "${plan.headline.text.replace(/\*/g, '').replace('|', ' / ')}"`);

// C4 pace: a designed beat at least every ~12 s (captions alone do not hold a reel); 30-60 s long
let c4 = 0;
for (let k = 1; k < beats.length; k++) { const g = beats[k].t - beats[k - 1].until; if (g > 20) { err('C4', `${g.toFixed(1)} s with no designed beat (${beats[k - 1].until.toFixed(1)}-${beats[k].t.toFixed(1)} s)`); c4++; } else if (g > 12) { wrn('C4', `${g.toFixed(1)} s with no designed beat (${beats[k - 1].until.toFixed(1)}-${beats[k].t.toFixed(1)} s): aim for one every 8-12 s`); c4++; } }
if (D > 180) err('C4', `${D.toFixed(1)} s is past the 3-minute Shorts limit`); else if (D > 60.5) wrn('C4', `${D.toFixed(1)} s: reels hold best at 30-60 s`); else if (D < 15) wrn('C4', `${D.toFixed(1)} s is very short for a walkthrough reel`);
if (!c4) ok('C4', `${D.toFixed(1)} s, ${beats.length} beats, longest gap ${Math.max(0, ...beats.slice(1).map((b, k) => b.t - beats[k].until)).toFixed(1)} s`);

// C5 takeovers that hand back to the app leave on the white flash or the gold light; short takeovers
const backToApp = beats.filter(b => b.tier === 'tko' && !beats.some(o => o !== b && o.tier === 'tko' && Math.abs(o.t - b.until) < 0.05) && b.type !== 'endslate');
const bare = backToApp.filter(b => !['gold', 'flash'].includes((plan.beats ?? [])[b.i]?.exit ?? (b.type === 'title' ? 'flash' : 'cut')));
if (bare.length) bare.forEach(b => err('C5', `${b.type} at ${b.t.toFixed(1)} s cuts straight back to the app: set "exit": "gold" (or "flash" for the opening)`)); else ok('C5', 'every takeover hands back on the flash or the gold light');
beats.filter(b => b.tier === 'tko' && b.until - b.t > 6.5).forEach(b => wrn('C5', `${b.type} at ${b.t.toFixed(1)} s is a ${(b.until - b.t).toFixed(1)} s takeover (keep reel takeovers under ~6 s)`));

// C6 the ending: the end card (follow / full-video line) after his last word, with time to read it
const last = beats[beats.length - 1];
if (!last || last.type !== 'endslate') err('C6', `the reel must end on an "endslate" (a follow / full-video line)${last ? `; it ends on ${last.type}` : ''}`);
else if (last.t < lastWord - 0.05) err('C6', `the end card starts at ${last.t.toFixed(2)} s, before the last word ends (${lastWord.toFixed(2)} s)`);
else if (D - last.t < 2.3) wrn('C6', `only ${(D - last.t).toFixed(1)} s for the end card: give prep-reel a longer "hold" (3 s)`);
else ok('C6', `ends on the end card with ${(D - last.t).toFixed(1)} s to read and fade`);

// C7 sound: voice + one sound per element; bubble pops on rising cards; no zips or risers on cards; no music
const sfx = cues.sfx ?? [];
if (plan.music && plan.music !== false) wrn('C7', 'plan.music is set: the owner dislikes background music on Ryan edits; only a track he supplies');
const zips = sfx.filter(c => c.kind === 'zip');
if (zips.length) err('C7', `${zips.length} zip sound(s) (owner: no rising sounds): leave cardsOnlyBubble on`);
const lonelyRiser = sfx.filter(c => c.kind === 'riser' && !sfx.some(f => f.kind === 'flash' && Math.abs(f.t - c.t) < 0.15));
if (lonelyRiser.length) err('C7', `riser(s) not into a white flash at ${lonelyRiser.map(c => c.t.toFixed(2)).join(', ')} s`);
const cardBeats = beats.filter(b => ['title', 'compare', 'phones', 'chapters'].includes(b.type));
const bubbles = sfx.filter(c => c.kind === 'bubble');
if (cardBeats.length && !bubbles.length) err('C7', 'cards rise but no bubble pops play (bubbleCards is off)');
const refOk = [1, 2, 3].every(n => existsSync(join(P, 'assets', 'sfx', `ref-bubble-${n}.wav`)));
if (bubbles.length && !refOk) wrn('C7', 'the bubble pops are the synthesized lookalike: put the reference pops in raw-media/ryan-ref (scripts/lift-ref-bubbles.py) and rebuild');
if ((plan.sfx?.level ?? -5) > -4) wrn('C7', `sfx.level ${plan.sfx.level}: the owner wants element sounds at -4/-5 dB`);
if (!zips.length && !lonelyRiser.length && (bubbles.length || !cardBeats.length)) ok('C7', `${sfx.length} sounds; ${bubbles.length} bubble pops${refOk ? ' (the reference\'s own)' : ''}; no zips; risers only into flashes; no music`);

// C8 the footage's own bubble: same shape changes as prep-ryan found, steady edge glow
const prep = existsSync(join(P, 'work', 'prep-found.json')) ? JSON.parse(readFileSync(join(P, 'work', 'prep-found.json'), 'utf8')) : null;
if (prep?.box) {
  const ps = prep.states ?? [], bs = plan.bubble?.states ?? [];
  const okS = ps.length === bs.length && ps.every((s, k) => Math.abs((+bs[k].at) - s.at) < 0.05 && ((s.s === 'C') === (bs[k].shape === 'circle')));   // reel states switch on their frame (no "instant" needed)
  if (!okS) err('C8', `bubble.states (${bs.map(s => `${s.at} ${s.shape}`).join(', ') || 'none'}) differ from the footage's own shape changes (${ps.map(s => `${s.at} ${s.s === 'C' ? 'circle' : 'squircle'}`).join(', ') || 'none'}): rerun prep-reel or copy them`);
  else ok('C8', `bubble follows the footage's ${ps.length} shape change(s)`);
  if (plan.bubble?.ring !== false || plan.bubble?.glow !== 'edge') wrn('C8', 'a kept bubble needs "ring": false and "glow": "edge" (never redraw a ring around the footage\'s own)');
}

// C9 numbers on screen equal numbers spoken (within the beat, +-3 s)
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
let c9 = 0;
(plan.beats ?? []).forEach((pb, i) => {
  if (!['counter', 'payoff'].includes(pb.type) || pb.to == null) return;
  const b = cues.beats.find(x => x.i === i); if (!b) return;
  // compare VALUES, not digit strings: "7:50 PM" (Whisper "7" ".50") must not pass for $750; "$2" ",000" is 2000
  const win = words.filter(w => w.end > b.t - 3 && w.start < b.until + 3);
  const vals = win.map((w, k) => {
    const t = w.text + (win[k + 1] && /^,\d{3}/.test(win[k + 1].text) ? win[k + 1].text : '');
    const m = t.replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : null;
  }).filter(v => v != null);
  if (!vals.some(v => Math.abs(v - +pb.to) < 1e-6)) { err('C9', `${pb.type} at ${fmtT(b.t)} shows ${pb.prefix ?? ''}${pb.to}${pb.suffix ?? ''} but ${pb.to} is not spoken there (heard: ${[...new Set(vals)].join(', ') || 'no numbers'})`); c9++; }
});
if (!c9) ok('C9', 'every counter shows a number that is spoken on it');

// C10 layout in the renderer: text and cards inside the frame and their boxes, at each beat (hyperframes inspect)
if (!SKIP_SHOTS) {
  const at = [...new Set(beats.flatMap(b => [b.t + Math.min(1.2, (b.until - b.t) / 2), b.until - 0.35]).filter(t => t > 0 && t < D).map(t => +t.toFixed(2)))];
  const ins = run('npx', ['hyperframes', 'inspect', '.', '--json', '--at', at.join(','), '--tolerance', '4'], { cwd: P, timeout: 600000 });
  let J = null; try { J = JSON.parse(ins.stdout); } catch { }
  if (!J) wrn('C10', `hyperframes inspect gave no report (${(ins.stderr || '').trim().split('\n').pop()})`);
  else {
    // only text that spills: glows, the pills' gloss sweep and the chapter wall bleed by design (inspect lists them too)
    const beatOf = sel => cues.beats.find(b => b.i === +((sel.match(/^#b(\d+)/) ?? [])[1] ?? -1));
    const bad = (J.issues ?? []).filter(x => x.severity === 'error' || (
      /Nowrap text is wider|Text content is clipped|Painted panel extends outside the composition canvas/.test(x.message) && /\S/.test(x.text ?? '') &&
      Math.max(0, ...Object.values(x.overflow ?? {})) > 6 && beatOf(x.selector)?.type !== 'endslate'));   // the end slate's glint travels inside its clipped title
    bad.forEach(x => (x.severity === 'error' ? err : wrn)('C10', `${x.time} s ${x.selector}: ${x.message}${x.text ? ` "${String(x.text).slice(0, 40)}"` : ''} (${JSON.stringify(x.overflow ?? {})})`));
    if (!bad.length) ok('C10', `layout inspected at ${at.length} beat times: no text or card spills (${(J.issues ?? []).length} info notes: designed bleeds)`);
  }
  // C11 a frame of every beat, from the page itself (no render needed), tiled for a look; never sent anywhere
  const sd = join(QD, 'beats'); mkdirSync(sd, { recursive: true });
  const mids = beats.map(b => +(b.t + Math.min(1.6, (b.until - b.t) * 0.6)).toFixed(2));
  const sn = run('npx', ['hyperframes', 'snapshot', '.', '--at', mids.join(','), '--no-end', '--describe', 'false', '-o', sd], { cwd: P, timeout: 900000 });
  const pngs = existsSync(sd) ? readdirSync(sd).filter(f => f.endsWith('.png')).sort() : [];
  if (pngs.length) {
    const list = pngs.map(f => `file '${join(sd, f)}'`).join('\n'); writeFileSync(join(sd, 'list.txt'), list);
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(sd, 'list.txt'), '-vf', `scale=480:-1,tile=4x${Math.ceil(pngs.length / 4)}`, '-frames:v', '1', join(QD, 'beats-sheet.png')]);
    ok('C11', `${pngs.length} beat frames in work/qa/beats + work/qa/beats-sheet.png: LOOK at every one (no text on the chart line or bubble, no clipped title, face centred)`);
  } else wrn('C11', `no beat snapshots (${(sn.stderr || sn.stdout || '').trim().split('\n').pop()})`);
}

// C12 the platform's interface: text clear of the top ~220 px, the bottom ~360 px and the right-hand buttons
let c12 = 0;
const capTop = +(html.match(/<div id="caps" style="top:(\d+)px">/)?.[1] ?? 0);
if (capTop && capTop + 110 > 1500) { err('C12', `captions at y ${capTop}-${capTop + 110} run into the bottom interface (keep them above ~1500)`); c12++; }
const hlTop = plan.headline?.top ?? 262; if (plan.headline?.text && hlTop < 220) { err('C12', `the headline starts at y ${hlTop}, under the top interface (from 230)`); c12++; }
(plan.beats ?? []).forEach((pb, i) => { if (pb.pos && (pb.pos[1] < 250 || pb.pos[1] > 1500)) { wrn('C12', `${pb.type} #${i} pill at y ${pb.pos[1]} leaves the safe band (250-1500)`); c12++; } });
const bp = plan.bubble?.pos; if (bp && (bp[1] < 230 || bp[0] + (plan.bubble.d ?? 250) > 1040)) { wrn('C12', `the bubble at ${bp.join(',')} leaves the safe area`); c12++; }
if (!c12) ok('C12', `headline, pills, bubble and captions (y ${capTop}) inside the safe area`);

// ================================================================== K: kit gates
if (!SKIP_LINT) {
  const pf = run('node', [join(KIT, 'scripts', 'preflight.mjs'), P]);
  if (pf.status !== 0 || /✗|fail/i.test(pf.stdout + pf.stderr)) err('K1', `preflight failed: ${(pf.stdout + pf.stderr).trim().split('\n').slice(-4).join(' | ')}`); else ok('K1', 'preflight passed');
  const ln = run('npx', ['hyperframes', 'lint'], { cwd: P });
  const txt = (ln.stdout + ln.stderr).replace(/\x1b\[[0-9;]*m/g, ''), sum = txt.match(/(\d+) errors?(?:\(s\))?, (\d+) warnings?(?:\(s\))?/);
  if (!sum) wrn('K2', 'could not read the lint summary');
  else if (+sum[1] > 0) err('K2', `hyperframes lint: ${sum[1]} errors, ${sum[2]} warnings`);
  else if (+sum[2] > 0) { const onlySize = /composition_file_too_large/.test(txt) && +sum[2] === 1; (onlySize ? ok : (_, m) => wrn('K2', m))('K2', `hyperframes lint: 0 errors, ${sum[2]} warning(s)${onlySize ? ' (file size only: the generated captions, expected)' : ''}`); }
  else ok('K2', 'lint 0 errors, 0 warnings');
}

// ================================================================== R: the rendered video
if (RENDER) {
  if (!existsSync(RENDER)) err('R0', `render not found: ${RENDER}`);
  else {
    const fmt = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', RENDER]).stdout).format;
    if (Math.abs(+fmt.duration - D) > 0.15) err('R0', `render is ${(+fmt.duration).toFixed(2)} s, composition ${D} s`); else ok('R0', `duration ${(+fmt.duration).toFixed(2)} s matches`);
    const FW = 96, FH = 54, raw = run('ffmpeg', ['-v', 'error', '-i', RENDER, '-vf', `fps=30,scale=${FW}:${FH},format=gray`, '-f', 'rawvideo', '-'], { encoding: 'buffer', maxBuffer: 1 << 30 }).stdout;
    const N = Math.floor(raw.length / (FW * FH)), px = FW * FH, mean = [], sd = [];
    for (let f = 0; f < N; f++) { let s = 0, q = 0; for (let i = 0; i < px; i++) { const v = raw[f * px + i]; s += v; q += v * v; } const m = s / px; mean.push(m); sd.push(Math.sqrt(Math.max(0, q / px - m * m))); }
    const diff = (a, b) => { let s = 0; for (let i = 0; i < px; i++) s += Math.abs(raw[a * px + i] - raw[b * px + i]); return s / px; };
    const flashT = sfx.filter(c => c.kind === 'flash').map(c => c.t), nearFlash = t => flashT.some(x => Math.abs(x - t) < 0.5);
    const spans = pred => { const r = []; let s = -1; for (let f = 0; f <= N; f++) { const p = f < N && pred(f); if (p && s < 0) s = f; if (!p && s >= 0) { r.push([s / 30, f / 30]); s = -1; } } return r; };
    const black = spans(f => mean[f] < 6 && sd[f] < 4).filter(([a]) => a < D - 1.2);   // the end slate fades to black in the last second
    if (black.length) err('R1', `black frames at ${black.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')} (a layer went missing)`); else ok('R1', 'no black frames (before the end fade)');
    const white = spans(f => mean[f] > 236 && sd[f] < 10).filter(([a, b]) => !nearFlash((a + b) / 2));
    if (white.length) err('R2', `white frames outside the planned flashes at ${white.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')}`); else ok('R2', `no stray white frames (${flashT.length} planned flashes)`);
    const pops = [];
    for (let f = 1; f < N - 1; f++) { const a = diff(f - 1, f), b = diff(f, f + 1); if (a > 24 && b > 24 && diff(f - 1, f + 1) < 7) pops.push(f / 30); }
    if (pops.length) err('R3', `one-frame pops at ${pops.slice(0, 12).map(t => t.toFixed(2)).join(', ')} s`); else ok('R3', 'no one-frame pops');
    const empty = [];
    beats.filter(b => b.tier === 'tko').forEach(b => { const s = spans(f => f / 30 > b.t + 0.8 && f / 30 < b.until - 0.3 && sd[f] < 9 && mean[f] < 40).filter(([a, c]) => c - a > 1); if (s.length) empty.push(`${b.type} ${s[0][0].toFixed(1)}-${s[0][1].toFixed(1)} s`); });
    if (empty.length) err('R4', `takeovers with an empty dark screen for over 1 s: ${empty.join(', ')}`); else ok('R4', 'every takeover has content on screen');
    const lr = run('ffmpeg', ['-hide_banner', '-i', RENDER, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
    const I = +((lr.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN), PK = +((lr.match(/Peak:\s+(-?[\d.]+) dBFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
    if (!(PK < -1.0)) err('R5', `true peak ${PK} dBFS (must stay below -1.0; mux with Apple AAC, -c:a aac_at)`); else ok('R5', `true peak ${PK} dBFS`);
    if (!(I > -15 && I < -13)) wrn('R5', `integrated loudness ${I} LUFS (target -14)`); else ok('R5', `loudness ${I} LUFS`);
    const wins = [];
    beats.filter(b => b.tier !== 'pin' || b.type === 'endslate').forEach(b => { wins.push([b.t - 0.2, `${b.type}-in`]); if (b.until < D - 0.4) wins.push([b.until - 0.35, `${b.type}-out`]); });
    let k = 0;
    for (const [t, name] of wins) { if (t < 0 || t > D - 0.5) continue; run('ffmpeg', ['-v', 'error', '-y', '-ss', t.toFixed(2), '-t', '0.8', '-i', RENDER, '-vf', 'fps=30,scale=240:-1,tile=8x3', '-frames:v', '1', join(QD, `${String(++k).padStart(2, '0')}-${name}-${t.toFixed(1)}s.png`)]); }
    run('ffmpeg', ['-v', 'error', '-y', '-i', RENDER, '-vf', 'fps=2,scale=320:-1,tile=6x8', join(QD, 'strip_%02d.png')]);
    ok('R6', `${k} transition sheets + 2 fps strips in work/qa/: LOOK at them (one smooth gesture each, no stop-then-move, no pop)`);
  }
}

// ================================================================== report
const report = [`# ryan-reels QA (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '', `Project: ${P.split('/').slice(-2).join('/')}${RENDER ? `   Render: ${RENDER.split('/').slice(-1)[0]}` : '   (build only: run again with --render <file> after rendering)'}`, '',
  `## ${E.length} error(s)`, ...E.map(e => `- ERROR ${e}`), '', `## ${Wn.length} warning(s)`, ...Wn.map(w => `- warn  ${w}`), '', '## passed', ...out, '',
  'Measured, not watched or heard: look at work/qa/beats-sheet.png (and the render sheets) and listen before delivering.'].join('\n');
writeFileSync(join(QD, 'QA-REPORT.md'), report + '\n');
console.log(report);
process.exit(E.length ? 1 : 0);
