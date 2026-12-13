# VERIFY: Operator Launchpad, Lesson 01 (Step 1): Welcome to Operator

Built with `proptix-editing-v5`. Deliverable: `../deliverables/operator-launchpad-lesson-01-v3.mp4` (442.4 s, 7:22). v1 superseded.

## Voice (Sage, HeyGen, `source/Step-1-Sage-VO.mov`, 632 s)
- Whole-file whisper drifted and pulled scene-ending words across the gaps; re-done scene by scene: 13 scenes cut at the
  digital-silence gaps (`assets/audio/scenes/`), each transcribed (small.en) and force-aligned on its own, merged.
  Per-scene match with the script 0.978-1.000. Whisper's invented "Thank you. 1 1" in the 82 s silence dropped.
  "Welcome to Operator" was left at 0 s by the aligner; set from audio energy (4.20-5.26 s).
- Sage says "Your **training**, property activity and coaching" (script: "learning"); heard as "training" by small.en
  and medium.en. Captions follow the audio; the supplied text is kept in `script/original/`. Not confirmed by ear.
- Paced with px5-voice.py: 0.6 s lead, scene gaps -> 1.4 s, one 1.4 s break added after "available around you" (chapter
  1 -> 2). 1117 words; the digit token "2," reordered. Chapter 1 phrase "Whether you're building" lands at 6.02 s naturally.

## Cover
Generated (user request) with `px5-cover.mjs` from `cover/cover.json`, compared side by side with the v5 cover
(same layout, glow rings, panel, dashed orbit, feature strip). Pill "LESSON 01" (user: keep "Lesson 01" naming).

## Checks
- Build 0 warnings except the 13 s closing hold (closing lines over "Great work. I'll see you in Lesson Two.").
- Preflight passed; lint 0 errors (2 advisories).
- Snapshots `snapshots/s1-s3` read; fixed: stand-in cover text overflow, strike ghosts leaving too early, app nav label
  wrapping and a clipped 5th row, a 15 s empty stretch (chips + nav steps added), Orbit callout overlapping the hub.
- px-audit no FAIL: 443.87 s, no black frames, 1 hard cut (393.6 s), a change every 1.78 s, -16.3 LUFS, -3.3 dBTP.
  Draft 1 failed true peak (-0.3 dBTP after AAC); fixed with `master.ceiling: -3` (new opt-in builder field).
- Opening strip 0-12 s at 2 fps and whole-film strip every 6 s read (`review/`).
- Whisper on the final render vs the script: 0.998 (only "your/you're" and behaviour/behavior).

## Not done
- Not listened to.

## v2/v3 (user: "the VO is cut at 1:53, it didn't even say learning")
- Cause: the original screen recording drops out right after "Your" at the start of scene 4 (0.1 s of sound, then digital
  silence); "learning" was never recorded. My "training" caption was the ASR's guess at the clipped audio, not Sage. Wrong
  call: a word heard by two models inside a dropout should have been flagged as a possible cut, not captioned.
- Fix: the user's retake `source/scene04-retake-2026-11-18-21-38-30.mov` (whole scene 4, 90 words, match 1.000 with the
  supplied script) replaced scene 4 (raw 141.55-177.05 s), level -0.05 dB to match scenes 3 and 5; aligned on its own,
  later words shifted -1.40 s; re-paced. Joins transcribed clean ("...process quickly. Your learning, property activity...",
  "...ask for support. This launch experience..."). Captions back to the supplied script ("learning").
- Also fixed (seen in the v2 strip): the first scatter chip of chapter 5 started off the left edge of the frame (scatter
  offsets need a wide area); chapter 5 re-laid: chips across the top, card and support chips below.
- v2 render: px-audit no FAIL; whisper on the whole render vs the supplied script 0.998 (only your/you're, behaviour).
- v3 render (picture fix only, same voice): px-audit no FAIL, 442.4 s, -16.3 LUFS, -3.2 dBTP; chapter 5 strip read.

## 2026-11-23: new cover only (v4)

`../deliverables/operator-launchpad-lesson-01-v4.mp4`: the opening cover replaced with the new dynamic-composition cover
(`cover/` json + png). First ~14 s re-rendered with the new `assets/images/cover-still.png`, encoded with the original x264
settings, joined at the first keyframe after the cover. After the join: video packets and the whole audio track byte-identical
to the approved render; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames before the join
>= 50.5 dB PSNR vs the original.
