#!/usr/bin/env node
// Check a rendered church editing style reel against its cue sheet and the style's measurable rules.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/church-audit.mjs <project-dir> <render.mp4>
//
// Reads <project>/ce/cues.json (written by build-church.mjs) and the render, and reports PASS, WARN,
// or FAIL for:
// - The format: size, frame rate, frame count, an audio stream.
// - The look: the floor in the ink colour, a bright room above it, and the wordmark on every frame.
// - The cut: a picture change on every planned cut and no black or white flash between them.
// - The type: a gold word on the caption line while a word is being spoken, nothing in the caption
//   zone during a long pause, tags on their frames.
// - The heroes: the room dimmed by the measured amount, and restored after.
// - The end: nine frames down to black.
// - The sound: loudness and true peak, a bed heard in the pauses but far under the voice, and a sub
//   hit on every hit cue.
// Exit code 1 when anything FAILs. Measurement only: watch and listen as well.

import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const [projectArg, renderArg] = process.argv.slice(2);
if (!projectArg || !renderArg || projectArg === "--help") {
  console.error("Usage: node church-audit.mjs <project-dir> <render.mp4>");
  process.exit(1);
}
const project = resolve(projectArg), render = resolve(renderArg);
const cuesPath = join(project, "ce", "cues.json");
if (!existsSync(cuesPath)) { console.error(`No ${cuesPath}. Build the project first.`); process.exit(1); }
if (!existsSync(render)) { console.error(`No render at ${render}.`); process.exit(1); }
const C = JSON.parse(readFileSync(cuesPath, "utf8"));
const FPS = C.fps, N = C.frames;

let fails = 0, warns = 0;
const say = (level, what, detail) => { if (level === "FAIL") fails++; if (level === "WARN") warns++; console.log(`${level.padEnd(4)}  ${what}${detail ? `: ${detail}` : ""}`); };
const r2 = n => Math.round(n * 100) / 100;
const pct = n => `${Math.round(n * 100)}%`;
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

// ---------------------------------------------------------------- format
const pj = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", render], { encoding: "utf8" }).stdout || "{}");
const vs = pj.streams?.find(s => s.codec_type === "video"), as = pj.streams?.find(s => s.codec_type === "audio");
if (!vs) { say("FAIL", "format", "no video stream"); process.exit(1); }
const [fa, fb] = vs.r_frame_rate.split("/").map(Number), rate = fa / fb;
say(vs.width === C.width && vs.height === C.height ? "PASS" : "FAIL", "size", `${vs.width}x${vs.height}`);
say(Math.abs(rate - FPS) < 0.01 ? "PASS" : "FAIL", "frame rate", `${r2(rate)} fps (plan ${FPS})`);
say(as ? "PASS" : "FAIL", "audio stream", as ? "present" : "none");

// ---------------------------------------------------------------- picture on a small grid
const GW = 90, GH = 160;
const raw = spawnSync("ffmpeg", ["-v", "error", "-i", render, "-vf", `scale=${GW}:${GH}:flags=area`, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 2 ** 31 }).stdout;
const size = GW * GH * 3, got = Math.floor(raw.length / size);
say(got === N ? "PASS" : "FAIL", "frame count", `${got} (plan ${N})`);
const M = Math.min(got, N);
const px = (f, x, y) => { const i = f * size + (y * GW + x) * 3; return [raw[i], raw[i + 1], raw[i + 2]]; };
const lum = c => (c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722);
const band = (f, y0, y1, fn) => {
  let a = 0, n = 0;
  for (let y = Math.floor(y0 * GH); y < Math.floor(y1 * GH); y++) for (let x = 0; x < GW; x++) { a += fn(px(f, x, y)); n++; }
  return a / n;
};
// The same frames at higher resolution, for the type.
const TW = 360, TH = 640;
const tall = spawnSync("ffmpeg", ["-v", "error", "-i", render, "-vf", `scale=${TW}:${TH}:flags=area`, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 2 ** 32 }).stdout;
const tsize = TW * TH * 3;
const countIn = (f, box, test) => {
  let c = 0;
  for (let y = Math.floor(box[1] * TH); y < Math.floor(box[3] * TH); y++) for (let x = Math.floor(box[0] * TW); x < Math.floor(box[2] * TW); x++) {
    const i = f * tsize + (y * TW + x) * 3;
    if (test(tall[i], tall[i + 1], tall[i + 2])) c++;
  }
  return c;
};
const [gr, gg, gb] = hexRGB(C.palette.gold);
const isGold = (r, g, b) => Math.abs(r - gr) < 34 && Math.abs(g - gg) < 36 && Math.abs(b - gb) < 44 && r - b > 50;
const isCream = (r, g, b) => r > 205 && g > 205 && b > 185;

