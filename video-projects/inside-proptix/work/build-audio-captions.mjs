// Builds the first-minute draft's music bed (ducked under the voice), SFX stem and word-synced captions.
// Run from the project folder: node work/build-audio-captions.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const SK = '/Users/cob/HyperFrames/.claude/skills/technology-tut-editing-style-v2/scripts/';
const { renderBed } = await import(SK + 'px-bed.mjs');
const { renderStem, thin, wav } = await import(SK + 'px-sfx.mjs');

const SR = 48000, DUR = 64;
const timing = JSON.parse(readFileSync('work/timing.json', 'utf8'));
const cues = JSON.parse(readFileSync('work/sfx-cues.json', 'utf8'));

// ---- music bed: soft open, a breath at the thread pull, statement through the host, full groove from the title
const bed = renderBed({
  duration: DUR, endAt: 61.6,
  sections: [
    { start: 0, type: 'hero' },
    { start: 15.6, type: 'statement', pauseFrom: 14.5 },
    { start: 40.6, type: 'lesson', pauseFrom: 40.1 },
    { start: 52.2, type: 'lesson' },
  ],
});
// duck under speech: -13 dB in the clear, -21 dB under the voice, 0.35 s ramps
const spans = timing.lines.map(l => [l.words[0].start - 0.25, l.words.at(-1).end + 0.35]);
const db = t => (spans.some(([a, b]) => t >= a && t <= b) ? -21 : -13);
const g = new Float32Array(bed.L.length);
let cur = Math.pow(10, db(0) / 20);
const k = 1 - Math.exp(-1 / (0.12 * SR));
for (let i = 0; i < g.length; i++) {
  const t = i / SR, target = Math.pow(10, db(t) / 20);
  cur += (target - cur) * k; g[i] = cur;
}
// fade out the last 1.2 s
for (let i = 0; i < g.length; i++) { const t = i / SR; if (t > DUR - 1.2) g[i] *= Math.max(0, (DUR - t) / 1.2); }
for (let i = 0; i < g.length; i++) { bed.L[i] *= g[i]; bed.R[i] *= g[i]; }
wav('assets/audio/bed.wav', bed.L, bed.R);

// ---- SFX stem
const kept = thin(cues);
const st = renderStem(kept, DUR, { level: 0 });
wav('assets/audio/sfx.wav', st.L, st.R);
writeFileSync('work/sfx-placed.json', JSON.stringify(st.placed, null, 1));

// ---- captions: groups of words, 2 lines max (~44 chars per line), break after sentence punctuation
const KEY = new Set(['proptix', 'connect', 'learning', 'research', 'analysis', 'people', 'action', 'situation', 'you.', 'enterprise', 'circle']);
const clean = s => s.replace(/["“”]/g, '');
const groups = [];
for (const line of timing.lines) {
  let g0 = [];
  const flush = () => { if (g0.length) groups.push(g0); g0 = []; };
  for (const w of line.words) {
    g0.push(w);
    const chars = g0.map(x => clean(x.text)).join(' ').length;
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
    const t = clean(w.text), key = KEY.has(t.toLowerCase().replace(/[,]/g, ''));
    tw += `    tl.to("#cw${gi}_${wi}", { opacity: 1, duration: 0.08, ease: "none" }, ${(w.start - 0.02).toFixed(3)});\n`;
    return `<span id="cw${gi}_${wi}" class="w${key ? ' k' : ''}">${t}</span>`;
  }).join(' ');
  html += `  <div id="cap${gi}" class="clip cap" data-start="${s.toFixed(3)}" data-duration="${(e - s).toFixed(3)}" data-track-index="${20 + (gi % 2)}">${words}</div>\n`;
});
let idx = readFileSync('index.html', 'utf8');
idx = idx.replace(/<!-- CAPTIONS:BEGIN -->[\s\S]*<!-- CAPTIONS:END -->/, `<!-- CAPTIONS:BEGIN -->\n${html}  <!-- CAPTIONS:END -->`);
idx = idx.replace(/\/\/ CAPTION-TWEENS:BEGIN[\s\S]*\/\/ CAPTION-TWEENS:END/, `// CAPTION-TWEENS:BEGIN\n${tw}    // CAPTION-TWEENS:END`);
const mix = `<!-- AUDIO-MIX:BEGIN -->
  <audio id="bed" src="assets/audio/bed.wav" data-start="0" data-track-index="15" data-volume="1"></audio>
  <audio id="sfx" src="assets/audio/sfx.wav" data-start="0" data-track-index="16" data-volume="1"></audio>
  <!-- AUDIO-MIX:END -->`;
idx = idx.replace(/<!-- AUDIO-MIX:BEGIN -->[\s\S]*<!-- AUDIO-MIX:END -->/, mix);
writeFileSync('index.html', idx);
console.log(`bed + ${kept.length}/${cues.length} sfx cues, ${groups.length} caption groups`);
for (const gr of groups) console.log(gr[0].start.toFixed(2), gr.map(w => clean(w.text)).join(' '));
