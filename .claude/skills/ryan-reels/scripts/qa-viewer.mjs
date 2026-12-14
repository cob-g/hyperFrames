#!/usr/bin/env node
// ryan-reels viewer QA: the mistakes a viewer (or the owner) would notice, found BEFORE the render.
//
//   node .claude/skills/ryan-reels/scripts/qa-viewer.mjs <project>
//   options: --step 0.25 (seconds between samples) --no-ears (skip the Whisper join check) --port 3322
//
// Run it right after build-split, on the built page and assets/audio/mix.wav; render only when it is clean (a render
// takes minutes, this finds the mistakes first). It never changes the project: it writes work/qa/viewer/ (REPORT.md,
// viewer.json, issues.png = every problem frame with a red box, beats.png = every card at its fullest) and exits 1
// when it finds an error.
//
// Picture (the page sampled every --step s in headless Chrome, a screenshot at each sample):
//   spill       a row, chip or text outside the card that holds it (Short 06 v2: "Wrote the script" below the list card)
//   clipped     text cut off by a box or by the panel edge          offframe  text outside the 1080x1920 frame
//   overlap     two texts drawn over each other                      cards     two cards on top of each other
//   empty       a card on screen for 1.2 s+ with only its kicker (05 v2's note before its title)
//   captions    no caption while he speaks, or a caption that is not the word he is saying
//   face        hook: no face on the first frame, a face off-centre, any text over the subject's face
//   contrast    text with no card behind it that is hard to read on what is under it (gold on the white app)
//   flash       a 1-2 frame dark or bright blip in the media the page plays (a black frame where a clip starts)
// Sound (assets/audio/mix.wav):
//   dead air    a silence of 0.8 s+ while he is talking          joins  each cut join heard by Whisper vs the transcript
//
// Errors fail; warnings are prompts to look. It does not replace watching the reel: look at issues.png and beats.png.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const req = createRequire(join(HERE, '../../../../package.json'));
const puppeteer = req('puppeteer-core');
const args = process.argv.slice(2);
const VAL = ['--step', '--port'];
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const P = resolve(args.find((a, i) => !a.startsWith('--') && !VAL.includes(args[i - 1])) || '.');
const STEP = Number(opt('--step', 0.25));
const EARS = !args.includes('--no-ears');
const PORT = Number(opt('--port', 3322));
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' };
const sh = (cmd, a, o = {}) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 30, ...o });
const r2 = x => Math.round(x * 100) / 100;

if (!existsSync(join(P, 'index.html'))) { console.error('qa-viewer: no index.html: run build-split.mjs first'); process.exit(2); }
const OUT = join(P, 'work/qa/viewer'), FR = join(OUT, 'frames'), IS = join(OUT, 'issues');
rmSync(OUT, { recursive: true, force: true }); [OUT, FR, IS].forEach(d => mkdirSync(d, { recursive: true }));

