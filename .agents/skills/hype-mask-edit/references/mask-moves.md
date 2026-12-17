# Mask moves

Every move below is either a `HypeMask` preset from
[../templates/hype-mask.js](../templates/hype-mask.js) or a plain layering trick.
Pick by what the moment needs, not by rotation. A move should appear once or twice
per 15 s; the shape family (hard edges, thin outlines, rectangles) keeps it coherent.

## Setup

```html
<div id="band">                 <!-- 1080x608 at top:656px in the 1080x1920 frame; overflow hidden -->
  <div id="cam">                <!-- punch and shake target -->
    <div class="layer" id="L-garage" style="z-index:10">
      <video id="v-garage" src="assets/shots/garage.mp4" data-start="0" data-duration="2.933" data-track-index="1" muted playsinline></video>
    </div>
    <div class="layer" id="L-slats" style="z-index:20">
      <video id="v-slats" src="assets/shots/slatfill.thermal.mp4" data-start="0.766" data-duration="1.467" data-track-index="2" muted playsinline></video>
    </div>
  </div>
</div>
<script>
  const P = window.HYPE_PLAN, H = window.HypeMask, cam = document.getElementById('cam');
  const T = id => P.states.find(s => s.id === id).at;
  const tl = gsap.timeline({ paused: true });
  const slats = H.window(document.getElementById('L-slats'),
    { width: 1080, height: 608, outline: { parent: cam, color: '#d83a2e', z: 21 } });
  H.slats(tl, slats, { times: ['slat-1', 'slat-2', 'slat-3'].map(T) });
  slats.end(tl, T('glitch-1'));   // hide the outline when the layer ends
</script>
```

`.layer` and its `<video>` are absolutely positioned at 1080x608. A window starts
fully closed, so its layer is invisible until a shape opens. A full-frame state
needs no window: its video simply covers the lower layers from its `data-start`.
The outline is optional. Its z-index decides whether outlines sit under the
subject cutout (usual) or over it.

## Presets

| Preset | Looks like | Use for | Key options |
| --- | --- | --- | --- |
| `slats` | Horizontal bars slide in from alternating sides | Count-in builds: one bar per tick | `times`, `count`, `top`, `bottom`, `gap`, `from` |
| `strips` | Full-width band(s) open from a centre line | Eye strip across a helmet/face; quick accent | `ys`, `height`, `at` |
| `pills` | Rounded vertical bars rise left to right | Reveal of a new location; pair with `fullAt` | `count`, `stagger`, `fullAt` |
| `cross` | Plus-shaped window punches open | The slam; frame a subject in a symbol | `cx`, `cy`, `arm`, `thick`, `tall` |
| `iris` | Circle grows from a point | Dot reveal, portal, pre-slam inhale | `cx`, `cy`, `from`, `to` |
| `slashes` | Diagonal bands sweep across | Speed transitions, whip energy | `count`, `angle`, `thick`, `fullAt` |
| `torn` | Irregular paper-like polygon tears open | Window behind a profile, collage moments | `cx`, `cy`, `radius`, `seed`, `wobble` |
| `blinds` | Rounded bars close over the frame | Ending; closing to black or to the loop frame | `count`, `stagger`, `fullAt` |
| `blocks` | Rectangles jump (no tween) to new seeded spots | Glitch break-up of a build; pixel blocks in a silence | `times`, `count`, `region`, `minW`-`maxH`, `seed` |
| `win.open` | Whole band switches to this layer | Hard swap on a hit (matched framing) | time |
| `punch` | Frame lands 8% big and settles | Any hit that needs weight | `from`, `dur` |
| `shake` | Seeded 5-step jitter | Slams, impacts | `amp`, `dur` |
| `flash` | Brief overlay flash | Use sparingly: drop or slam only | `peak`, `dur` |

Durations are short: 0.18-0.28 s with `expo.out`/`power4.out`. The move should
complete before the next hit and should start on the hit frame (or one frame
before), not drift in.

## Layering tricks (no preset needed)

