# VERIFY: Operator Deal Path · Lesson 02: Assess (v1)

Render `renders/operator-deal-path-lesson-02-assess-v1.mp4` (6:42.2, 1920x1080, 30 fps) ->
`../deliverables/operator-deal-path-lesson-02-assess-v1.mp4`. Built with proptix-editing-v5 (with the L01 v2 changes:
accent-card hue-ring focus, no modal over a live app; this lesson has neither an app nor a modal).

## Voice (source `source/assess-vo-sage.mp4`, HeyGen Sage, 6:35)
- Speech 3.2-391.7 s, no recorder sounds after it: `vo-raw.wav` = full extract.
- `px5-scenes.py`: 10 scenes, no DROPOUT, take vs script 0.978. Paragraphs 2+3 and 10+11 share a HeyGen scene; all
  12 paragraphs present. **No HeyGen retake needed.** Differences: numbers as digits, "prioritize", "septical".
- `px5-voice.py --land "In this presentation=5.25" --pause "using real money=1.4" --pause "the question together=1.4"`:
  voice 394.63 s; 9 words reordered in the money paragraph (final render transcript confirms correct order).

## Captions
- Caption copy `script/c07.txt`, `c08.txt` shows the figures as numerals ($1.2 million, $1,115,000, $85,000, 7.6%,
  5%, 10%); `script/original/` keeps the script as supplied. Spelled-out numbers had been squeezed between transcript
  tokens (a 0.24 s caption).
- Aligner placed "$1,115,000" (210.61 s) and "7.6%" (222.55 s) late; voice RMS shows onsets at 210.20 and 222.00 s;
  `assets/transcript.json` corrected (aligner output kept as `transcript.aligner.json`).
- `px5-qa-captions`: 190/191 matched, 0 late/early/cut/flicker; "Proptix workspace" unmatched (ASR spelling) and one
  "brief" flag that equals its spoken length. Report `review/QA-REPORT.md`.

## Build and gates
- Build warning: 11.25 s on the example-thesis card (outlined green on "Notice that this is testable"), accepted.
- Preflight passed, lint 0 errors. Snapshots `snapshots/s1`, `s2` read; fixed after s1: chips touching the thesis card,
  the tax card under the takeaway box (px5-qa-layout had not flagged either), the stress-test foot tag outside its
  card, tall quote cards (now 150 px accent).
- `px5-qa-layout --step 0.25`: 0 issues. `px-audit`: no FAIL, -16.4 LUFS, -3.2 dBTP, longest hold the 5 s still.
- Opening strip `review/strip-opening.png`, money page `review/strip-money.png` read.
- Final render transcript vs script 0.973: only number/spelling formatting; nothing repeated or missing.

## Not checked
- Not listened to by a person.

## v2 (owner, 2026-11-22: the silence padded after the welcome line to hold a 5 s still was noticeable)
- `px5-voice.py --land "In this presentation=3.45"` (same pauses): 0.81 s after "path." instead of 2.61 s; every later
  time 1.8 s earlier; voice 392.83 s. The two onset corrections re-applied (208.40 s, 220.20 s). v1 voice and
  transcript kept as `voice.v1.wav`, `transcript.v1.json`.
- Render `renders/operator-deal-path-lesson-02-assess-v2.mp4` (6:40.5) -> deliverables. Layout 0 issues; px-audit no
  FAIL (-16.4 LUFS, -3.1 dBTP, longest hold 4.73 s); captions 191/191 matched, 0 late/early/cut/flicker; transcript vs
  script 0.977 (formatting only). Opening strip `review/strip-opening-v2.png`: still 0-3 s, dissolve, opener at 3.45 s.

## 2026-11-23: new cover only (v3)

`../deliverables/operator-deal-path-lesson-02-assess-v3.mp4` = v2 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v2; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v4)

The v3 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-02-assess-v4.mp4` = v2 with `cover/cover-v4.png`: the original
left side (logo lockup, LESSON 02 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v3: after the join every video packet and the whole audio byte-identical to v2; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v3 removed from deliverables (copy in
`renders/`).

## 2026-11-24: "Indicative" chip timing (v5)

Owner: the "Indicative" chip in Evidence (step 2) showed at 1:33, when Sage says "facts from indicative opinions";
it belongs to "Mark key figures as verified, Indicative or unverified" at 1:50. Its anchor was the single word
"Indicative", which matched the first time it was said. `px-plan.json`: anchor now "Indicative or unverified"
(v4 plan kept as `px-plan.v4.json`). Rebuilt: the only change in the page is that chip's entrance, 93.17 s ->
109.65 s, and its pop sound; everything else identical to the v2/v4 build. Same cover-still (v4 cover).
All six lessons checked for any other anchor said twice in one chapter: none.
- Full render `renders/operator-deal-path-lesson-02-assess-v5.mp4` (400.47 s, same as v4) -> deliverables.
- px-audit no FAIL (-16.4 LUFS, -3.1 dBTP); px5-qa-layout 0 issues; captions 191/191 matched, 0 late/early/cut.
- Frames: 1:40 no chip; 1:49.4 Verified only; 1:50.3 Verified + Indicative. Opening cover matches v4.
- Voice unchanged (same voice.wav), so no new transcription check. Not listened to by a person.
