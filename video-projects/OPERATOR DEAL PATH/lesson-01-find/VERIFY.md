# VERIFY: Operator Deal Path · Lesson 01: Find (v1)

Render: `renders/operator-deal-path-lesson-01-find-v1.mp4` (6:46.7, 1920x1080, 30 fps), copied to
`../deliverables/operator-deal-path-lesson-01-find-v1.mp4`. Built with proptix-editing-v5.

## Voice (source: `source/find-vo-sage.mp4`, HeyGen Sage)
- Recording 9:33; Sage's last word at 397.1 s, then recorder clicks at ~520 s and ~545 s (no words).
  `vo-raw.wav` is trimmed at 398.6 s; the full extract is kept as `vo-raw-full.wav`.
- `px5-scenes.py`: 11 scenes, no DROPOUT, take vs script 0.986. Paragraphs 10 and 11 share one HeyGen scene;
  every one of the 12 paragraphs is in the recording. **No HeyGen retake needed.**
- Script differences checked: "Pause the video" (small model heard "Watch"; medium model hears "Pause": correct).
  "verify in Assess" is heard as "verify and assess" by both models; treated as a mishearing (captions show the
  script). Numbers, quotes and "authorises" are transcription spelling only.
- `px5-voice.py --land "In this presentation=5.25" --pause "the house is good=1.4"`: 0.6 s lead, 1.4 s at every
  scene boundary and before paragraph 11; voice 399.08 s.

## Build and gates
- Build: one warning, an 11 s stretch at 117.5 s (the must-haves takeaway while Sage explains it), accepted.
- Preflight passed; lint 0 errors (duplicate-media and track-density advisories, as in earlier lessons).
- Snapshots `snapshots/s1`, `snapshots/s2` read. Fixed after s1: empty meter bars on the opener (now Check / Record /
  Decide), tall half-empty three-bucket cards (now 140 px accent cards), list rows touching the takeaway box
  (Buy box, Quality check), the "Strongest lead" card covering timeline step 4 (now clears it).
- `px5-qa-layout --step 0.25`: 0 issues (no spill, overlap, cover, clipping).
- `px-audit`: no FAIL. -16.3 LUFS, -3.1 dBTP, longest hold 5.03 s (the cover still), no black frames.
- Opening strip `review/strip-opening.png`: still with no captions to ~5 s, dissolve on "In this presentation",
  captions from the opener, rings on check / record / evidence.
- Final render transcribed (small.en) vs script: 0.990; only number formatting, "authorizes" and one invented "a".
  Nothing repeated or missing.
- `px5-qa-captions`: median lead 0.06 s. Flags at 4:04-4:12 (money sentence) are false: spelled-out numbers do not
  match the transcriber's numerals; checked against word times, every caption starts with its words.
  "Don't." and "yet." show ~0.75 s each (single short spoken words). Report: `review/QA-REPORT.md`.

## Not checked
- Not listened to by a person; the owner should listen to the full voice once.

## v2 (owner feedback on v1, 2026-11-22: "everything looks good" except two things)
- ch09 status card: v1 popped the navy card over the app. v2: the app fades out, the card pops on a clear page, then
  the app returns at "Before leaving this lesson" (second app beat, Deal record view) for the "Updated" tag. The
  cursor now hides with a stage clear (builder change).
- ch04 three buckets: focus on accent cards is now a ring in the card's own hue, no blue left bar or fill (builder
  change, `px-ol-ring`). Plan before v2 kept as `px-plan.v1.json`.
- Snapshots `snapshots/s3`, `s4`; strips `review/strip-v2-modal.png`, `review/strip-v2-buckets.png` from the render.
- px5-qa-layout 0 issues; px-audit no FAIL (-16.3 LUFS, -3.1 dBTP); captions as v1 (same money-sentence false flags).
- Render `renders/operator-deal-path-lesson-01-find-v2.mp4` -> `../deliverables/operator-deal-path-lesson-01-find-v2.mp4`.

## v3 (owner, 2026-11-22: same dead-pause fix as Lesson 02 v2)
- `px5-voice.py --land "In this presentation=3.65"` (0.81 s after "path." instead of 2.41 s); voice 397.48 s; v2 voice
  and transcript kept as `voice.v2.wav`, `transcript.v2.json`. No other change.
- Render `renders/operator-deal-path-lesson-01-find-v3.mp4` (6:45.1) -> deliverables. Layout 0 issues; px-audit no
  FAIL (-16.3 LUFS, -3.3 dBTP, longest hold 3.43 s = the still); captions as v1 (money-sentence false flags,
  "Don't."/"yet." brief); transcript vs script 0.993. Strip `review/strip-opening-v3.png`.

## 2026-11-23: new cover only (v4)

`../deliverables/operator-deal-path-lesson-01-find-v4.mp4` = v3 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v3; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v5)

The v4 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-01-find-v5.mp4` = v3 with `cover/cover-v4.png`: the original
left side (logo lockup, LESSON 01 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v4: after the join every video packet and the whole audio byte-identical to v3; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v4 removed from deliverables (copy in
`renders/`).