// ---------------------------------------------------------------- the look
const heroAt = f => C.heroes.find(h => f >= h.startF && f < h.endF);
const paperAt = f => (C.glimpses ?? []).some(g => g.full && f >= g.startF && f < g.endF);
const fadeFrom = C.fade.from;
const ink = hexRGB(C.palette.ink);
{
  const plain = [...Array(M).keys()].filter(f => !heroAt(f) && !paperAt(f) && f < fadeFrom && f % 15 === 0);
  let bad = 0;
  for (const f of plain) {
    const c = px(f, 45, GH - 3);
    if (Math.abs(c[0] - ink[0]) + Math.abs(c[1] - ink[1]) + Math.abs(c[2] - ink[2]) > 30) bad++;
  }
  say(bad <= plain.length * 0.05 ? "PASS" : "FAIL", "floor", `${plain.length - bad}/${plain.length} sampled frames end in the ink colour at the bottom`);
  const room = plain.map(f => band(f, 0.05, 0.45, lum));
  const mean = room.reduce((a, b) => a + b, 0) / Math.max(1, room.length);
  say(mean > 110 ? "PASS" : "WARN", "bright room", `the top of the frame averages ${Math.round(mean)}/255. Below about 110 the frame stops reading as bright over dark; raise exposure or pick a brighter angle.`);
  const floors = plain.map(f => band(f, 0.72, 0.84, lum));
  const lf = floors.reduce((a, b) => a + b, 0) / Math.max(1, floors.length);
  say(lf < 95 ? "PASS" : "WARN", "caption ground", `the zone under the caption averages ${Math.round(lf)}/255`);
  let noMark = 0, tested = 0;
  for (let f = 0; f < fadeFrom; f += 20) { if (paperAt(f)) continue; tested++; if (countIn(f, [0.06, 0.865, 0.35, 0.91], isCream) < 40) noMark++; }
  say(noMark === 0 ? "PASS" : "FAIL", "wordmark", noMark ? `missing on ${noMark}/${tested} sampled frames` : `on all ${tested} sampled frames`);
}

// ---------------------------------------------------------------- the cut
const diff = new Float64Array(M);
for (let f = 1; f < M; f++) {
  let d = 0;
  for (let y = 0; y < Math.floor(GH * 0.55); y += 2) for (let x = 0; x < GW; x += 2) { const a = px(f, x, y), b = px(f - 1, x, y); d += Math.abs(lum(a) - lum(b)); }
  diff[f] = d / (Math.floor(GH * 0.55) * GW / 4);
}
{
  const sortedD = Array.from(diff).sort((a, b) => a - b), med = sortedD[Math.floor(M / 2)];
  let missing = 0;
  for (const cut of C.cuts) if (!(paperAt(cut - 1) && paperAt(cut + 1)) && Math.max(diff[cut - 1] ?? 0, diff[cut] ?? 0, diff[cut + 1] ?? 0) < Math.max(3, med * 2.2)) missing++;
  say(missing === 0 ? "PASS" : "WARN", "cuts", missing ? `${missing}/${C.cuts.length} planned cuts show little picture change. A jump needs a new pose or a size change.` : `${C.cuts.length} cuts all change the picture`);
  // A flash: a frame far from both of its neighbours, away from the end.
  let flash = 0;
  for (let f = 1; f < fadeFrom - 1; f++) {
    const m = band(f, 0, 0.55, lum), a = band(f - 1, 0, 0.55, lum), b = band(f + 1, 0, 0.55, lum);
    if (Math.abs(m - a) > 25 && Math.abs(m - b) > 25 && Math.sign(m - a) === Math.sign(m - b)) flash++;
  }
  say(flash === 0 ? "PASS" : "FAIL", "flashes", flash ? `${flash} one-frame flashes` : "none");
  const dur = N / FPS, avg = dur / (C.cuts.length + 1);
  say(avg >= 3.5 ? "PASS" : "WARN", "cut rate", `${C.cuts.length + 1} shots, one every ${r2(avg)} s. The measured style holds about 6.4 s; the voice and camera carry it, not the cut.`);
  if (C.zoom?.moves) say(C.zoom.max <= 1.6 || C.coda ? "PASS" : "WARN", "zoom", `${C.zoom.moves} moves on ${pct(C.zoom.share)} of frames, up to ${C.zoom.max}x`);
  say(C.moveShare >= 0.3 ? "PASS" : "WARN", "camera", `moving on ${pct(C.moveShare)} of frames (the reference 62% of frames at any speed, 45% above 2 px a frame). A locked frame loses the style's life.`);
}

