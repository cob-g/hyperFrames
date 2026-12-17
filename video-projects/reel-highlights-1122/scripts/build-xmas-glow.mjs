#!/usr/bin/env node
// Generates compositions/xmas-glow.html: subtle "Glimpse of Christmas" golden fairy-light bokeh,
// drifting warm starlight motes in the lower crimson glass, and a tracked "CHRISTMAS 2026" closer tag
// matching the HPCI north.cal Christmas 2026 identity. Strictly finite, seek-deterministic paused GSAP timeline.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const P = resolve(process.argv[2] || ".");
const ce = JSON.parse(readFileSync(join(P, "ce/cues.json"), "utf8"));

const FPS = ce.fps || 30;
const D = +(ce.frames / FPS).toFixed(6);
const W = ce.width || 1080;
const H = ce.height || 1920;

const glimpses = (ce.glimpses || []).map(g => ({
  id: g.id,
  start: g.startF / FPS,
  end: g.endF / FPS,
}));
const fadeStart = ce.fade ? ce.fade.from / FPS : D - 0.9;
const fadeDur = ce.fade ? ce.fade.frames / FPS : 0.3;
const h2 = (ce.heroes || [])[1];
const h2Start = h2 ? h2.startF / FPS : D - 5.3;

// Deterministic corner fairy-light bokeh (soft warm gold + crimson-gold, strictly outside face zone)
const topOrbs = [
  { id: "orb-tl1", x: 58,  y: 72,  size: 130, blur: 34, color: "rgba(255, 224, 148, 0.32)", op0: 0.45, op1: 0.85, dy: 14,  p: 6.4 },
  { id: "orb-tl2", x: 168, y: 152, size: 74,  blur: 22, color: "rgba(244, 198, 108, 0.28)", op0: 0.35, op1: 0.78, dy: -12, p: 5.2 },
  { id: "orb-tr1", x: 965, y: 84,  size: 146, blur: 36, color: "rgba(255, 222, 142, 0.34)", op0: 0.40, op1: 0.88, dy: 16,  p: 7.0 },
  { id: "orb-tr2", x: 882, y: 186, size: 66,  blur: 20, color: "rgba(220, 92, 86, 0.22)",   op0: 0.30, op1: 0.70, dy: -10, p: 5.8 },
  { id: "orb-tl3", x: 34,  y: 268, size: 54,  blur: 18, color: "rgba(255, 232, 168, 0.26)", op0: 0.25, op1: 0.65, dy: 10,  p: 4.8 },
];

// Deterministic warm fairy-light dust & tiny starlight motes floating softly in the dark lower crimson glass
const motes = [
  { id: "m01", x: 118, y: 1520, s: 7,  blur: 1.5, op0: 0.22, op1: 0.78, dx: 8,   dy: -26, p: 5.4 },
  { id: "m02", x: 245, y: 1595, s: 11, blur: 3.0, op0: 0.16, op1: 0.62, dx: -10, dy: -22, p: 6.6 },
  { id: "m03", x: 392, y: 1505, s: 6,  blur: 1.2, op0: 0.18, op1: 0.72, dx: 6,   dy: -20, p: 4.9 },
  { id: "m04", x: 525, y: 1565, s: 14, blur: 4.5, op0: 0.12, op1: 0.48, dx: -8,  dy: -18, p: 7.2 },
  { id: "m05", x: 678, y: 1498, s: 7,  blur: 1.5, op0: 0.22, op1: 0.80, dx: 9,   dy: -24, p: 5.8 },
  { id: "m06", x: 816, y: 1582, s: 10, blur: 2.8, op0: 0.16, op1: 0.66, dx: -7,  dy: -22, p: 6.2 },
  { id: "m07", x: 948, y: 1515, s: 8,  blur: 1.8, op0: 0.20, op1: 0.76, dx: -6,  dy: -26, p: 5.1 },
  { id: "m08", x: 430, y: 1755, s: 9,  blur: 2.4, op0: 0.14, op1: 0.58, dx: 10,  dy: -20, p: 6.8 },
  { id: "m09", x: 615, y: 1810, s: 6,  blur: 1.2, op0: 0.18, op1: 0.72, dx: -8,  dy: -24, p: 5.5 },
  { id: "m10", x: 752, y: 1785, s: 13, blur: 4.0, op0: 0.12, op1: 0.46, dx: 7,   dy: -18, p: 7.5 },
  { id: "m11", x: 912, y: 1830, s: 7,  blur: 1.5, op0: 0.20, op1: 0.74, dx: -9,  dy: -22, p: 5.9 },
  { id: "m12", x: 185, y: 1835, s: 8,  blur: 2.2, op0: 0.14, op1: 0.56, dx: 6,   dy: -20, p: 6.4 },
];

const stars = [
  { id: "st1", x: 952, y: 1478, s: 18, p: 4.2, phase: 0.4 },
  { id: "st2", x: 162, y: 1546, s: 15, p: 5.0, phase: 1.8 },
  { id: "st3", x: 944, y: 134,  s: 16, p: 4.6, phase: 2.6 },
];

