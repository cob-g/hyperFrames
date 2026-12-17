#!/usr/bin/env node
// Viewer-visible layout and motion check for a built v5 lesson. Loads the COMPILED page (fonts embedded) from the
// HyperFrames preview server in headless Chrome, seeks the real runtime (window.__player.renderSeek) every --step
// seconds, and measures every visible run of text. It reports what a viewer could notice:
//   overlap   two visible texts drawn over each other (not counting an intended pop-up covering the stage)
//   caption   stage text under the caption pill while the pill is up
//   offframe  visible text outside the frame or the 60 px safe margin
//   clipped   visible text cut off by its own box (overflow), outside an intentional app zoom
//   leftover  text from a previous chapter still visible after the next chapter's headline is up
//   covered   a visible card, panel or image drawn over visible text (e.g. stacked rows hiding a description)
//   spill     visible text running outside the card or box that holds it (text wraps past the card's border)
// Usage: node px5-qa-layout.mjs <project-dir> [--step 0.5] [--port 3311] [--out review/qa-layout.json]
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
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const project = resolve(args.find((a, i) => !a.startsWith('--') && !['--step', '--port', '--out'].includes(args[i - 1])) || '.');
const step = Number(opt('--step', 0.5));
const port = Number(opt('--port', 3311));
const out = resolve(project, opt('--out', 'review/qa-layout.json'));
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' };

