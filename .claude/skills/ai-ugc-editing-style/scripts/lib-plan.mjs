// Shared plan loader for ai-ugc-editing-style: validation + frame-exact timing.
// Every other script imports this, so the picture, the song, the mix and QA share one clock.
import fs from "node:fs";
import path from "node:path";

export const IN_TYPES = ["open", "flash", "whip", "punch", "vwhip", "resume", "cut"];

export function loadPlan(projectDir, planFile = "ugc-plan.json") {
  const p = path.resolve(projectDir, planFile);
  if (!fs.existsSync(p)) throw new Error(`plan not found: ${p}`);
  const plan = JSON.parse(fs.readFileSync(p, "utf8"));
  return resolvePlan(plan, projectDir);
}

// seconds helpers. Starts are FLOORED to the microsecond so a frame's own time is never earlier
// than its clip's start (rounding up left a black frame and one-frame trim shifts in the original edit).
export const usFloor = (frames, fps) => Math.floor((frames * 1e6) / fps);
export const fmt = (us) => (us / 1e6).toFixed(6).replace(/\.?0+$/, "") || "0";
export const round6 = (s) => Number(s.toFixed(6)).toString();

export function resolvePlan(plan, projectDir = ".") {
  const errors = [];
  const fps = plan.fps ?? 24;
  const B = plan.beatFrames ?? 14;
  const BAR = B * 4;
  if (!plan.clips || !Object.keys(plan.clips).length) errors.push("plan.clips is empty");
  if (!Array.isArray(plan.segments) || !plan.segments.length) errors.push("plan.segments is empty");

  let f = 0;
  let whipCount = 0;
  const segs = (plan.segments || []).map((s, i) => {
    const seg = { ...s, index: i, start: f, end: f + s.len };
    if (!plan.clips?.[s.clip]) errors.push(`${s.id}: unknown clip "${s.clip}"`);
    if (!IN_TYPES.includes(s.in)) errors.push(`${s.id}: "in" must be one of ${IN_TYPES.join(", ")}`);
    if (!Number.isInteger(s.src) || !Number.isInteger(s.len) || s.len <= 0) errors.push(`${s.id}: src/len must be positive integer frames`);
    if (i === 0 && s.in !== "open" && s.in !== "cut") errors.push(`${s.id}: the first segment must be "open" or "cut"`);
    if (s.in === "resume" && !(plan.segments[i - 1] || {}).freeze) errors.push(`${s.id}: "resume" must follow a freeze segment`);
    if (s.freeze && s.in !== "flash") errors.push(`${s.id}: a freeze is entered with "flash" (the photo)`);
    if ((s.in === "flash" || s.in === "punch" || s.in === "whip" || s.in === "vwhip") && seg.start % B !== 0)
      errors.push(`${s.id}: "${s.in}" must land on a beat (start frame ${seg.start} is not a multiple of ${B})`);
    if (s.in === "whip") seg.whipDir = whipCount++ % 2 === 0 ? 1 : -1;
    f += s.len;
    return seg;
  });
  const end = f;

  // flash rule (media-use "Social Flash"): max two flashes, never two within one second
  const flashes = segs.filter((s) => s.in === "flash");
  if (flashes.length > 2) errors.push(`at most 2 flashes (drop + photo freeze); found ${flashes.length}`);
  for (let i = 1; i < flashes.length; i++) if (flashes[i].start - flashes[i - 1].start < fps) errors.push("two flashes within one second");
  const dropSeg = flashes.find((s) => !s.freeze);
  if (dropSeg && dropSeg.start % BAR !== 0) errors.push(`the drop flash (${dropSeg.id}) must land on a bar downbeat (multiple of ${BAR} frames)`);
  const freezeSeg = segs.find((s) => s.freeze);
  const vwhipSeg = segs.find((s) => s.in === "vwhip");
  if (vwhipSeg) {
    const prev = segs[vwhipSeg.index - 1];
    if (!prev) errors.push("vwhip cannot be the first segment");
  }

  const byId = Object.fromEntries(segs.map((s) => [s.id, s]));
  if (plan.caption && plan.caption.until && !byId[plan.caption.until]) errors.push(`caption.until: unknown segment ${plan.caption.until}`);
  if (plan.fitCheck && !byId[plan.fitCheck.segment]) errors.push(`fitCheck.segment: unknown segment ${plan.fitCheck.segment}`);
  if (plan.fitCheck) {
    const fs_ = byId[plan.fitCheck.segment];
    const n = (plan.fitCheck.items || []).length;
    if (n < 2 || n > 5) errors.push("fitCheck.items: use 2-5 items");
    if (fs_ && (n + 1) * B > fs_.len) errors.push(`fitCheck: ${n} items need ${(n + 1) * B} frames; segment ${fs_.id} has ${fs_.len}`);
  }
  if (plan.likes && !(byId[plan.likes.segment] || {}).freeze) errors.push("likes.segment must be the freeze segment");
  if (plan.prompt && !byId[plan.prompt.from]) errors.push(`prompt.from: unknown segment ${plan.prompt.from}`);
  if (errors.length) {
    const e = new Error("plan errors:\n  - " + errors.join("\n  - "));
    e.errors = errors;
    throw e;
  }

  const sec = (frames) => frames / fps;
  return {
    plan, projectDir, fps, B, BAR, segs, byId, end,
    endSec: sec(end),
    endUs: usFloor(end, fps),
    sec,
    dropSeg, freezeSeg, vwhipSeg,
    events: {
      drop: dropSeg ? dropSeg.start : null,
      whips: segs.filter((s) => s.in === "whip").map((s) => ({ frame: s.start, dir: s.whipDir })),
      vwhip: vwhipSeg ? vwhipSeg.start : null,
      freeze: freezeSeg ? { from: freezeSeg.start, to: freezeSeg.end } : null,
      pills: plan.fitCheck ? plan.fitCheck.items.map((_, i) => byId[plan.fitCheck.segment].start + B * (i + 1)) : [],
      heart: plan.likes && freezeSeg ? freezeSeg.start + 1 : null,
      halfTime: plan.fitCheck ? byId[plan.fitCheck.segment].start : null,
    },
  };
}
