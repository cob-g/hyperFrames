#!/usr/bin/env node
// Transcribe a long recording (a whole Sunday service) locally, word by word, the way the Beyond
// Ordinary reel was cut: whisper.cpp large-v3, in the spoken language (not "auto": on Taglish, auto
// mode translates into English), one word per segment, in chunks. A chunk where Whisper falls into a
// repetition loop is re-run without context (-mc 0); worship lyrics cause most of these.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/transcribe-service.mjs <project>
//          [--source assets/footage/service.mp4] [--lang tl] [--from S] [--to S] [--chunk 900] [--threads 8]
//
// Writes assets/footage/service16k.wav (16 kHz mono, also used by snap-cuts.mjs), assets/footage/service.words.json
// (source-time words), and review/transcript-readable.txt (timestamped lines for choosing the clips).
// Chunks are cached in review/whisper/, so an interrupted run resumes. A full 2 h service takes a while;
// run it in the background, or give --from/--to around the sermon once you know where it is.
// Needs whisper-cli (brew install whisper-cpp) and ~/.cache/hyperframes/whisper/models/ggml-large-v3.bin.
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, renameSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir } from "node:os";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args[0] || args.includes("--help")) { console.log("Usage: node transcribe-service.mjs <project> [--source f] [--lang tl] [--from S] [--to S] [--chunk 900] [--threads 8]"); process.exit(args[0] ? 0 : 1); }
const P = resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const SRC = join(P, opt("--source", "assets/footage/service.mp4")), LANG = opt("--lang", "tl");
const CHUNK = Number(opt("--chunk", 900)), THREADS = opt("--threads", "8");
const MODEL = join(homedir(), ".cache/hyperframes/whisper/models/ggml-large-v3.bin");
if (spawnSync("which", ["whisper-cli"]).status !== 0) { console.error("whisper-cli not found: brew install whisper-cpp"); process.exit(1); }
if (!existsSync(MODEL)) { console.error(`missing ${MODEL}: download ggml-large-v3.bin from https://huggingface.co/ggerganov/whisper.cpp`); process.exit(1); }
const WAV = join(P, "assets/footage/service16k.wav"), WDIR = join(P, "review/whisper");
mkdirSync(WDIR, { recursive: true });
if (!existsSync(WAV) || statSync(WAV).mtimeMs < statSync(SRC).mtimeMs) {
  console.log("extracting 16 kHz mono audio ...");
  // Written beside the target and renamed, so a linked WAV is replaced, never written through.
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", SRC, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", WAV + ".part.wav"]);
  if (r.status !== 0) { console.error("ffmpeg failed"); process.exit(1); }
  renameSync(WAV + ".part.wav", WAV);
}
const dur = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", WAV], { encoding: "utf8" }).stdout);
const FROM = Number(opt("--from", 0)), TO = Math.min(dur, Number(opt("--to", dur)));