- **Matched-frame swap.** Two shots with the subject at the same position and scale;
  start the second on the hit. Reads as transformation, not a cut. Align them
  with the same `anchor` in `shots.json` (or `focus` and `zoom` by hand).
- **Subject over window.** Put the cutout (`<id>.cut.webm`) above a window layer so
  the subject overlaps the shape edge. This is the signature depth pop.
- **Body as window.** Use `<id>.cut.<look>.webm`: the subject's silhouette filled
  with a treated version (negative, thermal), or fill from another shot via
  `cutout.mjs --fill`. Hold it for a beat, then swap the background behind it.
- **Background swap behind the subject.** Keep the cutout layer constant and change
  the plate under it on the hit.
- **Frozen cutout.** Conform a 0.6 s shot with `"freeze": true` and cut it out:
  the passing rider freezes as a silhouette while the world moves.
- **Twins and triptych.** The same cutout placed 2-3 times (CSS `left` offsets,
  one flipped with `scaleX(-1)`), over a `kaleido` or `mirror` plate.
- **Object wipe.** A fast-moving object in the footage (thrown helmet, passing
  bike, hand) covers the frame for 2-4 frames; swap under it.
- **Tilted card.** A rotated (4-8 deg), slightly scaled-down picture card with a
  thin border pops in on a hit, behind the subject cutout.
- **Glitch blocks.** Small rect windows of a mosaic/negative shot, jumped (not
  tweened) between 2-3 positions with `tl.set` to break up a build before the drop.
- **Micro-mask.** A small ellipse/rect window (`win.circle`/`win.rect`) over one
  detail (visor, logo, headlight) showing a recoloured version of the same shot.

## Recipes from the demo

Each recipe rendered correctly in the 32-state demo
([templates/example/index.html](../templates/example/index.html)).

**Glitch leak.** On the last ticks of the build, break the slats into blocks and
leak the drop shot through some of them, so the drop has been glimpsed before it lands:

```js
H.blocks(tl, win('L-glitch-a'), { times: [T('glitch-1'), 2.366, T('glitch-2')], count: 6, seed: 21, minW: 90, maxW: 320, minH: 30, maxH: 110 });
H.blocks(tl, win('L-glitch-b'), { times: [T('glitch-1'), 2.4, T('glitch-2')], count: 4, seed: 34, region: [240, 30, 600, 500] }); // L-glitch-b plays the drop shot
```

**Tracked micro-mask.** The detail moves, so sample its box every 4-5 frames
from the clip and tween between the samples:

```js
const micro = win('L-visor-thermal').rect({ x: 300, y: 80, width: 0, height: 390, rx: 150 });
tl.set(micro, { attr: { width: 520 } }, T('micro'));           // instant colour swap on the hit
[[6.533, 410, 150, 530, 350], [6.666, 410, 130, 520, 360]].reduce((from, [t, x, y, w, h]) => {
  tl.to(micro, { attr: { x, y, width: w, height: h }, duration: t - from, ease: 'none' }, from);
  return t;
}, T('micro'));
```

**Object wipe without the object.** A dark cutout of another rider, scaled about
2.6x and blurred, sweeps across in 0.33 s; the next shot starts under it:

```css
#L-wipe { transform: translateX(1500px) scale(2.6); filter: blur(5px); z-index: 120; }
```
```js
tl.fromTo('#L-wipe', { x: 1500 }, { x: -1700, duration: 0.333, ease: 'none', immediateRender: false }, T('wipe'));
```

**Twins and triptych.** Place the same negative cutout twice (one mirrored),
smaller and lower, over a kaleidoscope plate. On the next hit, drop the real
cutout in the middle:

```css
#L-twin-l { transform: translate(-240px, 130px) scale(.56); }
#L-twin-r { transform: scaleX(-1) translate(-240px, 130px) scale(.56); }
#L-real   { transform: translate(42px, 67px) scale(.78); }
```

**World swap behind a constant cutout.** Keep the cutout running, and change the
plate under it on the hit. Start the new plate with `data-media-start` equal to
the time the cutout has already played, so the subject and the world stay in step.

