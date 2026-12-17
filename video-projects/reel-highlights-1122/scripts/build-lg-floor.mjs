#!/usr/bin/env node
// Generates compositions/lg-floor.html: Option 3 — Dynamic Rising Champagne-Rim Deep Liquid Glass Floor.
// Adapted from reel-highlights-1115 for reel-highlights-1122 (#1c2024 Charcoal-Slate ink + #e4c37d champagne rim).
// Reads church-text/cues.json and ce/cues.json and builds a strictly monotonic, seek-deterministic
// paused GSAP timeline that smoothly glides the glass top up/down to hug 1-line captions, 2-line
// captions, hero fly-ins, pauses, and 3-line Statements, while hiding cleanly during paper glimpses.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const P = resolve(process.argv[2] || ".");
const ct = JSON.parse(readFileSync(join(P, "church-text/cues.json"), "utf8"));
const ce = JSON.parse(readFileSync(join(P, "ce/cues.json"), "utf8"));

const FPS = ce.fps || 30;
const D = +(ce.frames / FPS).toFixed(6);
const W = ce.width || 1080;
const H = ce.height || 1920;

// Anchor top of #lg-floor-sheet at BASE_TOP=990px; all positions use GPU translateY (y = targetTop - BASE_TOP).
const BASE_TOP = 990;
const toY = topPx => Math.round(topPx - BASE_TOP);

// Target crest heights tuned to reel-highlights-1122's exact phrase y0 bands:
//   Statement 2 (y0=1055): 1004px (~51px glowing champagne clearance above PAGAMIT)
//   Statement 1 (y0=1090): 1036px (~54px glowing champagne clearance above AT WALA PONG MISSION)
//   Hero fly-in word:      1184px
//   2-line caption (1261): 1196px (~65px clearance, cleanly below mic/hands)
//   1-line caption (1302): 1254px (~48px clearance, sits low)
//   Long pause (>0.75s):   1344px (rests gracefully down toward north.cal)
const Y_STMT1 = toY(1036);
const Y_STMT2 = toY(1004);
const Y_HERO  = toY(1184);
const Y_TWO   = toY(1196);
const Y_ONE   = toY(1254);
const Y_REST  = toY(1344);

const glimpses = (ce.glimpses || []).map(g => ({
  id: g.id,
  start: g.startF / FPS,
  end: g.endF / FPS,
}));
const inGlimpse = t => glimpses.some(g => t >= g.start - 0.02 && t < g.end - 0.01);

// Build desired active intervals from phrases + ct heroes
const events = [];
for (const ph of ct.phrases) {
  const t0 = ph.firstBox / FPS;
  const t1 = ph.exitAt / FPS;
  let y;
  if (ph.band.y0 <= 1120) {
    y = ph.band.y0 < 1070 ? Y_STMT2 : Y_STMT1;
  } else if (ph.band.y0 >= 1290) {
    y = Y_ONE;
  } else {
    y = Y_TWO;
  }
  events.push({ kind: ph.band.y0 <= 1120 ? "stmt" : "phrase", start: t0, end: t1, y, label: ph.id });
}
for (const h of ct.heroes || []) {
  events.push({ kind: "hero", start: h.from / FPS, end: h.to / FPS, y: Y_HERO, label: h.id });
}
events.sort((a, b) => a.start - b.start);

// Build timeline state transitions (time, targetY, dur, ease)
const moves = [];
// Initial y matches first phrase so frame 0 opens already settled cleanly (no jitter on frame 1)
const initY = events.length ? events[0].y : Y_TWO;

for (let i = 0; i < events.length; i++) {
  const ev = events[i];
  const lead = ev.kind === "stmt" ? 0.08 : 0.10;
  const tMove = Math.max(0, ev.start - lead);
  const dur = ev.kind === "stmt" ? 0.46 : 0.36;
  const ease = ev.kind === "stmt" ? "power2.out" : "power3.out";
  if (!inGlimpse(tMove)) {
    moves.push({ t: +tMove.toFixed(4), y: ev.y, dur, ease, why: ev.label });
  }
  // Check if there is a long pause after this event before the next event (and not entering a glimpse)
  const next = events[i + 1];
  const nextStart = next ? next.start : D;
  const gap = nextStart - ev.end;
  const hitsGlimpse = glimpses.some(g => g.start >= ev.end - 0.05 && g.start <= nextStart + 0.05);
  if (gap >= 0.75 && !hitsGlimpse && ev.kind !== "stmt" && ev.end + 0.25 < D - 1.2) {
    moves.push({ t: +(ev.end + 0.14).toFixed(4), y: Y_REST, dur: 0.48, ease: "power2.inOut", why: `rest-after-${ev.label}` });
  }
}

// Sort, deduplicate redundant same-y moves, and clamp durations so no two tweens ever overlap
moves.sort((a, b) => a.t - b.t);
const cleanMoves = [];
let curY = initY;
for (const m of moves) {
  if (m.y === curY) continue;
  if (cleanMoves.length && m.t - cleanMoves[cleanMoves.length - 1].t < 0.08) {
    cleanMoves[cleanMoves.length - 1].y = m.y;
    curY = m.y;
    continue;
  }
  cleanMoves.push({ ...m, fromY: curY });
  curY = m.y;
}

