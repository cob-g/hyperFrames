#!/usr/bin/env node
// ryan-reels layout check (ported from proof-first's qa-layout.mjs): what a viewer sees on the built reel, measured in
// headless Chrome. Short 06 v2 shipped a 4th list row hanging out of its card; the owner found it in deliverables.
// Loads the page from the HyperFrames preview server, seeks the real runtime every --step seconds and measures every
// visible text and every visible painted box (a chip, a card, a pill) against the card it sits in.
//   spill     a chip, row or text running outside the card that holds it (06 v2's list: "Wrote the script" below
//             the card; proof-first 03's tool chips wider than their card)
//   clipped   text cut off by an overflow-hidden box
//   offframe  visible text outside the frame (the reel's data-width x data-height, 1080x1920)
//   overlap   two visible texts drawn over each other
// An element marked data-qa-outside (a tab meant to sit outside its card) is not measured against that card.
// A thing only counts when it stays wrong for at least two samples in a row, at rest (anything still scaling or
// swinging is skipped), so entrances and exits do not raise it.
// Usage: node qa-layout.mjs <project> [--step 0.5] [--from s] [--to s] [--port 3321] [--out work/qa/layout.json]
// The recording and its rings (#cam), his face and his room are skipped. Exits 1 when a spill, clipped or offframe
// issue is found. qa-split.mjs runs it on every build.
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const req = createRequire(join(HERE, '../../../../package.json'));
const puppeteer = req('puppeteer-core');
const args = process.argv.slice(2);
const VAL = ['--step', '--from', '--to', '--port', '--out'];
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const project = resolve(args.find((a, i) => !a.startsWith('--') && !VAL.includes(args[i - 1])) || '.');
const step = Number(opt('--step', 0.5));
const port = Number(opt('--port', 3321));
const out = resolve(project, opt('--out', 'work/qa/layout.json'));
const htmlSrc = readFileSync(join(project, 'index.html'), 'utf8');
const FW = Number((htmlSrc.match(/id="main"[^>]*data-width="(\d+)"/) || [])[1] || 1080), FH = Number((htmlSrc.match(/id="main"[^>]*data-height="(\d+)"/) || [])[1] || 1920);
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' };

const base = join(homedir(), '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = existsSync(base) && (readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find(existsSync)
  || readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync));
if (!exe) { console.error('qa-layout: no chrome-headless-shell in ' + base + ' (run any hyperframes render once)'); process.exit(2); }

