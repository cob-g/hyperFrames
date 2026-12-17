#!/usr/bin/env node
// Build the box-flash caption layer (church-text-effect, --subcomp) from the film's word times and
// keep every caption clear of the picture's cuts and paper glimpses.
//
// - Sets church-text.plan.json "duration" and "transcript" to the film's (ce/words.json).
// - Clears exits it set before (outFor: "cut"), builds the layer, then moves the exit of any caption
//   still on screen when its shot ends (a cut, or a glimpse's edge, after its last word) to two frames
//   before that edge. So no exit flash lands on, or carries over, the next picture, and no caption sits
//   on a paper scene. Then builds the layer again.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/sync-captions.mjs <project>
// Run it after a church build has written ce/words.json and ce/cues.json (build-all.mjs does this).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const P = resolve(process.argv[2] ?? "");
if (!process.argv[2]) { console.log("Usage: node sync-captions.mjs <project>"); process.exit(1); }
const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CT = [join(SKILL, "..", "church-text-effect"), join(SKILL, "../../../.claude/skills/church-text-effect"), join(SKILL, "../../../.agents/skills/church-text-effect")]
  .map(p => join(p, "scripts", "build-church-text.mjs")).find(p => existsSync(p));
if (!CT) { console.error("church-text-effect is not installed beside this skill."); process.exit(1); }
const read = f => JSON.parse(readFileSync(join(P, f), "utf8"));
const write = (f, j) => writeFileSync(join(P, f), JSON.stringify(j, null, 2) + "\n");
const build = () => {
  const r = spawnSync("node", [CT, P, "--subcomp"], { encoding: "utf8" });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
  return (r.stdout + r.stderr).split("\n").filter(l => /^\s+!/.test(l)).map(l => l.trim());
};

const words = read("ce/words.json"), ce = read("ce/cues.json"), FPS = ce.fps;
// A glimpse replaces the picture like a cut does: its edges count as cuts here.
const edges = [...new Set([...ce.cuts, ...(ce.glimpses ?? []).flatMap(g => [g.startF, g.endF])])].sort((a, b) => a - b);
const ct = read("church-text.plan.json");
ct.duration = words.duration;
ct.transcript = ct.transcript ?? "ce/words.json";
for (const p of ct.phrases) if (p.outFor === "cut") { delete p.out; delete p.outFor; }
write("church-text.plan.json", ct);
build();

let cues = read("church-text/cues.json"), moved = 0;
cues.phrases.forEach((p, i) => {
  const lastReveal = Math.max(...p.words.map(w => w.reveal));
  const c = edges.find(e => e > lastReveal && e < p.kill);
  if (c == null) return;
  ct.phrases[i].out = +((c - 2) / FPS).toFixed(4);
  ct.phrases[i].outFor = "cut";
  moved++;
});
write("church-text.plan.json", ct);
const warnings = build();
cues = read("church-text/cues.json");
const across = cues.phrases.filter(p => edges.some(e => e > Math.max(...p.words.map(w => w.reveal)) && e < p.kill)).map(p => p.id);
const lines = ct.phrases.filter(p => !p.stack && p.text.split("/").length > 2).map(p => p.text);
console.log(`captions: ${cues.phrases.length} phrases, ${moved} exit(s) moved before a cut or glimpse; still across an edge: ${across.length ? across.join(" ") : "none"}`);
if (lines.length) console.log(`  over two lines (split them; only statements with "stack" may take three): ${lines.join(" | ")}`);
for (const w of warnings) console.log(`  caption ${w}`);
