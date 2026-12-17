# qa-depth.mjs: what each check does and why it exists

Run it twice per draft: after the build (static) and after the render (`--render`). It writes
`work/qa/QA-REPORT.md`, 30 fps sheets of every takeover's entrance and exit, and 2 fps strips; it exits 1 on any
ERROR. It was validated against a control: the prototype render (with a known early-visible dot) fails S1 with three
errors; the fixed build passes with 0 errors / 0 warnings.

## Static (index.html, depth-plan.json, cues.json, media)

- **S1 shows before its entrance** (ERROR). The builder pre-sets every element to its first tween's `from` at t = 0
  (so things are hidden until their entrance). If that `from` is visible but the element was authored hidden (inline
  `opacity:0` or a CSS class with `opacity: 0`), it sits on screen from the container's start. Fix: `set(sel, 0,
  { opacity: 0 })` before the tween. Caught: ring pulses, spark dots, the fill shimmer, the timeline's travelling dots.
- **S2 duplicate ids** (ERROR) - one tween animates two things, or one never animates (the Creative Elevation build had
  this). **S3 dangling selectors** (warn) - GSAP silently ignores ids that don't exist.
- **S4 overlapping opacity tweens** (warn) - two authorities on one element at once render as flicker in the assembled
  page. Caught: hook card fades longer than the clip interval.
- **S5 blend modes** (warn) - `mix-blend-mode` composited onto the wrong layer in render (the X stamp went grey with
  its phone). Use `filter` on the media.
- **S6 timing** (warn) - tweens after the end; takeovers longer than 9 s.
- **S7 media** - `<video>` without an id (ERROR: frozen in render); missing files (ERROR); clip edges brighter or darker
  than 12 px inside by > 30 (warn: a player border, crop 3 px inside).
- **S8 owner rules** (warn) - music/bed set; bounce/back/elastic eases.
- **S9 kit gates** - `scripts/preflight.mjs` and `npx hyperframes lint` (ERROR on failures/errors, warn on lint warnings).
  `--no-lint` skips them.

## Render (`--render renders/<file>.mp4`), on 96x54 grey frames at 30 fps

- **R0** duration matches the composition (ERROR if off by > 0.15 s).
- **R1 black frames** (mean < 6, sd < 4) - a layer went missing (namespaced SVG defs, a crashed media element).
- **R2 white frames** (mean > 236, sd < 10) outside +-0.5 s of a planned `white flash` cue.
- **R3 one-frame pops** - a frame that differs from both neighbours (> 24) while they agree (< 7).
- **R4 empty takeovers** - inside a takeover (after 0.8 s, before the last 0.3 s) a dark, flat screen for > 1 s
  (content that never arrived, e.g. an anchor resolved too late).
- **R5 audio** - true peak must be below -1.0 dBFS (ERROR; the AAC encode adds ~1 dB to the WAV master, so the builder
  limits at 0.72); integrated loudness -15 +/- 1.5 LUFS (warn).
- **R6** sheets for the human look.

## What it cannot see (look at the sheets)

A transition that is two moves instead of one; a flip where the back shows through; text spilling out of a card; a
graphic under the facecam bubble or the caption pill; a number on screen that differs from the spoken one; a beat on
the wrong mention of a repeated word (the dry run's said-vs-shown lines catch most of these). Measured is not heard:
listen to the mix before delivery and say in VERIFY.md whether you did.
