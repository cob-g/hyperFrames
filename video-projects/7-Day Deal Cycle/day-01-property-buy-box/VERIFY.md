# VERIFY: 7-Day Deal Cycle, Day 01: Define Your Property Buy Box

Built with `proptix-editing-v5`. Deliverable: `../deliverables/7-day-deal-cycle-day-01-v1.mp4` (688.8 s, 11:29).

## Voice (Sage, HeyGen, `source/Day-01-VO.mov`, 736 s; the user gave no path, found at the repo root and in ~/Movies)
- px5-scenes: 13 HeyGen scenes (31 script paragraphs), NO dropouts, every paragraph present, take vs script 0.996.
  "But remember, these are signs..." confirmed with medium.en (small.en dropped "But"). No retake needed.
- Paced: 0.6 s lead, "Today, we're going to do" landed at 5.25 s, 1.4 s at every scene boundary and at 10 chapter starts
  that fall mid-scene (--pause). 681.2 s.

## Cover
`cover/cover.json` -> v2: "7-DAY DEAL CYCLE", "DAY 01", "Define Your / Buy Box", panel MY BUY BOX.

## Checks
- Build: only the 31.5 s warning on "Property type vs. opportunity", overstated (two card outlines land inside it).
  Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1`, `s2` read; fixed: an empty checklist frame (opening card added), a duplicated tag;
  filled thin stretches (an opener chip, card outlines).
- px-audit no FAIL: 688.83 s, no black frames, longest hold 5.03 s (the still), -16.3 LUFS, -3.3 dBTP.
- Whole-film strip read. Whisper on the final render vs the script: 0.999 (floorplan / floor plan only).

## Not done
- Not listened to.

## 2026-11-23: new cover only (v2)

`../deliverables/7-day-deal-cycle-day-01-v2.mp4` = v1 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical; full decode clean.