const LINE = /^\[(\d\d):(\d\d):(\d\d\.\d{3}) --> (\d\d):(\d\d):(\d\d\.\d{3})\]\s+(.*)$/;
const sec = (h, m, s) => +h * 3600 + +m * 60 + +s;
function whisper(a, b, noContext) {
  const tag = `${Math.round(a)}-${Math.round(b)}${noContext ? "-mc0" : ""}`, cache = join(WDIR, `${tag}.json`);
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, "utf8"));
  // Decode 3 s either side and keep the words that start inside [a, b), so no word is cut at a chunk edge.
  const pa = Math.max(0, a - 3), pb = Math.min(dur, b + 3);
  const argv = ["-m", MODEL, "-f", WAV, "-l", LANG, "-t", THREADS, "-ml", "1", "-sow", "-ot", String(Math.round(pa * 1000)), "-d", String(Math.round((pb - pa) * 1000)), ...(noContext ? ["-mc", "0"] : [])];
  const r = spawnSync("whisper-cli", argv, { encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(WDIR, `${tag}.log`), (r.stdout || "") + (r.stderr || ""));
  if (r.status !== 0) { console.error(`whisper-cli failed on ${tag}; see review/whisper/${tag}.log`); process.exit(1); }
  const words = [];
  for (const line of (r.stdout || "").split("\n")) {
    const m = line.match(LINE);
    if (!m) continue;
    const text = m[7].trim(), start = sec(m[1], m[2], m[3]), end = sec(m[4], m[5], m[6]);
    if (!text || start < a - 0.01 || start >= b) continue;
    if (words.length && /^[^\p{L}\p{N}]+$/u.test(text)) { words.at(-1).text += text; words.at(-1).end = Math.max(words.at(-1).end, end); continue; }
    words.push({ text, start: +start.toFixed(3), end: +end.toFixed(3) });
  }
  writeFileSync(cache, JSON.stringify(words));
  return words;
}
// A repetition loop: a phrase of 1-12 words said 5 or more times in a row (a single word 6 times), or a
// 2-6 word phrase that comes back 6 or more times within 90 s. Worship choruses can trip it too; a
// re-run without context costs only time. Returns [from, to] windows to re-run.
const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function loops(words) {
  const out = [];
  for (let n = 1; n <= 12; n++) {
    for (let i = 0; i + n <= words.length; ) {
      const key = words.slice(i, i + n).map(w => norm(w.text)).join(" ");
      let reps = 1, j = i + n;
      while (j + n <= words.length && words.slice(j, j + n).map(w => norm(w.text)).join(" ") === key) { reps++; j += n; }
      if (key && reps >= (n === 1 ? 6 : 5)) { out.push([words[i].start, words[j - 1].end]); i = j; } else i++;
    }
  }
  for (let n = 2; n <= 6; n++) {
    const seen = new Map();
    for (let i = 0; i + n <= words.length; i++) {
      const key = words.slice(i, i + n).map(w => norm(w.text)).join(" ");
      const list = (seen.get(key) ?? []).filter(t => words[i].start - t < 90);
      list.push(words[i].start); seen.set(key, list);
      if (list.length >= 6) out.push([list[0], words[i + n - 1].end]);
    }
  }
  out.sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const [a, b] of out) { const l = merged.at(-1); if (l && a <= l[1] + 20) l[1] = Math.max(l[1], b); else merged.push([a, b]); }
  return merged;
}

let all = [];
for (let a = FROM; a < TO; a += CHUNK) {
  const b = Math.min(TO, a + CHUNK);
  process.stdout.write(`transcribing ${(a / 60).toFixed(1)}-${(b / 60).toFixed(1)} min ... `);
  let words = whisper(a, b, false);
  const bad = loops(words);
  for (const [x, y] of bad) {
    const ra = Math.max(a, x - 15), rb = Math.min(b, y + 15);
    process.stdout.write(`loop at ${(x / 60).toFixed(1)} min, re-run without context ... `);
    const redo = whisper(ra, rb, true);
    if (loops(redo).length) process.stdout.write(`(still repeats: sung lines, or listen there) ... `);
    words = [...words.filter(w => w.start < ra || w.start >= rb), ...redo].sort((p, q) => p.start - q.start);
  }
  console.log(`${words.length} words`);
  all.push(...words);
}
all.sort((p, q) => p.start - q.start);
const rest = existsSync(join(P, "assets/footage/service.words.json")) && (FROM > 0 || TO < dur)
  ? JSON.parse(readFileSync(join(P, "assets/footage/service.words.json"), "utf8")).words.filter(w => w.start < FROM || w.start >= TO) : [];
all = [...rest, ...all].sort((p, q) => p.start - q.start);
writeFileSync(join(P, "assets/footage/service.words.json"), JSON.stringify({ provider: `whisper.cpp large-v3, language=${LANG}, -ml 1 -sow, loops re-run with -mc 0 (local)`, audio_duration_secs: dur, words: all }, null, 1));
const fmt = t => `${String(Math.floor(t / 60)).padStart(3, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const lines = []; let line = [], st = 0, prev = null;
for (const w of all) {
  if (prev && (w.start - prev.end > 0.7 || /[.?!]$/.test(prev.text) || line.length > 22)) { lines.push(`[${fmt(st)} ${st.toFixed(2)}] ${line.join(" ")}`); line = []; }
  if (!line.length) st = w.start;
  line.push(w.text); prev = w;
}
if (line.length) lines.push(`[${fmt(st)} ${st.toFixed(2)}] ${line.join(" ")}`);
writeFileSync(join(P, "review/transcript-readable.txt"), lines.join("\n") + "\n");
console.log(`\n${all.length} words -> assets/footage/service.words.json; readable lines -> review/transcript-readable.txt`);