const html = readFileSync(join(P, 'index.html'), 'utf8');
const FW = Number((html.match(/id="main"[^>]*data-width="(\d+)"/) || [])[1] || 1080), FH = Number((html.match(/id="main"[^>]*data-height="(\d+)"/) || [])[1] || 1920);
const plan = JSON.parse(readFileSync(join(P, 'split-plan.json'), 'utf8'));
const cues = existsSync(join(P, 'work/cues.json')) ? JSON.parse(readFileSync(join(P, 'work/cues.json'), 'utf8')) : { marks: [] };
let marks = (cues.marks ?? []).map(m => ({ t: m.t, what: m.what ?? m.label ?? '' }));
if (!marks.length) {   // an older build wrote no marks: read them from the builder's dry run (it changes nothing)
  const dry = sh('node', [join(HERE, 'build-split.mjs'), P, '--dry']);
  marks = [...dry.stdout.matchAll(/^\s+([\d.]+)\s{2,}(.+?)\s{2,}"/gm)].map(m => ({ t: Number(m[1]), what: m[2].trim() }));
}
const tj = JSON.parse(readFileSync(join(P, plan.transcript ?? 'assets/transcript.json'), 'utf8'));
const words = (Array.isArray(tj) ? tj : tj.words).map(w => ({ text: w.text ?? w.word, start: w.start, end: w.end }));
const markAt = re => marks.find(m => re.test(m.what))?.t;
const hookEnd = markAt(/hook\s*(->|→)\s*split/) ?? 0;
const payIn = markAt(/payoff opens/), payOut = markAt(/payoff out/);
const endIn = markAt(/end card in/);
const payoffCaps = (plan.beats ?? []).some(b => b.type === 'payoff' && b.captions === true);
const planned = marks.filter(m => /flash|gold light/.test(m.what)).map(m => m.t);
const inHook = t => t < hookEnd, inPay = t => payIn != null && t >= payIn && t <= (payOut ?? payIn);
const capsOff = t => inHook(t) || (inPay(t) && !payoffCaps) || (endIn != null && t >= endIn);

const issues = [];
const add = (kind, sev, t0, t1, msg, boxes = []) => issues.push({ kind, sev, from: r2(t0), to: r2(t1), msg, boxes });

// ------------------------------------------------------------------ the page in headless Chrome
const base = join(homedir(), '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = existsSync(base) && (readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find(existsSync)
  || readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync));
if (!exe) { console.error('qa-viewer: no chrome-headless-shell in ' + base + ' (run any hyperframes render once)'); process.exit(2); }
const pageBytes = readFileSync(join(P, 'index.html'));   // the preview server stamps attributes into it: put it back after
const st = sh('npx', ['hyperframes', 'preview', P, '--background', '--no-open', '--port', String(PORT), '--force-new'], { env });
const pm = (st.stdout + st.stderr).match(/http:\/\/localhost:(\d+)/);
const url = `http://localhost:${pm ? pm[1] : PORT}/api/projects/${encodeURIComponent(basename(P))}/preview`;
const stopPreview = () => { sh('npx', ['hyperframes', 'preview', P, '--stop'], { env }); writeFileSync(join(P, 'index.html'), pageBytes); };

const samples = [];
let duration = 0;
const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--hide-scrollbars', '--mute-audio'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: FW, height: FH, deviceScaleFactor: 1 });
  for (let i = 0; i < 30; i++) { try { await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 }); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }
  await page.waitForFunction(() => window.__player && typeof window.__player.renderSeek === 'function', { timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  duration = await page.evaluate(() => window.__player.getDuration());
  for (let k = 0; k * STEP < duration - 0.04; k++) {
    const t = r2(k * STEP);
    await page.evaluate(async tt => { window.__player.renderSeek(tt); if (window.__hfWaitForSeekCompletion) { try { await window.__hfWaitForSeekCompletion(); } catch {} } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const s = await page.evaluate(([FW, FH]) => {
      const alpha = c => { const mm = c && c.match(/rgba?\(([^)]+)\)/); if (!mm) return 0; const p = mm[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
      const rgb = c => { const mm = c && c.match(/rgba?\(([^)]+)\)/); return mm ? mm[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number) : null; };
      const still = tr => { if (!tr || tr === 'none') return true; const mm = tr.match(/matrix(3d)?\(([^)]+)\)/); if (!mm) return true; const v = mm[2].split(',').map(Number);
        const [a, b, c, d] = mm[1] ? [v[0], v[1], v[4], v[5]] : [v[0], v[1], v[2], v[3]];
        return Math.abs(Math.hypot(a, b) - 1) < 0.02 && Math.abs(Math.hypot(c, d) - 1) < 0.02; };
      const core = r => ({ left: r.left, right: r.right, top: r.top + r.height * 0.18, bottom: r.bottom - r.height * 0.18, width: r.width, height: r.height * 0.64 });
      const inter = (r, c) => c ? { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      const B = r => [r.left, r.top, r.right, r.bottom].map(Math.round);
      const topOf = el => { let b = el; while (b && b.parentElement && !['panel', 'main'].includes(b.parentElement.id)) b = b.parentElement; return b; };
      const beatOf = el => el.closest('#caps') ? 'captions' : ((topOf(el) || {}).id || 'page');
      const own = el => el.id || (typeof el.className === 'string' ? el.className.split(' ')[0] : '') || el.tagName.toLowerCase();
      const isKick = el => !!el.closest('.kick,.cardK,[id$="K"]');
      const SKIP = ['cam', 'cambg', 'lower', 'lowerTint', 'face'];
      const items = [], texts = [], medias = [];
      const walk = (el, op, moving, clip, box, backed = false) => {
        if (el.tagName === 'svg' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
        if (SKIP.includes(el.id)) return;
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden') return;
        const o = op * parseFloat(s.opacity); if (o < 0.05) return;
        const mv = moving || !still(s.transform);
        if (el.hasAttribute('data-qa-outside')) box = null;   // a tab designed to sit outside its card
        const r = el.getBoundingClientRect();
        const big = r.width >= FW - 20 && r.height >= FH - 20;
        const gradText = s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text';
        const bgA = alpha(s.backgroundColor), bgImg = s.backgroundImage && s.backgroundImage !== 'none' && !/^url/.test(s.backgroundImage) && !s.backgroundImage.startsWith('radial');
        const paints = !big && !gradText && r.width > 4 && r.height > 4 && (bgA > 0.15 || bgImg || ((parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth)) > 0 && alpha(s.borderTopColor) > 0.15));
        const media = el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS';
        if (media && o >= 0.6 && r.width > 20 && r.height > 20) medias.push({ el, top: topOf(el) });
        if ((paints || media) && o >= 0.6 && box && !mv) items.push({ el, r, vis: inter(r, clip), box });
        let nclip = clip;
        if (s.overflow !== 'visible' || s.overflowX !== 'visible' || s.overflowY !== 'visible') nclip = inter(r, clip);
        const solid = el.id !== 'panel' && el.id !== 'main' && (bgA >= 0.5 || /gradient/.test(s.backgroundImage || '')) && !el.querySelector('video,img,canvas');
        const nbacked = backed || solid;   // text on a card or a navy takeover (not on a video or the app)
        const card = paints && s.display !== 'inline' && el.id !== 'panel' && (bgA >= 0.5 || bgImg);
        const nbox = paints && s.display !== 'inline' ? { el, r: inter(r, clip), moving: mv, card } : box;
        for (const n of el.childNodes) {
          if (n.nodeType === 3 && n.nodeValue.trim() && o >= 0.6 && !mv) {
            const rg = document.createRange(); rg.selectNodeContents(n); const tb = rg.getBoundingClientRect();
            if (tb.width >= 2 && tb.height >= 2) { const cr = core(tb); texts.push({ el, text: n.nodeValue.trim().slice(0, 50), raw: tb, r: cr, vis: inter(cr, nclip), box: nbox, o, backed: nbacked, color: gradText ? null : rgb(s.color) }); }
          } else if (n.nodeType === 1) walk(n, o, mv, nclip, nbox, nbacked);
        }
      };
      walk(document.getElementById('main') || document.body, 1, false, null, null);
      const out = { layout: [], blocks: [], cap: null, texts: [] };
      const outBy = (v, c) => Math.max(c.left - v.left, v.right - c.right, c.top - v.top, v.bottom - c.bottom);
      for (const it of items) {
        if (it.box.moving || it.vis.right - it.vis.left < 2 || it.vis.bottom - it.vis.top < 2) continue;
        const by = outBy(it.vis, it.box.r);
        if (by > 6) out.layout.push({ kind: 'spill', beat: beatOf(it.el), own: own(it.el), text: '', by: Math.round(by), in: own(it.box.el), box: B(it.vis) });
      }
      for (const it of texts) {
        const v = it.vis, w = Math.max(0, v.right - v.left), h = Math.max(0, v.bottom - v.top);
        if (w < it.r.width - 3 || h < it.r.height * 0.9) { if (w > 2 && h > 2) out.layout.push({ kind: 'clipped', beat: beatOf(it.el), own: own(it.el), text: it.text, shown: `${Math.round(w)}/${Math.round(it.r.width)} px`, box: B(it.raw) }); continue; }
        if (v.left < -2 || v.top < -2 || v.right > FW + 2 || v.bottom > FH + 2) out.layout.push({ kind: 'offframe', beat: beatOf(it.el), own: own(it.el), text: it.text, box: B(it.raw) });
        if (it.box && !it.box.moving) { const by = outBy(v, it.box.r); if (by > 6) out.layout.push({ kind: 'spill', beat: beatOf(it.el), own: own(it.el), text: it.text, by: Math.round(by), in: own(it.box.el), box: B(it.raw) }); }
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], c = texts[j];
        if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
        const ix = Math.min(a.vis.right, c.vis.right) - Math.max(a.vis.left, c.vis.left), iy = Math.min(a.vis.bottom, c.vis.bottom) - Math.max(a.vis.top, c.vis.top);
        if (ix <= 2 || iy <= 2) continue;
        if (ix * iy > 0.15 * Math.min(a.r.width * a.r.height, c.r.width * c.r.height)) out.layout.push({ kind: 'overlap', beat: beatOf(a.el), own: own(a.el), text: `"${a.text}" x "${c.text}"`, with: beatOf(c.el), box: B({ left: Math.min(a.raw.left, c.raw.left), top: Math.min(a.raw.top, c.raw.top), right: Math.max(a.raw.right, c.raw.right), bottom: Math.max(a.raw.bottom, c.raw.bottom) }) });
      }
      // top-level blocks (a card, a bar, a takeover): what is on screen at rest, and what it holds
      const panel = document.getElementById('panel'), main = document.getElementById('main');
      const tops = [...(panel ? panel.children : []), ...(main ? main.children : [])];
      for (const el of tops) {
        if (['panel', 'cam', 'cambg', 'lower', 'lowerTint', 'face', 'caps', 'seam', 'streak'].includes(el.id) || el.classList.contains('pdim') || isKick(el)) continue;
        const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden') continue;
        let o = parseFloat(s.opacity); for (let a = el.parentElement; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity);
        if (o < 0.6 || !still(s.transform)) continue;
        const r = el.getBoundingClientRect(), vr = el.parentElement && el.parentElement.id === 'panel' ? inter(r, panel.getBoundingClientRect()) : inter(r, null);
        const w = vr.right - vr.left, h = vr.bottom - vr.top; if (w < 60 || h < 60 || w >= 0.95 * FW) continue;   // full-width strips are shading or takeovers, not cards
        const bgA = alpha(s.backgroundColor), bgImg = s.backgroundImage && s.backgroundImage !== 'none' && !/^url/.test(s.backgroundImage);
        const area = (el.parentElement.id === 'panel' ? 1080 * 1000 : FW * FH);
        out.blocks.push({ id: el.id || own(el), box: B(vr), full: w * h > 0.85 * area, painted: !!(bgA > 0.15 || bgImg),
          texts: texts.filter(x => topOf(x.el) === el && !isKick(x.el)).length, kicks: texts.filter(x => topOf(x.el) === el && isKick(x.el)).length,
          media: medias.filter(m => m.top === el).length });
      }
      const caps = [...document.querySelectorAll('#caps .cap')].filter(c => { let o = 1; for (let a = c; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o >= 0.5; });
      const capWords = c => { const ws = [...c.querySelectorAll('.w')]; return ws.length ? ws.map(w => w.textContent.trim()).join(' ') : c.textContent; };
      out.cap = caps.length ? { text: caps.map(capWords).join(' '), box: B(caps[0].getBoundingClientRect()) } : null;
      out.texts = texts.filter(x => x.o >= 0.8).map(x => ({ text: x.text, box: B(x.raw), card: !!(x.box && x.box.card) || x.backed, color: x.color, beat: beatOf(x.el) }));
      return out;
    }, [FW, FH]);
    s.t = t;
    await page.screenshot({ path: join(FR, `f${String(k).padStart(4, '0')}.png`) });
    samples.push(s);
  }
} finally { await browser.close(); stopPreview(); }

const frameOf = k => join(FR, `f${String(k).padStart(4, '0')}.png`);   // the page's screenshot at sample k

// ------------------------------------------------------------------ picture checks from the samples
const runs = (flags, minLen) => {   // [ [k0, k1], ... ] where flags[k] is truthy for at least minLen samples in a row
  const out = []; let a = -1;
  for (let k = 0; k <= flags.length; k++) { if (k < flags.length && flags[k]) { if (a < 0) a = k; } else if (a >= 0) { if (k - a >= minLen) out.push([a, k - 1]); a = -1; } }
  return out;
};
const T = k => samples[k].t;
// layout (each issue kept when it lasts 2 samples: an entrance or an exit passes)
const lkey = i => `${i.kind}|${i.beat}|${i.own}|${i.text}`;
const lk = new Map();
samples.forEach((s, k) => s.layout.forEach(i => { const key = lkey(i); if (!lk.has(key)) lk.set(key, { i, ks: [] }); lk.get(key).ks.push(k); }));
for (const { i, ks } of lk.values()) {
  const flags = samples.map((_, k) => ks.includes(k));
  for (const [a, b] of runs(flags, 2)) {
    const sev = 'error';
    const what = i.kind === 'spill' ? `${i.text ? `"${i.text}"` : i.own} is ${i.by} px outside its card (${i.beat})`
      : i.kind === 'clipped' ? `"${i.text}" is cut off (${i.shown} shown, ${i.beat})`
      : i.kind === 'offframe' ? `"${i.text}" runs off the frame (${i.beat})` : `texts drawn over each other: ${i.text} (${i.beat} / ${i.with})`;
    add(i.kind, sev, T(a), T(b), what, [samples[a].layout.find(x => lkey(x) === lkey(i))?.box].filter(Boolean));
  }
}
// two cards on top of each other
const ckey = new Map();
samples.forEach((s, k) => {
  const bl = s.blocks.filter(b => b.painted && !b.full);
  for (let i = 0; i < bl.length; i++) for (let j = i + 1; j < bl.length; j++) {
    const a = bl[i].box, c = bl[j].box, ix = Math.min(a[2], c[2]) - Math.max(a[0], c[0]), iy = Math.min(a[3], c[3]) - Math.max(a[1], c[1]);
    const am = Math.min((a[2] - a[0]) * (a[3] - a[1]), (c[2] - c[0]) * (c[3] - c[1]));
    if (ix > 4 && iy > 4 && ix * iy > 0.08 * am) { const key = `${bl[i].id}|${bl[j].id}`; if (!ckey.has(key)) ckey.set(key, { ks: [], box: [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])] }); ckey.get(key).ks.push(k); }
  }
});
for (const [key, v] of ckey) for (const [a, b] of runs(samples.map((_, k) => v.ks.includes(k)), 2)) add('cards', 'error', T(a), T(b), `two cards on top of each other: ${key.replace('|', ' and ')}`, [v.box]);
// a card that sits empty (only its kicker) for 1.2 s or more
const ekey = new Map();
samples.forEach((s, k) => s.blocks.filter(b => b.painted && !b.full && b.texts === 0 && b.media === 0).forEach(b => { if (!ekey.has(b.id)) ekey.set(b.id, { ks: [], box: b.box }); ekey.get(b.id).ks.push(k); }));
for (const [id, v] of ekey) for (const [a, b] of runs(samples.map((_, k) => v.ks.includes(k)), Math.ceil(1.2 / STEP))) add('empty', 'warn', T(a), T(b), `the ${id} card is on screen ${r2(T(b) - T(a) + STEP)} s with nothing in it but its kicker: bring it in nearer its first word`, [v.box]);
// captions follow his words
const norm = x => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
const capState = samples.map(s => {
  if (capsOff(s.t)) return 'off';
  const wi = words.findIndex(w => w.start <= s.t && s.t <= w.end);
  if (wi < 0) return 'pause';
  if (!s.cap) return 'missing';
  const shown = s.cap.text.split(/\s+/).map(norm).filter(Boolean);
  const near = [wi - 1, wi, wi + 1].filter(i => i >= 0 && i < words.length).map(i => norm(words[i].text));
  return near.some(n => shown.includes(n)) ? 'ok' : 'wrong';
});
for (const [a, b] of runs(capState.map(c => c === 'missing'), 2)) add('captions', 'warn', T(a), T(b), `no caption while he says "${words.filter(w => w.end >= T(a) && w.start <= T(b)).map(w => w.text).join(' ')}"`);
for (const [a, b] of runs(capState.map(c => c === 'wrong'), 2)) add('captions', 'error', T(a), T(b), `the caption shows "${samples[a].cap.text}" while he says "${words.filter(w => w.end >= T(a) && w.start <= T(b)).map(w => w.text).join(' ')}"`, [samples[a].cap.box]);

// pixels: decode a sample frame at half size, RGB
const HW = Math.round(FW / 2), HH = Math.round(FH / 2);
const pix = k => { const f = frameOf(k); if (!existsSync(f)) return null; const b = sh('ffmpeg', ['-v', 'error', '-i', f, '-vf', `scale=${HW}:${HH}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { encoding: 'buffer' }).stdout; return b && b.length === HW * HH * 3 ? b : null; };
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ACC = (plan.accent ?? '#FCD444').replace('#', ''); const accRGB = [0, 2, 4].map(i => parseInt(ACC.slice(i, i + 2), 16));
// contrast: text with no card behind it, against what is around it in the frame (every 0.5 s)
const cstep = Math.max(1, Math.round(0.5 / STEP)), ckeys = new Map();
for (let k = 0; k < samples.length; k += cstep) {
  // captions are skipped: they sit on the designed dark zone (the spoken word on its gold box)
  const cand = samples[k].texts.filter(x => !x.card && x.beat !== 'captions' && x.text.length >= 2 && x.box[2] - x.box[0] > 20);
  const others = samples[k].texts.map(x => x.box.map(v => Math.round(v / 2)));
  if (!cand.length) continue;
  const px = pix(k); if (!px) continue;
  for (const x of cand) {
    const col = x.color ?? accRGB, Lt = lum(...col);
    const [l, t, r, b] = x.box.map(v => Math.round(v / 2)), g = 8, ring = [];
    for (let y = Math.max(0, t - g); y < Math.min(HH, b + g); y++) for (let xx = Math.max(0, l - g); xx < Math.min(HW, r + g); xx++) {
      if (xx >= l && xx < r && y >= t && y < b) continue;
      if (others.some(o => xx >= o[0] - 3 && xx < o[2] + 3 && y >= o[1] - 3 && y < o[3] + 3)) continue;   // another text next to it is not its background
      const i = (y * HW + xx) * 3; ring.push(lum(px[i], px[i + 1], px[i + 2]));
    }
    if (ring.length < 20) continue;
    ring.sort((p, q) => p - q);
    const light = Lt > 0.4, Lb = ring[Math.floor(ring.length * (light ? 0.8 : 0.2))];
    const ratio = light ? (Lt + 0.05) / (Lb + 0.05) : (Lb + 0.05) / (Lt + 0.05);
    if (ratio < 1.8) { const key = `${x.beat}|${x.text}`; if (!ckeys.has(key)) ckeys.set(key, { ks: [], box: x.box, ratio }); const v = ckeys.get(key); v.ks.push(k); v.ratio = Math.min(v.ratio, ratio); }
  }
}
for (const [key, v] of ckeys) {
  const flags = samples.map((_, k) => v.ks.includes(k));
  const grouped = []; let a = null, last = null;
  for (const k of v.ks) { if (a === null) a = k; else if (k - last > cstep) { grouped.push([a, last]); a = k; } last = k; }
  if (a !== null) grouped.push([a, last]);
  for (const [s0, s1] of grouped) if (s1 - s0 >= cstep) add('contrast', 'warn', T(s0), T(s1), `"${key.split('|')[1]}" (${key.split('|')[0]}) is hard to read on what is behind it (contrast ${v.ratio.toFixed(1)}:1): give it a backing or move it`, [v.box]);
}
// faces: the hook (and the payoff, where text sits over the subject)
const fbin = join(homedir(), '.cache/hyperframes/bin/ryan-face-detect'), fsrc = join(HERE, 'face-detect.swift');
if (!existsSync(fbin) || statSync(fbin).mtimeMs < statSync(fsrc).mtimeMs) { mkdirSync(dirname(fbin), { recursive: true }); sh('swiftc', ['-O', fsrc, '-o', fbin]); }
const fks = samples.map((s, k) => (inHook(s.t) || inPay(s.t)) ? k : -1).filter(k => k >= 0);
if (existsSync(fbin) && fks.length) {
  const fr = sh(fbin, fks.map(frameOf));
  const faces = new Map(fr.stdout.trim().split('\n').filter(Boolean).map(l => JSON.parse(l)).map(o => [o.file, (o.faces || []).filter(f => f.conf >= 0.5).sort((a, b) => b.w * b.h - a.w * a.h)[0] || null]));
  const noFace = [], offC = [], covered = new Map();
  for (const k of fks) {
    const f = faces.get(frameOf(k)), t = T(k);
    if (!f) { if (inHook(t)) noFace.push(k); continue; }
    const cx = f.x + f.w / 2;
    if (inHook(t) && Math.abs(cx - FW / 2) > 160) offC.push([k, Math.round(cx - FW / 2), f]);
    for (const x of samples[k].texts) {
      const [l, tt, r, b] = x.box, ix = Math.min(r, f.x + f.w) - Math.max(l, f.x), iy = Math.min(b, f.y + f.h) - Math.max(tt, f.y);
      if (ix > 0 && iy > 0 && ix * iy > 0.08 * f.w * f.h) { const key = x.text; if (!covered.has(key)) covered.set(key, { ks: [], box: [Math.round(f.x), Math.round(f.y), Math.round(f.x + f.w), Math.round(f.y + f.h)] }); covered.get(key).ks.push(k); }
    }
  }
  if (noFace.includes(fks[0])) add('face', 'error', 0, T(fks[0]), 'the first frame shows no face: open on the subject\'s face (owner rule)');
  for (const [a, b] of runs(samples.map((_, k) => noFace.includes(k) && k !== fks[0]), 2)) add('face', 'warn', T(a), T(b), 'no face in the hook here (fine for a product close-up; the owner wants the face visible)');
  const off0 = offC.find(o => o[0] === fks[0]);
  if (off0) add('face', 'error', 0, 0, `the first frame's face is ${off0[1]} px off centre: crop on the face`, [[off0[2].x, off0[2].y, off0[2].x + off0[2].w, off0[2].y + off0[2].h].map(Math.round)]);
  for (const [a, b] of runs(samples.map((_, k) => offC.some(o => o[0] === k && k !== fks[0])), 2)) add('face', 'warn', T(a), T(b), 'the face is off centre in the hook');
  for (const [key, v] of covered) for (const [a, b] of runs(samples.map((_, k) => v.ks.includes(k)), 1)) add('face', inHook(T(a)) ? 'error' : 'warn', T(a), T(b), `"${key}" sits over the subject's face`, [v.box]);
} else if (fks.length) add('face', 'warn', 0, 0, 'the face check did not run (swiftc / Vision unavailable)');

// flashes: 1-2 frame blips in brightness that are not the planned white flash or gold light
const blips = (buf, n, w, h, rows) => {   // mean luma of each region per frame -> blip frames
  const out = []; const fsz = w * h;
  const means = rows.map(([y0, y1]) => { const m = new Float64Array(n); for (let f = 0; f < n; f++) { let s = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) s += buf[f * fsz + y * w + x]; m[f] = s / ((y1 - y0) * w); } return m; });
  for (const m of means) for (let f = 1; f < n - 2; f++) {
    const one = Math.abs(m[f] - m[f - 1]) > 22 && Math.abs(m[f] - m[f + 1]) > 22 && Math.sign(m[f] - m[f - 1]) === Math.sign(m[f] - m[f + 1]) && Math.abs(m[f - 1] - m[f + 1]) < 10;
    const two = Math.abs(m[f] - m[f - 1]) > 22 && Math.abs(m[f + 1] - m[f + 2]) > 22 && Math.abs(m[f - 1] - m[f + 2]) < 10 && Math.abs(m[f] - m[f + 1]) < 12 && Math.sign(m[f] - m[f - 1]) === Math.sign(m[f + 1] - m[f + 2]);
    if (one || two) out.push({ f, dir: m[f] > m[f - 1] ? 'bright' : 'dark', jump: Math.round(Math.abs(m[f] - m[f - 1])) });
  }
  return out;
};
const nearPlanned = t => planned.some(p => Math.abs(p - t) < 0.3);
const decode = (file, ss, dur, w, h) => sh('ffmpeg', ['-v', 'error', ...(ss ? ['-ss', String(ss)] : []), '-i', file, ...(dur ? ['-t', String(dur)] : []), '-vf', `fps=30,scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout;
{   // the media the page plays, over the part it uses
  for (const m of html.matchAll(/<video id="([^"]+)" src="([^"]+)"[^>]*data-start="([\d.]+)" data-duration="([\d.]+)"[^>]*data-media-start="([\d.]+)"/g)) {
    const [, id, src, ds, dd, ms] = m; if (['cambg'].includes(id)) continue;
    const file = join(P, src); if (!existsSync(file)) continue;
    const w = 54, h = 96, buf = decode(file, Number(ms), Number(dd), w, h), n = Math.floor(buf.length / (w * h));
    for (const b of blips(buf, n, w, h, [[0, h]])) {
      const t = r2(Number(ds) + b.f / 30); if (nearPlanned(t) || (inHook(t) && id === 'scrv') || (inPay(t) && id === 'scrv')) continue;
      add('flash', 'error', t, r2(t + 1 / 30), `${src} has a ${b.dir} flash for 1-2 frames at ${r2(Number(ms) + b.f / 30)} s of the file (brightness jumps ${b.jump}/255 and back)`);
    }
  }
}

// ------------------------------------------------------------------ sound
const audio = join(P, 'assets/audio/mix.wav');
const sd = sh('ffmpeg', ['-hide_banner', '-i', audio, '-af', 'silencedetect=noise=-40dB:d=0.8', '-f', 'null', '-']);
const ss0 = [...sd.stderr.matchAll(/silence_start: ([\d.]+)/g)].map(x => +x[1]), ss1 = [...sd.stderr.matchAll(/silence_end: ([\d.]+)/g)].map(x => +x[1]);
const w0 = words[0]?.start ?? 0, w1 = words.at(-1)?.end ?? 0;
ss0.forEach((a, i) => { const b = ss1[i] ?? duration; if (a > w0 + 0.1 && b < w1 - 0.1) add('dead air', 'warn', a, b, `${r2(b - a)} s of silence while he is talking: check the cut there`); });
let joinsRun = 'skipped (--no-ears)';
if (EARS) {
  const py = join(homedir(), '.cache/hyperframes/align-venv/bin/python'), cj = join(HERE, '../../proof-first/scripts/check-joins.py');
  if (existsSync(py) && existsSync(cj) && existsSync(join(P, 'work/cutmap.json'))) {
    const jr = sh(py, ['-I', cj, audio, join(P, 'work/cutmap.json'), join(P, plan.transcript ?? 'assets/transcript.json')], { cwd: P, timeout: 900000 });
    const lines = jr.stdout.split('\n');
    lines.forEach((l, i) => { const m = l.match(/^CHECK\s+([\d.]+)\s+heard: (.*)$/); if (m) add('joins', 'warn', +m[1], +m[1], `the join at ${m[1]} s sounds different from the transcript: heard "${m[2].trim()}", text "${(lines[i + 1] || '').replace(/^\s*text\s*:\s*/, '').trim()}": listen to it`); });
    joinsRun = jr.status === 0 ? `${(jr.stdout.match(/(\d+) joins, (\d+) to listen to/) || [])[0] || 'ran'}` : `did not finish (${(jr.stderr || '').trim().split('\n').pop()})`;
  } else joinsRun = 'did not run (no align venv, check-joins.py or work/cutmap.json)';
}

// ------------------------------------------------------------------ pictures and the report
issues.sort((a, b) => a.from - b.from || (a.sev === 'error' ? -1 : 1));
const kOf = t => Math.min(samples.length - 1, Math.max(0, Math.round(t / STEP)));
const shots = [];
issues.forEach((it, i) => {
  const k = kOf(it.kind === 'flash' ? it.from : (it.from + Math.min(it.to, it.from + 0.5)) / 2), src = frameOf(k);
  if (!existsSync(src)) return;
  const boxes = it.boxes.map(b => `drawbox=x=${Math.max(0, b[0] - 8)}:y=${Math.max(0, b[1] - 8)}:w=${b[2] - b[0] + 16}:h=${b[3] - b[1] + 16}:color=red@0.95:t=8`);
  const f = join(IS, `${String(i + 1).padStart(2, '0')}-${it.kind.replace(' ', '-')}-${it.from.toFixed(2)}s.png`);
  sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', [...boxes, 'scale=360:-2'].join(','), f]);
  if (existsSync(f)) { it.image = f.slice(P.length + 1); shots.push(f); }
});
const sheet = (files, out, per = 6) => {
  if (!files.length) return false;
  const rows = []; for (let i = 0; i < files.length; i += per) rows.push(files.slice(i, i + per));
  const tmp = rows.map((r, i) => { const f = join(OUT, `_row${i}.png`); const pad = per - r.length;
    const fc = r.length === 1 ? `[0]scale=360:640,pad=${360 * per}:640:0:0` : `${r.map((_, j) => `[${j}]scale=360:640[s${j}]`).join(';')};${r.map((_, j) => `[s${j}]`).join('')}hstack=${r.length},pad=${360 * per}:640:0:0`;
    sh('ffmpeg', ['-v', 'error', '-y', ...r.flatMap(x => ['-i', x]), '-filter_complex', fc, f]);
    return f; });
  if (tmp.length === 1) sh('mv', [tmp[0], out]); else { sh('ffmpeg', ['-v', 'error', '-y', ...tmp.flatMap(x => ['-i', x]), '-filter_complex', `vstack=${tmp.length}`, out]); tmp.forEach(f => rmSync(f, { force: true })); }
  return existsSync(out);
};
const oneOrMore = (files, out) => { if (files.length === 1) { sh('ffmpeg', ['-v', 'error', '-y', '-i', files[0], '-vf', 'scale=360:640', out]); return existsSync(out); } return sheet(files, out); };
oneOrMore(shots, join(OUT, 'issues.png'));
const fullest = marks.filter(m => / out| leaves|end card in/.test(m.what)).map(m => ({ t: /end card in/.test(m.what) ? Math.min(duration - 0.1, m.t + 1.2) : Math.max(0, m.t - 0.15), what: m.what }));
const beatFiles = [{ t: 0, what: 'first frame' }, ...fullest].map(b => frameOf(kOf(b.t))).filter(existsSync);
oneOrMore(beatFiles, join(OUT, 'beats.png'));

const errs = issues.filter(i => i.sev === 'error'), warns = issues.filter(i => i.sev !== 'error');
const mode = 'before the render: the built page + mix.wav';
const lines = [`# Viewer QA (${mode})`, '', `${new Date().toISOString().slice(0, 16).replace('T', ' ')} · ${samples.length} samples every ${STEP} s over ${r2(duration)} s · joins by ear: ${joinsRun}`, '',
  `**${errs.length} error(s), ${warns.length} warning(s).** Look at \`work/qa/viewer/issues.png\` (each problem frame, red box on it) and \`work/qa/viewer/beats.png\` (each card at its fullest).`, '',
  ...(issues.length ? ['| # | time | check | level | what | picture |', '| --- | --- | --- | --- | --- | --- |',
    ...issues.map((it, i) => `| ${i + 1} | ${it.from.toFixed(2)}${it.to > it.from ? `-${it.to.toFixed(2)}` : ''} s | ${it.kind} | ${it.sev === 'error' ? 'ERROR' : 'warn'} | ${it.msg.replace(/\|/g, '/')} | ${it.image ? `\`${it.image}\`` : ''} |`)] : ['Nothing found. Still watch it once: these checks do not see everything.'])];
writeFileSync(join(OUT, 'REPORT.md'), lines.join('\n') + '\n');
writeFileSync(join(OUT, 'viewer.json'), JSON.stringify({ mode, step: STEP, duration, joins: joinsRun, issues }, null, 1));
console.log(`qa-viewer (${mode})`);
for (const [i, it] of issues.entries()) console.log(`  ${it.sev === 'error' ? '✗' : '!'} ${String(i + 1).padStart(2)} ${it.from.toFixed(2)}${it.to > it.from ? `-${it.to.toFixed(2)}` : ''}s ${it.kind}: ${it.msg}`);
console.log(`  joins by ear: ${joinsRun}`);
console.log(`qa-viewer: ${errs.length} error(s), ${warns.length} warning(s); report work/qa/viewer/REPORT.md, pictures issues.png + beats.png`);
process.exit(errs.length ? 1 : 0);