// the preview server stamps data-hf-id attributes into index.html: put the page back byte for byte afterwards
const pagePath = join(project, 'index.html'), pageBytes = readFileSync(pagePath);
const start = spawnSync('npx', ['hyperframes', 'preview', project, '--background', '--no-open', '--port', String(port), '--force-new'], { env, encoding: 'utf8' });
const m = (start.stdout + start.stderr).match(/http:\/\/localhost:(\d+)/);
const url = `http://localhost:${m ? m[1] : port}/api/projects/${encodeURIComponent(basename(project))}/preview`;
const stop = () => { spawnSync('npx', ['hyperframes', 'preview', project, '--stop'], { env }); writeFileSync(pagePath, pageBytes); };

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--hide-scrollbars', '--mute-audio'] });
const issues = [];
let dur = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: FW, height: FH, deviceScaleFactor: 1 });
  for (let i = 0; i < 30; i++) { try { await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 }); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }
  await page.waitForFunction(() => window.__player && typeof window.__player.renderSeek === 'function', { timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  dur = await page.evaluate(() => window.__player.getDuration());
  const t0 = Number(opt('--from', 0.25)), t1 = Math.min(Number(opt('--to', dur - 0.05)), dur - 0.05);
  for (let t = t0; t < t1; t += step) {
    await page.evaluate(async tt => { window.__player.renderSeek(tt); if (window.__hfWaitForSeekCompletion) { try { await window.__hfWaitForSeekCompletion(); } catch {} } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const found = await page.evaluate(([FW, FH]) => {
      const res = [];
      const root = document.getElementById('main') || document.body;
      const alpha = c => { const mm = c && c.match(/rgba?\(([^)]+)\)/); if (!mm) return 0; const p = mm[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
      // at rest = no scale and no 3D tilt on the element itself (a swing, a flip or a pop changes the 2D scale)
      const still = tr => { if (!tr || tr === 'none') return true; const mm = tr.match(/matrix(3d)?\(([^)]+)\)/); if (!mm) return true; const v = mm[2].split(',').map(Number);
        const [a, b, c, d] = mm[1] ? [v[0], v[1], v[4], v[5]] : [v[0], v[1], v[2], v[3]];
        return Math.abs(Math.hypot(a, b) - 1) < 0.02 && Math.abs(Math.hypot(c, d) - 1) < 0.02; };
      // the letters, not the line box: a 1.02 line-height title has overlapping line boxes but untouched glyphs
      const core = r => ({ left: r.left, right: r.right, top: r.top + r.height * 0.18, bottom: r.bottom - r.height * 0.18, width: r.width, height: r.height * 0.64 });
      const inter = (r, c) => c ? { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      // the beat = the element's top-level block in the panel or the frame (#con = the list, #same = chips, #end ...)
      const label = el => { let b = el; while (b && b.parentElement && !['panel', 'main'].includes(b.parentElement.id)) b = b.parentElement;
        const own = el.id || (typeof el.className === 'string' ? el.className.split(' ')[0] : '') || el.tagName.toLowerCase();
        return { beat: el.closest('#caps') ? 'captions' : (b && b.id) || 'page', own }; };
      const items = [], texts = [];
      const walk = (el, op, moving, clip, box) => {
        if (el.tagName === 'svg' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
        if (['cam', 'cambg', 'lower', 'lowerTint', 'face'].includes(el.id)) return;   // the recording + its rings, his room, his face
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden') return;
        const o = op * parseFloat(s.opacity); if (o < 0.05) return;
        const mv = moving || !still(s.transform);
        if (el.hasAttribute('data-qa-outside')) box = null;   // a designed overhang (the note's kicker tab above its card): still checked against the frame
        const r = el.getBoundingClientRect();
        const big = r.width >= FW - 20 && r.height >= FH - 20;
        const gradText = s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text';   // gold words: the gradient is painted through the letters
        const paints = !big && !gradText && r.width > 4 && r.height > 4 && (alpha(s.backgroundColor) > 0.15 || (s.backgroundImage && s.backgroundImage !== 'none' && !/^url/.test(s.backgroundImage) && !s.backgroundImage.startsWith('radial'))
          || ((parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth)) > 0 && alpha(s.borderTopColor) > 0.15));
        const media = el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS';
        if ((paints || media) && o >= 0.6 && box && !mv) items.push({ el, r, vis: inter(r, clip), box, kind: media ? 'media' : 'box' });
        let nclip = clip;
        if (s.overflow !== 'visible' || s.overflowX !== 'visible' || s.overflowY !== 'visible') nclip = inter(r, clip);
        const nbox = paints && s.display !== 'inline' ? { el, r: inter(r, clip), pad: [parseFloat(s.paddingLeft), parseFloat(s.paddingTop), parseFloat(s.paddingRight), parseFloat(s.paddingBottom)], moving: mv } : box;
        for (const n of el.childNodes) {
          if (n.nodeType === 3 && n.nodeValue.trim() && o >= 0.6 && !mv) {
            const rg = document.createRange(); rg.selectNodeContents(n); const tb = rg.getBoundingClientRect();
            if (tb.width >= 2 && tb.height >= 2) { const cr = core(tb); texts.push({ el, text: n.nodeValue.trim().slice(0, 50), r: cr, vis: inter(cr, nclip), box: nbox }); }
          } else if (n.nodeType === 1) walk(n, o, mv, nclip, nbox);
        }
      };
      walk(root, 1, false, null, null);
      const add = (kind, it, extra) => res.push({ kind, ...label(it.el), text: it.text ?? '', ...extra });
      const outBy = (v, c) => Math.max(c.left - v.left, v.right - c.right, c.top - v.top, v.bottom - c.bottom);
      for (const it of items) {
        if (it.box.moving || it.vis.right - it.vis.left < 2 || it.vis.bottom - it.vis.top < 2) continue;
        const by = outBy(it.vis, it.box.r);
        if (by > 6) add('spill', it, { by: Math.round(by), in: label(it.box.el).own, box: [it.vis.left, it.vis.top, it.vis.right, it.vis.bottom].map(Math.round) });
      }
      for (const it of texts) {
        const v = it.vis, w = Math.max(0, v.right - v.left), h = Math.max(0, v.bottom - v.top);
        if (w < it.r.width - 3 || h < it.r.height * 0.9) { if (w > 2 && h > 2) add('clipped', it, { shown: `${Math.round(w)}/${Math.round(it.r.width)} px` }); continue; }
        if (v.left < -2 || v.top < -2 || v.right > FW + 2 || v.bottom > FH + 2) add('offframe', it, { box: [v.left, v.top, v.right, v.bottom].map(Math.round) });
        if (it.box && !it.box.moving) { const by = outBy(v, it.box.r); if (by > 6) add('spill', it, { by: Math.round(by), in: label(it.box.el).own }); }
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], c = texts[j];
        if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
        const ix = Math.min(a.vis.right, c.vis.right) - Math.max(a.vis.left, c.vis.left), iy = Math.min(a.vis.bottom, c.vis.bottom) - Math.max(a.vis.top, c.vis.top);
        if (ix <= 2 || iy <= 2) continue;
        if (ix * iy > 0.15 * Math.min(a.r.width * a.r.height, c.r.width * c.r.height)) res.push({ kind: 'overlap', ...label(a.el), text: `"${a.text}" x "${c.text}"`, with: label(c.el).beat });
      }
      return res;
    }, [FW, FH]);
    for (const f of found) issues.push({ t: Math.round(t * 100) / 100, ...f });
  }
} finally { await browser.close(); stop(); }

// one entry per issue, as a time range; drop anything seen in a single sample (an entrance or an exit)
const key = i => `${i.kind}|${i.beat}|${i.own}|${i.text}`;
const merged = [];
for (const i of issues) {
  const last = merged.findLast(mm => key(mm) === key(i) && i.t - mm.to <= step * 1.5);
  if (last) { last.to = i.t; last.by = Math.max(last.by ?? 0, i.by ?? 0) || undefined; } else merged.push({ ...i, from: i.t, to: i.t });
}
const kept = merged.filter(mm => mm.to - mm.from >= step - 1e-6).map(({ t, ...rest }) => rest);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ step, duration: dur, issues: kept }, null, 1));
const byKind = kept.reduce((a, mm) => ((a[mm.kind] = (a[mm.kind] || 0) + 1), a), {});
console.log(`layout check: ${kept.length} issue(s) ${JSON.stringify(byKind)}`);
for (const mm of kept) console.log(`  ${mm.kind.padEnd(8)} ${mm.from.toFixed(1)}-${mm.to.toFixed(1)}s ${mm.beat} ${mm.own}${mm.text ? ` "${mm.text}"` : ''}${mm.by ? ` ${mm.by} px outside ${mm.in}` : ''}${mm.shown ? ` (${mm.shown})` : ''}${mm.box && mm.kind === 'offframe' ? ' ' + JSON.stringify(mm.box) : ''}${mm.with ? ` (with ${mm.with})` : ''}`);
process.exit(kept.some(mm => ['spill', 'clipped', 'offframe'].includes(mm.kind)) ? 1 : 0);
