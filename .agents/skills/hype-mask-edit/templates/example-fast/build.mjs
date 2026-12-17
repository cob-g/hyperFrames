// Example from the fast hype-mask demo (80 states on the 16th grid of one 165 BPM track), v3:
// the opening stays on one rider in a slow glide, and slow-motion shots carry .pan wrappers.
// Shot files come from prep-shots.mjs with shots.json, shots-tall.json, and shots-square.json;
// replan (plan-src.mjs) for any other track.
//
// Builds index.html from the plan (hype-plan.js), the layer table below, and timeline.js.
// Every clip's start and duration comes from a plan state, so nothing is retyped.
// Run: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const here = p => new URL(p, import.meta.url);
const planText = readFileSync(here('./hype-plan.js'), 'utf8');
const plan = JSON.parse(planText.slice(planText.indexOf('{'), planText.lastIndexOf('}') + 1));
const FPS = plan.fps, END = plan.duration;
const r3 = x => Math.round(x * 1000) / 1000;
/** State time, optionally shifted by whole frames: T('drop'), T('drop', 2). Numbers pass through. */
const T = (id, frames = 0) => {
  if (typeof id === 'number') return r3(id + frames / FPS);
  const s = plan.states.find(x => x.id === id);
  if (!s) throw new Error(`No state ${id}`);
  return r3(s.at + frames / FPS);
};

