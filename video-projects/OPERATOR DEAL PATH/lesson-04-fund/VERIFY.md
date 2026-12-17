# VERIFY: Operator Deal Path · Lesson 04: Fund (v1)

Render `renders/operator-deal-path-lesson-04-fund-v1.mp4` (6:42.2, 1920x1080, 30 fps) ->
`../deliverables/operator-deal-path-lesson-04-fund-v1.mp4`. Built with proptix-editing-v5.

## Voice (source `source/fund-vo-sage.mp4`, HeyGen Sage, 6:36)
- Speech 3.1-393.3 s, nothing after it: `vo-raw.wav` = full extract.
- `px5-scenes.py`: 11 scenes, no DROPOUT, take vs script 0.981; paragraphs 10+11 share a scene; all 12 present.
  Checked with medium.en: "Financial discipline" (small.en heard "the essential") and "$1.5 million" (= "one point five
  million dollars"; Whisper adds $ only when "dollars" is spoken). **No HeyGen retake needed.**
- `px5-voice.py --land "In this presentation=3.45" --pause "a critical milestone=1.4"`: natural gap after the welcome
  line 1.16 s, no padding; voice 394.63 s. "100%" confirmed in the render (155.3 s) after the reorder fix.

## Captions
- Caption copy shows figures as numerals (`c05`: 100%; `c07`: $1.5 million, $250,000, $1.15 million, $1.4 million,
  $100,000) and "sources and uses" unhyphenated (`c04`, `c12`); `script/original/` keeps the script as supplied.
- Aligner onsets corrected from voice RMS: "$1.5" 203.52 -> 203.08 s, "$1.4" 214.15 -> 213.88 s
  (aligner output kept as `assets/transcript.aligner.json`).
- `px5-qa-captions`: 198/198 matched, 0 late/early/brief/flicker; one "cut" (a caption hands over 0.22 s before
  "formal" ends, at 5:10). Report `review/QA-REPORT.md`.

## Build and gates
- Build warning: 11 s on the peak-shortfall takeaway while spoken, accepted.
- Preflight passed, lint 0 errors. Snapshots `snapshots/s1` read; nothing touching or clipped (funding-gap list row 4
  checked at full size: ~35 px above the takeaway).
- `px5-qa-layout --step 0.25`: 0 issues. `px-audit`: no FAIL, -16.3 LUFS, -3.3 dBTP, longest hold 3.33 s (the still).
- Strips `review/strip-opening.png` (still ~3.3 s), `review/strip-money.png` read.
- Final render transcript vs script 0.986: number formatting only.

## Not checked
- Not listened to by a person.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-deal-path-lesson-04-fund-v2.mp4` = v1 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v3)

The v2 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-04-fund-v3.mp4` = v1 with `cover/cover-v3.png`: the original
left side (logo lockup, LESSON 04 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v2: after the join every video packet and the whole audio byte-identical to v1; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v2 removed from deliverables (copy in
`renders/`).