**Tilted card.** A 540x304 wrapper with `rotate(-7deg)`, a timed border div, and a
video inside. Pop it with `fromTo(scale .35, rotation -22 to scale 1, rotation -7,
back.out(1.7))`, and put a frozen negative cutout in front of it.

## Recipes from the fast demo

Each rendered correctly in the 80-state edit
([templates/example-fast/](../templates/example-fast/): `build.mjs` holds the
layers and CSS, `timeline.js` the moves).

**Camera layers.** `#band > #cam > #zoom > layers`. Punches and shakes go on
`#cam`, stepped zooms and the invert strobe on `#zoom`, and tilts on `#band`.
A `tl.set` on a property that a running punch also animates is overwritten when
the renderer seeks, so give each kind of move its own element.

**Zoom steps (dive, stutter, snare roll).** Instant zooms on the 16ths, toward
the subject; the next hit resets the zoom. Flipping the look on every step as
well (thermal, negative, thermal) flashes at about 10 Hz, well above the
three-flashes-a-second guideline, so the v3 dive only zooms:

```js
tl.set(zoom, { transformOrigin: '660px 150px' }, T('dive-1'));   // the visor
[['dive-1', 1.25], ['dive-2', 1.55], ['dive-3', 1.9]].forEach(([id, s]) => tl.set(zoom, { scale: s }, T(id)));
tl.set(zoom, { scale: 1, transformOrigin: '540px 304px' }, T('void'));
```

Past about 2x a soft 1080x608 conform blows out; stop the dive there.

**Letterbox squeeze.** Two black timed divs inside `#band` (above `#cam`) grow
from the top and bottom to a slit across the subject's eyes. On the drop they
snap back in 0.12 s (`expo.out`). Keep the slit at 120 px or more and centred:
push `#zoom` so the eye line travels to the band's middle while equal bars
close. An off-centre slit leaves most of the band black and reads as a broken
frame. The push opens a gap at the top edge; keep it under the top bar:

```js
// Eyes at y 180 travel to 304 (180 + 124) at 1.5x. The top gap is 180 * (1 - 1.5) + 124 = 34 px.
tl.fromTo(zoom, { scale: 1, y: 0, transformOrigin: '450px 180px' },
  { scale: 1.5, y: 124, duration: T('drop') - T('inhale'), ease: 'sine.inOut', immediateRender: false }, T('inhale'));
```

**Frame break.** A `#full` container (1080x1920, above the band) holds one timed
video conformed to 1080x1920 (`--shots shots-tall.json`). Use it once, on the
slam: flash, punch, and shake `#full`, not `#cam`.

**Stacked bands.** Two more band-sized containers at `top: 32px` and
`top: 1280px` with `transform: scaleY(0)`. Open them on consecutive frames with
`fromTo(scaleY 0 to 1, 0.12 s, expo.out)`, swap their videos on the next 8th,
and close them (`scaleY` to 0, 0.1 s, `power3.in`) on the following hit.

**Pop-out.** Conform the shot square (1080x1080, `--shots shots-square.json`)
and cut it out. The plate plays inside the band, offset so its middle 608 rows
show (`.layer.sq video{top:-236px;height:1080px}`). The cutout plays unclipped in
a 1080x1080 `#pop` container at `top: 420px`, so the head and wheel cross the
band's edges. Punch `#cam` and `#pop` with the same values to keep them aligned;
stacked bands opened behind it put the rider over three pictures.

**Echo silhouettes.** Two more copies of the cutout, tinted flat with an SVG
filter and slid out 96 px on consecutive frames. Offset their media starts by 1-3
frames so they trail:

```html
<filter id="tint-cyan" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.89  0 0 0 0 1  0 0 0 1 0"/></filter>
<!-- .tint-c video { filter: url(#tint-cyan); opacity: .85 } -->
```

**Sticker outline.** A frozen cutout over its own negative world, with
`filter: drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff)`
on the video. Let pills rise behind it before the plate changes.