// Layer table: [id, src, from, to, z, extra]. from/to: state id, [id, frames], or seconds.
// extra: { parent, ms (media start, s), since (media start = from - T(since)), cls, pan }
// pan: wraps the video in .pan.pan-<name>, which timeline.js moves; the layer's window stays fixed.
const at = v => Array.isArray(v) ? T(v[0], v[1]) : T(v);
const L = [
  // A-D. Hero glide: every layer is a look of hero.mp4 in step with it (since 0) and shares its pan,
  // so each slat, block, and strobe lands on the same rider.
  ['hero', 'hero.mp4', 0, 'drop', 10, { pan: 'hero' }],
  ['glint', 'hero.thermal.mp4', 'glint', 'slat-1', 20, { since: 0, pan: 'hero' }],
  ['glint2', 'hero.negative.mp4', 'glint-2', 'slat-1', 21, { since: 0, pan: 'hero' }],
  ['s1', 'hero.thermal.mp4', 'slat-1', 'glitch', 30, { since: 0, pan: 'hero' }],
  ['s2', 'hero.neon.mp4', 'slat-2', 'glitch', 31, { since: 0, pan: 'hero' }],
  ['s3', 'hero.negative.mp4', 'slat-3', 'glitch', 32, { since: 0, pan: 'hero' }],
  ['s4', 'hero.fiery.mp4', 'slat-4', 'glitch', 33, { since: 0, pan: 'hero' }],
  ['s5', 'hero.rgb.mp4', 'slat-5', 'glitch', 34, { since: 0, pan: 'hero' }],
  ['s6', 'hero.crimson.mp4', 'slat-6', 'glitch', 35, { since: 0, pan: 'hero' }],
  ['gl-a', 'hero.thermal.mp4', 'glitch', 'inhale', 40, { since: 0, pan: 'hero' }],
  ['gl-b', 'hero.mosaic.mp4', 'glitch', 'inhale', 41, { since: 0, pan: 'hero' }],
  ['strobe', 'hero.negative.mp4', 'strobe', ['strobe', 2], 45, { since: 0, pan: 'hero' }],
  // E. Drop: one continuous slow-motion ride under the accents, then his helmet
  ['rs', 'ride-slow.mp4', 'drop', 'helmet', 50, { pan: 'ride' }],
  ['rs-neg', 'ride-slow.negative.mp4', 'ride-neg', ['ride-neg', 2], 52, { since: 'drop', pan: 'ride' }],
  ['rs-th', 'ride-slow.thermal.mp4', 'eyes', 'echo', 53, { since: 'drop', pan: 'ride' }],
  ['echo-p', 'ride-slow.cut.webm', ['echo', 1], ['helmet', -1], 61, { ms: T('echo', -3) - T('drop'), cls: 'tint-p', pan: 'ride' }],
  ['echo-c', 'ride-slow.cut.webm', ['echo', 1], 'helmet', 62, { ms: T('echo', -1) - T('drop'), cls: 'tint-c', pan: 'ride' }],
  ['rs-cut', 'ride-slow.cut.webm', 'echo', 'helmet', 64, { since: 'drop', pan: 'ride' }],
  ['rs-rgb', 'ride-slow.rgb.mp4', 'ride-rgb', ['ride-rgb', 2], 66, { since: 'drop', pan: 'ride' }],
  ['hd', 'towers-helm.mp4', 'helmet', 'thermal', 70, { pan: 'helm' }],
  ['hd-rgb', 'towers-helm.rgb.mp4', 'hd-rgb', ['hd-rgb', 2], 71, { since: 'helmet', pan: 'helm' }],
  ['ha-th', 'towers-helm.thermal.mp4', 'thermal', 'void', 80, { since: 'helmet', pan: 'helm' }],
  // F. Freeze: the silence holds his helmet still
  ['freeze', 'helm-still.mp4', 'void', 'slam', 85],
  // G. Slam and stacked bands
  ['smoke', 'smoke-v.mp4', 'slam', 'stack', 1, { parent: 'full', cls: 'tall' }],
  ['wh', 'wheelie.mp4', 'stack', 'visor', 90],
  ['cross', 'slatfill.mp4', 'collapse', 'visor', 91],
  ['wh-cut', 'wheelie.cut.negative.webm', 'collapse', 'visor', 93, { since: 'stack' }],
  ['st1', 'burn.mp4', 'stack', 'stack-2', 1, { parent: 'stack-t' }],
  ['st2', 'pipes.mp4', 'stack-2', ['collapse', 4], 2, { parent: 'stack-t' }],
  ['sb1', 'stoppie-close.mp4', 'stack', 'stack-2', 1, { parent: 'stack-b' }],
  ['sb2', 'lever.mp4', 'stack-2', ['collapse', 4], 2, { parent: 'stack-b' }],
  ['wipe', 'night.cut.webm', 'wipe', ['wipe', 10], 120],
  // H. Phrase two
  ['visor', 'visor.mp4', 'visor', 'body', 130],
  ['vth', 'visor.thermal.mp4', 'micro', 'body', 131, { since: 'visor' }],
  ['trees', 'trees-a.mp4', 'body', 'body-2', 140],
  ['towers', 'towers.mp4', 'body-2', 'body-3', 141],
  ['trails2', 'trails.mp4', 'body-3', 'stoppie', 142, { ms: 1.0 }],
  ['body', 'side.cut.visor.thermal.webm', 'body', 'stoppie', 145],
  ['stop', 'stoppie.mp4', 'stoppie', 'tilt', 150],
  ['stopc', 'stoppie-close.mp4', 'tilt', 'spin', 151, { ms: 0.2 }],
  ['spin', 'spin.mp4', 'spin', 'pass', 160],
  ['spin-red', 'spin.crimson.mp4', 'spin-red', ['spin-red', 2], 161, { since: 'spin' }],
  ['spin-neg', 'spin.negative.mp4', 'spin-neg', ['spin-neg', 2], 162, { since: 'spin' }],
  ['pass', 'pass.mp4', 'pass', 'roll-1', 170],
  ['pass-neg', 'pass.negative.mp4', 'freeze', 'roll-1', 171, { since: 'pass' }],
  ['hwy', 'highway.mp4', 'pills', 'kaleido', 172],
  ['pfz', 'pass-freeze.cut.webm', 'freeze', 'roll-1', 173, { cls: 'sticker' }],
  ['hwy-neg', 'highway.negative.mp4', 'roll-2', ['roll-2', 2], 174, { since: 'pills' }],
  ['hwy-slow', 'highway-slow.mp4', 'highway', 'kaleido', 175, { pan: 'hwy' }],
  // I. Phrase three
  ['kal', 'kaleido.kaleido.mp4', 'strip', 'grid', 180],
  ['twin-l', 'night.cut.negative.webm', 'kaleido', 'grid', 181],
  ['twin-r', 'night.cut.negative.webm', 'kaleido', ['grid', 1], 182],
  ['real', 'night.cut.webm', 'triptych', 'grid', 183, { since: 'kaleido' }],
  ['g1', 'burn.rgb.mp4', 'grid', 'slash-full', 191],
  ['g2', 'stoppie.trail.mp4', 'grid', 'slash-full', 192, { ms: 0.3 }],
  ['g3', 'toward.mp4', 'grid', 'slash-full', 193, { ms: 0.6 }],
  ['g4', 'duo.mp4', 'grid', 'slash-full', 194],
  ['ride', 'ride.mp4', 'slashes', 'duo', 200],
  ['duo', 'duo.mp4', 'duo', 'stutter-1', 210, { ms: 0.5 }],
  ['tw', 'toward.mp4', 'stutter-1', 'pop', 220],
  ['tw-neg', 'toward.negative.mp4', 'stutter-2', ['stutter-2', 2], 221, { since: 'stutter-1' }],
  ['tw-red', 'toward.crimson.mp4', 'stutter-4', ['stutter-4', 2], 222, { since: 'stutter-1' }],
  // J. Phrase four
  ['pop-plate', 'wheelie-sq.mp4', 'pop', 'card', 230, { cls: 'sq' }],
  ['pop-th', 'wheelie-sq.thermal.mp4', 'pop-world', 'card', 231, { cls: 'sq', since: 'pop' }],
  ['pop-cut', 'wheelie-sq.cut.webm', 'pop', 'card', 1, { parent: 'pop', cls: 'sq-pop' }],
  ['st3', 'highway.mp4', 'stack-b', ['card', 4], 3, { parent: 'stack-t', ms: 0.9 }],
  ['sb3', 'burn.thermal.mp4', 'stack-b', ['card', 4], 3, { parent: 'stack-b', ms: 0.3 }],
  ['dusk', 'dusk-hwy.mp4', 'card', 'torn', 240],
  ['pfz2', 'pass-freeze.cut.negative.webm', 'card', 'torn', 245],
  ['sit', 'sitter.mp4', 'torn', 'blinds', 250, { pan: 'sit' }],
  ['torn1', 'trees-b.mp4', 'torn', 'torn-2', 251],
  ['torn2', 'stoppie.trail.mp4', 'torn-2', 'neon', 252, { ms: 0.5 }],
  ['neon', 'sitter.neon.mp4', 'neon', 'blinds', 253, { since: 'torn', pan: 'sit' }],
  ['sit-cut', 'sitter.cut.webm', 'torn', ['blinds', 8], 255, { pan: 'sit' }],
  ['sit-rgb', 'sitter.rgb.mp4', 'strobe-a', ['strobe-a', 2], 256, { since: 'torn', pan: 'sit' }],
  ['blinds', 'hero-still.mp4', 'blinds', END, 300, { pan: 'hero-still' }],
];
// Tilted cards: wrapper + video + border, in the band.
const CARDS = [
  ['card1', 'leaves.mp4', 'card', 241],
  ['card2', 'spot.mp4', 'card-2', 242],
  ['card3', 'towers.mp4', 'card-3', 243, 0.4],
];

