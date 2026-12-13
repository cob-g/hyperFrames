# VERIFY: Operator Deal Path · Lesson 05: Deliver (v1)

Render `renders/operator-deal-path-lesson-05-deliver-v1.mp4` (6:02.6, 1920x1080, 30 fps) ->
`../deliverables/operator-deal-path-lesson-05-deliver-v1.mp4`. Built with proptix-editing-v5.

## Voice (two HeyGen recordings, Sage)
- `source/deliver-vo-sage-part1.mp4` (~/Movies/Deliver 1.mp4, speech 3.05-329.1 s) = paragraphs 1-11;
  `source/deliver-vo-sage-part2.mp4` (~/Movies/Deliver2.mp4, speech 2.12-24.7 s) = paragraph 12.
- `vo-raw.wav` = part 1 [0, 330.6] + part 2 [1.1, 25.9] at +0.2 dB (-18.6 vs -18.8 dB), 2.5 s natural gap.
- `px5-scenes.py`: 7 scenes (HeyGen scenes held two paragraphs each), no DROPOUT, take vs script 0.983; all 12
  paragraphs present. **No retake needed.** Differences: "program", "mobilization", "realized", numbers as digits.
- `px5-voice.py --land "In this presentation=3.45"` + `--pause ...=1.4` at "using real money", "beside every item",
  "the profit buffer", "the decision we need", "has been busy" (paragraph starts inside a scene): natural gap after
  the welcome line ~1 s, no padding; voice 355.03 s.

## Captions
- Caption copy: `c07` figures as numerals ($140,000, $35,000, $18,000, $87,000); `c04` "ready to start", `c10`
  "forecast to complete", `c05` "critical path / on time / at risk" unhyphenated. `script/original/` as supplied.
- Aligner onset corrected from voice RMS: "$140,000" 186.54 -> 185.96 s (`transcript.aligner.json` kept).
- `px5-qa-captions`: 172/173 matched, 0 late/early/cut/flicker; "mobilisation." unmatched (ASR spelling); one "brief"
  equal to its spoken length.

## Build and gates
- Build warning: 12.5 s on the weekly-rhythm page (a "Visibility over time, money and quality" card added on
  "You don't personally need" to break a 16.5 s hold), accepted.
- Preflight passed, lint 0 errors. Snapshots `s1`, `s2`; fixed: the added card touching the takeaway box, a wrapped
  register label ("Owner, due date").
- `px5-qa-layout --step 0.25`: 0 issues. `px-audit`: no FAIL, -16.3 LUFS, -3.0 dBTP, longest hold 3.8 s.
- Strips `review/strip-opening.png`, `review/strip-money.png`. Final render transcript vs script 0.981 (spelling and
  numbers; an invented "thank you" in the silent end card).

## Not checked
- Not listened to by a person (the part 1 -> part 2 join is at the start of the checkpoint, ~5:32).

## 2026-11-23: new cover only (v2)

`../deliverables/operator-deal-path-lesson-05-deliver-v2.mp4` = v1 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v3)

The v2 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-05-deliver-v3.mp4` = v1 with `cover/cover-v3.png`: the original
left side (logo lockup, LESSON 05 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v2: after the join every video packet and the whole audio byte-identical to v1; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v2 removed from deliverables (copy in
`renders/`).
