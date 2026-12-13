# VERIFY: 7-Day Deal Cycle, Day 04: Analyse Your Priority Property

Built with `proptix-editing-v5`. Deliverable: `../deliverables/7-day-deal-cycle-day-04-v1.mp4` (701.8 s, 11:42).

## Voice (Sage, HeyGen, `source/Day-04-VO.mov`, 714.5 s)
- px5-scenes on the full take: 14 scenes = 14 paragraphs, 0.993. One DROPOUT flag ("cut mid-sentence after justified",
  end of paragraph 10): checked, not a cut. "justified." decays naturally (-27 -> -44 -> -72 dB over 0.5 s), then a 10 s
  digital-silence scene gap; medium.en hears the full sentence. "on acceptable terms" (small.en: "unacceptable") and
  "Under costs and time" (small.en: "The") confirmed by medium.en. No retake needed.
- Sage says "which questions should be addressed first": caption changed from the script's "question".
- Removed two internal notes (same decision as Day 03 v2), from voice and captions: "Daniel and Dominic will confirm the
  exact on-screen path for this recording." (c08) and "Daniel will update the link once Dominic confirms the exact screen
  destination." (c13). Cuts at -66 to -120 dB with 15 ms crossfades (`assets/audio/cuts-notes.json`); full take kept as
  `assets/audio/vo-raw-full.wav`. Re-run px5-scenes on the edited take: no dropouts, 0.994.
- Script layout: "If it's a hold, set a specific follow-up..." was pasted as its own block; kept as the end of paragraph 12.
  Em dashes in the caption copy -> "," / "." (supplied text in `script/original/`).
- Paced: 0.6 s lead, "We now have a" at 5.25 s, 1.4 s at each scene boundary (the 11 s gap after "justified." -> 1.4 s).

## Cover
`cover/cover.json` -> v2: "DAY 04", "Analyse Your / Priority Property" (titleSize 90: at 100 the title touched the
warning ring), panel MY ANALYSIS ("MY ASSESSMENT" filled the panel edge to edge).

## Checks
- Build: only the 21 s outro warning (static summary page). Preflight passed; lint 0 errors.
- Snapshots s1-s3 read; fixed: space before "?" in the opener headline, wrapped struck titles, empty space in lens cards,
  wrapped nav label "Comparable Sales", wrapped My Actions row.
- px-audit no FAIL: 701.8 s, longest hold 5.03 s (the still), -16.2 LUFS, -3.1 dBTP. Opening strip read.
- Whisper on the final render vs the caption script: 0.993 (ASR spellings only).
- Viewer QA (`review/QA-REPORT.md`): PASS. 340/340 captions matched, median lead 0.07 s; 1 hand-checked flag (0.78 s
  "do it,"). Layout every 0.25 s: 0 issues.

## Not done
- Not listened to end to end.

## Opener-card fix (2026-11-19, new version)
- The user found opener "rings" card text running past the card border (Day 03 v1/v2, Day 04 v1, Day 07 v1). The layout
  QA then had no check for it. Fixed: rings cards grow with their text (builder), shorter lines where they wrapped,
  px5-qa-layout gained a "spill" check. Re-rendered; layout QA 0 issues at 0.25 s (spill included), audit no FAIL,
  caption QA 0 late/early/cut with the same hand-checked flags. Opener frame checked in the final render.

- v3: third opener card "Not automatically a profitable reno" -> "renovation" (user request). Full QA re-run: audit no FAIL, captions 0 late/early/cut, layout 0 issues, PASS.

## 2026-11-23: new cover only (v4)

`../deliverables/7-day-deal-cycle-day-04-v4.mp4` = v3 with the new dynamic-composition cover. First seconds re-rendered with the
new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the cover; after the join
video packets and the whole audio byte-identical to v3; SPS/PPS, frames, duration identical; full decode clean.