**Glow outline.** `tl.set('#L-cut', { filter: 'drop-shadow(0 0 6px #2de2ff) drop-shadow(0 0 20px #2de2ff)' })`
on the cutout wrapper while the plate drops to `brightness(.4)`; switch the
colour on the next accent.

**Grid build.** Four layers scaled into quarters with CSS (`transform-origin: 0 0;
transform: translate(8px, 5px) scale(.4889)`), over a black timed div. Each window
opens from the centre of its layer, one per 16th.

**Look slats.** As `slats`, but each bar is its own layer and window, showing
the same shot in another look (thermal, neon, negative, fiery, RGB, crimson), in
step with the base (`since: 0`) and inside the same pan. The rider stays whole
through the colour bars. Bars of different later shots ("teaser slats") were
tried first and read as noise in a count-in.

**Tilt snaps.** `#band` rotates +5 degrees on a hit and -5 on the next 8th
(0.1-0.12 s, `expo.out`), and levels on the following accent.

**Strobe frames.** A full-band copy of the current shot (negative, crimson, RGB
split) timed for 2 frames, or `tl.set(zoom, { filter: 'invert(1)' })` with the
reset 2 frames later.

## Slow motion and camera glides

From the v3 rebuild, which turned a busy opening into one readable shot. Its
`build.mjs` and `timeline.js` are in [templates/example-fast/](../templates/example-fast/).

**Slow motion.** Conform with `"speed": 0.4-0.6` and `"interpolate": true` (see
[shots-and-cutouts.md](shots-and-cutouts.md)). Choose shots where the camera
already moves (a gimbal orbit or a tracking shot) and the subject moves a little:
a rider pulling away, smoke, a hand on the bars. Fast wheels and spray warp;
check a full-size frame.

**Pan under the windows.** A slow push and drift on the picture, with the window
shapes fixed to the frame. `build.mjs` wraps a layer's video in
`<div class="pan pan-<name>">` when the layer has `pan: '<name>'`, and one tween
moves every wrapper of that name, so the base, its looks, and its cutout stay
aligned while the windows stay put:

```js
// Base and every look layer of hero.mp4 carry pan: 'hero'; looks use since: 0.
tl.fromTo('.pan-hero', { scale: 1.05, x: 0 }, { scale: 1.16, x: -30, duration: T('drop'), ease: 'sine.inOut' }, 0);
```

Keep the frame covered. With origin `ox` and scale `s`, a shift `x` must stay
between `-(W - ox)(s - 1)` and `ox(s - 1)`; check both ends of the tween. For a
loop, give the frozen last frame the pan's first pose in CSS
(`.pan-hero-still{transform:scale(1.05)}` with the same `transform-origin`).

**Speed ramp on a hit.** Cut from the 1x conform to a slow one that starts at the
same source frame (`in` = the first shot's `in` plus the media time at the cut).
The hit hides the seam, and the picture seems to brake.

**Echo trails on slow motion.** Two tinted copies of the cutout slide back along
the subject's path (-90 and -180 px, on consecutive frames), with media starts
2 and 4 frames behind; the real cutout stays on top. Slow motion keeps the
copies readable as one rider.

**Freeze in the silence.** Conform the frame where the last shot stopped
(`"freeze": true`, `in` at that moment, `anchor.at` at the moving shot's `in`, so
both get the same crop). Drain it in CSS (`grayscale(.85) brightness(.6)`) and
push it 5% about the accent dots, so the dots stay on the visor.

## Technical rules

- `clipPath` children must be shapes. There is no `<g>` inside a clipPath; the
  presets put rotation on each shape's `transform` attribute.
- Animate attributes with GSAP `attr` tweens (as the presets do). They are
  seekable without callbacks.
- Use `immediateRender: false` on any `fromTo` that starts after 0.
- The layer wrapper is never timed; the `<video>` inside it is. Hide a layer by
  ending its video (`data-duration`) or with `win.end(tl, t, true)`.
- One preset per window. For a second move on the same footage, make a second
  layer and window; overlapping attribute tweens on the same shape fight each other.
