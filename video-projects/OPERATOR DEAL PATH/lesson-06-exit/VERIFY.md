# VERIFY: Operator Deal Path · Lesson 06: Exit (v1)

Render `renders/operator-deal-path-lesson-06-exit-v1.mp4` (6:15.8, 1920x1080, 30 fps) ->
`../deliverables/operator-deal-path-lesson-06-exit-v1.mp4`. Built with proptix-editing-v5. The end card points back
to Lesson 01 · Find (the script: "From here, you return to Find").

## Voice (source `source/exit-vo-sage.mp4`, HeyGen Sage, 6:20)
- Speech 3.9-378.7 s with a 13.2 s silence before paragraph 12 (340.9-354.1 s), nothing after: `vo-raw.wav` = full.
- `px5-scenes.py`: 8 scenes, no DROPOUT, take vs script 0.982; all 12 paragraphs present. "Never claim" (small.en
  heard "The claim") confirmed by medium.en and voice energy (onset 151.48 s, no cut). **No retake needed.**
- `px5-voice.py --land "In this presentation=3.45"` + `--pause ...=1.4` at "written months ago", "what actually
  happened", "the finance structure", "more informed coaching"; the 13.2 s gap became a 1.4 s break; voice 368.22 s.

## Captions
- Caption copy `c06` figures as numerals ($1.3 million, $1,220,000, $80,000); `script/original/` as supplied.
- Aligner timing corrected from voice RMS + render transcript: "obligations," 209.88 -> 209.48 s ("settlement" had been
  split onto its own 0.8 s caption). `transcript.aligner.json` kept.
- `px5-qa-captions`: 176/176 matched, 0 late/brief/cut/flicker. One "early" flag is false: the "$1,220,000 indicates..."
  caption shows at 163.39 s and "one million..." is spoken from 163.38 s (the checker matched it to "indicates").

## Build and gates
- Build warning: 12 s on the hold-or-refinance takeaway while spoken, accepted. A 17.75 s hold on "Close the record"
  was broken up with a project-scorecard view.
- Preflight passed, lint 0 errors. Snapshots `s1`-`s3`; fixed: cards touching the takeaway (Revenue/profit/cash:
  merged into one card), six sell-campaign chips running to the frame edges (shorter labels), loop chips touching the
  wrapped timeline labels, a 1 s register-tag flash.
- `px5-qa-layout --step 0.25`: 0 issues. `px-audit`: no FAIL, -16.3 LUFS, -2.8 dBTP.
- Strips `review/strip-opening.png`, `review/strip-money.png`. Final render transcript vs script 0.994.

## Not checked
- Not listened to by a person.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-deal-path-lesson-06-exit-v2.mp4` = v1 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v3)

The v2 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-06-exit-v3.mp4` = v1 with `cover/cover-v3.png`: the original
left side (logo lockup, LESSON 06 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v2: after the join every video packet and the whole audio byte-identical to v1; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v2 removed from deliverables (copy in
`renders/`).
