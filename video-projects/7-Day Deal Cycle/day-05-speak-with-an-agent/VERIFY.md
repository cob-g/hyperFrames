# VERIFY: 7-Day Deal Cycle, Day 05: Speak With an Agent

Built with `proptix-editing-v5`. Deliverable: `../deliverables/7-day-deal-cycle-day-05-v1.mp4` (736.6 s, 12:17).

## Voice (Sage, HeyGen)
- `source/Day-05-VO.mov` (672.6 s): only paragraphs 1-11 (11 scenes, all clean, no dropouts); silent after 590 s.
  Paragraphs 12-14 missing -> user supplied `source/Remaining-VO-Day-05.mov` (152.9 s): 3 scenes, no dropouts, 0.989.
- Spliced at 591.5 s (digital silence after paragraph 11) with 0.5 s silence; level matched by speech RMS (-17.0 vs
  -17.1 dB, +0.04 dB). Take 1 kept as `assets/audio/vo-raw-take1.wav`. Composite: 14 scenes, 0.997, no dropouts.
  2 full-scale samples come from Sage's take 1, not the splice.
- "distinguished" (small.en: "distinguish") confirmed by medium.en. Em dash in the caption copy -> ",".
- Paced: 0.6 s lead, "During the first four days" at 5.25 s, 1.4 s at each scene boundary (12.6 s gap after
  paragraph 10 -> 1.4 s).

## Cover
`cover/cover.json` -> v1: "DAY 05", "Speak With / an Agent", panel AGENT CALL.

## Checks
- Build: only the 16 s outro warning. Fixed before render: 4 layer rows in 420 px (-> compact list + side card), a 28 s
  outro hold (closing moved), a 20 s hold in ch07 (callout added, areas resized). Preflight passed; lint 0 errors.
- Snapshots s1 read; "Careful" card title shortened.
- px-audit no FAIL: 736.6 s, -16.3 LUFS, -3.0 dBTP. Opening strip and retake join strip read.
- Whisper on the final render vs the caption script: 0.992 (ASR spellings; trailing "you" = end-card effects).
- Viewer QA (`review/QA-REPORT.md`): PASS. 370/370 captions matched, median lead 0.06 s; 6 hand-checked flags
  (`review/qa-notes.json`). Layout every 0.25 s: 0 issues.

## Not done
- Not listened to end to end.

## v2 (2026-11-19)
- User: the "One property, one conversation" Prepare / Ask / Record / Act chip row sat off-centre near the top with
  empty space below, as if more was coming. px-plan chips area [0, 0, 1180, 80] -> "full" (centred on the page and
  in the stage). Nothing else changed.
- Build warnings unchanged (16 s outro hold); lint 0 errors; preflight passed. Render 736.6 s.
- px-audit no FAIL (-16.3 LUFS, -3.0 dBTP). Viewer QA PASS (review/QA-REPORT.md), layout 0 issues.
- Frames 96-112 s read: chips centred, clear with the headline before "How it connects".
- Deliverable: ../deliverables/7-day-deal-cycle-day-05-v2.mp4. v1 kept.

## 2026-11-23: new cover only (v3)

`../deliverables/7-day-deal-cycle-day-05-v3.mp4` = v2 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v2; SPS/PPS, frames, duration identical; full decode clean.