// ---------------------------------------------------------------- the type
const CAP = [0.04, 0.6, 0.96, 0.78];
{
  let ok = 0, tot = 0, wrong = [];
  for (const w of C.words) {
    const f = w.on + 2;
    if (f >= M || (w.end - w.on) < 3) continue;
    tot++;
    if (countIn(f, CAP, isGold) >= 10) ok++; else wrong.push(`${w.text}@${r2(f / FPS)}`);
  }
  say(ok >= tot * 0.9 ? "PASS" : "FAIL", "gold word", `${ok}/${tot} spoken words show gold on the caption line${wrong.length ? ` (missing: ${wrong.slice(0, 6).join(", ")})` : ""}`);
  let leaks = 0, tested = 0;
  for (let i = 0; i + 1 < C.pages.length; i++) {
    const gapA = C.pages[i].endF, gapB = C.pages[i + 1].startF;
    if (gapB - gapA < 12) continue;
    if (heroAt(gapA + 3) || heroAt(gapB - 3) || paperAt(Math.floor((gapA + gapB) / 2))) continue;
    tested++;
    if (countIn(Math.floor((gapA + gapB) / 2), CAP, (r, g, b) => isGold(r, g, b) || (r > 235 && g > 235 && b > 215)) > 60) leaks++;
  }
  say(leaks === 0 ? "PASS" : "WARN", "pauses", tested ? `${tested - leaks}/${tested} long pauses leave the caption zone clear` : "no pause long enough to clear the caption");
  let tagBad = 0;
  for (const t of C.tags) {
    const f = t.startF + 6;
    if (f >= M || t.endF - t.startF < 8 || paperAt(f)) continue;
    // A scripture tag is small gold capitals with no big number: fewer pixels, and draft encodes soften its gold.
    const minPx = t.gold && !t.num ? 5 : 15;
    if (countIn(f, [0.3, 0.86, 0.94, 0.91], (r, g, b) => isCream(r, g, b) || isGold(r, g, b)) < minPx) tagBad++;
  }
  say(tagBad === 0 ? "PASS" : "FAIL", "tags", tagBad ? `${tagBad}/${C.tags.length} not visible on their frames` : `${C.tags.length} on their frames`);
}

// ---------------------------------------------------------------- heroes
for (const h of C.heroes) {
  const before = band(Math.max(0, h.startF - 6), 0.1, 0.3, lum);
  const inHero = band(Math.min(M - 1, h.startF + 14), 0.1, 0.3, lum);
  const held = h.exit === "end" ? band(Math.min(M - 1, Math.max(h.startF + 30, C.fade.from - 3)), 0.1, 0.3, lum) : inHero;
  const ratio = held / Math.max(1, before);
  say(ratio < 0.92 && ratio > 0.5 ? "PASS" : "WARN", `${h.id} dim`, `the room falls to ${pct(ratio)} (reference 76% to 88%)`);
  if (h.exit !== "end" && h.endF + 3 < C.fade.from) {
    const after = band(Math.min(M - 1, h.endF + 3), 0.1, 0.3, lum);
    say(after > held * 1.05 ? "PASS" : "WARN", `${h.id} restore`, `room back up from ${Math.round(held)} to ${Math.round(after)} after the hero`);
  }
}
const heroShare = C.heroes.reduce((a, h) => a + h.endF - h.startF, 0) / N;
say(heroShare <= 0.3 ? "PASS" : "WARN", "hero share", `${pct(heroShare)} of the film (reference 14%). A statement only reads as big next to plain captions.`);

// ---------------------------------------------------------------- the end
if (C.coda) {
  const f = Math.min(M - 1, C.coda.frame + 14);
  const gold = countIn(f, [0.05, 0.5, 0.95, 0.7], isGold), rest = band(f, 0, 0.45, lum);
  say(gold > 150 && rest < 6 ? "PASS" : "FAIL", "coda", `"${C.coda.text}" in gold on black (${gold} gold pixels, the frame above it at ${Math.round(rest)}/255)`);
}
{
  const last = band(M - 1, 0, 1, lum), mid = band(Math.max(0, C.fade.from - 1), 0, 1, lum);
  say(last < 6 ? "PASS" : "FAIL", "end", `the last frame is at ${Math.round(last)}/255 (the frame before the fade ${Math.round(mid)})`);
}

