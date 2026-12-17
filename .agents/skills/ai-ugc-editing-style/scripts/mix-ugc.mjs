#!/usr/bin/env node
// ai-ugc-editing-style mixer: per-segment source ambience + room-tone bed + song + SFX -> assets/audio/master.wav
// Usage: node mix-ugc.mjs <project-dir> [--plan ugc-plan.json]   (run make-song.mjs first)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadPlan } from "./lib-plan.mjs";

const argv = process.argv.slice(2);
const dir = path.resolve(argv[0] || ".");
const P = loadPlan(dir, argv.includes("--plan") ? argv[argv.indexOf("--plan") + 1] : "ugc-plan.json");
const { plan, fps, segs } = P;
const A = path.join(dir, "assets/audio");
const TOTAL = P.end / fps;
const AMB_TARGET = -38; // LUFS each clip's ambience is matched to before the mix
const AMB_UNDER = 8; // dB added to the ambience stem in the mix (lands ~17 dB under the song)

const ff = (...a) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] });
// integrated loudness (LUFS) of a file via ffmpeg's EBU R128 scanner
function lufsOf(f) {
  const res = execFileSync("sh", ["-c", `ffmpeg -nostdin -hide_banner -nostats -i "${f}" -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{print $2; exit}'`], { encoding: "utf8" });
  const v = parseFloat(res);
  return Number.isFinite(v) ? v : -70;
}
const hasAudio = (f) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", f], { encoding: "utf8" }).trim() !== "";

if (!fs.existsSync(path.join(A, "song_full.wav"))) throw new Error("run make-song.mjs first (assets/audio/song_full.wav missing)");

// 1) per-clip gain: match each clip's own audio to AMB_TARGET (clamped), unless the plan overrides it
const gains = {};
for (const [k, c] of Object.entries(plan.clips)) {
  const f = path.join(dir, c.file);
  if (!hasAudio(f)) { gains[k] = null; continue; }
  const L = lufsOf(f);
  gains[k] = c.ambienceGain ?? Math.max(-12, Math.min(6, +(AMB_TARGET - L).toFixed(1)));
  console.log(`ambience ${k}: ${L} LUFS -> ${gains[k]} dB${c.denoise ? " + light denoise" : ""}`);
}

// 2) segment ambience (freeze segments are silent: time stops)
const inputs = [], labels = [];
let filters = "";
segs.forEach((s) => {
  if (s.freeze || gains[s.clip] == null) return;
  const c = plan.clips[s.clip];
  const out = path.join(A, `amb_${s.id}.wav`);
  const dur = s.len / fps;
  ff("-ss", (s.src / fps).toFixed(6), "-t", dur.toFixed(6), "-i", path.join(dir, c.file), "-vn", "-ac", "2", "-ar", "48000",
    "-af", `highpass=f=90,lowpass=f=11000${c.denoise ? ",afftdn=nr=8:nf=-52" : ""},volume=${gains[s.clip]}dB,afade=t=in:d=0.015,afade=t=out:st=${(dur - 0.02).toFixed(4)}:d=0.02`,
    "-c:a", "pcm_s24le", out);
  const ms = Math.round((s.start / fps) * 1000);
  filters += `[${inputs.length / 2}]adelay=${ms}|${ms}[d${inputs.length / 2}];`;
  labels.push(`[d${inputs.length / 2}]`);
  inputs.push("-i", out);
});

