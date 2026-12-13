# Day 07: Review and Set Your 30-Day Target: verification

Deliverable: `../deliverables/7-day-deal-cycle-day-07-v1.mp4` (render `renders/day-07-review-and-30-day-target-r2.mp4`, 635.6 s, 10:36).
Cover: `cover/cover-day07-v1.png` = `../deliverables/7-day-deal-cycle-day-07-cover.png` (v5 cover design, panel MY 30-DAY PLAN).

## Voice
- Source `source/Day-07-VO.mov` (727.2 s; speech ends at 627.2 s, the rest is silence). 14 scenes, no dropouts, all 14
  paragraphs, last line intact. No team notes; nothing cut. The pasted script had three stray line breaks ("The strongest
  insight...", "Do not allow rejected...", "The next cycle may involve..."): each joined to the paragraph above, which
  matches Sage's scene gaps.
- Take vs script 0.996; "option"/"action" and "feasibility"x2 checked with medium.en: Sage says the script words. No regeneration.
- `px5-voice.py --land "Over the past six days=5.25"`: 13 chapter breaks at 1.4 s; voice 627.98 s.

## Gates (render r2)
- Preflight 0 errors; lint 0 errors (track-density advisory only). Layout QA 0 issues at 0.25 s steps.
- Snapshot fix: the 6-item checklist in ch05 overflowed under the caption pill (layout QA missed it); replaced with a 3x2 card
  grid + key takeaway with a struck aside.
- Builder warning accepted: 25 s "without a new element" from 503 s in ch12 counts only new cards; the card's footer
  (515.5 s) and outline (524.9 s) change the screen in between.
- Render 1 caption QA: one "cut" (cap20 "...for the next thirty" / "days..."): speech continuous, the length break split
  "thirty days". Added opt-in `captions.numberGlue` to build-proptix-v5.mjs (off by default, v5 reproduction unchanged)
  and set it here; 3 captions re-broken ("the next / thirty days", "every time / one property fails", "complete / four
  evidence-supported feasibilities").
- px-audit (r2): no FAIL (-16.2 LUFS, -3.2 dBTP, no black frames).
- Whisper of render 1 (same audio) vs script: 0.996, only ASR spellings.
- Caption QA (r2): 310 captions, 309 matched, median lead 0.06 s, 0 late / early / cut; 2 flags checked by hand
  (`review/qa-notes.json`). Report `review/QA-REPORT.md`: PASS.
- Strips: `review/strip-open.png`, `review/strip-end.png`.
- Not listened to end to end.

## Opener-card fix (2026-11-19, new version)
- The user found opener "rings" card text running past the card border (Day 03 v1/v2, Day 04 v1, Day 07 v1). The layout
  QA then had no check for it. Fixed: rings cards grow with their text (builder), shorter lines where they wrapped,
  px5-qa-layout gained a "spill" check. Re-rendered; layout QA 0 issues at 0.25 s (spill included), audit no FAIL,
  caption QA 0 late/early/cut with the same hand-checked flags. Opener frame checked in the final render.

## 2026-11-23: new cover only (v3)

`../deliverables/7-day-deal-cycle-day-07-v3.mp4` = v2 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v2; SPS/PPS, frames, duration identical; full decode clean.
