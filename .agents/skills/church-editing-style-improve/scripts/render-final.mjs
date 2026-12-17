#!/usr/bin/env node
// Render a draft, or the final the way the Beyond Ordinary reel was delivered:
//   - the footage with motion blur: rendered at 120 fps, then every 4 frames averaged into one at 30 fps
//     (tmix), so camera follows, zoom gestures and caption hero flights blur like a real shutter;
//   - the paper glimpses from a plain 30 fps render, spliced in frame-exact. Averaged, their 12 fps
//     stop-motion would blend between steps; spliced, they keep the crisp step look.
//
// Usage: node .claude/skills/church-editing-style-improve/scripts/render-final.mjs <project> [--name <slug>] [--draft] [--no-blur]
//   --draft     one draft-quality render: renders/<name>-draft.mp4 (for snapshots, tiles, and the audits)
//   --no-blur   final without motion blur: just the high-quality 30 fps render
// Writes renders/<name>-final.mp4 and moves the intermediates to renders/archive/. A final takes about
// 10 minutes for a 60 s reel (two high renders); run it in the background.
import { readFileSync, existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
if (!args[0]) { console.log("Usage: node render-final.mjs <project> [--name <slug>] [--draft] [--no-blur]"); process.exit(1); }
const P = resolve(args[0]);
const opt = k => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : null; };
const name = opt("--name") ?? basename(P);
const R = join(P, "renders"), A = join(R, "archive");
mkdirSync(A, { recursive: true });
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1" };
const hf = (argv, what) => {
  console.log(`== ${what}`);
  const r = spawnSync("npx", ["hyperframes", "render", ...argv], { cwd: P, env, stdio: "inherit" });
  if (r.status !== 0) { console.error(`${what} failed.`); process.exit(1); }
};
const ff = (argv, what) => {
  console.log(`== ${what}`);
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...argv], { cwd: P, encoding: "utf8" });
  if (r.status !== 0) { console.error(`${what} failed:\n${r.stderr}`); process.exit(1); }
};

if (args.includes("--draft")) {
  hf(["--quality", "draft", "--output", `renders/${name}-draft.mp4`], "draft render");
  console.log(`renders/${name}-draft.mp4`);
  process.exit(0);
}
const crisp = `renders/${name}-30fps.mp4`, final = `renders/${name}-final.mp4`;
hf(["--quality", "high", "--output", crisp], "high render, 30 fps");
if (args.includes("--no-blur")) { renameSync(join(P, crisp), join(P, final)); console.log(final); process.exit(0); }
const fast = `renders/${name}-120fps.mp4`, blur = `renders/${name}-blur.mp4`;
hf(["--quality", "high", "--fps", "120", "--output", fast], "high render, 120 fps (for motion blur)");
ff(["-i", fast, "-vf", "tmix=frames=4,select='eq(mod(n\\,4)\\,3)',setpts=N/30/TB", "-r", "30", "-c:v", "libx264", "-crf", "12", "-preset", "slow", "-pix_fmt", "yuv420p", "-an", blur], "average 120 fps down to 30");
const cues = JSON.parse(readFileSync(join(P, "ce/cues.json"), "utf8"));
const ranges = (cues.glimpses ?? []).map(g => `between(n,${g.startF},${g.endF - 1})`);
if (ranges.length) {
  ff(["-i", blur, "-i", crisp, "-filter_complex", `[0:v][1:v]overlay=0:0:enable='${ranges.join("+")}'[v]`, "-map", "[v]", "-map", "1:a",
    "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", final], "splice the crisp glimpses into the blurred footage");
} else {
  ff(["-i", blur, "-i", crisp, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", final], "blurred footage with the mix");
}
for (const f of [fast, blur, crisp]) if (existsSync(join(P, f))) renameSync(join(P, f), join(A, basename(f)));
for (const d of spawnSync("ls", ["-a", R], { encoding: "utf8" }).stdout.split("\n").filter(n => /^(\.?.*hf-transaction|work-)/.test(n))) rmSync(join(R, d), { recursive: true, force: true });
console.log(`\n${final}  (intermediates in renders/archive/). Verify it: node .../verify.mjs ${basename(P)} ${final}`);
