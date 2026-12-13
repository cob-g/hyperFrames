#!/usr/bin/env node
// The review cut: the chosen passages of a service recording, in order, with plain captions and no
// design, for the user to approve before the edit (the habit on every church reel so far).
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/review-cut.mjs <project> [--name <slug>] [--no-render]
//
// Runs, from review/selection.json (templates/selection.example.json; framing hints scale, follow, x,
// and split pass into the plan):
//   1. snap-cuts.mjs: each keep snapped to measured silence -> assets/footage/keeps.json;
//   2. extract-shots.mjs: one clip per keep with handles (and the lower-third painted out); a swapped keep is re-cut;
//   3. align-clips.py: every word forced-aligned to the voice;
//   4. ce-plan.review.json: the shots in the church layout with the kit's plain gold-word captions, and
//      no tags, statements, glimpses, music, or effects; built with build-church.mjs --plan;
//   5. renders/<slug>-review.mp4 (a new -vN each round) and CUT-REVIEW.md: the arc, the clip list in
//      reel and source time with the words heard, and the alternates.
// Then send the review file and CUT-REVIEW.md to the user and wait. After approval, start the edit's
// ce-plan.json from the review plan's shots (framing included) and build it with build-all.mjs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, dirname, basename, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";

const args = process.argv.slice(2);
if (!args[0] || args.includes("--help")) { console.log("Usage: node review-cut.mjs <project> [--name <slug>] [--no-render]"); process.exit(args[0] ? 0 : 1); }
const P = resolve(args[0]), HERE = dirname(fileURLToPath(import.meta.url)), KIT = resolve(HERE, "../../../..");
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const NAME = opt("--name", basename(P));
const step = (what, cmd, argv, extra = {}) => {
  console.log(`\n== ${what}`);
  const r = spawnSync(cmd, argv, { stdio: "inherit", ...extra });
  if (r.status !== 0) { console.error(`${what} failed.`); process.exit(r.status ?? 1); }
};
const PY = join(homedir(), ".cache/hyperframes/align-venv/bin/python");
if (!existsSync(PY)) { console.error(`missing ${PY}: the alignment venv (see church-text-effect's SKILL.md)`); process.exit(1); }

step("snap the keeps to silence", "node", [join(HERE, "snap-cuts.mjs"), P]);
step("extract the clips", "node", [join(HERE, "extract-shots.mjs"), P]);
step("align the words", PY, ["-I", join(HERE, "align-clips.py"), P], { env: { ...process.env, HF_HUB_OFFLINE: process.env.HF_HUB_OFFLINE ?? "1" } });

const sel = JSON.parse(readFileSync(join(P, "review/selection.json"), "utf8"));
const shots = JSON.parse(readFileSync(join(P, "assets/footage/shots.json"), "utf8"));
const FPS = sel.fps ?? 30;
// Scale changes at most cuts (head about a quarter of the frame); a keep's own framing wins.
const SCALES = [2.05, 2.0, 2.25, 2.1, 2.15, 2.3, 1.95];
const plan = {
  _notes: "The cut-only review reel, written by review-cut.mjs from review/selection.json. Plain captions, no design. After approval, copy these shots (with any framing fixes) into ce-plan.json.",
  title: sel.title ?? NAME,
  fps: FPS,
  clips: Object.fromEntries(shots.map(s => [s.id, `assets/footage/${s.id}.mov`])),
  transcripts: Object.fromEntries(shots.map(s => [s.id, `assets/footage/${s.id}.words.json`])),
  brand: { wordmark: sel.brand?.wordmark ?? "" },
  palette: { ink: sel.palette?.ink ?? sel.mask?.ink ?? "#0e2a30", cream: sel.palette?.cream ?? "#f2f1e5", gold: sel.palette?.gold ?? "#e4c37d" },
  grade: sel.grade ?? "clean",
  openHit: false,
  endHold: 0.6,
  shots: [],
};
// A speaker who walks inside one keep: "split": [{ "at": "Malapitan", "x": 0.57, "scale": 1.85 }] starts a
// new shot (a reframe cut) 0.17 s before that word, in the pause before it ("at" may be clip seconds).
for (const s of shots) {
  const k = sel.keeps.find(x => x.id === s.id) ?? {};
  const words = JSON.parse(readFileSync(join(P, `assets/footage/${s.id}.words.json`), "utf8")).words ?? [];
  const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  let a = s.in, from = 0;
  const first = { scale: k.scale, follow: k.follow, x: k.x, seedX: k.seedX };
  const parts = [];
  for (const sp of k.split ?? []) {
    let t = typeof sp.at === "number" ? sp.at : null;
    if (t == null) {
      const i = words.findIndex((w, n) => n >= from && w.start > a + 0.3 && norm(w.text) === norm(sp.at));
      if (i < 0) { console.error(`${s.id}: split word "${sp.at}" not found in the clip's words.`); process.exit(1); }
      t = Math.max(words[i].start - (sp.lead ?? 0.17), (words[i - 1]?.end ?? a) + 0.1);
      if (words[i].start - (words[i - 1]?.end ?? a) < 0.25) console.warn(`${s.id}: the pause before "${sp.at}" is short for a reframe cut.`);
      from = i + 1;
    }
    t = Math.round(t * FPS) / FPS;
    parts.push({ a, b: t, ...(parts.length ? {} : first) });
    a = t;
    parts[parts.length - 1].next = sp;
  }
  parts.push({ a, b: s.out, ...(parts.length ? {} : first) });
  parts.forEach((p, n) => {
    const o = n ? parts[n - 1].next : p, i = plan.shots.length;
    plan.shots.push({ clip: s.id, in: +p.a.toFixed(3), out: +p.b.toFixed(3), scale: o.scale ?? SCALES[i % SCALES.length], ...(o.follow === false ? { follow: false } : {}), ...(o.x != null ? { x: o.x } : {}), ...(o.seedX != null ? { seedX: o.seedX } : {}) });
  });
}
writeFileSync(join(P, "ce-plan.review.json"), JSON.stringify(plan, null, 1) + "\n");
step("build the review film", "node", [join(HERE, "build-church.mjs"), P, "--plan", "ce-plan.review.json"]);
console.log("(A review cut has no bed, so the \"no bed\" warning is expected. Read any framing warning in the review render.)");

