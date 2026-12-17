# Day 06: Complete a Feasibility: verification

Deliverable: `../deliverables/7-day-deal-cycle-day-06-v1.mp4` (render `renders/day-06-complete-a-feasibility-r2.mp4`, 701.37 s, 11:41).
Cover: `cover/cover-day06-v1.png` = `../deliverables/7-day-deal-cycle-day-06-cover.png` (v5 cover design, panel MY FEASIBILITY).

## Voice
- Source `source/Day-06-VO.mov` (693.0 s), 14 scenes, no dropouts, all 14 paragraphs present. No team notes in the script, nothing cut.
- Take vs script 0.996 after numerals; remaining differences are ASR spellings. "However"/"Together" and "and"/"An informed"
  checked with medium.en: Sage says the script words. No regeneration needed.
- `px5-voice.py --land "During the previous days=5.25"`: 13 chapter breaks at 1.4 s; voice 693.76 s.
- Captions: script/c09-c11 show the worked example's money figures as numerals ($850,000, 10.4%, -$4,000); the spoken
  words are unchanged. Original script in `script/original/day06-script.txt`.
- Timing fix: the aligner placed "$850,000." 0.5 s late (caption 0.53 s late in render 1). Voice energy shows "eight hundred"
  from ~394.85 s; start set to 394.84 in `assets/transcript.json` (aligner output kept as `assets/transcript-aligner.json`,
  fix recorded in `assets/audio/timing-fixes.json`). Re-running px5-voice.py overwrites it: re-apply.

## Gates (render r2)
- Preflight 0 errors; lint 0 errors (track-density advisory only).
- Builder warnings accepted: row selection in the ch13 app on screen 1.19 s (follows Sage listing the rows); 17.25 s
  "without a new element" at 619 s is the navy Proceed/Hold/Reject modal whose chips land at 622.7, 628.7, 632.7 s.
- px-audit: no FAIL (-16.2 LUFS, -3.2 dBTP, no black frames, change every 1.9 s).
- Whisper of the final render vs script (render 1, same audio): 0.994, only ASR spellings.
- Caption QA (r2): 335 captions, 334 matched, median lead 0.06 s, 0 late / early / cut; 4 flags checked by hand
  (`review/qa-notes.json`). Layout QA: 0 issues at 0.25 s steps. Report: `review/QA-REPORT.md`, PASS.
- Snapshots `snapshots/s1`, `s2`: custom figure beats (cost table, equation, stress bars) readable after fixing quoted
  font names in the html beats. Strips: `review/strip-open.png` (still, no captions, dissolve on "During the previous
  days"), `strip-stress.png`, `strip-modal.png`.
- Not listened to end to end.

## v2 (2026-11-19)
- User: step 10 "Documented, indicative, unresolved" cards had too much empty space below short content, an
  off-looking inner layout and small "1 / 2 / 3" labels. Cards beat: area height 230 -> 140, kickers removed,
  new opt-in builder style "accent" (content centred top to bottom, 7 px hue bar on the left edge); the
  "What, by whom, by when?" card moved from y 260 to 210 so the gaps above and below it are even.
- Build warnings unchanged (accepted in v1). Lint 0 errors, preflight passed. Render 701.4 s.
- px-audit no FAIL (-16.2 LUFS, -3.2 dBTP). Viewer QA PASS, layout + spill 0 issues; cap109 = known ASR spelling.
- Encoded frames 538-594 s read: cards build on their words, even edges, clear into step 11.

## 2026-11-23: new cover only (v3)

`../deliverables/7-day-deal-cycle-day-06-v3.mp4` = v2 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v2; SPS/PPS, frames, duration identical; full decode clean.