// Clamp durations against next move or next glimpse start
for (let i = 0; i < cleanMoves.length; i++) {
  const m = cleanMoves[i];
  let limit = D - 0.05;
  if (i + 1 < cleanMoves.length) limit = Math.min(limit, cleanMoves[i + 1].t - 0.02);
  for (const g of glimpses) {
    if (g.start > m.t) limit = Math.min(limit, g.start - 0.02);
  }
  m.dur = +Math.max(0.16, Math.min(m.dur, limit - m.t)).toFixed(4);
}

// Determine what y the glass should start at when exiting each glimpse
const glimpseActions = glimpses.map(g => {
  const afterEv = events.find(e => e.start >= g.end - 0.05);
  const yAfter = afterEv ? afterEv.y : Y_TWO;
  return { id: g.id, hideAt: +(g.start - 0.0005).toFixed(6), showAt: +(g.end - 0.0005).toFixed(6), yAfter };
});

// Build GSAP statements (strictly fromTo + set for 100% deterministic random-access seeking across workers!)
const lines = [];
lines.push(`gsap.set("#lg-floor-sheet", { y: ${initY}, visibility: "visible" });`);

const ops = [];
for (const m of cleanMoves) ops.push({ t: m.t, type: "move", m });
for (const g of glimpseActions) {
  ops.push({ t: g.hideAt, type: "hide", g });
  ops.push({ t: g.showAt, type: "show", g });
}
ops.sort((a, b) => a.t - b.t);

let trackedY = initY;
for (const op of ops) {
  if (op.type === "hide") {
    lines.push(`tl.set("#lg-floor-sheet", { visibility: "hidden" }, ${op.t});`);
  } else if (op.type === "show") {
    trackedY = op.g.yAfter;
    lines.push(`tl.set("#lg-floor-sheet", { y: ${trackedY}, visibility: "visible" }, ${op.t});`);
  } else {
    const m = op.m;
    if (m.y === trackedY) continue;
    lines.push(`tl.fromTo("#lg-floor-sheet", { y: ${trackedY} }, { y: ${m.y}, duration: ${m.dur}, ease: "${m.ease}", immediateRender: false }, ${m.t});`);
    trackedY = m.y;
  }
}
lines.push(`tl.set({}, {}, ${D});`);

const html = `<!-- generated by scripts/build-lg-floor.mjs; Option 3 Dynamic Rising Champagne-Rim Liquid Glass Floor -->
<template id="lg-floor-template">
<div data-composition-id="lg-floor" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none">
<style>
.lg-floor-sheet {
  position: absolute;
  left: -24px;
  right: -24px;
  top: ${BASE_TOP}px;
  height: 1120px;
  border-radius: 50% 50% 0 0 / 34px 34px 0 0;
  background:
    radial-gradient(ellipse 74% 22% at 50% 0%, rgba(252, 232, 184, 0.34) 0%, rgba(228, 195, 125, 0.14) 36%, rgba(128, 18, 26, 0) 76%),
    radial-gradient(ellipse 92% 46% at 50% 18%, rgba(142, 20, 28, 0.42) 0%, rgba(78, 12, 18, 0.24) 55%, rgba(33, 13, 17, 0) 100%),
    linear-gradient(180deg, rgba(108, 18, 24, 0.44) 0%, rgba(62, 14, 19, 0.72) 22%, rgba(40, 12, 16, 0.90) 48%, rgba(33, 13, 17, 0.97) 72%, #210d11 84%);
  backdrop-filter: blur(26px) saturate(195%) contrast(1.08) brightness(0.86);
  -webkit-backdrop-filter: blur(26px) saturate(195%) contrast(1.08) brightness(0.86);
  box-shadow:
    0 -22px 54px rgba(24, 4, 8, 0.38),
    inset 0 3px 2px rgba(255, 244, 214, 0.90),
    inset 0 18px 40px rgba(228, 195, 125, 0.20),
    inset 0 46px 90px rgba(176, 30, 38, 0.16);
  border-top: 2px solid rgba(246, 224, 174, 0.68);
  will-change: transform;
}
.lg-floor-sheet::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 46px;
  border-radius: 50% 50% 0 0 / 34px 34px 0 0;
  backdrop-filter: blur(5px) saturate(245%) brightness(1.24);
  -webkit-backdrop-filter: blur(5px) saturate(245%) brightness(1.24);
  -webkit-mask-image: linear-gradient(180deg, black 0%, rgba(0, 0, 0, 0.80) 45%, transparent 100%);
  mask-image: linear-gradient(180deg, black 0%, rgba(0, 0, 0, 0.80) 45%, transparent 100%);
  border-top: 2px solid rgba(255, 246, 225, 0.85);
}
</style>
<div id="lg-floor-sheet" class="lg-floor-sheet"></div>
<script>
(function () {
  var tl = gsap.timeline({ paused: true });
  ${lines.join("\n  ")}
  window.__timelines = window.__timelines || {};
  window.__timelines["lg-floor"] = tl;
})();
</script>
</div>
</template>
`;

writeFileSync(join(P, "compositions/lg-floor.html"), html);
console.log(`Wrote compositions/lg-floor.html (${cleanMoves.length} dynamic glides, ${glimpseActions.length} glimpse hides, duration ${D}s)`);
for (const m of cleanMoves) console.log(`  t=${m.t.toFixed(2)}s  top=${BASE_TOP + m.fromY} -> ${BASE_TOP + m.y}px (${m.dur}s, ${m.why})`);
