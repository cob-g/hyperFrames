#!/usr/bin/env node
// Phrase-based cut (ryan-creative-elevation): keep the speaker's order (or re-sequence), drop filler lines, tighten pauses, and write
//   assets/media/cut.mov (picture + voice, joins snapped to frames, 12 ms audio fades at every join),
//   assets/transcript.json (words retimed to the cut), work/cutmap.json (ranges, joins, labels).
// The raw keeps the screen, the facecam and the voice in one file, so every cut stays in sync by design.
//
//   node .claude/skills/ryan-creative-elevation/scripts/cut.mjs <project>
// work/edit.json: { "src", "transcript", "pad": 0.07, "maxGap": 0.42, "keepGap": 0.26, "hold": 3.0,
//   "segments": [ { "label", "from": "phrase", "to": "phrase", "after": seconds, "tail"?: seconds } ] }
// "hold" freezes the last frame (silent) for the closing pull-back; "tail" overrides the pad after a segment.
// Then split: ffmpeg -i assets/media/cut.mov -an ... assets/media/screen.mp4 and -vn ... assets/audio/voice.wav.
// "from"/"to" are phrases in the raw transcript (first match after "after"; "phrase>" is not needed: "from"
// uses the start of its first word, "to" the end of its last word).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const P = resolve(process.argv[2] ?? '.');
const E = JSON.parse(readFileSync(join(P, 'work/edit.json'), 'utf8'));
const FPS = 30, snap = t => Math.round(t * FPS) / FPS;
const tr = JSON.parse(readFileSync(join(P, E.transcript), 'utf8'));
const words = (tr.words ?? tr).map(w => ({ text: String(w.text).trim(), start: +w.start, end: +w.end }));
const nrm = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
const WN = words.map(w => nrm(w.text));
function find(phrase, after) {
  const toks = phrase.split(/\s+/).map(nrm).filter(Boolean);
  for (let i = 0; i < WN.length; i++) {
    if (words[i].start < after) continue;
    if (toks.every((t, k) => WN[i + k] === t)) return [i, i + toks.length - 1];
  }
  throw new Error(`phrase not found after ${after}: "${phrase}"`);
}
const pad = E.pad ?? 0.07, maxGap = E.maxGap ?? 0.34, keepGap = E.keepGap ?? 0.14;
const ranges = [];
for (const s of E.segments) {
  const [i0] = find(s.from, s.after ?? 0);
  const [, i1] = find(s.to, words[i0].start - 0.01);
  // split inside the segment where the speaker pauses longer than maxGap (keep keepGap of the pause)
  let a = words[i0].start - pad;
  for (let i = i0; i < i1; i++) {
    const gap = words[i + 1].start - words[i].end;
    if (gap > maxGap) {
      ranges.push({ label: s.label, a, b: words[i].end + keepGap / 2, w0: null });
      a = words[i + 1].start - keepGap / 2;
    }
  }
  ranges.push({ label: s.label, a, b: words[i1].end + (s.tail ?? pad), last: true });
}
// snap to frames, never overlap backwards within the raw for consecutive ranges of one segment
let out = 0;
for (const r of ranges) { r.a = snap(Math.max(0, r.a)); r.b = snap(r.b); r.o = out; out = +(out + (r.b - r.a)).toFixed(4); r.oe = out; }
// retime words that fall inside a range
const kept = [];
for (const r of ranges) for (const w of words) if (w.start >= r.a - 0.001 && w.end <= r.b + 0.03) kept.push({ text: w.text, start: +(r.o + w.start - r.a).toFixed(3), end: +(r.o + Math.min(w.end, r.b) - r.a).toFixed(3) });
// the cut
const F = 0.012;
const parts = ranges.map((r, i) => `[0:v]trim=start=${r.a}:end=${r.b},setpts=PTS-STARTPTS[v${i}];[0:a]atrim=start=${r.a}:end=${r.b},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${(r.b - r.a - F).toFixed(4)}:d=${F}[a${i}]`);
const filter = parts.join(';') + ';' + ranges.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${ranges.length}:v=1:a=1[vc][ac];[vc]tpad=stop_mode=clone:stop_duration=${E.hold ?? 0}[v];[ac]apad=pad_dur=${E.hold ?? 0}[a]`;
const res = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(P, E.src), '-filter_complex', filter, '-map', '[v]', '-map', '[a]', '-r', String(FPS), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', join(P, 'assets/media/cut.mov')], { encoding: 'utf8' });
if (res.status !== 0) { console.error(res.stderr.slice(-1500)); process.exit(1); }
writeFileSync(join(P, 'assets/transcript.json'), JSON.stringify({ words: kept }));
const joins = ranges.slice(1).map((r, i) => ({ t: r.o, label: r.label, sameSegment: !ranges[i].last, rawJump: +(r.a - ranges[i].b).toFixed(2) }));
out = +(out + (E.hold ?? 0)).toFixed(4);
writeFileSync(join(P, 'work/cutmap.json'), JSON.stringify({ duration: out, ranges, joins }, null, 1));
console.log(`cut ${ranges.length} ranges -> ${out.toFixed(2)} s (${kept.length} words); joins ${joins.length}`);
for (const s of E.segments) { const rs = ranges.filter(r => r.label === s.label); console.log(`  ${rs[0].o.toFixed(2).padStart(6)}-${rs[rs.length - 1].oe.toFixed(2).padStart(6)}  ${s.label}`); }
