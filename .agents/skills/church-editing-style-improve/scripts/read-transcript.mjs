#!/usr/bin/env node
// Read the service transcript in timestamped lines, to find the sermon and choose the clips.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/read-transcript.mjs <project>
//          [--from 23:00] [--to 89:00] [--find "beyond ordinary"] [--context 2]
//
// Lines break on a pause of 0.7 s, a sentence end, or 22 words, and start with [mmm:ss.s seconds].
// --find prints only the lines containing the words (case and punctuation ignored), with --context
// lines either side. Times are source seconds: copy a line's words into a keep's "say" and its
// seconds into "near" (review/selection.json).
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
if (!args[0] || args.includes("--help")) { console.log("Usage: node read-transcript.mjs <project> [--from mm:ss] [--to mm:ss] [--find words] [--context N]"); process.exit(args[0] ? 0 : 1); }
const P = resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const secs = v => v == null ? null : String(v).split(":").reduce((a, x) => a * 60 + Number(x), 0);
const FROM = secs(opt("--from")) ?? 0, TO = secs(opt("--to")) ?? Infinity, CTX = Number(opt("--context", 2));
const j = JSON.parse(readFileSync(join(P, opt("--words", "assets/footage/service.words.json")), "utf8"));
const words = (Array.isArray(j) ? j : j.words).filter(w => w.start >= FROM && w.start < TO);
const fmt = t => `${String(Math.floor(t / 60)).padStart(3, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const lines = []; let line = [], st = 0, prev = null;
for (const w of words) {
  if (prev && (w.start - prev.end > 0.7 || /[.?!]$/.test(prev.text) || line.length > 22)) { lines.push([st, line.join(" ")]); line = []; }
  if (!line.length) st = w.start;
  line.push(w.text); prev = w;
}
if (line.length) lines.push([st, line.join(" ")]);
const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const find = opt("--find");
const show = new Set();
lines.forEach(([, t], i) => { if (!find || norm(t).includes(norm(find))) for (let k = Math.max(0, i - (find ? CTX : 0)); k <= Math.min(lines.length - 1, i + (find ? CTX : 0)); k++) show.add(k); });
let last = -2;
for (const i of [...show].sort((a, b) => a - b)) {
  if (find && i !== last + 1 && last >= 0) console.log("--");
  console.log(`[${fmt(lines[i][0])} ${lines[i][0].toFixed(2)}] ${lines[i][1]}`);
  last = i;
}
