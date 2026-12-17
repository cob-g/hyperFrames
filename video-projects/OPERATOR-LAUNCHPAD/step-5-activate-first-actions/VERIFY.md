# VERIFY: Operator Launchpad, Lesson 05: Activate Your First Actions

Built with `proptix-editing-v5`. Deliverable: `../deliverables/operator-launchpad-lesson-05-v1.mp4` (588.8 s, 9:49).

## Voice (Sage, HeyGen, `source/lesson-5-screenrecord-VO.mov`, 770 s)
- px5-scenes: 12 scenes = 12 paragraphs (short ~0.25 s zero gaps between them), no dropouts, take vs script 0.998.
  Speech ends at 580.7 s; the remaining 189 s of the recording is digital silence. No "Great work / see you" line (none in
  the script either); the lesson ends on "Progress is built through repeated, informed decisions."
- "Decide in advance" (small.en: "Provide") and "resources that correspond" (small.en: "to respond") confirmed with medium.en.
- Paced: 0.6 s lead, 1.4 s at each scene boundary, a 1.4 s break after "how you will know it is complete" (ch01 -> ch02).
  581.2 s; digit tokens reordered (3).

## Cover
`cover/cover.json` -> v1: "LESSON 05", "Activate Your / First Actions", panel MY ACTIONS.

## Checks
- Build: two minor warnings (a 1.2 s row highlight that moves on, its tag stays; the outro's 21.75 s, where the "What's
  next" card carries the spoken list). Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1` read; fixed: a tag running past the right margin. Filled thin stretches (card outlines, an app
  zoom on the Evidence row).
- px-audit no FAIL: 588.8 s, no black frames, -16.1 LUFS, -3.2 dBTP.
- Whole-film strip read. Whisper on the final render vs the script: 0.998 (spellings only).

## Not done
- Not listened to. The outro's "What's next" card points to Operator Execution (Find, Assess, Control, Fund, Deliver, Exit),
  as the script does, rather than a "Lesson 06"; lessons 6-7 of the Launchpad are not known yet.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-launchpad-lesson-05-v2.mp4`: the opening cover replaced with the new dynamic-composition cover
(`cover/` json + png). First ~14 s re-rendered with the new `assets/images/cover-still.png`, encoded with the original x264
settings, joined at the first keyframe after the cover. After the join: video packets and the whole audio track byte-identical
to the approved render; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames before the join
>= 50.5 dB PSNR vs the original.
