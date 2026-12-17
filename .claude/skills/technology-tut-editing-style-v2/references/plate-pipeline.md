# From screen recording to clean plates (v2: use scripts/tut-plates-v2.py)

A SaaS page is mostly still while the narrator talks; what moves is the recorder's cursor, loading bars
and hover states. So the edit does not play the recording. It takes one clean still ("plate") per page
state and moves a virtual camera over it. That removes the cursor, the loading states and the recorder's
timing (the recording is usually much longer than the voice), and keeps every pixel real.

## 1. Survey

`python3 scripts/tut-survey.py <recording> work/survey` prints the bitrate, the content bounds (crop) and
every page change, and writes contact sheets. Read every sheet. Then cut timestamped strips around each
page change to see what was clicked:

```sh
ffmpeg -ss <t-2> -t 6 -i <rec> -vf "fps=2,crop=<crop>,scale=640:-2,tile=4x3" -frames:v 1 work/strips/x.png
```

(This ffmpeg build has no `drawtext`; count frames to get times.)

The suggested crop is a starting point: recorders often leave a thin dark strip or scrollbar at the
bottom that reads as content (the STRIDE recording's bottom rows 1022-1032 were Loom UI; the crop used
y 37-1020). Check the first and last rows of a crop at full size before making plates.

Look for: recorder pages (Loom library etc.: cut), letterbox and recorder strips (crop), account names
and emails (redact), loading bars, spinners, "0 of N" counters (never a plate), empty states (allowed, but
report), soft text (report), and which clicks are real.

## 2. Segments and plates

Pick, for each page state, a segment with no loading and no state change (hover pills count as state).
Write `work/plates.json` and run `python3 scripts/tut-plates-v2.py <project>`.

- The temporal median removes anything that moves. A cursor that **never moves** in the segment
  survives. Fix it with a `patch` copied from an identical region of another plate (inactive tabs,
  labels). For an active (tinted) control, copy the inactive label and set `tintAt` to a pixel inside
  the active pill: the white background becomes the pill colour and the text stays.
- Patching with a regular-weight label where the original is bold is acceptable for a 1-2 frame-px
  difference; never patch in a different word or state.
- v2: remove account names and avatars with a `fill` on every plate (`"plate": "*"`, colour sampled
  from the nav bar next to them). A blur blob would sit on screen at every base hold.
- v2: `fill` transient loading lines ("Showing 0 of 50 scored...", progress bars) with the page colour.
  Never fill real content.
- Plates are saved at 2x (Lanczos + mild unsharp). Plate px stay the coordinate system.
- Check `work/plates/clean_*.png` for leftover cursor smudges before going on.

## 3. Rects

Measure every element the voice names: tabs, buttons, headings, the exact phrase in a sentence
("chosen location, radius, and strategy"). Write `work/rects.json`, then run
`python3 scripts/tut-rects.py <project>` and look at every `rects_<plate>.png`. A phrase box should
start on its first letter; estimate x from characters x font advance, then check by eye.

## 4. Framing rules that came out of review (v1; see base-camera.md for v2)

- **Nav bar shots:** use a rect that stops before the account area (it is clamped to the top of the
  page, so the page under it shows too).
- **Viewport aspect:** the frame is as wide as the app, so a wide rect makes a tall view; a view
  that is width-limited also shows a lot vertically. To keep something out (a status line), raise the
  scale until the view height ends above it, and set `cy`.
- **After a click to a sparse page:** move the camera to the page's content right after the click
  (0.2-0.4 s). Holding the nav framing on a nearly blank page looks broken.
- **Passing something you must not show:** a fast move (`dur` 0.7) with `blur: true`.
- **Body text:** 14-16 px source text needs ~2x to read on a phone. That costs context, so ring a
  phrase at 1.4-1.7x and let the caption carry the words.