// ---------------------------------------------------------------- sound
if (as) {
  const SR = 16000;
  const dec = f => { const b = spawnSync("ffmpeg", ["-v", "error", "-i", render, "-vn", "-ac", "1", "-ar", String(SR), ...(f ? ["-af", f] : []), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }).stdout; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4))); };
  const m = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", render, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], { encoding: "utf8" }).stderr || "";
  const I = Number(m.match(/I:\s*(-?[\d.]+) LUFS/)?.[1] ?? NaN), TP = Number(m.match(/Peak:\s*(-?[\d.]+) dBFS/)?.[1] ?? NaN);
  say(Math.abs(I + 14) <= 1 ? "PASS" : "WARN", "loudness", `${r2(I)} LUFS (target -14)`);
  say(TP <= -0.3 ? "PASS" : "FAIL", "true peak", `${r2(TP)} dBFS`);
  const x = dec();
  const rms = (a, b) => { let e = 0, n = 0; for (let i = Math.floor(a * SR); i < Math.min(x.length, Math.floor(b * SR)); i++) { e += x[i] * x[i]; n++; } return 10 * Math.log10(e / Math.max(1, n) + 1e-12); };
  const overall = rms(0, x.length / SR);
  const events = [...C.hits.map(h => h.frame), ...(C.sfx ?? []).map(s => s.peakF)];
  const gaps = C.gaps.filter(g => g[1] - g[0] >= 0.5 && g[1] < N / FPS - 1.5 && !events.some(fr => { const t = fr / FPS; return t < g[1] && t + 1.2 > g[0]; }));
  if (gaps.length) {
    const levels = gaps.map(g => rms(g[0] + 0.05, g[1] - 0.05));
    const worst = Math.max(...levels), low = Math.min(...levels);
    say(low > -60 ? "PASS" : "WARN", "bed in the pauses", `${r2(low)} to ${r2(worst)} dB in ${gaps.length} pauses (no dead air below -60)`);
    const under = overall - levels.reduce((a, b) => a + b, 0) / levels.length;
    say(under >= 14 ? "PASS" : "WARN", "bed under the voice", `${r2(under)} dB under the film's overall level (reference about 22 to 27)`);
  } else say("WARN", "bed in the pauses", "no pause of 0.5 s or more to measure");
  const lo = dec("lowpass=f=110,lowpass=f=110");
  const lrms = (a, b) => { let e = 0, n = 0; for (let i = Math.floor(a * SR); i < Math.min(lo.length, Math.floor(b * SR)); i++) { e += lo[i] * lo[i]; n++; } return 10 * Math.log10(e / Math.max(1, n) + 1e-12); };
  let missed = 0;
  for (const h of C.hits) {
    const t = h.frame / FPS;
    if (lrms(t, t + 0.25) - lrms(Math.max(0, t - 0.3), Math.max(0.01, t - 0.02)) < 8) missed++;
  }
  if (C.hits.length) say(missed === 0 ? "PASS" : "FAIL", "sub hits", missed ? `${missed}/${C.hits.length} hits not heard in the sub band` : `${C.hits.length} heard on their frames`);
  if (C.coda?.tailFrom != null) {
    // The echo: one smooth fall from the end of the last word, with nothing coming back louder.
    const t0 = C.coda.tailFrom + 0.25, t1 = N / FPS - 0.9, steps = [];
    for (let t = t0; t + 0.25 <= t1; t += 0.25) steps.push(rms(t, t + 0.25));
    const rises = steps.slice(1).filter((v, i) => v > steps[i] + 2).length, fall = (steps[0] - steps[steps.length - 1]) / Math.max(0.25, t1 - t0);
    say(rises === 0 && fall > 2 ? "PASS" : "WARN", "echo tail", `from ${r2(steps[0])} dB, falling ${r2(fall)} dB a second, ${rises} rises (the tutorial's tail falls 7.5 dB a second)`);
  }
  const stem = join(project, "ce", "audio", "sfx.wav");
  if ((C.sfx ?? []).length && existsSync(stem)) {
    const b = spawnSync("ffmpeg", ["-v", "error", "-i", stem, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }).stdout;
    const s = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - (b.length % 4)));
    const lv = (a, c) => { let e = 0, n = 0; for (let i = Math.max(0, Math.floor(a * SR)); i < Math.min(s.length, Math.floor(c * SR)); i++) { e += s[i] * s[i]; n++; } return 10 * Math.log10(e / Math.max(1, n) + 1e-12); };
    let off = [];
    for (const c of C.sfx) { const t = c.peakF / FPS; if (lv(t - 0.3, t + 0.3) < -55) off.push(`${c.file}@${r2(t)}`); }
    say(off.length ? "FAIL" : "PASS", "designed sounds", off.length ? `silent at their cues: ${off.join(", ")}` : `${C.sfx.length} sound at their cues`);
  }
}

console.log(`\n${fails} FAIL, ${warns} WARN. Measurement only: watch it at speed and listen to it before delivery.`);
process.exit(fails ? 1 : 0);
