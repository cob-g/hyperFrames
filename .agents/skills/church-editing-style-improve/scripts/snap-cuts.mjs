#!/usr/bin/env node
// Snap the chosen passages of a long recording to measured silence, and write the clip list that
// extract-shots.mjs cuts from. Whisper's word times are rough (often 0.2-1.7 s early), so a cut is
// never placed on them: each keep's rough start and end are moved to the nearest real speech onset
// and offset in the audio envelope, with a short lead and tail that never run into the next word.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/snap-cuts.mjs <project> [--selection review/selection.json] [--dry]
//
// Reads review/selection.json (see templates/selection.example.json):
//   { "source": "assets/footage/service.mp4", "words": "assets/footage/service.words.json",
//     "handle": 0.5, "mask": { "from": 742, "solid": 806, "ink": "#0e2a30" },      // passed on to keeps.json,
//     "spelling": { "Ananayas": "Ananias" },                                         // with the transcript's misspellings
//     "keeps": [ { "id": "k01", "role": "hook", "why": "...",
//                  "say": "Sikat talaga si Apostle Paul.", "near": 2028,          // find these words near this second,
//                  "roughStart": 2027.68, "roughEnd": 2029.48,                    // or give rough times directly
//                  "lead": 0.12, "tail": 0.22,                                    // margins; a longer tail keeps a pause
//                  "fixStart": 4715.5, "fixEnd": null } ] }                       // a hand-set edge wins
// Writes back roughStart/roughEnd/sourceStart/sourceEnd (frame-aligned) and the words heard in each
// keep, writes assets/footage/keeps.json, and prints an envelope strip around every edge
// (█ loud, ▆ voiced, ▃ just over the threshold, · quiet) so you can see the cut sits in silence.
import { existsSync, readFileSync, writeFileSync, statSync, renameSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args[0] || args.includes("--help")) { console.log("Usage: node snap-cuts.mjs <project> [--selection review/selection.json] [--dry]"); process.exit(args[0] ? 0 : 1); }
const P = resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const selPath = join(P, opt("--selection", "review/selection.json"));
const sel = JSON.parse(readFileSync(selPath, "utf8"));
const FPS = sel.fps ?? 30, SRC = join(P, sel.source ?? "assets/footage/service.mp4");
const WAV = join(P, "assets/footage/service16k.wav");
if (!existsSync(WAV) || statSync(WAV).mtimeMs < statSync(SRC).mtimeMs) {
  console.log("extracting 16 kHz mono audio ...");
  // Written beside the target and renamed, so a linked WAV is replaced, never written through.
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", SRC, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", WAV + ".part.wav"]);
  if (r.status !== 0) { console.error("ffmpeg failed"); process.exit(1); }
  renameSync(WAV + ".part.wav", WAV);
}
const wav = readFileSync(WAV);
let off = 12;
while (off < wav.length) { const id = wav.toString("ascii", off, off + 4), sz = wav.readUInt32LE(off + 4); if (id === "data") { off += 8; break; } off += 8 + sz; }
const SR = 16000, HOP = 160; // 10 ms hop, 20 ms window
const sample = i => (i >= 0 && off + i * 2 + 1 < wav.length ? wav.readInt16LE(off + i * 2) / 32768 : 0);
function env(t0, t1) {
  const out = [];
  for (let t = Math.max(0, t0); t < t1; t += HOP / SR) {
    const s0 = Math.round(t * SR); let acc = 0;
    for (let i = 0; i < 320; i++) { const v = sample(s0 + i - 80); acc += v * v; }
    out.push({ t: +t.toFixed(3), db: 10 * Math.log10(acc / 320 + 1e-10) });
  }
  return out;
}
const spark = (e, thr) => e.map(x => (x.db > thr + 12 ? "█" : x.db > thr + 6 ? "▆" : x.db > thr ? "▃" : "·")).join("");