// newest chrome-headless-shell from the HyperFrames cache
const base = join(homedir(), '.cache/hyperframes/chrome/chrome-headless-shell');
const exe = readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find(existsSync)
  || readdirSync(base).sort().reverse().map(v => join(base, v, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(existsSync);
if (!exe) { console.error('no chrome-headless-shell in ' + base); process.exit(1); }

const start = spawnSync('npx', ['hyperframes', 'preview', project, '--background', '--no-open', '--port', String(port), '--force-new'], { env, encoding: 'utf8' });
const m = (start.stdout + start.stderr).match(/http:\/\/localhost:(\d+)/);
const url = `http://localhost:${m ? m[1] : port}/api/projects/${encodeURIComponent(basename(project))}/preview`;
const stop = () => spawnSync('npx', ['hyperframes', 'preview', project, '--stop'], { env });

const browser = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--no-sandbox', '--hide-scrollbars'] });
const issues = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  for (let i = 0; i < 30; i++) { try { await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 }); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }
  await page.waitForFunction(() => window.__player && typeof window.__player.renderSeek === 'function', { timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const dur = await page.evaluate(() => window.__player.getDuration());
  // chapter headline times: when each chapter's headline becomes visible (for the leftover check)
  const plan = JSON.parse(readFileSync(join(project, 'px-plan.json'), 'utf8'));
  for (let t = 0.25; t < dur - 0.05; t += step) {
    await page.evaluate(async tt => { window.__player.renderSeek(tt); if (window.__hfWaitForSeekCompletion) { try { await window.__hfWaitForSeekCompletion(); } catch {} } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
    const found = await page.evaluate(() => {
      const W = 1920, H = 1080, MARGIN = 60;
      const res = [];
      const root = document.getElementById('main') || document.body;
      const effOpacity = el => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= parseFloat(s.opacity); if (o < 0.05) return 0; } return o; };
      const within = (el, sel) => !!el.closest(sel);
      const chapterOf = el => { const c = el.closest('.px-chapter'); return c ? c.id : (el.closest('.px-caps') ? 'caption' : el.closest('#px-cover') ? 'cover' : 'chrome'); };
      const runs = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() ? 1 : 2 });
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const el = n.parentElement; if (!el || el.closest('svg') || el.closest('script,style')) continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) continue;
        const o = effOpacity(el); if (o < 0.6) continue;
        // part actually drawn: clip by ancestors with overflow other than visible
        let L = b.left, T = b.top, R = b.right, B = b.bottom;
        for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
          const s = getComputedStyle(e);
          if (s.overflow !== 'visible' || s.overflowX !== 'visible' || s.overflowY !== 'visible') { const c = e.getBoundingClientRect(); L = Math.max(L, c.left); T = Math.max(T, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom); }
        }
        runs.push({ text: n.nodeValue.trim().slice(0, 60), el, b, vis: { L, T, R, B }, ch: chapterOf(el), modal: within(el, '.px-modal'), app: within(el, '.px-app'), cap: within(el, '.px-cap'), cover: within(el, '#px-cover') });
      }
      const modals = [...root.querySelectorAll('.px-modal')].filter(m => effOpacity(m) > 0.6).map(m => m.getBoundingClientRect());
      const underModal = b => modals.some(m => b.left < m.right && b.right > m.left && b.top < m.bottom && b.bottom > m.top);
      const caps = [...root.querySelectorAll('.px-cap')].filter(c => effOpacity(c) > 0.6).map(c => c.getBoundingClientRect());
      for (const r of runs) {
        if (r.cover) continue;
        const { L, T, R, B } = r.vis, b = r.b;
        if (!r.cap && !r.app && (L < MARGIN || R > W - MARGIN || B > H || T < 0) && (R - L) > 4) res.push({ kind: 'offframe', text: r.text, ch: r.ch, box: [Math.round(L), Math.round(T), Math.round(R), Math.round(B)] });
        const visW = Math.max(0, R - L), visH = Math.max(0, B - T);
        if (!r.app && (visW < b.width - 3 || visH < b.height * 0.75)) res.push({ kind: 'clipped', text: r.text, ch: r.ch, shown: `${Math.round(visW)}/${Math.round(b.width)} px` });
        if (!r.cap && caps.some(c => b.left < c.right - 2 && b.right > c.left + 2 && b.top < c.bottom - 2 && b.bottom > c.top + 2)) res.push({ kind: 'caption', text: r.text, ch: r.ch });
      }
      // spill: text that runs outside the nearest ancestor that draws a box (a background or a border).
      // overflow: visible lets it paint past the card's edge, so the clipped check cannot see it.
      const boxOf = el => { for (let e = el; e && e !== root; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'inline') continue; // accent highlights under words
          const bg = s.backgroundColor.match(/rgba?\(([^)]+)\)/); const a = bg ? (bg[1].split(',')[3] === undefined ? 1 : parseFloat(bg[1].split(',')[3])) : 0;
          const bw = parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth);
          const bc = s.borderTopColor.match(/rgba?\(([^)]+)\)/); const ba = bc ? (bc[1].split(',')[3] === undefined ? 1 : parseFloat(bc[1].split(',')[3])) : 0;
          if (a > 0.15 || (bw > 0 && ba > 0.15) || (s.backgroundImage && s.backgroundImage !== 'none')) { const c = e.getBoundingClientRect(); if (c.width >= 1900 && c.height >= 1000) return null;
            return { left: c.left, top: c.top, right: c.right, bottom: c.bottom, pl: parseFloat(s.paddingLeft), pt: parseFloat(s.paddingTop), pr: parseFloat(s.paddingRight), pb: parseFloat(s.paddingBottom) }; } }
        return null; };
      // mid-animation: a box still scaling in (a bar growing, a card popping) is not a resting layout
      const scaling = el => { for (let e = el; e && e !== root; e = e.parentElement) { const tr = getComputedStyle(e).transform;
          const m = tr && tr !== 'none' ? tr.match(/matrix\(([^)]+)\)/) : null; if (m) { const v = m[1].split(',').map(Number);
            if (Math.abs(Math.hypot(v[0], v[1]) - 1) > 0.02 || Math.abs(Math.hypot(v[2], v[3]) - 1) > 0.02) return true; } } return false; };
      for (const r of runs) {
        if (r.cover || r.cap) continue;
        if (scaling(r.el)) continue;
        const c = boxOf(r.el); if (!c) continue;
        // past the edge, or eating more than half the box's inner padding on a side (reads as cramped / spilling)
        const b = r.b, out = Math.max(c.left - b.left, c.top - b.top, b.right - c.right, b.bottom - c.bottom);
        const eat = Math.max(b.left - (c.left + c.pl / 2) < 0 && c.pl >= 12 ? (c.left + c.pl / 2) - b.left : 0,
          b.top - (c.top + c.pt / 2) < 0 && c.pt >= 12 ? (c.top + c.pt / 2) - b.top : 0,
          (c.right - c.pr / 2) - b.right < 0 && c.pr >= 12 ? b.right - (c.right - c.pr / 2) : 0,
          (c.bottom - c.pb / 2) - b.bottom < 0 && c.pb >= 12 ? b.bottom - (c.bottom - c.pb / 2) : 0);
        if (out > 6 || eat > 3) res.push({ kind: 'spill', text: r.text, ch: r.ch, by: out > 6 ? `${Math.round(out)} px past the edge` : `${Math.round(eat)} px into the padding` });
      }
      // covered: something visible and painted (a card, panel, image) drawn on top of the text
      const paints = e => { if (e.tagName === 'IMG' || e.tagName === 'svg' || e.closest('svg')) return true; const s = getComputedStyle(e);
        const bg = s.backgroundColor.match(/rgba?\(([^)]+)\)/); const alpha = bg ? (bg[1].split(',')[3] === undefined ? 1 : parseFloat(bg[1].split(',')[3])) : 0;
        return alpha > 0.3 || (s.backgroundImage && s.backgroundImage !== 'none'); };
      for (const r of runs) {
        if (r.cover || r.cap) continue;
        const b = r.b; let hit = null;
        for (const [fx, fy] of [[0.25, 0.5], [0.5, 0.5], [0.75, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
          const x = b.left + b.width * fx, y = b.top + b.height * fy;
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const stack = document.elementsFromPoint(x, y); const k = stack.indexOf(r.el); if (k <= 0) continue;
          for (const e of stack.slice(0, k)) {
            if (r.el.contains(e) || e.contains(r.el)) continue;
            if (e.closest('.px-modal') || e.closest('.px-cursor') || e.closest('.px-cap') || e.closest('.px-ol')) continue;
            if (effOpacity(e) < 0.5 || !paints(e)) continue;
            hit = e; break;
          }
          if (hit) break;
        }
        if (hit) res.push({ kind: 'covered', text: r.text, ch: r.ch, by: (hit.id || String(hit.className) || hit.tagName).slice(0, 40) });
      }
      for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) {
        const a = runs[i], c = runs[j];
        if (a.cover || c.cover || a.cap || c.cap) continue;
        if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
        if (a.modal !== c.modal && (underModal(a.b) || underModal(c.b))) continue; // an intended pop-up covers the stage
        const ix = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), iy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        if (ix <= 2 || iy <= 2) continue;
        const small = Math.min(a.b.width * a.b.height, c.b.width * c.b.height);
        if (ix * iy > 0.15 * small) res.push({ kind: a.ch !== c.ch ? 'leftover' : 'overlap', text: `"${a.text}" x "${c.text}"`, ch: a.ch === c.ch ? a.ch : `${a.ch}/${c.ch}` });
      }
      return res;
    });
    for (const f of found) issues.push({ t: Math.round(t * 100) / 100, ...f });
  }
} finally { await browser.close(); stop(); }

// merge repeats of the same issue into time ranges
const key = i => `${i.kind}|${i.text}|${i.ch}`;
const merged = [];
for (const i of issues) {
  const last = merged.find(m => key(m) === key(i) && i.t - m.to <= step * 1.5);
  if (last) last.to = i.t; else merged.push({ ...i, from: i.t, to: i.t });
}
merged.forEach(m => { delete m.t; });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ step, issues: merged }, null, 1));
const byKind = merged.reduce((a, m) => ((a[m.kind] = (a[m.kind] || 0) + 1), a), {});
console.log(`layout check: ${merged.length} issue(s) ${JSON.stringify(byKind)}`);
for (const m of merged) console.log(`  ${m.kind.padEnd(8)} ${m.from.toFixed(1)}-${m.to.toFixed(1)}s ${m.ch}: ${m.text}${m.shown ? ' (' + m.shown + ')' : ''}${m.box ? ' ' + JSON.stringify(m.box) : ''}${m.by ? ' (under ' + m.by + ')' : ''}`);
