#!/usr/bin/env node
// Download a photo, a clip, or a sound you found in the browser into a project, with a
// provenance record beside it. This is the one step of the skill that uses the network; the
// build and the render stay offline.
//
// Usage:
//   node .claude/skills/church-editing-style-improve/scripts/fetch-asset.mjs <file-url> <project>/assets/<dir>/<name>.<ext> \
//     --page <page URL> --license "<licence name>" [--license-url <url>] \
//     [--title "<title>"] [--author "<author>"] [--notes "<anything else>"] [--force]
//
// Writes the file and <file>.provenance.json (source page, file URL, licence, title, author,
// retrieval time, SHA-256, size, and what ffprobe read: kind, duration, width, height). Refuses to
// overwrite without --force, and refuses anything ffprobe cannot read as a picture, a video, or
// audio. Check the licence on the page before downloading: for web video you need commercial use.

import { writeFileSync, existsSync, mkdirSync, unlinkSync, renameSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const usage = m => {
  if (m) console.error(m);
  console.error('Usage: node fetch-asset.mjs <file-url> <out-file> --page <url> --license "<name>" [--license-url <url>] [--title ..] [--author ..] [--notes ..] [--force]');
  process.exit(1);
};
if (!args.length || args.includes("--help")) usage();
const FLAGS = ["page", "license", "license-url", "title", "author", "notes"];
const opt = k => {
  const i = args.indexOf(`--${k}`);
  if (i < 0) return undefined;
  if (i + 1 >= args.length || args[i + 1].startsWith("--")) usage(`--${k} needs a value.`);
  return args[i + 1];
};
const taken = new Set(FLAGS.flatMap(k => { const i = args.indexOf(`--${k}`); return i < 0 ? [] : [i, i + 1]; }));
const [url, outArg] = args.filter((a, i) => !taken.has(i) && a !== "--force");
if (!url || !outArg) usage("Give the file URL and the output path.");
let parsed;
try { parsed = new URL(url); } catch { usage(`Not a URL: ${url}`); }
if (!/^https?:$/.test(parsed.protocol)) usage("Only http(s) downloads are supported.");
// Every flag is read before anything is downloaded, so a missing value never leaves a half-done file.
const page = opt("page"), license = opt("license"), licenseUrl = opt("license-url"), title = opt("title"), author = opt("author"), notes = opt("notes");
if (!page || !license) usage("--page and --license are required so the project records where the file came from.");
const out = resolve(outArg);
const KINDS = { image: /\.(jpe?g|png|webp)$/i, video: /\.(mp4|mov|webm|mkv)$/i, audio: /\.(mp3|wav|m4a|aac|flac|ogg)$/i };
const want = Object.keys(KINDS).find(k => KINDS[k].test(out));
if (!want) usage("The output must be a picture (.jpg .png .webp), a video (.mp4 .mov .webm .mkv), or audio (.mp3 .wav .m4a .aac .flac .ogg).");
if (existsSync(out) && !args.includes("--force")) usage(`${outArg} exists; pass --force to replace it.`);

let res, buf;
try {
  res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (HyperFrames student kit; void-burst fetch-asset)" }, redirect: "follow", signal: AbortSignal.timeout(180000) });
  if (!res.ok) usage(`Download failed: HTTP ${res.status} for ${url}`);
  buf = Buffer.from(await res.arrayBuffer());
} catch (e) {
  usage(`Download failed for ${url}: ${e.name === "TimeoutError" ? "no response within 180 s" : e.cause?.code || e.message}`);
}
// Probe a temporary copy; the existing file (with --force) is only replaced by something readable.
mkdirSync(dirname(out), { recursive: true });
const tmp = `${out}.download${extname(out)}`;
writeFileSync(tmp, buf);
const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration", "-of", "json", tmp], { encoding: "utf8" });
let info = null;
try { info = JSON.parse(probe.stdout); } catch {}
const v = info?.streams?.find(s => s.codec_type === "video"), a = info?.streams?.find(s => s.codec_type === "audio");
const ok = probe.status === 0 && (want === "audio" ? !!a : !!v && v.width > 0);
if (!ok) {
  unlinkSync(tmp);
  usage(`${url} is not a readable ${want} (content-type ${res.headers.get("content-type")}); nothing was changed.`);
}
renameSync(tmp, out);
const duration = Number(info?.format?.duration);
const record = {
  title: title ?? null,
  author: author ?? null,
  source_page: page,
  file_url: url,
  license,
  license_url: licenseUrl ?? null,
  notes: notes ?? null,
  retrieved: new Date().toISOString(),
  sha256: createHash("sha256").update(buf).digest("hex"),
  bytes: buf.length,
  kind: want,
  ...(want !== "image" && duration > 0 ? { duration_s: duration } : {}),
  ...(v && want !== "audio" ? { width: v.width, height: v.height, ...(want === "video" ? { frame_rate: v.r_frame_rate } : {}) } : {}),
  ...(a && want === "audio" ? { codec: a.codec_name, sample_rate: Number(a.sample_rate), channels: a.channels } : {}),
};
writeFileSync(`${out}.provenance.json`, JSON.stringify(record, null, 2) + "\n");
console.log(`Saved ${outArg} (${(buf.length / 1024).toFixed(0)} KB${v && want !== "audio" ? `, ${v.width}x${v.height}` : ""}${want !== "image" && duration > 0 ? `, ${duration.toFixed(2)} s` : ""}) and its provenance record.`);
