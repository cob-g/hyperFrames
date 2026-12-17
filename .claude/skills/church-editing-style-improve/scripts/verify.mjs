#!/usr/bin/env node
// Every measurable gate for a church-editing-style-improve film in one run:
//   hyperframes lint, the kit preflight, this skill's church-audit, church-text-effect's ct-audit with the
//   voice check (when the film has the box-flash caption layer), and white-minimal-reel's motion audit
//   (when it has glimpses). Prints each tool's findings and a one-line verdict.
// Measurement only: it cannot judge taste. Still watch and listen at full speed and record VERIFY.md.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/verify.mjs <project> <render.mp4>
import { existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const [pArg, rArg] = process.argv.slice(2);
if (!pArg || !rArg) { console.log("Usage: node verify.mjs <project> <render.mp4>"); process.exit(1); }
const P = resolve(pArg), HERE = dirname(fileURLToPath(import.meta.url)), SKILL = resolve(HERE, ".."), KIT = resolve(SKILL, "../../..");
const sibling = (skill, script) => [join(SKILL, "..", skill), join(KIT, ".claude/skills", skill), join(KIT, ".agents/skills", skill)]
  .map(p => join(p, "scripts", script)).find(p => existsSync(p));
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" };
let fails = 0;
const run = (title, cmd, argv, failWhen) => {
  const r = spawnSync(cmd, argv, { cwd: P, env, encoding: "utf8", maxBuffer: 1 << 28 });
  const out = ((r.stdout || "") + (r.stderr || "")).replace(/\x1b\[[0-9;]*m/g, "").trim();
  const bad = failWhen(out, r.status);
  if (bad) fails++;
  console.log(`\n== ${title}: ${bad ? "FAIL" : "ok"}`);
  console.log(out.split("\n").filter(l => /FAIL|WARN|error|warn|ok |PASS|scene|footage|matches|checks passed|voice sync|verified/i.test(l)).slice(0, 40).join("\n"));
};
run("hyperframes lint", "npx", ["hyperframes", "lint"], o => !/0 errors/.test(o));
run("kit preflight", "node", [join(KIT, "scripts/preflight.mjs"), "."], o => !/all preflight checks passed/i.test(o));
run("church audit", "node", [join(HERE, "church-audit.mjs"), ".", rArg], o => /\bFAIL\b/.test(o.replace(/0 FAIL/g, "")));
const ct = sibling("church-text-effect", "ct-audit.mjs");
if (existsSync(join(P, "church-text/cues.json")) && ct)
  run("caption audit (box flash + voice sync)", "node", [ct, ".", rArg, "--voice", "ce/audio/voice.wav"], o => /\bFAIL\b/.test(o) || /WARN\s+voice sync/.test(o));
const ma = sibling("white-minimal-reel", "motion-audit.mjs");
if (existsSync(join(P, "ce/glimpse-scenes.json")) && ma)
  run("glimpse motion audit", "node", [ma, ".", rArg, "--plan", "ce/glimpse-scenes.json"], o => !/matches the style/i.test(o));
console.log(`\n${fails ? `${fails} gate(s) failed.` : "All measurable gates pass."} Known, expected notes:`);
console.log(`- "near-black frames" at the end: the nine-frame fade and the black hold.
- On a light floor (palette.ink light), the church audit warns on caption ground and on dims that brighten: by design.
- Then watch it at full speed with sound, and write VERIFY.md (what was and was not watched and heard).`);
process.exitCode = fails ? 1 : 0;