const dom = [
  ...topOrbs.map(o =>
    `<div id="${o.id}" class="xg-orb" style="left:${o.x - o.size / 2}px;top:${o.y - o.size / 2}px;width:${o.size}px;height:${o.size}px;background:radial-gradient(circle, ${o.color} 0%, rgba(228,195,125,0) 72%);filter:blur(${o.blur}px)"></div>`
  ),
  ...motes.map(m =>
    `<div id="${m.id}" class="xg-mote" style="left:${m.x}px;top:${m.y}px;width:${m.s}px;height:${m.s}px;filter:blur(${m.blur}px)"></div>`
  ),
  ...stars.map(s =>
    `<svg id="${s.id}" class="xg-star" style="left:${s.x}px;top:${s.y}px;width:${s.s}px;height:${s.s}px" viewBox="0 0 24 24"><path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill="#fae29c"/></svg>`
  ),
  `<div id="xg-closer" class="xg-closer"><svg width="15" height="15" viewBox="0 0 24 24" style="margin-right:10px;vertical-align:-2px"><path d="M12 1 L14.9 8.7 L23 9.2 L16.7 14.3 L18.8 22.2 L12 17.7 L5.2 22.2 L7.3 14.3 L1 9.2 L9.1 8.7 Z" fill="#e4c37d"/></svg>CHRISTMAS 2026</div>`,
];

const lines = [
  `gsap.set("#xg-wrap", { opacity: 1, visibility: "visible" });`,
  `gsap.set("#xg-closer", { opacity: 0, y: 6 });`,
];

for (const o of topOrbs) {
  const half = +(o.p / 2).toFixed(3);
  const rep = Math.max(1, Math.floor((D - 0.1) / half) - 1);
  lines.push(`tl.fromTo("#${o.id}", { opacity: ${o.op0}, y: 0 }, { opacity: ${o.op1}, y: ${o.dy}, duration: ${half}, repeat: ${rep}, yoyo: true, ease: "sine.inOut" }, 0);`);
}
for (const m of motes) {
  const half = +(m.p / 2).toFixed(3);
  const rep = Math.max(1, Math.floor((D - 0.1) / half) - 1);
  lines.push(`tl.fromTo("#${m.id}", { opacity: ${m.op0}, x: 0, y: 0 }, { opacity: ${m.op1}, x: ${m.dx}, y: ${m.dy}, duration: ${half}, repeat: ${rep}, yoyo: true, ease: "sine.inOut" }, 0);`);
}
for (const s of stars) {
  const half = +(s.p / 2).toFixed(3);
  const rep = Math.max(1, Math.floor((D - s.phase - 0.1) / half) - 1);
  lines.push(`gsap.set("#${s.id}", { opacity: 0.12, scale: 0.72 });`);
  lines.push(`tl.fromTo("#${s.id}", { opacity: 0.12, scale: 0.72 }, { opacity: 0.88, scale: 1.08, duration: ${half}, repeat: ${rep}, yoyo: true, ease: "sine.inOut", immediateRender: false }, ${s.phase});`);
}

for (const g of glimpses) {
  lines.push(`tl.set("#xg-wrap", { visibility: "hidden" }, ${+(g.start - 0.0005).toFixed(6)});`);
  lines.push(`tl.set("#xg-wrap", { visibility: "visible" }, ${+(g.end - 0.0005).toFixed(6)});`);
}
lines.push(`tl.fromTo("#xg-closer", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ${+(h2Start + 0.15).toFixed(4)});`);
lines.push(`tl.fromTo("#xg-wrap", { opacity: 1 }, { opacity: 0, duration: ${+fadeDur.toFixed(4)}, ease: "power1.inOut", immediateRender: false }, ${+fadeStart.toFixed(4)});`);
lines.push(`tl.set({}, {}, ${D});`);

const html = `<!-- generated by scripts/build-xmas-glow.mjs; Glimpse of Christmas golden bokeh & starlight layer -->
<template id="xmas-glow-template">
<div data-composition-id="xmas-glow" data-width="${W}" data-height="${H}" style="position:absolute;inset:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none">
<style>
@font-face { font-family: "XG Archivo"; src: url("ce/fonts/Archivo-Latin-VF.ttf") format("truetype"); font-weight: 100 900; font-display: block; }
.xg-wrap { position: absolute; inset: 0; pointer-events: none; }
.xg-orb { position: absolute; border-radius: 50%; will-change: transform, opacity; }
.xg-mote {
  position: absolute; border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 240, 192, 0.96) 0%, rgba(228, 195, 125, 0.45) 55%, rgba(228, 195, 125, 0) 100%);
  box-shadow: 0 0 12px rgba(248, 212, 128, 0.55);
  will-change: transform, opacity;
}
.xg-star { position: absolute; filter: drop-shadow(0 0 8px rgba(250, 224, 148, 0.8)); will-change: transform, opacity; }
.xg-closer {
  position: absolute; right: 102px; top: 1702px;
  font-family: "XG Archivo", sans-serif; font-size: 22px; font-weight: 600; letter-spacing: 0.24em;
  color: rgba(242, 241, 229, 0.88); text-shadow: 0 2px 10px rgba(18, 4, 6, 0.65); white-space: nowrap;
}
</style>
<div id="xg-wrap" class="xg-wrap">
${dom.join("\n")}
</div>
<script>
(function () {
  var tl = gsap.timeline({ paused: true });
  ${lines.join("\n  ")}
  window.__timelines = window.__timelines || {};
  window.__timelines["xmas-glow"] = tl;
})();
</script>
</div>
</template>
`;

writeFileSync(join(P, "compositions/xmas-glow.html"), html);
console.log(`Wrote compositions/xmas-glow.html (${topOrbs.length} orbs, ${motes.length} motes, ${stars.length} stars, duration ${D}s)`);
