#!/usr/bin/env node
// Cut the kept passages out of a long recording (a full service) into one clip each, with handles,
// and paint out a burned-in bar (a livestream's scripture lower-third) in the floor's ink with a soft
// ramp, so the reframing can stay loose (head about a quarter of the frame) without the bar showing
// through the floor gradient. Also writes each clip's words in clip time.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/extract-shots.mjs <project> [--force]
//
// Reads <project>/assets/footage/keeps.json:
//   {
//     "source": "assets/footage/service.mp4",        // the long recording (a symlink is fine)
//     "words": "assets/footage/service.words.json",   // its words in source time ({words}, a list, or Whisper segments)
//     "handle": 0.5,                                   // seconds kept either side of each passage
//     "mask": { "from": 742, "solid": 806, "ink": "#0e2a30" },   // optional; source pixel rows; ink = ce-plan palette.ink
//     "spelling": { "Ananayas": "Ananias" },          // optional; the transcript's misspelt names, fixed in the clip words
//     "keeps": [ { "id": "k01", "in": 2027.5, "out": 2029.8 }, ... ]   // source seconds, cut in measured silence
//   }
// Writes assets/footage/<id>.mov (H.264 CRF 11, every 15th frame a keyframe, PCM audio; cut again when its
// keep changes, recorded in <id>.cut.json), <id>.words.raw.json
// (clip time), and shots.json ({ id, in, out } in clip time, ready for ce-plan shots). Then run align-clips.py.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args[0] || args.includes("--help")) { console.log("Usage: node extract-shots.mjs <project> [--force]"); process.exit(args[0] ? 0 : 1); }
const P = resolve(args[0]), FOOT = join(P, "assets/footage");
const cfg = JSON.parse(readFileSync(join(FOOT, "keeps.json"), "utf8"));
const SRC = join(P, cfg.source), HANDLE = cfg.handle ?? 0.5;
const run = (argv, what) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...argv], { encoding: "utf8" });
  if (r.status !== 0) { console.error(`${what} failed:\n${r.stderr}`); process.exit(1); }
};
const probe = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", SRC], { encoding: "utf8" }).stdout);
const { width: SW, height: SH } = probe.streams[0];

let mask = null;
if (cfg.mask) {
  const hex = String(cfg.mask.ink ?? "#0e2a30").replace("#", ""), rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  mask = join(FOOT, "bar-mask.png");
  // Ink, transparent above `from`, opaque from `solid` down, a smooth ramp between.
  run(["-f", "lavfi", "-i", `color=c=black:s=${SW}x${SH},format=rgba`, "-frames:v", "1", "-vf",
    `geq=r=${rgb[0]}:g=${rgb[1]}:b=${rgb[2]}:a='255*pow(clip((Y-${cfg.mask.from})/${cfg.mask.solid - cfg.mask.from},0,1),1.6)'`, mask], "mask");
}

function loadWords(f) {
  const j = JSON.parse(readFileSync(join(P, f), "utf8"));
  const list = j.segments ? j.segments.flatMap(s => s.words ?? []) : Array.isArray(j) ? j : j.words ?? [];
  return list.filter(w => (w.type ?? "word") === "word").map(w => ({ text: String(w.text ?? w.word ?? "").trim(), start: Number(w.start), end: Number(w.end) }))
    .filter(w => w.text && isFinite(w.start) && isFinite(w.end));
}
// "spelling": { "Ananayas": "Ananias" } corrects the transcript's spelling of a name, keeping punctuation.
const spell = Object.entries(cfg.spelling ?? {}).map(([from, to]) => [from.toLowerCase(), to]);
const fixWord = t => { for (const [from, to] of spell) { const m = t.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u); if (m && m[2].toLowerCase() === from) return m[1] + to + m[3]; } return t; };
const words = (cfg.words ? loadWords(cfg.words) : []).map(w => ({ ...w, text: fixWord(w.text) }));

const shots = [];
for (const k of cfg.keeps) {
  const t0 = k.in - HANDLE, dur = k.out - k.in + 2 * HANDLE, out = join(FOOT, `${k.id}.mov`);
  // A clip is cut again when its in, out, handle, mask, or source changed (a swap in review).
  const stamp = JSON.stringify({ source: cfg.source, in: k.in, out: k.out, handle: HANDLE, mask: cfg.mask ?? null }), stampFile = join(FOOT, `${k.id}.cut.json`);
  const old = existsSync(stampFile) ? JSON.parse(readFileSync(stampFile, "utf8")) : null;
  const stale = !old || JSON.stringify(old) !== stamp;
  const retimed = !old || old.source !== cfg.source || old.in !== k.in || old.out !== k.out || old.handle !== HANDLE;
  const recut = !existsSync(out) || stale || args.includes("--force");
  if (recut) {
    // -t after every input is an output limit (it must not cut the looped mask short, or the clip loses a frame).
    const inputs = mask ? ["-ss", String(t0), "-i", SRC, "-loop", "1", "-i", mask] : ["-ss", String(t0), "-i", SRC];
    const vf = mask ? ["-filter_complex", "[0:v][1:v]overlay=0:0:shortest=1,format=yuv420p[v]", "-map", "[v]", "-map", "0:a:0"] : ["-map", "0:v:0", "-map", "0:a:0", "-pix_fmt", "yuv420p"];
    run([...inputs, "-t", String(dur), ...vf, "-c:v", "libx264", "-crf", "11", "-preset", "medium", "-g", "15", "-c:a", "pcm_s16le", "-ar", "48000", out], k.id);
    writeFileSync(stampFile, stamp);
  }
  const mine = words.filter(w => (w.start + w.end) / 2 >= k.in && (w.start + w.end) / 2 < k.out)
    .map(w => ({ text: w.text, start: +(w.start - t0).toFixed(3), end: +(w.end - t0).toFixed(3) }));
  writeFileSync(join(FOOT, `${k.id}.words.raw.json`), JSON.stringify({ source: cfg.words, words: mine }, null, 1));
  // Before alignment the film can still build from the raw times; align-clips.py replaces this file.
  // When the clip's timing changed, its old aligned words no longer fit, so they are replaced too
  // (a mask or --force re-cut keeps them). align-clips.py aligns them again.
  if ((recut && retimed && old) || !existsSync(join(FOOT, `${k.id}.words.json`))) writeFileSync(join(FOOT, `${k.id}.words.json`), JSON.stringify({ words: mine }, null, 1));
  shots.push({ id: k.id, in: HANDLE, out: +(HANDLE + k.out - k.in).toFixed(3) });
  console.log(`${k.id}: ${(k.out - k.in).toFixed(2)} s, ${mine.length} words`);
}
writeFileSync(join(FOOT, "shots.json"), JSON.stringify(shots, null, 1));
console.log(`\nWrote ${shots.length} clips. ce-plan.json: "clips": { "<id>": "assets/footage/<id>.mov" }, "transcripts": { "<id>": "assets/footage/<id>.words.json" },`);
console.log(`and one shot per entry of assets/footage/shots.json. Next: align-clips.py, then --probe.`);
