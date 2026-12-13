# VERIFY: Operator Launchpad, Lesson 04: How Orbit Works

Built with `proptix-editing-v5`. Deliverable: `../deliverables/operator-launchpad-lesson-04-v1.mp4` (622.8 s, 10:23).

## Voice (Sage, HeyGen, `source/lesson-4-screenrecord-VO.mov`, 618 s)
- This export separates scenes with only ~0.5 s of digital silence, so px5-scenes first saw one 612 s scene. The skill now
  splits at short zero gaps (`--scene-zero 0.35`), marks each word's scene, flags a split after an unfinished sentence or an
  empty fragment as a DROPOUT, and px5-voice.py puts the 1.4 s break at every scene boundary. Regression on Lesson 01's
  original recording: its scene-4 dropout (142.06-143.94 s) is still the only flag.
- Lesson 04: 12 scenes = 12 paragraphs, no dropouts, take vs script 0.992. "Check the current session calendar" and
  "In Lesson 5, we'll activate" confirmed with medium.en (small.en dropped "Check" and "In").
- Paced: 0.6 s lead, 1.4 s at each scene boundary, a 1.4 s break after "toward your agreed outcome" (ch01 -> ch02). 615.1 s.
- Caption copy: one em dash -> comma; "Great work. I'll see you in Lesson Five." on c12 (the recording has it).

## Cover
`cover/cover.json` -> v2 (top ring: refresh icon; the orbit icon read weakly). "LESSON 04", "How Orbit / Works".

## Checks
- Build: only the 22 s warning, overstated (the card's outline and tag land inside it). Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1-s3` read; fixed: STRIDE timeline crowding the takeaway, the "Ask this" card touching the takeaway.
- px-audit no FAIL: 622.77 s, no black frames, longest hold 5.27 s (the still), -16.3 LUFS, -3.3 dBTP.
- Whole-film strip read. Whisper on the final render vs the caption script: 0.995 (spellings only).

## Not done
- Not listened to.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-launchpad-lesson-04-v2.mp4`: the opening cover replaced with the new dynamic-composition cover
(`cover/` json + png). First ~14 s re-rendered with the new `assets/images/cover-still.png`, encoded with the original x264
settings, joined at the first keyframe after the cover. After the join: video packets and the whole audio track byte-identical
to the approved render; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames before the join
>= 50.5 dB PSNR vs the original.
