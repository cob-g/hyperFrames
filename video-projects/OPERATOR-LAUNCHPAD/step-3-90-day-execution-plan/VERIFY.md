# VERIFY: Operator Launchpad, Lesson 03: Build Your 90-Day Execution Plan

Built with `proptix-editing-v5`. Deliverable: `../deliverables/operator-launchpad-lesson-03-v1.mp4` (645.6 s, 10:46).

## Voice (Sage, HeyGen)
- `source/lesson-3-screenrecord-VO.mov` (692 s): px5-scenes found no dropouts, but the recording has NO final summary
  paragraph (scene 12 was only "Great work! I'll see you in lesson 4."). The user supplied it:
  `source/scene12-retake-you-have-now-built.mov` (match 1.000, no dropouts), spliced before "Great work" with 3 s of silence
  each side, -0.32 dB to match scenes 10-11 -> `assets/audio/vo-raw-with-scene12.wav`; px5-scenes re-run (13 scenes).
- Bug found and fixed in px5-scenes.py: it sorted merged words by time, which moved misplaced digit tokens ("buy a property
  90 in days"); it now keeps the ASR order and px5-voice.py repairs the timing (10 tokens).
- Paced: 0.6 s lead, scene gaps -> 1.4 s, a 1.4 s break after "what you are going to do first" (ch01 -> ch02). 638.0 s.
- "Suppose you're in the sourcing stage" (small.en heard "Because") and "Your baseline" (heard "The") confirmed with medium.en.
- Caption copies: em dashes -> commas/colon (3 places); "Great work. I'll see you in Lesson Four." appended to c12.
  Supplied text in `script/original/`.

## Checks
- Build: only the overstated modal-gap warning (its lines land at 196 s and 209 s). Preflight passed; lint 0 errors.
- Snapshots `snapshots/s1`, `s2` read; fixed: a tag hidden behind the takeaway box (takeaway moved earlier instead);
  filled thin stretches (row highlight, card outlines).
- px-audit no FAIL: 645.6 s, no black frames, longest hold 6.27 s (the still), -16.3 LUFS, -3.1 dBTP.
- Whole-film strip (every 6 s) read.
- Whisper on the final render vs the caption script: 0.995 (spellings and "Proptix" as "prop ticks" only).

## Not done
- Not listened to.

## 2026-11-23: new cover only (v2)

`../deliverables/operator-launchpad-lesson-03-v2.mp4`: the opening cover replaced with the new dynamic-composition cover
(`cover/` json + png). First ~14 s re-rendered with the new `assets/images/cover-still.png`, encoded with the original x264
settings, joined at the first keyframe after the cover. After the join: video packets and the whole audio track byte-identical
to the approved render; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames before the join
>= 50.5 dB PSNR vs the original.
