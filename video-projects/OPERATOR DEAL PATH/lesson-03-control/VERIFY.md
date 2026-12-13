# VERIFY: Operator Deal Path · Lesson 03: Control (v1)

Render `renders/operator-deal-path-lesson-03-control-v1.mp4` (6:09.5, 1920x1080, 30 fps) ->
`../deliverables/operator-deal-path-lesson-03-control-v1.mp4`. Built with proptix-editing-v5.

## Voice (two HeyGen recordings, Sage)
- `source/control-vo-sage-part1.mp4` (~/Movies/1.mp4, speech 3.0-331.4 s) = paragraphs 1-10;
  `source/control-vo-sage-part2.mp4` (~/Movies/2.mp4, speech 2.85-30.6 s) = paragraph 11.
- `vo-raw.wav` = part 1 [0, 332.9] + part 2 [1.8, 31.3] at +0.4 dB (speech level matched: -18.7 vs -19.1 dB),
  joined with a 2.5 s natural scene gap.
- `px5-scenes.py`: 10 scenes, no DROPOUT, take vs script 0.992; paragraphs 9+10 share a scene. **No retake needed.**
  Differences: "advisors", "authorization", "B costs" heard as "Bcosts", "re-negotiate".
- `px5-voice.py --land "In this presentation=3.45" --pause "an informed commitment=1.4"`: the natural gap after the
  welcome line was already 0.98 s ("In" at 3.70 s), so no padding (owner: no dead pause); voice 361.88 s.

## Build and gates
- Build warning: 12.75 s on the outro closing lines while spoken, accepted.
- Preflight passed, lint 0 errors. Snapshots `snapshots/s1`, `s2` read; fixed after s1: the register's fifth row cut
  off at the app's bottom (Owner and deadline merged, 4 rows), the "Your role" card touching the takeaway box, the
  date chips close under "Before settlement". Also: two register row flashes (<1 s) removed, a 14 s hold on
  Deadlines broken up (timeline completes on "Put each date").
- `px5-qa-layout --step 0.25`: 0 issues. `px-audit`: no FAIL, -16.2 LUFS, -3.3 dBTP, longest hold 3.63 s.
- Strips `review/strip-opening.png` (still ~3.4 s, then opener), `review/strip-join.png` (part 1 -> part 2 at the
  outro: clean).
- `px5-qa-captions`: 176/177 matched. "advisers." unmatched (ASR spelling); "conditions." flagged late is false:
  voice energy shows "conditions" from ~316.35 s, caption at 316.26 s.
- Final render transcript vs script 0.990: spelling only, plus one invented "you" after the last word.

## Not checked
- Not listened to by a person (the join between the two recordings especially).

## 2026-11-23: new cover only (v2)

`../deliverables/operator-deal-path-lesson-03-control-v2.mp4` = v1 with the new cover in the client's Deal Path design. First ~12 s
re-rendered with the new `assets/images/cover-still.png`, original x264 settings, joined at the first keyframe after the
cover; after the join video packets and the whole audio byte-identical to v1; SPS/PPS, frames, duration identical.

## 2026-11-23: branding restored (v3)

The v2 cover (client Deal Path design) dropped the proptix.ai logo lockup and the old left side; the owner rejected
it. `../deliverables/operator-deal-path-lesson-03-control-v3.mp4` = v1 with `cover/cover-v4.png`: the original
left side (logo lockup, LESSON 03 pill, title, description, feature strip) and a lesson-specific right side. Same
splice as v2: after the join every video packet and the whole audio byte-identical to v1; SPS/PPS, frames,
duration identical; full decode clean; re-rendered frames ~52.4 dB PSNR. v2 removed from deliverables (copy in
`renders/`).
