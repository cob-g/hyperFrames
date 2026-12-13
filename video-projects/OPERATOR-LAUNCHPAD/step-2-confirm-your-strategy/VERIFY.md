# VERIFY: Operator Launchpad, Lesson 02: Confirm Your Strategy and Readiness

Built with `proptix-editing-v5`. Deliverable: `../deliverables/operator-launchpad-lesson-02-v1.mp4` (587.0 s, 9:47).

## Voice (Sage, HeyGen, `source/lesson-2-screenrecord-VO.mov`, 660 s)
- New skill script `px5-scenes.py` (calibrated on Lesson 01: flags its scene 4 dropout and nothing else): 13 scenes, each
  transcribed and aligned on its own; **no dropouts**, no invented words; whole take vs script 0.997 (spellings only).
- Paced with px5-voice.py: 0.6 s lead, scene gaps -> 1.4 s, a 1.4 s break after "what still needs checking" (ch01 -> ch02).
  579.4 s of voice; the digit token "3," reordered. Chapter 1 ("In the previous lesson") lands at 6.1 s naturally.
- Caption copy `script/c11.txt`: the em dashes around "Confirmed, Needs Review or Pending External Advice" became ": ... ,"
  (an em dash glued "situation—Confirmed" into one word for the anchors). Supplied text in `script/original/`.

## Cover
`cover/cover.json` -> px5-cover.mjs; "LESSON 02", "Confirm Your / Strategy", panel MY STRATEGY, the client's ring icons.

## Checks
- Build: only the 22.75 s warning, which is overstated (the builder does not count card outlines and tags; the stage
  changes at 163 s and 172 s). Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1`, `s2` read; fixed: "Three simple descriptions" rows overlapped (layers rows 140 px on a 95 px
  pitch in a 330 px area -> area 420 px). New builder warning for overlapping list rows (it also flags Lesson 01 ch08).
  Added a "might fit your interests" card (11 s headline-only stretch) and a "Confirm scope first" tag.
- px-audit no FAIL: 587.03 s, no black frames, 1 hard cut (535 s), a change every 1.9 s, -16.2 LUFS, -3.2 dBTP.
- Opening strip (0-12 s at 2 fps) and whole-film strip (every 6 s) read.
- Whisper on the final render vs the supplied script: 0.996 (spellings, "work out"/"workout", a trailing "you").

## Not done
- Not listened to.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-launchpad-lesson-02-v2.mp4`: the opening cover replaced with the new dynamic-composition cover
(`cover/` json + png). First ~14 s re-rendered with the new `assets/images/cover-still.png`, encoded with the original x264
settings, joined at the first keyframe after the cover. After the join: video packets and the whole audio track byte-identical
to the approved render; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames before the join
>= 50.5 dB PSNR vs the original.