// The reel's own times, shot by shot (each shot is a whole number of frames).
let f = 0;
const rows = shots.map(s => {
  const k = sel.keeps.find(x => x.id === s.id) ?? {};
  const n = Math.round((s.out - s.in) * FPS), a = f / FPS; f += n;
  const words = JSON.parse(readFileSync(join(P, `assets/footage/${s.id}.words.json`), "utf8")).words ?? [];
  const said = words.filter(w => (w.start + w.end) / 2 >= s.in && (w.start + w.end) / 2 < s.out).map(w => w.text).join(" ");
  return { id: s.id, role: k.role ?? "", why: k.why ?? "", a, b: f / FPS, src: k.sourceStart ?? null, srcEnd: k.sourceEnd ?? null, said };
});
const D = f / FPS + plan.endHold;
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const hms = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const label = r => ({ hook: "Hook", context: "Context", tension: "Stakes", stakes: "Stakes", thesis: "Thesis", payoff: "Payoff", close: "Close" })[r]
  ?? (/^point-?(\d+)$/.test(r) ? `Point ${r.match(/(\d+)$/)[1]}` : r ? r[0].toUpperCase() + r.slice(1) : "Clip");

let render = null;
if (!args.includes("--no-render")) {
  let v = 1;
  const file = n => `renders/${NAME}-review${n > 1 ? `-v${n}` : ""}.mp4`;
  while (existsSync(join(P, file(v)))) v++;
  render = file(v);
  step(`render ${render}`, "npx", ["hyperframes", "render", "--quality", "standard", "--output", render], { cwd: P, env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" } });
}

// CUT-REVIEW.md: the arc, the clips, the alternates, and how to swap.
const groups = [];
for (const r of rows) { const g = groups.at(-1); if (g && g.role === r.role) { g.b = r.b; g.rows.push(r); } else groups.push({ role: r.role, a: r.a, b: r.b, rows: [r] }); }
const flags = rows.filter(r => r.said && !/[.?!…]["”’)]*$/.test(r.said)).map(r => r.id);
const md = [
  `# Review cut: "${plan.title}" (${D.toFixed(1)} s, 1080x1920)`, "",
  `**Review file:** ${render ? `\`${render}\`` : "(not rendered: --no-render)"}. This is a cut with plain subtitles only. There are no`,
  "statements, glimpses, music or sound effects yet; the framing is a first pass.", "",
  sel.sourceNote ? `Source: ${sel.sourceNote}` : `Source: \`${sel.source}\`.`, "",
  "## The arc", "",
  ...groups.map((g, i) => `${i + 1}. **${label(g.role)} (${mmss(g.a)}-${mmss(g.b)}).** ${sel.arc?.[g.role] ?? g.rows.map(r => r.why).filter(Boolean).join(" ")}`), "",
  "## Clip list", "",
  "| Clip | Reel time | Source time | Role | Words |", "|---|---|---|---|---|",
  ...rows.map(r => `| ${r.id} | ${mmss(r.a)}-${mmss(r.b)} | ${r.src != null ? `${hms(r.src)}-${hms(r.srcEnd)}` : ""} | ${r.role} | ${r.said.replace(/\|/g, "\\|")} |`), "",
  flags.length ? `**Check:** ${flags.join(", ")} ${flags.length > 1 ? "do" : "does"} not end on a sentence end. Make sure each one still says what the speaker meant.` :
    "Every clip ends on a sentence end, in the speaker's own order. No words were rearranged inside a sentence.", "",
  ...(sel.alternates?.length ? ["## Strong alternates if you want to swap a clip", "", "| Source time | Line | Could replace |", "|---|---|---|",
    ...sel.alternates.map(a => `| ${typeof a.at === "number" ? hms(a.at) : a.at} | ${a.line} | ${a.could ?? ""} |`), ""] : []),
  "## To change a clip", "",
  "Edit `review/selection.json` (a keep's `say` and `near`, its `tail` for a longer pause, or `fixStart`/`fixEnd`),",
  `then run \`node ${relative(KIT, join(HERE, "review-cut.mjs"))} ${relative(KIT, P)}\` from the kit root. Changed clips are cut again; the`,
  "others are reused.", "",
];
writeFileSync(join(P, "CUT-REVIEW.md"), md.join("\n"));
console.log(`\nReview cut ${D.toFixed(1)} s, ${rows.length} clips -> ${render ?? "(no render)"}, CUT-REVIEW.md, ce-plan.review.json.`);
if (flags.length) console.warn(`Check ${flags.join(", ")}: no sentence end.`);
console.log("Send the review file and CUT-REVIEW.md, and wait for approval before the edit.");