// 3) room-tone bed: a steady stretch of one clip, crossfade-doubled past the film length, -46 LUFS;
//    +8 dB under denoised (gated) clips, silent through the freeze
const rt = plan.roomTone || { clip: Object.keys(plan.clips)[0], from: 0.1, len: 1.3 };
let cur = path.join(A, "_rt0.wav");
ff("-ss", String(rt.from), "-t", String(rt.len), "-i", path.join(dir, plan.clips[rt.clip].file), "-vn", "-ac", "2", "-ar", "48000", "-af", "highpass=f=90,lowpass=f=9000", "-c:a", "pcm_s24le", cur);
let len = rt.len, k = 0;
while (len < TOTAL + 0.5) {
  const nxt = path.join(A, `_rt${++k}.wav`);
  ff("-i", cur, "-i", cur, "-filter_complex", "[0][1]acrossfade=d=0.3", "-c:a", "pcm_s24le", nxt);
  cur = nxt; len = len * 2 - 0.3;
}
const rtT = path.join(A, "_rtT.wav");
ff("-i", cur, "-af", `atrim=0:${TOTAL.toFixed(6)},afade=t=in:d=0.05`, "-c:a", "pcm_s24le", rtT);
const rtG = (-46 - lufsOf(rtT)).toFixed(2);
const boost = segs.filter((s) => plan.clips[s.clip].denoise && !s.freeze).map((s) => [s.start / fps, s.end / fps]);
const merged = [];
for (const [a, b] of boost) { const last = merged[merged.length - 1]; if (last && a - last[1] < 0.6) last[1] = b; else merged.push([a, b]); }
const ramp = (a, b) => `if(between(t,${(a - 0.15).toFixed(3)},${(b + 0.15).toFixed(3)}),1+1.512*min(1,min((t-${(a - 0.15).toFixed(3)})/0.3,(${(b + 0.15).toFixed(3)}-t)/0.3)),0)`;
const boostExpr = merged.length ? merged.map(([a, b]) => ramp(a, b)).join("+") : "0";
const fz = P.events.freeze;
const fzExpr = fz ? `if(between(t,${(fz.from / fps - 0.03).toFixed(4)},${(fz.to / fps - 0.03).toFixed(4)}),0,1)` : "1";
ff("-i", rtT, "-af", `volume=${rtG}dB,volume='max(1,${boostExpr})':eval=frame,volume='${fzExpr}':eval=frame`, "-c:a", "pcm_s24le", path.join(A, "amb_roomtone.wav"));
for (const f of fs.readdirSync(A)) if (f.startsWith("_rt")) fs.unlinkSync(path.join(A, f));

const n = inputs.length / 2;
ff(...inputs, "-i", path.join(A, "amb_roomtone.wav"), "-filter_complex",
  `${filters}${labels.join("")}[${n}]amix=inputs=${n + 1}:normalize=0,atrim=0:${TOTAL.toFixed(6)}[o]`, "-map", "[o]", "-c:a", "pcm_s24le", path.join(A, "stem_ambience.wav"));

// 4) mix: song + SFX + ambience; 25 ms de-click at the cut; two-pass loudnorm to -14 LUFS / -1.5 dBTP
const pre = path.join(A, "mix_premaster.wav");
ff("-i", path.join(A, "song_full.wav"), "-i", path.join(A, "sfx.wav"), "-i", path.join(A, "stem_ambience.wav"), "-filter_complex",
  `[0]volume=0dB[m];[1]volume=0dB[s];[2]volume=${AMB_UNDER}dB[a];[m][s][a]amix=inputs=3:normalize=0,atrim=0:${TOTAL.toFixed(6)},afade=t=out:st=${(TOTAL - 0.025).toFixed(6)}:d=0.025[o]`,
  "-map", "[o]", "-c:a", "pcm_s24le", pre);
const mjson = execFileSync("sh", ["-c", `ffmpeg -nostdin -hide_banner -nostats -i "${pre}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'`], { encoding: "utf8" });
const m = JSON.parse(mjson);
ff("-i", pre, "-af", `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`,
  "-c:a", "pcm_s24le", path.join(A, "master.wav"));
console.log(`song ${lufsOf(path.join(A, "song_full.wav"))} | ambience ${lufsOf(path.join(A, "stem_ambience.wav"))} | master ${lufsOf(path.join(A, "master.wav"))} LUFS, ${TOTAL.toFixed(3)} s`);
