#!/usr/bin/env node
// ryan-creative-elevation QA: run after every build (static checks) and after every render (--render). Every check
// targets a defect that actually shipped in a draft of this style or its sister styles (see references/qa.md).
// Writes <project>/work/qa/QA-REPORT.md and frame sheets of every camera move, designed beat and the ending for a
// human look; exits 1 when any ERROR is found.
//
//   node .claude/skills/ryan-creative-elevation/scripts/qa-elevation.mjs <project>                         # static
//   node .claude/skills/ryan-creative-elevation/scripts/qa-elevation.mjs <project> --render renders/x.mp4  # + frames + audio
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = resolve(HERE, '../../../..');
const args = process.argv.slice(2);
const P = resolve(args.find(a => !a.startsWith('--')) ?? '.');
const ri = args.indexOf('--render'), RENDER = ri >= 0 ? resolve(P, args[ri + 1]) : null;
const SKIP_LINT = args.includes('--no-lint');
const out = [], E = [], Wn = [];
const err = (id, m) => { E.push(`[${id}] ${m}`); };
const wrn = (id, m) => { Wn.push(`[${id}] ${m}`); };
const ok = (id, m) => out.push(`- ok   [${id}] ${m}`);
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 28, ...o });

const htmlPath = join(P, 'index.html');
if (!existsSync(htmlPath)) { console.error('qa-elevation: no index.html - build first'); process.exit(2); }
const html = readFileSync(htmlPath, 'utf8');
const plan = JSON.parse(readFileSync(join(P, 'elevation-plan.json'), 'utf8'));
const cues = existsSync(join(P, 'work', 'cues.json')) ? JSON.parse(readFileSync(join(P, 'work', 'cues.json'), 'utf8')) : null;
const OPS = JSON.parse(html.match(/var OPS = (\[.*?\]);\n/s)?.[1] ?? '[]');
const D = +(html.match(/data-composition-id="main"[^>]*data-duration="([\d.]+)"/)?.[1] ?? 0);

