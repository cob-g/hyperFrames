# VERIFY: The six STRIDE tabs, v2

Deliverable: `renders/stride-tabs-v2-final.mp4`, 1:50.05, 1920x1080, 30 fps, H.264 10.0 Mbps CBR, AAC
256 kbps. Master: `renders/stride-tabs-v2-master-crf10.mp4`. Draft: `renders/stride-tabs-v2-draft.mp4`.

## Structural gates
- preflight: all checks passed. `hyperframes lint`: 0 errors, 0 warnings (the logo's cold-open and recap
  copies are CSS backgrounds, which clears the duplicate-media warning). `validate`: no console errors,
  51 text elements pass WCAG AA.
- Builder dry run: no warnings (no ring outside its view or under the caption zone, no hold > 5.5 s).

## Measured on the final
- -16.2 LUFS integrated, true peak -1.4 dBFS, LRA 3.2 LU. Black frames: none.
- Voice onsets in the render (tut-onsets.py, offset 1.6): S is 16.64, T is 29.99, R is 41.13, I is
  51.44, D is 64.51, E is 83.05 (voice time). Each matches its step label and ring time to within
  0.05 s (D within 0.14 s).
- Camera: 43 moves, 17 returns to base (`work/cues.json`).

## Visual review
- 32 snapshots, a 1 fps strip of the whole draft, and 13 frames from the final (`review/`). Checked:
  in-hold-out-base rhythm through every chapter; at base the whole app shows with no cursor, no account
  name (filled) and no scoring status line (filled); logo, step badge, notes and rail sit in the top
  bar; only the caption pill covers the app and no ringed element sits under it; recap shows the logo,
  three lines and "Up next".
- Known: the "Scoring..." button is visible at base on the Target page; the Deal Zone page is mostly
  empty at base (short holds); body text is soft at 2x+ zoom (source bitrate 0.41 Mbps).

## Not verified by ear
Audio was checked by measurement only. Listen for the softer "out" whoosh on each return to base (17
of them) and say if it is too busy; `sfx.mute: ["out"]` in tut-plan.json removes it.

---

# v2.1 (calm camera): owner feedback "the zooming is too much, a border highlight is enough"

Deliverable: `renders/stride-tabs-v2.1-final.mp4`, 1:50.05, 1080p30, 10.0 Mbps, AAC 256 kbps.
v2.0 files are kept (`renders/stride-tabs-v2-*.mp4`, plan and cues in `archive/v2.0/`).

- Camera: 2 gentle zooms (was 25): the Target description (32.9-37.75 s voice) and the Deal Zone card
  (69.7-73.9 s), 1.6x at most, 1.2 s in / 1.1 s out, sine ease. Everything else is highlighted with
  outline rings at the whole-app view (56 rings; six tab rings added on "once you understand the
  sequence" to keep the ending moving).
- lint 0 errors / 0 warnings; -16.2 LUFS, true peak -1.5 dBFS; no black frames; step onsets in sync
  (16.64, 29.99, 41.13, 51.44, 64.51, 83.05).
- 22 snapshots + a 0.5 fps strip read: the camera sits still at base nearly all the time; every ring
  sits on the named element; no ring hides behind the caption pill.
- Known: one 7.6 s stretch (Deal Zone, "some functions are still being developed") has only the amber
  ring and captions changing, within the 6-8 s limit.

---

# v2.2: no header, cropped sides, rings on the real button edges (2026-11-20)

Deliverable: `renders/stride-tabs-v2.2-final.mp4`, 1:50.05, 1080p30, 10.0 Mbps, AAC 256 kbps.
v2.1 files kept (`renders/stride-tabs-v2.1-*`, plan/rects/cues in `archive/v2.1/`).

- Header removed (`"header": false`); base framing cropped to plate x 140-1780 (1.17x, top anchored),
  so the app fills the frame edge to edge.
- Rings snapped with `tut-snap.py`: buttons, input and card trace their own border and corner radius
  (My Suburbs 320-478 x 294-340, radius 6); tabs share the active pill shape; text phrases snap to
  word gaps (the pipeline ring was tightened to stop at "pipeline").
- Camera: 1 zoom (Target description, 1.6x) and one same-scale slide at 23.4-25.1 s that lifts
  "Strategic Recommendations" clear of the caption pill; the Deal Zone zoom was dropped (the card reads
  at base).
- lint 0/0, validate clean; -16.2 LUFS, true peak -1.5 dBFS; no black frames; step onsets in sync.
- Read: 26 snapshots + full-size crops of the My Suburbs and pipeline rings.
- Lost with the header: step labels ("Step n of 6"), note pills ("Coming later", "Test the numbers")
  and the step rail. Captions carry those words now; the mute test relies on captions + rings.
- Dry run (2026-11-20 recheck): one warning, the 74.4-82.0 s Deal Zone hold (7.6 s, D-tab ring and
  card ring only; inside the 6-8 s limit, carried over from v2.1). The earlier "recs under the caption
  zone" warning was a false alarm (the 23.4 s slide is at base scale; the ring sits above the pill in
  the render) and the builder now checks slides like base.