let track = 1;
const attrs = (from, to) => `data-start="${from}" data-duration="${r3(to - from)}" data-track-index="${track++}"`;
// Media starts are rounded down to just below their frame: the extractor drops a frame whose
// timestamp falls before a start rounded up (0.167 > 5/30), which blanks 2-3 frame clips.
const frameFloor = s => Math.floor(Math.round(s * FPS) / FPS * 1000 - 0.5) / 1000;
const video = (id, src, from, to, ms) => `<video id="v-${id}" src="assets/shots/${src}" ${attrs(from, to)}${ms ? ` data-media-start="${frameFloor(ms)}"` : ''} muted playsinline></video>`;
const panned = (pan, html) => pan ? `<div class="pan pan-${pan}">${html}</div>` : html;
const groups = { zoom: [], full: [], 'stack-t': [], 'stack-b': [], pop: [] };
for (const [id, src, f, t, z, x = {}] of L) {
  const from = at(f), to = at(t);
  if (!(to > from)) throw new Error(`${id}: ends before it starts`);
  const ms = x.ms ?? (x.since != null ? from - (x.since === 0 ? 0 : T(x.since)) : 0);
  groups[x.parent || 'zoom'].push({ z, html: `<div class="layer${x.cls ? ' ' + x.cls : ''}" id="L-${id}" style="z-index:${z}">${panned(x.pan, video(id, src, from, to, ms))}</div>` });
}
for (const [id, src, f, z, ms] of CARDS) {
  const from = at(f), to = T('torn');
  groups.zoom.push({ z, html: `<div class="card" id="${id}" style="z-index:${z}">${video(id, src, from, to, ms)}<div class="card-frame clip" id="${id}-frame" ${attrs(from, to)}></div></div>` });
}
// Timed divs: letterbox bars, dots, grid backing, flashes.
const clip = (id, from, to, cls = '') => `<div id="${id}" class="clip${cls ? ' ' + cls : ''}" ${attrs(from, to)}></div>`;
groups.zoom.push({ z: 190, html: clip('grid-bg', T('grid'), T('slash-full'), 'fill') });
const bandTop = [
  clip('bar-t', T('inhale'), T('drop', 4), 'bar'),
  clip('bar-b', T('inhale'), T('drop', 4), 'bar'),
  clip('dot-c', T('dot-1'), T('slam'), 'dot'),
  clip('dot-p', T('dot-2'), T('slam'), 'dot'),
  clip('flash', 0, END),
];
const sorted = g => groups[g].sort((a, b) => a.z - b.z).map(l => l.html).join('\n');