// ------------------------------------------------------------------ S1 elements that show before their entrance
// The builder pre-sets every element to the "from" state of its first tween. If that state is visible but the
// element was authored hidden (inline opacity:0 or a class whose CSS says opacity: 0), it sits on screen from the
// container's start until its animation - the ring pulses, sparks, shimmer and timeline dot all did this.
const css = (html.match(/<style>([\s\S]*?)<\/style>/) ?? ['', ''])[1];
const hiddenClass = new Set();
for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) if (/(^|;)\s*opacity:\s*0\s*(;|$)/.test(m[2])) m[1].split(',').map(s => s.trim()).forEach(s => { if (/^\.[\w-]+$/.test(s)) hiddenClass.add(s.slice(1)); });
const EL = new Map(), dupIds = new Set();
for (const m of html.matchAll(/<([a-z0-9]+)\s([^>]*?)>/gi)) {
  const id = m[2].match(/\bid="([^"]+)"/)?.[1]; if (!id) continue;
  if (EL.has(id)) dupIds.add(id);
  const cls = (m[2].match(/\bclass="([^"]*)"/)?.[1] ?? '').split(/\s+/).filter(Boolean);
  const inlineHidden = /\bstyle="[^"]*(^|;|")\s*opacity:\s*0\s*(;|")/.test(m[2]) || /style="[^"]*;opacity:0(;|")/.test(m[2]) || /style="opacity:0(;|")/.test(m[2]);
  EL.set(id, { tag: m[1], hidden: inlineHidden || cls.some(c => hiddenClass.has(c)) });
}
const bySel = new Map(); OPS.forEach(o => { if (!bySel.has(o.sel)) bySel.set(o.sel, []); bySel.get(o.sel).push(o); });
const same = (a, b) => JSON.stringify(Object.keys(a).sort().map(k => [k, a[k]])) === JSON.stringify(Object.keys(b).sort().map(k => [k, b[k]]));
let s1 = 0;
for (const [sel, ops] of bySel) {
  const m = sel.match(/^#([\w-]+)$/); if (!m || !EL.get(m[1])?.hidden) continue;
  const tw = ops.find(o => !o.set); if (!tw || tw.t <= 0.1) continue;
  const { filter, ...from } = tw.from ?? {};
  const init = ops.find(o => o.set && o.t === 0 && same(o.set, from));
  const explicitHide = ops.some(o => o.set && o.t <= tw.t && o !== init && o.set.opacity === 0);
  // only an explicit visible opacity in the pre-set counts: a pre-set of x/y alone leaves the element hidden by its CSS
  if (init && typeof init.set.opacity === 'number' && init.set.opacity > 0.05 && !explicitHide) { err('S1', `${sel} is authored hidden but shows (opacity ${init.set.opacity ?? 1}) from the start until its first animation at ${tw.t.toFixed(2)} s - add set('${sel}', 0, { opacity: 0 }) before its tween`); s1++; }
}
if (!s1) ok('S1', 'no element shows before its entrance');

// ------------------------------------------------------------------ S2 duplicate ids, S3 dangling selectors
if (dupIds.size) err('S2', `duplicate element ids (one tween drives two elements, or one silently does nothing): ${[...dupIds].slice(0, 12).join(', ')}`); else ok('S2', 'element ids are unique');
const dangling = [...bySel.keys()].filter(s => /^#[\w-]+$/.test(s) && !EL.has(s.slice(1)));
if (dangling.length) wrn('S3', `tweens target ids that do not exist (GSAP ignores them silently): ${dangling.slice(0, 12).join(', ')}`); else ok('S3', 'every tween target exists');

// ------------------------------------------------------------------ S4 two opacity authorities at once (flicker)
let s4 = 0;
for (const [sel, ops] of bySel) {
  const tw = ops.filter(o => !o.set && o.to && 'opacity' in o.to).sort((a, b) => a.t - b.t);
  for (let i = 1; i < tw.length; i++) for (let j = 0; j < i; j++) {
    const a = tw[j], b = tw[i];
    if (b.t < a.t + a.dur - 0.02 && Math.abs(a.to.opacity - b.to.opacity) > 0.05) { wrn('S4', `${sel}: two opacity tweens overlap at ${b.t.toFixed(2)} s (to ${a.to.opacity} and ${b.to.opacity}) - a flicker risk; let one finish first`); s4++; }
  }
}
if (!s4) ok('S4', 'no overlapping opacity tweens');

// ------------------------------------------------------------------ S5 mix-blend-mode inside phones/cards (greyed the X stamp)
const blends = [...css.matchAll(/([^{}]+)\{[^}]*mix-blend-mode:\s*(?!normal)[\w-]+/g)].map(m => m[1].trim()).filter(s => !/#leak|\.flash/.test(s));
if (blends.length) wrn('S5', `mix-blend-mode on ${blends.join(', ')}: blend layers rendered onto the wrong layer in this pipeline (the X stamp went grey); prefer filter on the media`); else ok('S5', 'no blend modes on content layers');

// ------------------------------------------------------------------ S6 timing sanity
const late = OPS.filter(o => o.t > D + 0.05);
if (late.length) wrn('S6', `${late.length} tween(s) start after the end (${D} s), e.g. ${late[0].sel} at ${late[0].t}`); else ok('S6', 'all tweens start inside the composition');
if (cues) {
  const tk = cues.beats.filter(b => b.tier === 'tko').sort((a, b) => a.t - b.t);
  tk.forEach(b => { if (b.until - b.t > 9) wrn('S6', `takeover ${b.type} at ${b.t.toFixed(1)} s lasts ${(b.until - b.t).toFixed(1)} s (keep < 9 s)`); });
}

// ------------------------------------------------------------------ S7 media: ids, files, player borders in clips
const vids = [...html.matchAll(/<video\s([^>]*)>/g)].map(m => m[1]);
const noId = vids.filter(v => !/\bid="/.test(v));
if (noId.length) err('S7', `${noId.length} <video> without an id (the renderer freezes them)`);
const srcs = new Set([...html.matchAll(/\b(?:src|url\(')([^"')]+\.(?:mp4|mov|png|jpe?g|webp|wav))/g)].map(m => m[1]));
const missing = [...srcs].filter(s => !existsSync(join(P, s)));
if (missing.length) err('S7', `missing media: ${missing.join(', ')}`); else ok('S7', `${srcs.size} media files present${noId.length ? '' : ', every video has an id'}`);
const planMedia = new Set(JSON.stringify(plan.beats ?? []).match(/assets\/[^"]+\.(?:mp4|png|jpe?g|webp)/g) ?? []);
let s7b = 0;
for (const f of planMedia) {
  if (!existsSync(join(P, f))) continue;
  const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', join(P, f)]).stdout || '{}').streams?.[0]; if (!pr) continue;
  const buf = run('ffmpeg', ['-v', 'error', ...(/\.mp4$/.test(f) ? ['-ss', '1'] : []), '-i', join(P, f), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { encoding: 'buffer' }).stdout;
  if (!buf?.length) continue;
  const w = pr.width, h = pr.height, row = y => { let s = 0; for (let x = 0; x < w; x++) s += buf[y * w + x]; return s / w; }, col = x => { let s = 0; for (let y = 0; y < h; y++) s += buf[y * w + x]; return s / h; };
  const edges = [['top', row(0), row(12)], ['bottom', row(h - 1), row(h - 13)], ['left', col(0), col(12)], ['right', col(w - 1), col(w - 13)]].filter(([, e, i]) => Math.abs(e - i) > 30);
  if (edges.length) { wrn('S7', `${f}: edge ${edges.map(e => `${e[0]} ${e[1].toFixed(0)} vs ${e[2].toFixed(0)} inside`).join(', ')} - looks like a player border; crop 3 px inside`); s7b++; }
}
if (!s7b && planMedia.size) ok('S7', `no player borders on ${planMedia.size} clip/still edges`);

// ------------------------------------------------------------------ S8 owner rules
if (plan.music && plan.music !== false) wrn('S8', 'plan.music is set - the owner rejected background music; only use a track he supplies');
if (plan.bed) wrn('S8', 'plan.bed is set - the owner rejected the synthesized music bed');
if (/bounce\.out|back\.out|elastic/.test(html.match(/var OPS = .*?;\n/s)?.[0] ?? '')) wrn('S8', 'bounce/back/elastic eases in the timeline - the style uses overshoot-and-settle, never bounce'); else ok('S8', 'no bounce eases; no music');

// ------------------------------------------------------------------ S9 kit gates: preflight + lint
if (!SKIP_LINT) {
  const pf = run('node', [join(KIT, 'scripts', 'preflight.mjs'), P]);
  if (pf.status !== 0 || /✗|fail/i.test(pf.stdout + pf.stderr)) err('S9', `preflight failed:\n${(pf.stdout + pf.stderr).trim().split('\n').slice(-6).join('\n')}`); else ok('S9', 'preflight passed');
  const ln = run('npx', ['hyperframes', 'lint'], { cwd: P });
  const sum = (ln.stdout + ln.stderr).match(/(\d+) errors?(?:\(s\))?, (\d+) warnings?(?:\(s\))?/);   // "0 errors, 0 warnings" or "0 error(s), 1 warning(s)"
  if (!sum) wrn('S9', 'could not read the lint summary');
  else if (+sum[1] > 0) err('S9', `hyperframes lint: ${sum[1]} errors, ${sum[2]} warnings`);
  else if (+sum[2] > 0) wrn('S9', `hyperframes lint: ${sum[2]} warnings`); else ok('S9', 'lint 0 errors, 0 warnings');
}


// ================================================================== creative-elevation checks (C*)
const parts = cues?.parts ?? [];
const words = existsSync(join(P, 'assets', 'transcript.json')) ? (JSON.parse(readFileSync(join(P, 'assets', 'transcript.json'), 'utf8')).words ?? []) : [];
const lastWord = words.length ? Math.max(...words.map(w => w.end)) : D;
const cutmap = existsSync(join(P, 'work', 'cutmap.json')) ? JSON.parse(readFileSync(join(P, 'work', 'cutmap.json'), 'utf8')) : null;
const edit = existsSync(join(P, 'work', 'edit.json')) ? JSON.parse(readFileSync(join(P, 'work', 'edit.json'), 'utf8')) : {};

// C1 world lines drawn with stroke-dashoffset (the gold head ran ahead of an invisible line: on the 11000 px world
// SVG the dash draw-on showed nothing until ~50 %, then the whole line) + every line reveal in step with its dot
const dash = OPS.filter(o => !o.set && o.to && 'strokeDashoffset' in o.to && /^#p-/.test(o.sel));
if (dash.length) err('C1', `${dash.length} world line(s) drawn with stroke-dashoffset (${[...new Set(dash.map(o => o.sel))].join(', ')}): renders late and all at once on the world SVG - use reveal()/revealAlong() clip masks`);
else {
  const rv = OPS.filter(o => !o.set && /^#cr-/.test(o.sel));
  const unsynced = [];
  const hdT = OPS.filter(o => o.sel === '#hd' && !o.set && 'x' in (o.to ?? {})).map(o => o.t), cdT = OPS.filter(o => o.sel === '#cd' && !o.set && 'x' in (o.to ?? {}));
  const ch = rv.filter(o => o.sel === '#cr-chart');
  if (ch.length && hdT.length && Math.abs(Math.min(...ch.map(o => o.t)) - Math.min(...hdT.filter(t => t > 1))) > 0.05) unsynced.push('chart');
  cdT.forEach(o => { if (!rv.some(r => /#cr-sg\d/.test(r.sel) && Math.abs(r.t - o.t) < 0.03 && Math.abs(r.dur - o.dur) < 0.03)) unsynced.push(`career dot at ${o.t.toFixed(2)} s`); });
  if (unsynced.length) err('C1', `a line does not grow in step with its dot: ${unsynced.join(', ')}`); else ok('C1', `${rv.length} line reveals, each in step with its dot`);
}

// C2 the same designed format twice in one video (owner: "two animations seen is off")
const PINS = new Set(['callout', 'section', 'ring', 'focus']), cnt = {};
(plan.beats ?? []).forEach(b => { if (!PINS.has(b.type)) cnt[b.type] = (cnt[b.type] ?? 0) + 1; });
const twice = Object.entries(cnt).filter(([, n]) => n > 1);
if (twice.length) err('C2', `the same designed format more than once: ${twice.map(([t, n]) => `${t} x${n}`).join(', ')} - give each highlight its own format (pins excepted)`);
else if (plan.world?.hook && cnt.title) err('C2', 'a "title" beat repeats the world hook\'s name reveal (the owner disliked a name-card ending)');
else ok('C2', `no designed format repeats (${Object.keys(cnt).join(', ') || 'none'})`);

// C3 takeovers that just cut back to the app mid-video (owner: "add an out transition, use the gold light")
const bare = (plan.beats ?? []).map((b, i) => ({ b, c: cues?.beats?.find(x => x.i === i) })).filter(({ b, c }) => c && c.tier === 'tko' && (!b.exit || b.exit === 'cut') && c.until < D - 1);
if (bare.length) wrn('C3', `takeover(s) end on a bare cut: ${bare.map(({ c }) => `${c.type} ${c.t.toFixed(1)} s`).join(', ')} - use exit "gold"`); else ok('C3', 'every takeover leaves with a transition');

// C4 the bubble mask against the footage's own bubble (a circle mask on a rounded-square ring, or the reverse,
// shows a square behind a circle or clips the ring) - measured per frame from the bubble crop's corners
const BB = plan.bubble ?? {}, camSrc = plan.cam?.src;
if (camSrc && BB.ring === false && existsSync(join(P, camSrc))) {
  const pr = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', join(P, camSrc)]).stdout || '{}').streams?.[0];
  const cw = pr?.width, chh = pr?.height, d = BB.d ?? 290;
  if (cw && cw <= 400) {
    const raw = run('ffmpeg', ['-v', 'error', '-i', join(P, camSrc), '-vf', 'fps=5', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { encoding: 'buffer', maxBuffer: 1 << 30 }).stdout;
    const F = cw * chh * 3, n = Math.floor(raw.length / F), k = Math.round(cw * 0.13), lime = (r, g, b) => g > 140 && r > 100 && b < 150 && g - b > 45;
    const foot = []; for (let f = 0; f < n; f++) { let c = 0; for (const [ox, oy] of [[0, 0], [cw - k - 4, 0], [0, chh - k - 4], [cw - k - 4, chh - k - 4]]) for (let x = ox + 4; x < ox + k; x += 2) for (let y = oy + 4; y < oy + k; y += 2) { const i = (y * cw + x) * 3; if (lime(raw[f * F + i], raw[f * F + i + 1], raw[f * F + i + 2])) c++; } foot.push(c > 8 ? 'S' : 'C'); }
    const st = (BB.states ?? []).filter(s => s.radius != null && typeof s.at === 'number').sort((a, b) => a.at - b.at);
    const r0 = BB.radius ?? (BB.shape === 'squircle' ? d * 0.27 : d / 2);
    const maskAt = t => { let r = r0; for (const s of st) if (s.at <= t + 1e-6) r = s.radius; return r >= d / 2 - 1 ? 'C' : 'S'; };
    const bad = []; let s0 = -1;
    for (let f = 0; f <= n; f++) { const m = f < n && foot[f] !== maskAt(f / 5); if (m && s0 < 0) s0 = f; if (!m && s0 >= 0) { if (f - s0 >= 5) bad.push(`${(s0 / 5).toFixed(1)}-${(f / 5).toFixed(1)} s (footage ${foot[s0] === 'C' ? 'circle' : 'rounded square'})`); s0 = -1; } }
    if (bad.length) err('C4', `the bubble mask does not match the footage's own bubble at ${bad.slice(0, 6).join(', ')} - run prep-media.mjs (writes bubble.states) or fix them`); else ok('C4', `bubble mask matches the footage's bubble shape for all ${(n / 5).toFixed(0)} s`);
  }
}

// C5 cards that wait empty (a card up for seconds before its first row / word / tile)
const DES = new Set(['tip', 'prompt', 'checklist', 'vault', 'converge', 'chapters', 'stack', 'progress', 'timeline']);
const empty5 = [];
(cues?.beats ?? []).filter(b => DES.has(b.type)).forEach(b => {
  const first = parts.filter(p => p.what.startsWith(`${b.type}#${b.i} `) && !/START/.test(p.what)).map(p => p.t).sort((a, c) => a - c)[0];
  if (first != null && first - b.t > 2.5) empty5.push(`${b.type} at ${b.t.toFixed(1)} s waits ${(first - b.t).toFixed(1)} s`);
});
if (empty5.length) wrn('C5', `cards wait empty: ${empty5.join(', ')} - start the card closer to its first item`); else ok('C5', 'no card waits empty');

// C6 captions: timing source, misheard brand words, Whisper split tokens, capitals across cut joins
if (!edit.captions?.aligned) wrn('C6', 'captions use Whisper word times (they pop early): force-align (church-text-effect/scripts/align-words.py) and set edit.json captions.aligned, then prep-media.mjs');
const lev = (a, b) => { const m = a.length, n2 = b.length, dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n2).fill(0)]); for (let j = 1; j <= n2; j++) dp[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n2; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return dp[m][n2]; };
const kws = (plan.captions?.keywords ?? []).filter(k => /^[A-Za-z]{5,}$/.test(k)), fixes = plan.captions?.fixes ?? {};
const near = new Set();
words.forEach(w => { const t = String(w.text).replace(/[^A-Za-z]/g, ''); if (t.length < 4 || fixes[w.text]) return; kws.forEach(k => { const dd = lev(t.toLowerCase(), k.toLowerCase()); if (dd > 0 && dd <= 2 && t[0].toLowerCase() === k[0].toLowerCase() && Math.abs(t.length - k.length) <= 2) near.add(`"${t}"~${k}`); }); });
const split = words.filter(w => /^[-.,]\w/.test(w.text)).map(w => w.text);
const joinCaps = [];
if (cutmap) for (let i = 1; i < words.length; i++) { const a = words[i - 1], b = words[i]; if (!/[.?!]$/.test(a.text) && /^(So|And|But|Now|Okay|Then|It|This|That|They|We|You)\b/.test(b.text) && (cutmap.joins ?? []).some(j => j.t > a.end - 0.05 && j.t < b.start + 0.05)) joinCaps.push(`"${a.text} ${b.text}" at ${b.start.toFixed(1)} s`); }
const c6 = [];
if (near.size) c6.push(`possible misheard brand words: ${[...near].join(', ')} (add to edit.json captions.spell)`);
if (split.length) c6.push(`Whisper split tokens not joined: ${[...new Set(split)].slice(0, 6).join(', ')}`);
if (joinCaps.length) c6.push(`a capital mid-sentence across a cut join: ${joinCaps.slice(0, 4).join('; ')}`);
if (c6.length) wrn('C6', c6.join(' | ')); else ok('C6', `captions: aligned${edit.captions?.aligned ? '' : '?'}, no misheard brand words, no split tokens, no capitals across joins`);

// C7 the ending (owner rejected three endings: a repeated name card, the iceberg pull-back "looks off", the story
// "home" ending "you over do it" - a full edit ends simply: an endslate on the app after his last words, then fadeOut)
const ex = plan.world?.exit, ends = (plan.beats ?? []).filter(b => b.type === 'endslate');
const exAt = typeof ex?.at === 'number' ? ex.at : null;
if (exAt != null && exAt > lastWord - 1) err('C7', 'a story ending (world pull-back) after his last words - the owner wants a simple ending: drop world.exit and add an "endslate" beat + fadeOut');
else if (ex?.home === true) err('C7', 'exit.home: true (the story "home" ending) - the owner rejected it ("you over do it")');
else if (D > 240 && !ends.length) wrn('C7', 'no end slate after his last words (simple sign-off: an "endslate" beat + fadeOut)');
else ok('C7', ends.length ? 'simple end slate ending' : 'intro-only ending');
if (ends.length && !plan.fadeOut) wrn('C7', 'endslate without fadeOut');
if (ends.length && D - lastWord < 3.2) wrn('C7', `only ${(D - lastWord).toFixed(1)} s after his last word for the end slate (needs ~4 s: prep-media split.extraHold)`);

// C8 camera moves that overlap (two moves at once read as a glitch)
const cams = parts.filter(p => /^camera -> /.test(p.what)).map(p => ({ t: p.t, d: +((p.what.match(/\(([\d.]+)s\)/) ?? [0, 0])[1]), w: p.what })).sort((a, b) => a.t - b.t);
const ov = []; for (let i = 1; i < cams.length; i++) if (cams[i].t < cams[i - 1].t + cams[i - 1].d - 0.01) ov.push(`${cams[i - 1].w} / ${cams[i].w}`);
if (ov.length) err('C8', `camera moves overlap: ${ov.join('; ')}`); else ok('C8', `${cams.length} camera moves, none overlapping`);

// C9 owner levels and the bubble rule
if (D > 240 && !((plan.sfx?.level ?? 0) <= -3)) wrn('C9', 'a long edit at full element-sound level (owner: "the sound effects on the elements are too much") - sfx.level -4');
const bubScale = OPS.filter(o => /#bub(Sz)?$/.test(o.sel) && !o.set && o.to && 'scale' in o.to && !(BB.states ?? []).some(s => s.scale && Math.abs((typeof s.at === 'number' ? s.at : -1) - o.t) < 0.05));
if (bubScale.length) wrn('C9', `the facecam bubble scales at ${bubScale.map(o => o.t.toFixed(1)).join(', ')} s - it must never pop or shrink`);
if (!(D > 240 && !((plan.sfx?.level ?? 0) <= -3)) && !bubScale.length) ok('C9', 'element-sound level and the bubble rule');

// ------------------------------------------------------------------ R: the rendered video
if (RENDER) {
  if (!existsSync(RENDER)) { err('R0', `render not found: ${RENDER}`); }
  else {
    const fmt = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', RENDER]).stdout).format;
    if (Math.abs(+fmt.duration - D) > 0.15) err('R0', `render is ${(+fmt.duration).toFixed(2)} s, composition ${D} s`); else ok('R0', `duration ${(+fmt.duration).toFixed(2)} s matches`);
    const FW = 96, FH = 54, raw = run('ffmpeg', ['-v', 'error', '-i', RENDER, '-vf', `fps=30,scale=${FW}:${FH},format=gray`, '-f', 'rawvideo', '-'], { encoding: 'buffer', maxBuffer: 1 << 30 }).stdout;
    const N = Math.floor(raw.length / (FW * FH)), px = FW * FH, mean = [], sd = [];
    for (let f = 0; f < N; f++) { let s = 0, q = 0; for (let i = 0; i < px; i++) { const v = raw[f * px + i]; s += v; q += v * v; } const m = s / px; mean.push(m); sd.push(Math.sqrt(Math.max(0, q / px - m * m))); }
    const diff = (a, b) => { let s = 0; for (let i = 0; i < px; i++) s += Math.abs(raw[a * px + i] - raw[b * px + i]); return s / px; };
    const flashT = (cues?.sfx ?? []).filter(c => /^white flash$/.test(c.event ?? '')).map(c => c.t);
    const nearFlash = t => flashT.some(x => Math.abs(x - t) < 0.5);
    const spans = (pred) => { const r = []; let s = -1; for (let f = 0; f <= N; f++) { const p = f < N && pred(f); if (p && s < 0) s = f; if (!p && s >= 0) { r.push([s / 30, f / 30]); s = -1; } } return r; };
    const fadeFrom = plan.fadeOut ? D - plan.fadeOut - 0.1 : D;
    const black = spans(f => mean[f] < 6 && sd[f] < 4 && f / 30 < fadeFrom);
    if (black.length) err('R1', `black frames at ${black.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')} (a layer went missing)`); else ok('R1', 'no black frames');
    const white = spans(f => mean[f] > 236 && sd[f] < 10).filter(([a, b]) => !nearFlash((a + b) / 2));
    if (white.length) err('R2', `white frames outside the planned flash at ${white.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} s`).join(', ')}`); else ok('R2', `no stray white frames (${flashT.length} planned flash${flashT.length === 1 ? '' : 'es'})`);
    const pops = [];
    for (let f = 1; f < N - 1; f++) { const a = diff(f - 1, f), b = diff(f, f + 1); if (a > 24 && b > 24 && diff(f - 1, f + 1) < 7) pops.push(f / 30); }
    if (pops.length) err('R3', `one-frame pops (a frame unlike both neighbours) at ${pops.slice(0, 12).map(t => t.toFixed(2)).join(', ')} s`); else ok('R3', 'no one-frame pops');
    // R4 a takeover window that never shows anything (empty dark frames for > 1 s inside a takeover)
    if (cues) {
      const empty = [];
      cues.beats.filter(b => b.tier === 'tko').forEach(b => { const s = spans(f => f / 30 > b.t + 0.8 && f / 30 < b.until - 0.3 && sd[f] < 9 && mean[f] < 40).filter(([a, c]) => c - a > 1); if (s.length) empty.push(`${b.type} ${s[0][0].toFixed(1)}-${s[0][1].toFixed(1)} s`); });
      if (empty.length) err('R4', `takeovers with an empty dark screen for over 1 s: ${empty.join(', ')}`); else ok('R4', 'every takeover has content on screen');
    }
    // R5 audio
    const lr = run('ffmpeg', ['-hide_banner', '-i', RENDER, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr;
    const I = +((lr.match(/I:\s+(-?[\d.]+) LUFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN), PK = +((lr.match(/Peak:\s+(-?[\d.]+) dBFS/g) ?? []).pop()?.match(/-?[\d.]+/)?.[0] ?? NaN);
    if (!(PK < -1.0)) err('R5', `true peak ${PK} dBFS (must stay below -1.0)`); else ok('R5', `true peak ${PK} dBFS`);
    if (!(I > -16.5 && I < -13.5)) wrn('R5', `integrated loudness ${I} LUFS (aim -15 +/- 1.5)`); else ok('R5', `loudness ${I} LUFS`);
    // R6 frame sheets of every transition window, for a human look (30 fps contiguous frames)
    const qd = join(P, 'work', 'qa'); mkdirSync(qd, { recursive: true });
    const wins = [];
    cams.forEach(c => wins.push([c.t - 0.1, c.d + 0.3, 10, `camera-${c.w.replace(/^camera -> /, '').replace(/\s*\(.*$/, '').replace(/[^a-z0-9]+/gi, '-')}`]));
    (cues?.beats ?? []).filter(b => !PINS.has(b.type)).forEach(b => wins.push([b.t - 0.2, Math.min(3, b.until - b.t + 0.4), 8, `${b.type}`]));
    wins.push([Math.max(0, lastWord - 0.5), D - lastWord + 0.5, 6, 'ending']);
    let k = 0;
    for (const [t, dur, fps, name] of wins) { if (t < 0 || t > D - 0.2) continue; const nfr = Math.ceil(dur * fps); run('ffmpeg', ['-v', 'error', '-y', '-ss', String(t.toFixed(2)), '-t', String(dur.toFixed(2)), '-i', RENDER, '-vf', `fps=${fps},scale=240:-1,tile=${Math.min(12, nfr)}x${Math.ceil(nfr / 12)}`, '-frames:v', '1', join(qd, `${String(++k).padStart(2, '0')}-${name}-${t.toFixed(1)}s.png`)]); }
    run('ffmpeg', ['-v', 'error', '-y', '-i', RENDER, '-vf', 'fps=1/3,scale=240:-1,tile=10x8', join(qd, 'strip_%02d.png')]);
    ok('R6', `${k} sheets (every camera move, designed beat and the ending) + strips in work/qa/ - LOOK at them: each move one smooth gesture, every line under its dot, cards inside their edges, nothing from an earlier act cluttering the ending`);
  }
}

// ------------------------------------------------------------------ report
const rep = [`# QA report (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '', `Project: ${P.split('/').slice(-2).join('/')}${RENDER ? `  Render: ${RENDER.split('/').slice(-2).join('/')}` : '  (static only: pass --render <file> after rendering)'}`, '',
  `## ${E.length} error(s)`, ...E.map(e => `- ERROR ${e}`), '', `## ${Wn.length} warning(s)`, ...Wn.map(w => `- warn  ${w}`), '', '## passed', ...out, '',
  'Measured, not watched or heard: read the work/qa sheets and listen before delivering.'].join('\n');
mkdirSync(join(P, 'work', 'qa'), { recursive: true });
writeFileSync(join(P, 'work', 'qa', 'QA-REPORT.md'), rep + '\n');
console.log(rep);
process.exit(E.length ? 1 : 0);
