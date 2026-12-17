#!/usr/bin/env node
// Music bed (ducked under the voice), SFX stem and word-synced captions for an Inside Proptix film.
//   node .claude/skills/inside-proptix/scripts/ip-audio-captions.mjs <project-dir>
// Reads work/timing.json (ip-timing.py), work/mix.json (bed sections, levels, caption key words) and
// work/sfx-cues.json ([{t, kind, i?, x?, gain?, what}], kinds from px-sfx KINDS: pop, tick, click, land, hit,
// whoosh, out, swell, wipe, resolve, ...). Writes assets/audio/bed.wav + sfx.wav, work/sfx-placed.json, and the
// AUDIO-MIX, CAPTIONS and CAPTION-TWEENS blocks of index.html. Re-run whenever timing, cues or the mix change.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pxDir = [join(here, '../../technology-tut-editing-style-v2/scripts'), join(here, '../../proptix-editing-v5/scripts')].find(d => existsSync(join(d, 'px-bed.mjs')));
if (!pxDir) { console.error('px-bed.mjs / px-sfx.mjs not found next to this skill'); process.exit(1); }
const { renderBed } = await import(pathToFileURL(join(pxDir, 'px-bed.mjs')).href);
const { renderStem, thin, wav } = await import(pathToFileURL(join(pxDir, 'px-sfx.mjs')).href);

const proj = resolve(process.argv[2] || '.');
const P = f => join(proj, f);
const SR = 48000;
const timing = JSON.parse(readFileSync(P('work/timing.json'), 'utf8'));
const mix = JSON.parse(readFileSync(P('work/mix.json'), 'utf8'));
const cues = existsSync(P('work/sfx-cues.json')) ? JSON.parse(readFileSync(P('work/sfx-cues.json'), 'utf8')) : [];
const DUR = mix.duration ?? timing.duration;
const bedCfg = mix.bed ?? {};

// ---- bed: arranged by sections, ducked under speech (0.12 s smoothing), faded out at the end
const bed = renderBed({ duration: DUR, endAt: mix.endAt ?? null, sections: bedCfg.sections ?? [{ start: 0, type: 'lesson' }] });
const spans = timing.lines.map(l => [l.words[0].start - 0.25, l.words.at(-1).end + 0.35]);
const clear = bedCfg.clearDb ?? -13, under = bedCfg.underVoiceDb ?? -21, fade = bedCfg.fadeOut ?? 1.2;
const target = t => Math.pow(10, (spans.some(([a, b]) => t >= a && t <= b) ? under : clear) / 20);
let cur = target(0);
const k = 1 - Math.exp(-1 / (0.12 * SR));
for (let i = 0; i < bed.L.length; i++) {
  const t = i / SR;
  cur += (target(t) - cur) * k;
  let g = Math.fround(cur); // Float32 gain, as the first-minute build stored it
  if (t > DUR - fade) g = Math.fround(g * Math.max(0, (DUR - t) / fade));
  bed.L[i] *= g; bed.R[i] *= g;
}
wav(P('assets/audio/bed.wav'), bed.L, bed.R);

// ---- SFX stem (thinned: at most 2 per 0.35 s, no repeat of a kind within 0.15 s)
const kept = thin(cues);
const st = renderStem(kept, DUR, { level: 0 });
wav(P('assets/audio/sfx.wav'), st.L, st.R);
writeFileSync(P('work/sfx-placed.json'), JSON.stringify(st.placed, null, 1));

// ---- captions: max 2 lines (~70 chars), break after a sentence end; words light up as spoken; key words cyan
const KEY = new Set((mix.keywords ?? []).map(s => s.toLowerCase()));
const clean = s => s.replace(/["“”]/g, '');
const groups = [];
for (const line of timing.lines) {
  let g = [];
  const flush = () => { if (g.length) groups.push(g); g = []; };
  for (const w of line.words) {
    g.push(w);
    const chars = g.map(x => clean(x.text)).join(' ').length;
    const end = /[.?!:]$/.test(clean(w.text));
    if (chars > 70 || (end && chars > 18) || (/,$/.test(w.text) && chars > 52)) flush();
  }
  flush();
}
let html = '', tw = '';
groups.forEach((gr, gi) => {
  const s = gr[0].start - 0.08;
  const next = groups[gi + 1];
  let e = gr.at(-1).end + 0.45;
  if (next && next[0].start - 0.08 < e) e = next[0].start - 0.08;
  const words = gr.map((w, wi) => {
    const t = clean(w.text);
    const key = KEY.has(t.toLowerCase().replace(/,/g, ''));
    tw += `    tl.to("#cw${gi}_${wi}", { opacity: 1, duration: 0.08, ease: "none" }, ${(w.start - 0.02).toFixed(3)});\n`;
    return `<span id="cw${gi}_${wi}" class="w${key ? ' k' : ''}">${t}</span>`;
  }).join(' ');
  html += `  <div id="cap${gi}" class="clip cap" data-start="${s.toFixed(3)}" data-duration="${(e - s).toFixed(3)}" data-track-index="${20 + (gi % 2)}">${words}</div>\n`;
});

let idx = readFileSync(P('index.html'), 'utf8');
const swap = (re, val, name) => { if (!re.test(idx)) { console.error(`index.html is missing the ${name} markers`); process.exit(1); } idx = idx.replace(re, val); };
swap(/<!-- CAPTIONS:BEGIN -->[\s\S]*<!-- CAPTIONS:END -->/, `<!-- CAPTIONS:BEGIN -->\n${html}  <!-- CAPTIONS:END -->`, 'CAPTIONS');
swap(/\/\/ CAPTION-TWEENS:BEGIN[\s\S]*\/\/ CAPTION-TWEENS:END/, `// CAPTION-TWEENS:BEGIN\n${tw}    // CAPTION-TWEENS:END`, 'CAPTION-TWEENS');
swap(/<!-- AUDIO-MIX:BEGIN[^>]*-->[\s\S]*<!-- AUDIO-MIX:END -->/, `<!-- AUDIO-MIX:BEGIN (written by ip-audio-captions.mjs) -->
  <audio id="bed" src="assets/audio/bed.wav" data-start="0" data-track-index="15" data-volume="1"></audio>
  <audio id="sfx" src="assets/audio/sfx.wav" data-start="0" data-track-index="16" data-volume="1"></audio>
  <!-- AUDIO-MIX:END -->`, 'AUDIO-MIX');
writeFileSync(P('index.html'), idx);
console.log(`bed + ${kept.length}/${cues.length} sfx cues, ${groups.length} caption groups`);
for (const gr of groups) console.log(gr[0].start.toFixed(2).padStart(7), gr.map(w => clean(w.text)).join(' '));
