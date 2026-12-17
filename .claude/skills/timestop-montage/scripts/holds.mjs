// "Fire hold" overlays for time-stops: the world drains to monochrome and only the spell
// keeps its colour (ffmpeg colorhold). One clip per freeze that precedes its impact (plus
// whole clips marked "hold": true, e.g. a frozen flash-forward teaser),
// from 0.4 s before the freeze to 0.4 s after the impact, cut from the joined plates so it
// lines up frame for frame. index.html fades each one in at the freeze and out on impact.
// usage (from the project folder): node tools/holds.mjs [--color 0xff7a1a]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'edit-plan.json'), 'utf8'));
const color = process.argv.includes('--color') ? process.argv[process.argv.indexOf('--color') + 1] : '0xff7a1a';

const holds = {};
let n = 0;
for (const c of plan.clips) {
  if (c.hold) { holds[`hold${++n}`] = { clip: c.id, start: c.start, dur: +(c.end - c.start).toFixed(3), freeze: c.freeze || [c.start, c.end], impact: null }; continue; }
  if (!c.freeze) continue;
  const imp = c.impacts.filter((i) => i.s >= 1 && i.t >= c.freeze[0]).map((i) => i.t)[0];
  if (imp === undefined) continue;
  const a = +(c.freeze[0] - 0.4).toFixed(3), b = +(imp + 0.4).toFixed(3);
  holds[`hold${++n}`] = { clip: c.id, start: a, dur: +(b - a).toFixed(3), freeze: c.freeze, impact: imp };
}
for (const [id, h] of Object.entries(holds)) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(h.start), '-i', path.join(ROOT, 'assets/clips/gameplay.mp4'),
    '-frames:v', String(Math.round(h.dur * plan.fps)), '-vf', `colorhold=color=${color}:similarity=0.2:blend=0.08,eq=contrast=1.12:brightness=-0.03`,
    '-c:v', 'libx264', '-crf', '13', '-preset', 'medium', '-r', String(plan.fps), '-g', '30', '-bf', '0', '-an', path.join(ROOT, `assets/clips/${id}.mp4`)], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(1);
  console.log(`${id}.mp4  ${h.clip}  ${h.start}s +${h.dur}s  (freeze ${h.freeze.join('-')}, impact ${h.impact ?? 'none'})`);
}
fs.writeFileSync(path.join(ROOT, 'analysis/holds.json'), JSON.stringify(holds, null, 1));
