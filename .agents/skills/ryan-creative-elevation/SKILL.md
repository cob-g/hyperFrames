---
name: ryan-creative-elevation
description: "Creative Elevation: the Ryan-skills brand (screen recording, the presenter's own facecam bubble, word-by-word caption pill, navy/gold Inter graphics, one modern sound per element) told as ONE persistent world, 'The Gold Line', where the camera is the edit. A gold head (where the presenter is now) pulses in with the name and date, climbs a growth curve with the number riding on its tip, runs a track toward a ghosted goal and stops just short (open loop); the method's videos rise under the track while what he doesn't do is struck and dropped; the camera rewinds left into the past and draws his career to scale, ending in a gold sliver at Day 1, then pulls back (16 years vs 2 weeks); workflow stations appear ghosted; an iceberg shows what everyone sees vs the hidden work; the camera pushes through station 01's screen into the real app (invisible swap), app beats play (callout, rings, converge into one pill, section/tip/flow/payoff), and it pulls back out to the world with station 01 lit. No music. Use for 'Creative Elevation', 'the gold line', 'creative version of the Ryan style', a storytelling / persistent-world edit of a creator walkthrough, income/journey/tutorial videos from a screen recording + facecam, or 'make it like the Ryan creative one'."
---

# Ryan Creative Elevation

The owner's brief: "my creative interpretation, incorporating refined motion graphics and visual storytelling while
maintaining your brand identity", a version of [ryan-skills](../ryan-skills/SKILL.md). Approved on Ryan's first 1:35
("I loved it so much"), with one change: no background music. Built on the kit's
[video-storytelling](../video-storytelling/SKILL.md) principles; read it before planning a new world.

## What it is

| | ryan-skills (faithful) | Creative Elevation |
| --- | --- | --- |
| Structure | cut to a dark takeover per fact, back to the app | **one dark world** that never resets; the camera travels it |
| Story | separate cards | one **gold line** = his growth; a **gold head** = where he is now |
| Grammar | none | left -> right = time (past -> now -> goal); up = growth; below the waterline = hidden work |
| Open loops | none | a ghosted goal $X short; ghosted workflow stations 02/03 |
| Into the app | cut | camera pushes **through station 01's screen** into the real recording, and back out at the end |
| Kept | navy-black + gold #FCD444, Inter 900, tracked gold kickers, gold/dark chips, caption pill, the presenter's lime facecam bubble (static, never animated), recorded SFX per element, -15 LUFS voice-first mix |

Spotlight: exactly one element at full brightness; everything drawn stays legible at 0.42 (big type capped at 0.24);
finished props retire to 0. Entrances are focus pulls and rise-and-settle, never bounce (the ryan-skills motion rules).

## Inputs

- The raw take (screen + facecam + voice in one file is ideal; every cut then stays in sync), or separate screen
  and facecam files already in sync (see ryan-skills "Sync and stack").
- 3-5 portrait result clips for the method cards (originals, not crops of a player; if you must crop, crop 3 px
  inside the player edge and measure the edge rows).
- The numbers he says (counter, goal gap, career years), and the product's accent colour (gold by default).

## Workflow

1. **Project**: `npm run new-video -- <slug>`; raw in `assets/media/`.
2. **Transcribe** the raw with word timestamps (local MLX Whisper works offline, see docs/TOOLS-AND-API-KEYS.md)
   into `work/transcript-raw.json`.
3. **Cut** in the speaker's own order: `work/edit.json` (start from [templates/edit.example.json](templates/edit.example.json)):
   drop only filler lines, tighten pauses over ~0.42 s to ~0.26 s (leave air), `hold` 3 s at the end for the closing
   pull-back. `node .agents/skills/ryan-creative-elevation/scripts/cut.mjs <project>`, then split `cut.mov` into
   `assets/media/screen.mp4` (no audio) and `assets/audio/voice.wav`; crop the facecam bubble or face into
   `assets/media/cam.mp4`. The cutter writes the retimed `assets/transcript.json`; never mix raw and cut times.
4. **Map the script onto the acts** ([references/story-design.md](references/story-design.md)): which line is the
   proof number, the goal and its gap, the method (and what he doesn't do), the career with real years, the promise
   (2-4 stations), the "most people stop at" tip, the line where he goes into the tool, and the closing line.
   Leave out any act the script doesn't support. Nothing gets drawn that isn't said.
5. **Plan** `elevation-plan.json` ([references/plan-format.md](references/plan-format.md); start from
   [templates/elevation-plan.example.json](templates/elevation-plan.example.json), or the short
   [templates/elevation-plan.short.example.json](templates/elevation-plan.short.example.json)). `world` holds the
   acts; `beats` hold the app-phase graphics. Anchor every time to a phrase.
6. **Dry run**: `node .agents/skills/ryan-creative-elevation/scripts/build-elevation.mjs <project> --dry` prints every
   camera move and beat with the words spoken there, and warns on overlapping camera moves (fast talkers: start the
   next move later), a short push into the app, long names, crowded careers. Fix every warning.
7. **Build** (without `--dry`), `node scripts/preflight.mjs <project>`, `npx hyperframes lint` (both clean), render a
   draft, then the gates.

## Gates

- **Contiguous strips of every camera move** (rewind, payoff, fly to the promise, tip, dive, push into the app and
  the swap, swap back and the pull-back): `ffmpeg -ss <t> -t <d> -i draft.mp4 -vf "fps=15,scale=256:-1,tile=9x3" ...`.
  Each must read as ONE gesture: no dead stop then a second move, no pop, and the swaps invisible.
- Full-size frames of every story beat: one thing lit, nothing within 60 px of the frame edge, nothing under the
  facecam bubble (bottom right) or the caption pill, no label collisions (career labels especially).
- Numbers on screen equal the numbers spoken.
- Audio: `ffmpeg -i draft.mp4 -af ebur128=peak=true -f null -` ~-15 LUFS, peak below -1 dB; no music unless the owner
  supplies a track. Record in VERIFY.md what was measured, watched, and heard.

## Rules from the owner (inherited and new)

- No background music (owner: "I just don't like the bg music"). Voice + element sounds only.
- The facecam bubble never pops, shrinks or pulses; keep the footage's own bubble if it has one (ryan-skills).
- Entrances smooth (focus pull, rise and settle), never bounce; effects 3-4 dB under the first palette; no sound on
  bar fills; crop clips inside a player's edge (all from ryan-skills).
- Do not move the speaker's lines around in this style (that is the retention variant's job); cut only filler.

## Files

- [scripts/build-elevation.mjs](scripts/build-elevation.mjs): plan -> `index.html` (one paused timeline), SFX stem,
  mix, `work/cues.json`; `--dry`. App-phase beat types are the ryan-skills set plus `ring`, `focus`, `converge`,
  `checklist`, `stack`.
- [scripts/world.mjs](scripts/world.mjs): the world - camera windows, spotlight, the line, the head, every act.
- [scripts/cut.mjs](scripts/cut.mjs): phrase-based cut with pause tightening, frame-snapped joins and a closing hold.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sampled sound palette (bundled HyperFrames SFX; synthesized fallback).
- [assets/elevation.css](assets/elevation.css): brand kit + world styles.
- [templates/](templates/): Ryan's approved plan, a short plan for another speaker, an edit list.
- [references/plan-format.md](references/plan-format.md), [references/story-design.md](references/story-design.md),
  [references/prototype-notes.md](references/prototype-notes.md) (how the style was built and checked).
