# VERIFY: combined (Classic + depth), renders/ryan-combined-v1.mp4, 2026-11-28

- Skill: .claude/skills/combined (new). Grammar "the glass and the room": notes on the app pane in the Classic language,
  story objects behind it in the depth language, light-on-glass transitions between them. Builder = the approved depth
  builder + COMBINED changes (pills focus in + gloss; overlay rack focus: pane blur 6 px while the card swings down out
  of a 14 px blur; gold reflection on the pane as it swings away/home; gold glint on doors between rooms; white streak +
  over-bright landing on each hook carousel card; end-slate softening 6 px).
- Content: the depth full edit's media and beats (same raw: Ryan's walkthrough, 8:01), linked from ryan-depth-full.
- Build: dry run no warnings; qa-combined static 0 errors (lint's file-size note). Mix -14.3 LUFS, -2.4 dBTP.
- Render 480.90 s, 1920x1080: qa-combined --render 0 errors, 0 warnings (no black/stray white frames, no pops, no empty
  takeover, -14.3 LUFS, -1.8 dBFS).
- Watched at 30 fps (contiguous sheets): hook turns (streak + over-bright arrival), the flash into the progress rack focus,
  compare -> phones door with its glint, the Vidorra pill (focus in, arrow, gloss), the vault in (pane swings away under
  the gold reflection) and out (fly-through + pane home with the reflection). Each reads as one gesture. Audio measured,
  not listened to.

## v2: renders/ryan-combined-v2.mp4 (owner: "I don't like the rising sound effect... use the bubble effect or a whoosh")
- The rising sound was the climbing tick ladder (the $500 odometer 6.5-7.2 s: 10 ticks up a scale; the three feature rings
  81-85 s: one tick each, a step higher every time). In the combined skill, with noRise (default) every tick ladder is now:
  counter = one whoosh as the digits start rolling + the reference bubble pop as the number lands; rings, coins and
  tracker pills = the bubble pop. work/cues.json: 0 ticks (was 12); 19 bubble pops, 15 whooshes.
- Picture bit-identical to v1 (video stream md5); only the mix changed (Apple AAC 192k). qa-combined --render: 0 errors,
  0 warnings; 480.90 s, -14.3 LUFS, -2.3 dBFS. Measured, not listened to.
