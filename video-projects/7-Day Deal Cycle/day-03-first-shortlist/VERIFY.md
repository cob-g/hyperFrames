# VERIFY: 7-Day Deal Cycle, Day 03: Build Your First Shortlist

Built with `proptix-editing-v5`. Deliverable: `../deliverables/7-day-deal-cycle-day-03-v1.mp4` (638.3 s, 10:38).

## Voice (Sage, HeyGen, `source/Day-03-VO.mov`, 794.9 s; silent after 628 s)
- px5-scenes: 14 scenes = 14 paragraphs, NO dropouts, every paragraph present, take vs script 0.991. "disciplined search"
  and "in Proptix" (heard "discipline", "and prop ticks" by small.en) confirmed with medium.en. No retake needed.
- Paced: 0.6 s lead, "On day one you defined" at 5.25 s, 1.4 s at each scene boundary (= chapter starts). 630.7 s.
- Script note: paragraph 13 contains "Daniel will connect ... once Dominic confirms the destination", which reads like an
  internal production note; Sage speaks it, so it is captioned as supplied. Flagged to the user.

## Cover
`cover/cover.json` -> v1: "DAY 03", "Build Your First / Shortlist" (titleSize 106), panel MY SHORTLIST.

## Checks
- Build: only the 18 s outro warning (static summary page while Sage closes). Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1`, `s2` read; fixed: ch13 pop-up half over the app header (centred, navy), ch12 struck title
  wrapping to two lines (shortened).
- px-audit no FAIL: 638.3 s, longest hold 5.03 s (the still), -16.2 LUFS, -3.2 dBTP.
- Opening strip read (`review/strip-open.png`). Whisper on the final render vs the caption script: 0.990 (ASR spellings
  and merges only; a trailing "you" is Whisper on the end-card sound effects, the voice ends at 630.7 s).
- Viewer QA (`review/QA-REPORT.md`): PASS. Captions 307, median lead 0.07 s; 4 flags checked by hand
  (`review/qa-notes.json`: ASR spelling/merges, one 0.78 s one-word label). Layout every 0.25 s: 0 issues.

## Not done
- Not listened to end to end.

## v2 (`../deliverables/7-day-deal-cycle-day-03-v2.mp4`, 626.8 s, 10:27)
- Removed from the voice and captions (user and I agreed it reads as an internal note; v1 keeps it): "Daniel will connect
  the action in this lesson to the live Proptix property search and pipeline route once Dominic confirms the destination.
  Until then, use the current platform navigation." Cut 568.22-579.71 s of the raw take at -76 / -66 dB with a 15 ms
  crossfade; the new pause before "CircleO teaches" is 0.58 s (Sage's normal sentence gap). v1 raw kept as
  `assets/audio/vo-raw-v1.wav`, the cut in `assets/audio/cut-v2.json`. Ch13 nav steps on the removed words dropped.
- px5-scenes: no dropouts. px-audit no FAIL (-16.2 LUFS, -3.2 dBTP). Whisper vs script 0.990 (ASR spellings only).
- Viewer QA PASS: 301 captions, median lead 0.07 s, same 4 hand-checked flags as v1; layout every 0.25 s: 0 issues.

## Opener-card fix (2026-11-19, new version)
- The user found opener "rings" card text running past the card border (Day 03 v1/v2, Day 04 v1, Day 07 v1). The layout
  QA then had no check for it. Fixed: rings cards grow with their text (builder), shorter lines where they wrapped,
  px5-qa-layout gained a "spill" check. Re-rendered; layout QA 0 issues at 0.25 s (spill included), audit no FAIL,
  caption QA 0 late/early/cut with the same hand-checked flags. Opener frame checked in the final render.

## 2026-11-23: new cover only (v4)

`../deliverables/7-day-deal-cycle-day-03-v4.mp4` = v3 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v3; SPS/PPS, frames, duration identical; full decode clean.
