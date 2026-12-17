# Prototype notes: how Creative Elevation was built

The prototype project was `video-projects/ryan-creative-test` (private, gitignored). Its notes, kept here so the
style can be rebuilt and judged against what was approved.

Brief: "my creative interpretation, incorporating refined motion graphics and visual storytelling while
maintaining your brand identity" - a version of Ryan-skills. Not a skill yet.

## Kept (brand identity)
Navy-black + gold #FCD444, Inter 900 type and tracked gold kickers, gold/dark chips, the dark caption pill,
the presenter's own lime-ringed facecam bubble (static, always on screen), the Vidorra callout, rings, the
sampled SFX palette, a voice-first -15 LUFS mix.

## Changed (storytelling)
Built on the video-storytelling skill: one persistent world, the camera is the edit, a spotlight, spatial open loops.
- **World + grammar**: one dark canvas. Left -> right = time (past -> now -> goal); up = growth; below the
  waterline = the hidden work. Gold = his growth / AI. The world never resets; nothing is redrawn.
- **Travelling subject**: the gold head (where Ryan is now). It pulses in, carries the date, climbs the growth
  curve with $500 riding on its tip, then travels the track to $30 short of gold.
- **Open loops**: the ghosted gold coin ($30 to go) and the three workflow stations (02/03 stay ghosted).
- **Story beats (Ryan's own order)**: name -> proof (curve) -> goal (silver -> ghost gold) -> method (AI videos
  feed the track; slideshows/organic struck and dropped) -> rewind left into the past: career drawn to scale
  (9 / 3 / ~4 yrs, a 6-7 month gold sliver ending exactly at DAY 1) -> payoff pull-back (16 years, then the
  2-week spike) -> fly to the promise (3 stations) -> iceberg: mirror selfies / shoe videos are the tip, the
  dive reveals the stations as the hidden mass -> station 01 lights, the camera pushes through its screen INTO
  the real app (invisible swap) -> app beats -> pull back out to the same dive window, station 01 lit.
- **Spotlight**: one element at full brightness; drawn elements stay legible at 0.42 (big type capped at 0.24);
  finished props retire to 0.
- **App phase**: rings on the sidebar items + chips that converge into one "ALL IN ONE" pill.
- **No music** (owner, 2026-11-26: liked the video, disliked the background music). Voice + element sound effects only.

## Files
work/world.mjs (the world, camera, spotlight, all story beats), work/build-creative.mjs (builder copy + world
+ converge), work/creative.css, work/edit.json + cut.mjs (raw order, 3 filler lines out, pauses > 0.42 s -> 0.26 s).

## Review history

- Cut: raw order, 95.27 s (92.3 s speech + 3 s closing hold), ends on "...my strategy and my workflow."
- Dry run: all camera moves and app beats on their phrases. Lint 0/0, preflight passed.
- Watched: 2 fps strips of all 95 s (v1); full-size key frames of every story beat (v2, v3); 15 fps contiguous
  strips of every camera move (rewind, payoff, fly-over, dive, push into the app + swap, swap back + pull-back):
  each reads as one gesture, no stop or pop, swaps invisible.
- Fixed after review: name over the counter, empty goal for 4 s, chip on the wrong "AI content", edge-hugging
  ghost cards, bright station screen, low tip framing, sparse ending, empty opening second, loud name in wide shots.
- Audio measured, not listened to: -14.9 LUFS, -1.3 dBFS; voice -37.1 / bed -51.3 / sfx -37.8 LUFS pre-mix.
- Known: cursor/play icon in clips come from the raw's app-player crops; 1:35 long (Ryan's full order to "my workflow").

## v4 (no music, 2026-11-26)
- Owner loved v3 but not the background music: bed removed (`music: false`). renders/ryan-creative-v4.mp4: lint 0/0,
  -14.9 LUFS, -1.1 dBFS; closing hold now -91 dB (was -41.5 dB with the bed outro). Picture unchanged.

## Packaging into the skill (2026-11-26)
- Ryan rebuilt from `templates/elevation-plan.example.json` with the skill: 1,162 of 1,175 animation ops identical to the
  approved v4; the rest are two prototype bugs the skill fixes (a duplicated group id, an out-of-order spotlight
  call that dimmed the gold AI label). Frames match v4 (>40 dB PSNR, identical in places) except at 0:46 (the fix).
- A second speaker ("Alex", 48 s, synthetic media) built from `templates/elevation-plan.short.example.json`:
  no date, ruler, iceberg or payoff; app beats section/tip/flow/payoff. It surfaced the camera-overlap and
  career-label collision cases, both now handled.

## The full-length edit (2026-11-26, video-projects/ryan-creative-full, approved "I like it")
- Whole raw (8:53 -> 8:01). Intro pacing identical to the approved 1:35 (cut decisions from the same Whisper
  transcript); captions from MMS force-aligned words mapped through the cut.
- Owner notes and what changed in the skill:
  - "the yellow circle starts moving without the line": every world line used dash draw-on, which rendered nothing
    until ~50 % and then the whole line -> clip-mask reveals following the dots (C1 checks it).
  - the bubble: the raw's own bubble is a rounded square, a circle, then a rounded square again -> prep-media detects
    the frames, the mask switches with the bubble sound (C4).
  - "change the format… two animation be seen is off" -> one designed format per highlight; prompt and vault added (C2).
  - endings: the iceberg pull-back "looks off"; a story "home" ending "you over do it"; approved: a simple end slate
    (C7).
  - "lower the sound effects" -> sfx -4 dB on long edits (C9); gold-light exits on takeovers (C3).
- qa-elevation.mjs was validated on the approved render (0 errors) and on sabotaged copies (C1, C2, C4, C7 each fail).