const wordsJson = sel.words && existsSync(join(P, sel.words)) ? JSON.parse(readFileSync(join(P, sel.words), "utf8")) : null;
const words = wordsJson ? (Array.isArray(wordsJson) ? wordsJson : wordsJson.words ?? []).map(w => ({ text: String(w.text ?? w.word ?? "").trim(), start: +w.start, end: +w.end })).filter(w => w.text) : [];
const norm = t => t.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
const toks = words.map(w => norm(w.text));
// Find "say" in the transcript: its first and last three words, nearest "near" (seconds).
function locate(k) {
  const q = String(k.say).split(/\s+/).map(norm).filter(Boolean);
  if (!q.length || !words.length) return null;
  const head = q.slice(0, Math.min(3, q.length)), tail = q.slice(-Math.min(3, q.length));
  const at = (i, seq) => seq.every((s, j) => toks[i + j] === s);
  let best = null;
  for (let i = 0; i < toks.length; i++) {
    if (!at(i, head)) continue;
    for (let j = i + q.length - tail.length; j <= i + q.length + 8 && j < toks.length; j++) {
      if (j < i || !at(j, tail)) continue;
      const cand = { a: words[i].start, b: words[j + tail.length - 1].end, i, j: j + tail.length - 1 };
      const d = k.near == null ? 0 : Math.abs(cand.a - k.near);
      if (!best || d < best.d) best = { ...cand, d };
      break;
    }
  }
  return best;
}

