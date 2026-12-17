# VERIFY: 7-Day Deal Cycle, Day 02: Choose Your Target Market

Built with `proptix-editing-v5`. Deliverable: `../deliverables/7-day-deal-cycle-day-02-v1.mp4` (570.4 s, 9:30).

## Voice (Sage, HeyGen, `source/Day-02-VO.mov`, 582 s)
- px5-scenes: 14 scenes = 14 paragraphs, NO dropouts, every paragraph present, take vs script 0.991. "a headline median
  price" and "Use Fit, Needs Checking" confirmed with medium.en; "which we'll start" is heard as "will" by both models
  (accent, as in earlier lessons). "CircleO" is heard as "circulo"/"circular" (ASR). No retake needed.
- Paced: 0.6 s lead, "Yesterday you defined" at 5.25 s, 1.4 s at each scene boundary and after "and work consistently".
- Caption copy: three em dashes -> ":" / ","; "Here is the sequence" -> "Here's the sequence" (what Sage says; the
  1:2 match had timed "Here" into the chapter pause). Supplied text in `script/original/`.

## Cover
`cover/cover.json` -> v2: "DAY 02", "Choose Your / Target Market" (titleSize 106: new optional px5-cover field, the
118 px title touched the rings), panel MY MARKET.

## Checks
- Build: only a 14 s stretch warning. Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1`, `s2` read; fixed: six chips running past the margins (now four), a 25 s stretch in ch02
  (third beat added).
- px-audit no FAIL: 570.37 s, no black frames, longest hold 5.03 s (the still), -16.1 LUFS, -3.1 dBTP.
- Whole-film strip read. Whisper on the final render vs the caption script: 0.988 (ASR spellings of Proptix, CircleO,
  shortlist, watchlist only).

## Not done
- Not listened to.

## 2026-11-23: new cover only (v2)

`../deliverables/7-day-deal-cycle-day-02-v2.mp4` = v1 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical; full decode clean.
