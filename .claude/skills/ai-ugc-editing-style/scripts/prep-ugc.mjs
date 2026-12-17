#!/usr/bin/env node
// ai-ugc-editing-style footage prep: inspect every source clip BEFORE writing the plan.
// Usage: node prep-ugc.mjs <project-dir> <clip.mp4> [<clip.mp4> ...]
// Writes <project>/qa/prep/<name>_sheet.png (4 fps; tile i = i/4 s), <name>_spec.png, and qa/prep/PREP.md.
// Local only: whisper-cli runs on-device if installed; nothing is uploaded.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const [dirArg, ...clips] = process.argv.slice(2);
if (!dirArg || !clips.length) { console.error("usage: node prep-ugc.mjs <project-dir> <clip.mp4> [...]"); process.exit(2); }
const dir = path.resolve(dirArg);
const out = path.join(dir, "qa/prep");
fs.mkdirSync(out, { recursive: true });
const sh = (c) => { try { return execFileSync("sh", ["-c", c], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch (e) { return (e.stdout || "") + (e.stderr || ""); } };
const whisperModel = ["ggml-large-v3.bin", "ggml-medium.en.bin", "ggml-small.en.bin"].map((m) => path.join(os.homedir(), ".cache/hyperframes/whisper/models", m)).find((p) => fs.existsSync(p));
const hasWhisper = sh("command -v whisper-cli").trim() !== "" && whisperModel;

const md = ["# Footage prep", "", "Technical analysis + sampled sheets. Read every sheet before planning; listen where flagged.", ""];
for (const c of clips) {
  const f = path.resolve(c);
  const name = path.basename(f).replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9_-]+/g, "_").slice(0, 60);
  const pr = JSON.parse(sh(`ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels,color_transfer -of json "${f}"`));
  const v = pr.streams.find((s) => s.codec_type === "video") || {}, a = pr.streams.find((s) => s.codec_type === "audio");
  const dur = parseFloat(v.duration || 0);
  sh(`ffmpeg -nostdin -v error -y -i "${f}" -vf "fps=4,scale=200:-1,tile=10x${Math.max(1, Math.ceil((dur * 4) / 10))}" -frames:v 1 "${out}/${name}_sheet.png"`);
  let loud = "no audio", speech = "n/a", floor = "";
  if (a) {
    sh(`ffmpeg -nostdin -v error -y -i "${f}" -lavfi "showspectrumpic=s=1000x220:legend=0:scale=log" "${out}/${name}_spec.png"`);
    const L = sh(`ffmpeg -nostdin -hide_banner -nostats -i "${f}" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'`);
    loud = `${(L.match(/I:\s+(-?[\d.]+)/) || [])[1]} LUFS, peak ${(L.match(/Peak:\s+(-?[\d.]+)/) || [])[1]} dBFS`;
    const rms = sh(`ffmpeg -nostdin -v info -nostats -i "${f}" -af "asetnsamples=12000,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1 | grep -oE "RMS_level=-?[0-9.]+" | cut -d= -f2`).trim().split("\n").map(Number).filter(Number.isFinite).sort((x, y) => x - y);
    if (rms.length > 4) { const p10 = rms[Math.floor(rms.length * 0.1)], p90 = rms[Math.floor(rms.length * 0.9)]; floor = `RMS p10 ${p10.toFixed(0)} / p90 ${p90.toFixed(0)} dB${p90 - p10 > 12 ? " -> gated/pumping floor: set \"denoise\": true for this clip" : ""}`; }
    if (hasWhisper) {
      const tmp = path.join(os.tmpdir(), `prep_${name}.wav`);
      sh(`ffmpeg -nostdin -v error -y -i "${f}" -ar 16000 -ac 1 "${tmp}"`);
      speech = sh(`whisper-cli -m "${whisperModel}" -f "${tmp}" -l en -np 2>/dev/null`).split("\n").filter((l) => l.trim()).join(" ").trim() || "(nothing)";
      fs.rmSync(tmp, { force: true });
    } else speech = "whisper-cli not available: listen for dialogue manually";
  }
  const st = sh(`ffmpeg -nostdin -v info -nostats -i "${f}" -vf "fps=2,signalstats,metadata=print" -f null - 2>&1 | grep -oE "(YAVG|UAVG|VAVG|SATAVG)=[0-9.]+"`).trim().split("\n");
  const avg = {};
  for (const l of st) { const [k, val] = l.split("="); (avg[k] ||= []).push(+val); }
  const mean = (k) => (avg[k] ? (avg[k].reduce((x, y) => x + y, 0) / avg[k].length).toFixed(1) : "?");
  md.push(`## ${path.basename(f)}`, "",
    `- ${v.width}x${v.height}, ${v.r_frame_rate} fps, ${v.nb_frames} frames, ${dur.toFixed(3)} s, transfer ${v.color_transfer}${v.width / v.height !== 9 / 16 ? "  **not 9:16: needs a reframe decision**" : ""}`,
    `- audio: ${a ? `${a.codec_name} ${a.sample_rate} Hz ${a.channels} ch; ${loud}; ${floor}` : "none"}`,
    `- speech check (local Whisper): ${speech}  (♪ or [music] alone = no dialogue)`,
    `- picture averages: Y ${mean("YAVG")} U ${mean("UAVG")} V ${mean("VAVG")} SAT ${mean("SATAVG")} (compare clips; also run \`npx hyperframes media-treatment --analyze\` once built)`,
    `- sheet: qa/prep/${name}_sheet.png (4 fps, tile i = ${"i/4"} s, frame = tile × 6)${a ? `; spectrogram: qa/prep/${name}_spec.png` : ""}`, "");
  console.log(`prepped ${path.basename(f)}`);
}
md.push("## Next", "", "Pick gesture beats per clip from the sheets, check hands/cup/face at full resolution at each in-point,",
  "then write ugc-plan.json (see references/plan-format.md).", "");
fs.writeFileSync(path.join(out, "PREP.md"), md.join("\n"));
console.log(`wrote ${path.relative(process.cwd(), path.join(out, "PREP.md"))}`);