const q = t => Math.round(t * FPS) / FPS, r3 = n => +n.toFixed(3);
const fmt = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;
let problems = 0;
for (const k of sel.keeps) {
  let a = k.roughStart, b = k.roughEnd;
  if (k.say) {
    const hit = locate(k);
    if (!hit) { console.error(`${k.id}: "${k.say}" not found in ${sel.words}${k.near != null ? ` near ${k.near}` : ""}. Copy the words from the transcript, or give roughStart/roughEnd.`); problems++; continue; }
    if (k.near != null && hit.d > 120) console.warn(`${k.id}: the closest match is ${hit.d.toFixed(0)} s from "near". Check it.`);
    a = hit.a; b = hit.b;
  }
  if (a == null || b == null) { console.error(`${k.id}: needs "say" (with "near") or roughStart and roughEnd.`); problems++; continue; }
  const e = env(a - 1.0, b + 1.5);
  const sorted = e.map(x => x.db).sort((x, y) => x - y);
  const floor = sorted[Math.floor(sorted.length * 0.1)], peak = sorted[Math.floor(sorted.length * 0.95)];
  const thr = Math.max(floor + 8, peak - 30);
  const voiced = i => i + 6 <= e.length && e.slice(i, i + 6).every(x => x.db > thr);
  const quiet = (i, n) => i - n >= 0 && e.slice(i - n, i).every(x => x.db <= thr);
  // Onset: a voiced run (60 ms or more) after 60 ms or more of quiet, closest to the rough start.
  let onset = a, best = 1e9, gotOn = false, gotOff = false;
  for (let i = 0; i < e.length; i++) {
    if (e[i].t < a - 0.45 || e[i].t > a + 0.8) continue;
    if (voiced(i) && quiet(i, 6) && Math.abs(e[i].t - a) < best) { best = Math.abs(e[i].t - a); onset = e[i].t; gotOn = true; }
  }
  // Offset: the end of a voiced run followed by 120 ms or more of quiet, closest to the rough end.
  let offset = b; best = 1e9;
  for (let i = 0; i < e.length; i++) {
    if (e[i].t < b - 0.4 || e[i].t > b + 0.6) continue;
    if (e[i].db > thr && e.slice(i + 1, i + 13).every(x => x.db <= thr) && Math.abs(e[i].t - b) < best) { best = Math.abs(e[i].t - b); offset = e[i].t; gotOff = true; }
  }
  if (!gotOn && k.fixStart == null) console.warn(`${k.id}: no clean onset near ${a.toFixed(2)} (a soft first sound?). Check the strip; set fixStart in a quiet gap if needed.`);
  if (!gotOff && k.fixEnd == null) console.warn(`${k.id}: no clean offset near ${b.toFixed(2)}. Check the strip; set fixEnd if needed.`);
  const lead = k.lead ?? 0.12, tail = k.tail ?? 0.22;
  let s = Math.max(onset - lead, onset - 0.3), en = offset + tail;
  // Never into the next or the previous voiced run.
  const nx = e.findIndex((x, i) => x.t > offset + 0.05 && voiced(i));
  if (nx >= 0 && en > e[nx].t - 0.06) {
    if (tail > 0.3) console.warn(`${k.id}: the tail was cut to ${(e[nx].t - 0.06 - offset).toFixed(2)} s by the next voice at ${e[nx].t.toFixed(2)}.`);
    en = e[nx].t - 0.06;
  }
  const pv = [...e.keys()].reverse().find(i => e[i].t < onset - 0.05 && e[i].db > thr);
  if (pv !== undefined && s < e[pv].t + 0.06) s = e[pv].t + 0.06;
  if (k.fixStart != null) s = k.fixStart;
  if (k.fixEnd != null) en = k.fixEnd;
  s = q(s); en = q(en);
  const heard = words.filter(w => w.start < en - 0.05 && w.end > s + 0.05).map(w => w.text).join(" ");
  const cutIn = words.find(w => w.start < s - 0.08 && w.end > s + 0.15), cutOut = words.find(w => w.start < en - 0.15 && w.end > en + 0.08);
  console.log(`${k.id} [${k.role ?? ""}] ${fmt(s)} ${s.toFixed(2)}-${en.toFixed(2)} (${(en - s).toFixed(2)} s)  onset ${onset.toFixed(2)} offset ${offset.toFixed(2)} thr ${thr.toFixed(1)} dB`);
  const w0 = e.findIndex(x => x.t >= s - 0.6), w1 = e.findIndex(x => x.t >= en + 0.6);
  console.log(`   in  ${spark(e.slice(w0, w0 + 60), thr)}|${spark(e.slice(w0 + 60, w0 + 120), thr)}`);
  console.log(`   out ${spark(e.slice(Math.max(0, (w1 < 0 ? e.length : w1) - 120), (w1 < 0 ? e.length : w1) - 60), thr)}|${spark(e.slice(Math.max(0, (w1 < 0 ? e.length : w1) - 60), w1 < 0 ? e.length : w1), thr)}`);
  console.log(`   "${heard}"`);
  if (cutIn || cutOut) console.warn(`   ${k.id}: the transcript has a word across the ${cutIn ? `in ("${cutIn.text}")` : ""}${cutIn && cutOut ? " and the " : ""}${cutOut ? `out ("${cutOut.text}")` : ""}. Whisper times are rough; listen to the edge.`);
  Object.assign(k, { roughStart: r3(a), roughEnd: r3(b), sourceStart: r3(s), sourceEnd: r3(en), heard });
}
if (problems) { console.error(`\n${problems} keep(s) could not be placed. Nothing written.`); process.exit(1); }
const ids = sel.keeps.map(k => k.id);
if (new Set(ids).size !== ids.length) { console.error("keep ids repeat."); process.exit(1); }
if (args.includes("--dry")) process.exit(0);
writeFileSync(selPath, JSON.stringify(sel, null, 1) + "\n");
const keeps = { source: sel.source ?? "assets/footage/service.mp4", words: sel.words, handle: sel.handle ?? 0.5, ...(sel.mask ? { mask: sel.mask } : {}), ...(sel.spelling ? { spelling: sel.spelling } : {}),
  keeps: sel.keeps.map(k => ({ id: k.id, in: k.sourceStart, out: k.sourceEnd })) };
writeFileSync(join(P, "assets/footage/keeps.json"), JSON.stringify(keeps, null, 1) + "\n");
const total = sel.keeps.reduce((n, k) => n + k.sourceEnd - k.sourceStart, 0);
console.log(`\n${sel.keeps.length} keeps, ${total.toFixed(1)} s -> assets/footage/keeps.json (selection updated)`);
