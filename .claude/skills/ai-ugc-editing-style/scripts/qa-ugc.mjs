#!/usr/bin/env node
// ai-ugc-editing-style QA: checks the ENCODED deliverables against the plan. Exit 1 on any FAIL.
// Usage: node qa-ugc.mjs <project-dir> [--plan ugc-plan.json] [--full renders/X.mp4] [--clean renders/Y.mp4]
// Default files: renders/<slug>_<version>.mp4 and renders/<slug>_CLEAN_<version>.mp4. Report -> qa/qa-report.txt
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { loadPlan } from "./lib-plan.mjs";

const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const dir = path.resolve(argv[0] || ".");
const P = loadPlan(dir, opt("--plan", "ugc-plan.json"));
const { plan, fps, segs, end, B } = P;
const ver = plan.version || "V1";
const FULL = path.resolve(dir, opt("--full", `renders/${plan.slug}_${ver}.mp4`));
const CLEAN = path.resolve(dir, opt("--clean", `renders/${plan.slug}_CLEAN_${ver}.mp4`));
const lines = [];
let fails = 0;
const log = (s) => { lines.push(s); console.log(s); };
const check = (ok, msg) => { log(`${ok ? "PASS" : "FAIL"}  ${msg}`); if (!ok) fails++; };
const sh = (cmd) => { try { return execFileSync("sh", ["-c", cmd], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch (e) { return (e.stdout || "") + (e.stderr || ""); } };

for (const f of [FULL, CLEAN]) if (!fs.existsSync(f)) { console.error(`missing render: ${f}`); process.exit(2); }

for (const R of [FULL, CLEAN]) {
  log(`\n=== ${path.relative(dir, R)}`);
  const pr = JSON.parse(sh(`ffprobe -v error -count_frames -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate,channels -of json "${R}"`));
  const v = pr.streams.find((s) => s.codec_type === "video"), a = pr.streams.find((s) => s.codec_type === "audio");
  check(v && v.codec_name === "h264" && v.width === plan.width && v.height === plan.height, `video h264 ${v?.width}x${v?.height}`);
  check(v && v.r_frame_rate === `${fps}/1` && +v.nb_read_frames === end, `${v?.r_frame_rate} fps, ${v?.nb_read_frames} frames (plan ${end}; last frame ${end - 1})`);
  check(a && a.codec_name === "aac" && +a.sample_rate === 48000, `audio ${a?.codec_name} ${a?.sample_rate} Hz ${a?.channels} ch`);
  const bf = sh(`ffmpeg -nostdin -hide_banner -nostats -i "${R}" -vf "blackdetect=d=0.04:pix_th=0.10,freezedetect=n=0.002:d=0.25" -an -f null - 2>&1 | grep -E "black_start|freeze_start"`).trim();
  check(bf === "", `no black or frozen intervals${bf ? ": " + bf.replace(/\s+/g, " ") : ""}`);
  const de = sh(`ffmpeg -nostdin -v error -i "${R}" -f null - 2>&1`).trim();
  check(de === "", "decodes without errors");
  const ld = sh(`ffmpeg -nostdin -hide_banner -nostats -i "${R}" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'`);
  const I = parseFloat((ld.match(/I:\s+(-?[\d.]+)/) || [])[1]), pk = parseFloat((ld.match(/Peak:\s+(-?[\d.]+)/) || [])[1]);
  check(Math.abs(I + 14) <= 1 && pk <= -1, `loudness ${I} LUFS (target -14 ±1), peak ${pk} dBFS (<= -1)`);
}

// trims: a rest frame per segment (no settle / whip / punch / push in progress) must best-match its EDL source frame
log(`\n=== trims (${path.relative(dir, CLEAN)})`);
const psnr = (rf, file, sf) => parseFloat((sh(`ffmpeg -nostdin -hide_banner -nostats -i "${CLEAN}" -i "${file}" -filter_complex "[0:v]select=eq(n\\,${rf}),setpts=PTS-STARTPTS[a];[1:v]select=eq(n\\,${sf}),setpts=PTS-STARTPTS[b];[a][b]psnr" -frames:v 1 -f null - 2>&1`).match(/average:([\d.]+|inf)/) || [])[1]);
for (const s of segs) {
  if (s.freeze) continue;
  const off = s.push ? Math.min(2 * B - 6, Math.floor(s.len * 0.6)) : Math.min(s.len - 6, Math.max(12, Math.floor(s.len * 0.6)));
  if (off < 7) { log(`SKIP  ${s.id}: too short for a rest frame`); continue; }
  const rf = s.start + off, sf = s.src + off, file = path.join(dir, plan.clips[s.clip].file);
  const vals = [-1, 0, 1].map((d) => psnr(rf, file, sf + d));
  check(vals[1] >= vals[0] && vals[1] >= vals[2] && vals[1] > 35, `${s.id}: render ${rf} = ${s.clip} ${sf} (PSNR ${vals.map((x) => x.toFixed(1)).join(" / ")} for src -1/0/+1)`);
}

// flash: the white peak must sit exactly on the cut frame
log(`\n=== flashes`);
const yavg = (n) => parseFloat((sh(`ffmpeg -nostdin -v info -nostats -i "${CLEAN}" -vf "select=eq(n\\,${n}),signalstats,metadata=print:key=lavfi.signalstats.YAVG" -frames:v 1 -f null - 2>&1`).match(/YAVG=([\d.]+)/) || [])[1]);
for (const s of segs.filter((x) => x.in === "flash")) {
  const ys = [-2, -1, 0, 1, 2].map((d) => yavg(s.start + d));
  check(ys[2] === Math.max(...ys) && ys[2] - ys[0] > 60, `${s.id} flash peaks on frame ${s.start} (Y ${ys.map((y) => y.toFixed(0)).join(" ")})`);
}

// A/V sync against the master
log(`\n=== audio sync`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ugcqa-"));
sh(`ffmpeg -nostdin -v error -y -i "${FULL}" -vn -ac 1 -ar 48000 -c:a pcm_f32le "${tmp}/r.wav"; ffmpeg -nostdin -v error -y -i "${path.join(dir, "assets/audio/master.wav")}" -ac 1 -c:a pcm_f32le "${tmp}/m.wav"`);
const rd = (f) => { const b = fs.readFileSync(f); let o = 12; while (b.toString("ascii", o, o + 4) !== "data") o += 8 + b.readUInt32LE(o + 4); return new Float32Array(b.buffer.slice(b.byteOffset + o + 8, b.byteOffset + o + 8 + b.readUInt32LE(o + 4))); };
const r = rd(`${tmp}/r.wav`), m = rd(`${tmp}/m.wav`);
let best = -Infinity, lag = 0;
const Nn = Math.min(r.length, m.length) - 2000;
for (let L = -960; L <= 960; L++) { let s = 0; for (let i = 48000; i < Nn - 48000; i += 7) s += r[i + L] * m[i]; if (s > best) { best = s; lag = L; } }
check(Math.abs(lag) <= 1, `encoded audio vs master.wav: best lag ${lag} samples`);
fs.rmSync(tmp, { recursive: true, force: true });

// interactive layers: present in FULL only, at their times
log(`\n=== interactive layers (FULL vs CLEAN; low PSNR = layer present)`);
const region = (t, crop) => parseFloat((sh(`ffmpeg -nostdin -hide_banner -nostats -ss ${t} -i "${FULL}" -ss ${t} -i "${CLEAN}" -filter_complex "[0:v]crop=${crop}[a];[1:v]crop=${crop}[b];[a][b]psnr" -frames:v 1 -f null - 2>&1`).match(/average:([\d.]+|inf)/) || [, "inf"])[1]);
const top = `${plan.width}:90:0:${(plan.captionTop ?? 250) - 10}`;
if (plan.caption) check(region(0.5, top) < 30, "opening caption visible at 0.5 s");
if (plan.fitCheck) { const f = P.events.pills.at(-1) + 4; check(region(f / fps, `420:450:520:${(plan.fitCheckTop ?? 930) - 30}`) < 30, `fit-check stickers visible at ${(f / fps).toFixed(2)} s`); }
if (plan.likes) check(region((P.events.heart + 3) / fps, "560:420:380:850") < 30, `double-tap hearts visible at ${((P.events.heart + 3) / fps).toFixed(2)} s`);
if (plan.prompt) check(region((end - 2) / fps, top) < 30, "closing prompt visible on the last frames");

log(`\n${fails ? `${fails} FAIL(s)` : "ALL PASS"}. Measured only. A person must still watch and LISTEN (song, flashes, loop seam).`);
fs.mkdirSync(path.join(dir, "qa"), { recursive: true });
fs.writeFileSync(path.join(dir, "qa/qa-report.txt"), lines.join("\n") + "\n");
process.exit(fails ? 1 : 0);