const timeline = readFileSync(here('./timeline.js'), 'utf8');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>hype-mask-v3</title>
<!-- Generated by build.mjs from hype-plan.js and timeline.js; edit those, then rebuild. -->
<script src="assets/gsap.min.js"></script>
<script src="assets/hype-mask.js"></script>
<script src="hype-plan.js"></script>
<style>
*{box-sizing:border-box}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}
#hype-mask-v3{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
#band{position:absolute;left:0;top:656px;width:1080px;height:608px;overflow:hidden;background:#000;z-index:100}
#cam,#zoom{position:absolute;left:0;top:0;width:1080px;height:608px;transform-origin:50% 50%}
.layer{position:absolute;left:0;top:0;width:1080px;height:608px}
.layer video{position:absolute;left:0;top:0;width:1080px;height:608px;object-fit:cover}
.layer.sq video{top:-236px;height:1080px}
.stack{position:absolute;left:0;width:1080px;height:608px;overflow:hidden;background:#000;z-index:110;transform:scaleY(0)}
#stack-t{top:32px}#stack-b{top:1280px}
#pop{position:absolute;left:0;top:420px;width:1080px;height:1080px;z-index:120;transform-origin:540px 540px;pointer-events:none}
#pop .layer,#pop .layer video{width:1080px;height:1080px}
#full{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:130}
#full .layer,#full .layer video{width:1080px;height:1920px}
.tint-c video{filter:url(#tint-cyan);opacity:.85}
.tint-p video{filter:url(#tint-pink);opacity:.85}
.sticker video{filter:drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff)}
#L-wipe{transform:translateX(1500px) scale(2.6);filter:blur(5px)}
.pan{position:absolute;left:0;top:0;width:100%;height:100%}.pan-hero,.pan-hero-still{transform-origin:440px 180px}.pan-hero-still{transform:scale(1.05)}
#L-freeze{filter:grayscale(.85) brightness(.6) contrast(1.1);transform-origin:668px 148px}
.card{position:absolute}.card video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.card-frame{position:absolute;left:0;top:0;width:100%;height:100%;border:3px solid #f2efe9;box-shadow:0 18px 40px rgba(0,0,0,.45)}
#card1{left:470px;top:58px;width:540px;height:304px;transform:rotate(-7deg)}#card2{left:60px;top:300px;width:470px;height:264px;transform:rotate(8deg)}#card3{left:600px;top:330px;width:420px;height:236px;transform:rotate(-14deg)}
#L-g1,#L-g2,#L-g3,#L-g4{transform-origin:0 0}
#L-g1{transform:translate(8px,5px) scale(.4889)}#L-g2{transform:translate(544px,5px) scale(.4889)}
#L-g3{transform:translate(8px,306px) scale(.4889)}#L-g4{transform:translate(544px,306px) scale(.4889)}
.fill{position:absolute;left:0;top:0;width:1080px;height:608px;background:#000}
.bar{position:absolute;left:0;width:1080px;height:0;background:#000;z-index:300}
#bar-t{top:0}#bar-b{bottom:0}
.dot{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;z-index:450}
#dot-c{left:628px;top:140px;background:#2de2ff}
#dot-p{left:708px;top:152px;background:#ff2d7a}
#flash{position:absolute;left:0;top:0;width:1080px;height:608px;background:#fff;opacity:0;z-index:500}
#flash-full{position:absolute;left:0;top:0;width:1080px;height:1920px;background:#fff;opacity:0;z-index:140}
</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="tint-cyan" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.89  0 0 0 0 1  0 0 0 1 0"/></filter>
<filter id="tint-pink" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.18  0 0 0 0 0.48  0 0 0 1 0"/></filter>
</defs></svg>
<div id="hype-mask-v3" data-composition-id="hype-mask-v3" data-start="0" data-duration="${END}" data-width="1080" data-height="1920">
<div id="band"><div id="cam"><div id="zoom">
${sorted('zoom')}
</div></div>
${bandTop.join('\n')}
</div>
<div id="stack-t" class="stack">
${sorted('stack-t')}
</div>
<div id="stack-b" class="stack">
${sorted('stack-b')}
</div>
<div id="pop">
${sorted('pop')}
</div>
<div id="full">
${sorted('full')}
</div>
${clip('flash-full', 0, END)}
<audio id="music" src="${plan.audio}" data-start="0" data-duration="${END}" data-track-index="0" data-volume="1"></audio>
</div>
<script>
${timeline.trim()}
</script>
</body></html>
`;
writeFileSync(here('./index.html'), html);
console.log(`index.html: ${L.length + CARDS.length} video layers, ${track - 1} timed tracks`);
