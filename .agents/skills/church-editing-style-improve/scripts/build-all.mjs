#!/usr/bin/env node
// One command for the whole build of a church-editing-style-improve film:
//   1. the film (build-church.mjs): shots, camera, floor, tags, statements' dim/hit/rule, glimpses, and
//      ce/words.json, the film's word times checked against the voice;
//   2. the box-flash caption layer (sync-captions.mjs): built from those words, every caption cleared
//      off the cuts and glimpses;
//   3. the film again, now that sounds cued to the caption layer (hero flights, the card word) resolve.
// A plan with the kit's own gold-word captions (no church-text layer) builds in one pass.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/build-all.mjs <project> [--probe]
import { readFileSync, existsSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args[0]) { console.log("Usage: node build-all.mjs <project> [--probe]"); process.exit(1); }
const P = resolve(args[0]), HERE = dirname(fileURLToPath(import.meta.url));
const step = (what, script, extra = []) => {
  console.log(`\n== ${what}`);
  const r = spawnSync("node", [join(HERE, script), P, ...extra], { stdio: "inherit" });
  if (r.status !== 0) { console.error(`${what} failed.`); process.exit(r.status ?? 1); }
};
if (args.includes("--probe")) { step("probe (reframing sheets in ce/probe/)", "build-church.mjs", ["--probe"]); process.exit(0); }
const plan = JSON.parse(readFileSync(join(P, "ce-plan.json"), "utf8"));
const layered = plan.captions === false && existsSync(join(P, "church-text.plan.json"));
step("film, first pass", "build-church.mjs");
if (layered) {
  step("box-flash captions", "sync-captions.mjs");
  step("film, second pass (caption-cued sounds)", "build-church.mjs");
}
const rel = relative(process.cwd(), P) || ".";
console.log(`\nBuilt. Next, from the kit root:
  cd ${rel} && HYPERFRAMES_NO_TELEMETRY=1 npx hyperframes lint
  node ${relative(process.cwd(), join(HERE, "render-final.mjs"))} ${rel} --draft
  node ${relative(process.cwd(), join(HERE, "verify.mjs"))} ${rel} renders/<name>-draft.mp4`);
