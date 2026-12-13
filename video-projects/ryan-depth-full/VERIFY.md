# VERIFY: Ryan depth style, full raw (renders/ryan-depth-full-v1.mp4), 2026-11-26

- Cut, media and captions: the approved story version's (ryan-creative-full): Ryan's order, intro cuts + the
  walkthrough flubs removed, the raw's cut-off ending dropped, MMS force-aligned captions with brand/@token fixes.
  8:00.9 incl. ~4 s after the last word for the end slate.
- Builder: work/build-depth-full.mjs (project copy of the ryan-depth-style builder; the skill and ryan-depth-test are
  untouched). Intro beats = the approved depth version; walkthrough: section, callouts, checklist (realism),
  prompt (typed directions, bar swings down), vault (tiles flip into a gold frame; app door-swing in, fly-through
  out), tip, end slate (app tilts back, text flips in, fade to black). No format twice.
- Owner sounds: no rising sounds anywhere (zip + riser removed: none left in work/cues.json); the reference's own
  card pops (assets/sfx/ref-bubble-1..3.wav, lifted from its side channel) on the RYAN cards (3, 100 ms apart), the
  "not this" cards, the career tiles, the chapter cards and the vault tiles (15 pops); element sounds -4 dB;
  4x true-peak limiter at -2.5 dBTP; the bubble follows the raw's shape (92.10 s circle, 238.63 s rounded square)
  with the bubble sound. Checklist ticks no longer bounce.
- qa-depth.mjs static: 0 errors (lint summary unreadable by the checker: lint run directly = 0 errors, 1 warning,
  generated file size). Render: R0 duration, R2 no stray white, R3 no pops, R4 no empty takeovers, R5 -14.3 LUFS /
  -1.8 dBFS. R1 flagged 480.60-480.90 s black = the planned fade to black (the depth checker does not know end fades).
- Watched: 3 s strips of all 8:01, full-size frames of the title cards, realism card, prompt, vault, tip, end slate;
  the vault's entrance/exit sheets; bubble crops either side of both shape changes. Audio measured, not listened to.

## v2: renders/ryan-depth-full-v2.mp4 (owner notes on v1)
- The $500 chart line sat too low (mostly under the frame): the 3D chart panel is lifted (chartTop 530 -> 380) and its
  climb slightly flattened (chartRange 0.92) - tested on 11.5 s renders of the opening before the full render. The
  whole line now sits in the lower third, rising to the right, clear of "IN COMMISSION" and the pill.
- The ending had the depth "pull-back" (app tilting away): now the app stays in place and only dims and softens under
  "THANKS FOR WATCHING", then fades to black (only a filter tween on #scr after 476.9 s).
- -14.3 LUFS, -1.8 dBFS; frames checked at the chart (8.0 / 10.2 s) and across the ending. Measured, not listened to.

## Regenerated 2026-11-28: renders/ryan-depth-full-v2.mp4 (the owner removed the v2 render + mix in the 11-27 cleanup)
- Rebuilt with work/build-depth-full.mjs: index.html and work/cues.json byte-identical to the v2 build (copies kept before the
  rebuild); mix re-made: -14.3 LUFS, -2.4 dBTP (ceiling -2.5). Rendered at standard quality: 480.90 s, 1920x1080.
- qa-depth.mjs --render: 0 errors, 1 warning (lint's generated-file-size note). Two checker false alarms fixed in the skill
  first: R1 now ignores the planned end-slate fade to black (it flagged 480.60-480.90 s in v1, v2 and now), and S9 reads
  the CLI's new "0 error(s), 1 warning(s)" summary. R5: -14.3 LUFS, -1.8 dBFS (same as v2).
- Looked at frames: title cards, the $500 chart in the lower third (8.0 / 10.2 s), "not this" cards, chapters, step pill,
  vault area, the ending (dims in place, title flips in, no pull-back). Audio measured, not listened to.
