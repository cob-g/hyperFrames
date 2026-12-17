---
name: hype-mask-edit
description: Build a music-driven hype edit in the masked-transition style. A 16:9 picture band sits inside a 9:16 frame, and one subject stays anchored at the same position and scale while a new shape window (slats, strips, cross, pills, slashes, torn paper, tilted card, blinds, body-as-window) opens on almost every hit. Subject cutouts are layered over treated footage, and the edit loops seamlessly. Use for motorcycle, car, sport, product, or fashion hype reels, beat-synced montages, "mask transition" edits, or matching a reference reel that changes looks on every beat without plain cuts. Runs locally with FFmpeg, Apple Vision cutouts on macOS, and frame-checked hit sync.
---

# Hype mask edit

Input: a music track, footage (the user's own or licensed stock), and optionally
a reference reel. Output: a 1080x1920 HyperFrames project in
`video-projects/<slug>/` with `hype-plan.js`, `shots.json`, `index.html`, a
rendered MP4, and `VERIFY.md`.

A worked example built from these files: [reference-teardown.md](references/reference-teardown.md)
explains the reel the style comes from, and [templates/example/](templates/example/)
holds the full 32-state composition that matched it with stock footage.
[templates/example-fast/](templates/example-fast/) is the faster rebuild: 80
states on the 16th-note drum grid, with frame breaks, stacked bands, a pop-out,
and slow-motion glides, opening on one rider in one shot.

## The style in nine rules

1. **Transform, don't cut.** Change state on the hit, but carry the eye with an
   anchored subject, a mask edge, or an object wipe, so the reel feels like one
   shot mutating.
2. **Anchor one subject.** Helmet, face, product, or rider sits at the same x/y and
   scale in every matched state. This is what makes 0.5 s states readable.
3. **Sandwich the layers.** Plate, then a shape window of other footage, then the
   subject cutout overlapping the window's edge.
4. **Vary the move, keep the family.** Use a different hard-edged shape on almost
   every hit; never repeat a move on consecutive states.
5. **Keep the base real and the inserts treated.** Dark, natural plates; extreme
   looks (thermal, negative, kaleidoscope, neon, mosaic) only inside windows or as
   short world swaps.
6. **The sound is the edit.** One state per hit, landing one frame before it.
   Ticks drive small moves (one bar per tick); a phrase repeats so hits become
   predictable.
7. **Contrast, not volume.** Build on ticks, show the true silence, slam the
   biggest hit, and hold clean for 0.4 s or more once or twice, ideally on a
   slow-motion glide (a moving camera, slowed and interpolated).
8. **Letterbox and loop.** A 16:9 band in a 9:16 frame, no text, and a last frame
   identical to the first.
9. **Open on one shot.** Until the first drop, keep one subject in one continuous
   camera move, and make every window a look of that same shot, in step with it.
   Viewers learn who the reel is about before the cuts speed up; unrelated shots,
   dark plates, and black frames in the count-in read as noise.

This style breaks the kit's general advice to keep one primary transition. Rules
2, 4, and 9 keep it coherent; never drop them.

## Setup

- Create the project with `npm run new-video -- <slug>`. Set `meta.json` and the
  root to 1080x1920. Replace the starter `DESIGN.md` with the palette, outline
  colours, motion rules, and "What NOT to Do" for this edit.
- **Music:** a track the user owns or has licensed. A reference's own audio is for
  private study only; say so in `DESIGN.md` and never publish it. See
  [footage-and-music.md](references/footage-and-music.md).
- **Footage:** the user's clips or free-licence stock, recorded in
  `assets/footage/SOURCES.md`. One shoot or one subject reads best.
- **Tools:** FFmpeg everywhere. Automatic cutouts need macOS with `swiftc` (Xcode
  Command Line Tools). Elsewhere, pass a matte video from any matting tool.

## Workflow

1. **Study the reference** with `analyze-reference` when one is given. Note its
   phrase, slam, silences, holds, shape family, and anchor.
2. **Map the hits:** `node scripts/hit-map.mjs assets/audio/<track> --out assets/hits.json`.
   Read the summary line (hits, ticks, silence, phrase). Listen when you can, and
   adjust `--sensitivity` if accents are missing. See [rhythm.md](references/rhythm.md).
   For a faster edit (or when one state per hit feels slow), also run
   `node scripts/grid-accents.mjs assets/audio/<track> --hits assets/hits.json --out assets/hits-dense.json`
   and plan on the kicks, claps, and hat runs between the hits.
3. **Plan the states** in `hype-plan.js`: one state per hit, ticks for builds, and
   free states for silences and decays. Give each state an `id`, `at`, `on`,
   `shot`, and `move`. Times lead the hit by one frame. Copy
   [templates/example/hype-plan.js](templates/example/hype-plan.js) as the shape.
4. **Prepare shots.** List them in `shots.json`, then run
   `node .claude/skills/hype-mask-edit/scripts/prep-shots.mjs video-projects/<slug>`.
   It conforms clips to the band, anchors heads or subjects so matched shots line
   up, applies grades and looks, and cuts subjects out as alpha WebM. Check every
   output on a contact sheet and every cutout over a coloured background before
   building. See [shots-and-cutouts.md](references/shots-and-cutouts.md).
5. **Build `index.html`.** Copy [templates/hype-mask.js](templates/hype-mask.js)
   to `assets/`. Give each state non-timed `.layer` wrappers holding one timed,
   muted `<video>`; z-index rises with time. Read every time from the plan with
   `T(id)`; never retype it. Pick moves from [mask-moves.md](references/mask-moves.md).
6. **Verify.** Run lint, `node scripts/validate-hit-sync.mjs video-projects/<slug>`,
   and preflight. Then render a draft and check it against the
   [quality bar](#quality-bar). Write the evidence into `VERIFY.md`.
7. **Render the final** with `--quality high` after every check passes.

## HyperFrames rules for this style

- A video shows only between `data-start` and `data-start + data-duration`. End
  each one on the truncated time of the state that covers it, and keep
  `data-media-start + data-duration` within the conformed clip length.
- Give every video its own `data-track-index`. Two videos with the same source,
  start, and duration trigger `duplicate_media_discovery_risk`; change one
  duration by 0.001 s.
- When a plate and its cutout start at different times, use `data-media-start`
  on the later one so their motion stays in sync.
- Cutouts are VP9 WebM with `yuva420p` alpha; HyperFrames renders them transparent.
- Windows are SVG `clipPath`s on the wrapper, animated with GSAP `attr` tweens.
  Outlines live in a separate SVG, so hide them with `win.end(tl, t)` when the
  layer ends.
- Give each kind of camera move its own element: punches and shakes on `#cam`,
  stepped zooms and filters on an inner `#zoom`, tilts on `#band`. A `tl.set` on
  a property that a running tween also animates is lost when the renderer seeks.
  Animate wrappers, never the videos.
- Round each `data-media-start` down to just below its frame (5/30 s is `0.166`,
  not `0.167`). The renderer drops a frame whose timestamp falls before the
  start, and a 2-3 frame clip then fails its frame-coverage check.
- Keep `data-start="0"` on the root; HyperFrames lint requires it.
  `scripts/preflight.mjs` reports that as a blocker when inline videos exist. The
  demo rendered correctly with it, so follow lint and note the preflight message
  in `VERIFY.md`.

## Quality bar

- `validate-hit-sync`: 0 failures, and every hit used unless a skipped hit is a
  deliberate hold.
- Matched states: the subject's head or box moves less than about 3% of band
  width between swaps (check a three-up frame with a grid).
- No move repeats on consecutive states; no move appears more than twice in 15 s.
- At least one build, one silence or inhale, one slam, and one or two clean holds.
- `breakdown.mjs` on the draft: hits matched within one of the reference's count,
  offsets of -1 or 0 frames, and an average luma near the reference's.
- Loop: mean absolute difference between the first and last frames below 2/255.
- Full-size frames at every hero state and transition: no black frames, cutout
  halos, unintended gaps, or outlines left behind.
- Audio: the render's hit map matches the source track (proves sync); loudness
  close to the source.

## Talking-head footage

For speech-led reels, use `short-form-edit`. This style fits there only as a 2-4 s
burst: the speaker is the anchored subject, windows open behind them, and speech
stays clear.

## References

- [reference-teardown.md](references/reference-teardown.md): measured breakdown of the source reel and why it works.
- [mask-moves.md](references/mask-moves.md): every `HypeMask` preset and layering trick, with code.
- [rhythm.md](references/rhythm.md): hit maps, the plan file, the one-frame lead, and section patterns.
- [shots-and-cutouts.md](references/shots-and-cutouts.md): `shots.json`, anchoring, grades, looks, and cutouts.
- [footage-and-music.md](references/footage-and-music.md): sourcing, provenance, and rights.
- [templates/example/](templates/example/): the demo's `index.html`, `hype-plan.js`, and `shots.json`.
- [templates/example-fast/](templates/example-fast/): the fast rebuild's generators. `plan-src.mjs` writes the plan from grid slots, `build.mjs` writes `index.html` from a layer table, and `timeline.js` holds the moves.
