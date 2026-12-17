# The six STRIDE tabs, v2: edit notes

Same sources, transcript, onsets and said-vs-shown table as v1
(`../Technology-tutorial/EDIT-NOTES.md`). Skill: `technology-tut-editing-style-v2`. Rebuild from the kit
root with `node .claude/skills/technology-tut-editing-style-v2/scripts/build-tut-v2.mjs video-projects/Technology-tutorial-v2`.

## What v2 changes (the owner's requests)

1. **Back to base after zooms.** The camera's base is the whole app. 43 moves, 17 of them returns to
   base: zoom on the named thing, hold, back to the whole app, zoom again when the voice names the next
   thing. Zoom-to-zoom pans only between neighbours in one sentence (step bar to snapshot rows, Target
   title to its description, D tab to E tab).
2. **Full-screen recording.** The app fills the whole width (1920 x 984) under a 96 px white top bar.
   The bar holds the logo, step badge and title, notes and the S·T·R·I·D·E rail. Only the caption pill
   sits over the app, at its bottom; zooms keep their subject above it.
3. **Logo top left.** `assets/brand/logo.png` (from "Blue geometric house logo with proptix.ai.png":
   near-transparent speckle fringe removed, trimmed, 144 px tall) in the top bar, on the cold open and on
   the recap.

## Plate changes for a full-screen base

- Account name and avatar: removed with a fill in the nav colour on every plate (v1 blurred them). A
  blur would sit on screen at every base hold.
- Target page: the "Showing 0 of 50 suburbs scored so far. Continuing evaluation..." line is filled
  with the page colour (a loading indicator, now visible at base). The small "Scoring..." button is
  still visible at base on the Target page.

## Still not possible from this recording

Unchanged from v1: no Real Estate or Execute page, empty Investigation and Deal Zone, map still scoring
(no suburbs), soft source text, no S-tab click, "Up next: Lesson 0.3" inferred from the file name.
v2 adds one: at base the Deal Zone page is mostly empty white, so its base holds are kept short.

## v2.1: calm camera

The owner found the zoom-base-zoom rhythm dizzying ("highlighting it with a border is enough"). v2.1
keeps every ring, label, note and caption, stays at the whole-app view, and zooms only twice, gently,
on small body text. To rebuild v2.0, copy `archive/v2.0/tut-plan.json` over `tut-plan.json`.

## v2.2: no header, cropped sides, exact button rings

Owner: the header is not needed; use the left/right space; a highlight should trace the button's exact
border (the 0:49 My Suburbs ring sat off the button). Plan: `"header": false`, `"base": [140, 1780]`;
rects snapped with `tut-snap.py` (spec in `work/rects.json`). v2.1 is in `archive/v2.1/`.
