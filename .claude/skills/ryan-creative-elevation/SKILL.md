---
name: ryan-creative-elevation
description: "Creative Elevation: the Ryan-skills brand (screen recording, the presenter's own facecam bubble, word-by-word caption pill, navy/gold Inter graphics, one modern sound per element) told as ONE persistent world, 'The Gold Line', where the camera is the edit. A gold head (where the presenter is now) pulses in with the name and date, climbs a growth curve with the number riding on its tip, runs a track toward a ghosted goal and stops just short (open loop); the method's videos rise under the track while what he doesn't do is struck and dropped; the camera rewinds left into the past and draws his career to scale, ending in a gold sliver at Day 1, then pulls back (16 years vs 2 weeks); workflow stations appear ghosted; an iceberg shows what everyone sees vs the hidden work; the camera pushes through station 01's screen into the real app (invisible swap) and the walkthrough plays with pins plus one designed beat per highlight (converge, checklist, typed prompt, vault, tip - never a format twice); intro-only edits pull back out to the world, full-length edits end on a simple end slate (Thanks for watching, fade to black). The footage's own bubble shape is followed with a bubble sound; captions are force-aligned. Ships prep-media.mjs (media, captions, bubble) and qa-elevation.mjs (error checks after building and rendering). No music. Use for 'Creative Elevation', 'the gold line', 'creative version of the Ryan style', a storytelling / persistent-world edit of a creator walkthrough, income/journey/tutorial videos from a screen recording + facecam, or 'make it like the Ryan creative one'."
---

# Ryan Creative Elevation

The owner's brief: "my creative interpretation, incorporating refined motion graphics and visual storytelling while
maintaining your brand identity", a version of [ryan-skills](../ryan-skills/SKILL.md). Approved on Ryan's first 1:35
("I loved it so much"), with one change: no background music; then on Ryan's whole raw (8:01, "I like it") with a
simple ending. Built on the kit's
[video-storytelling](../video-storytelling/SKILL.md) principles; read it before planning a new world.

## What it is

| | ryan-skills (faithful) | Creative Elevation |
| --- | --- | --- |
| Structure | cut to a dark takeover per fact, back to the app | **one dark world** that never resets; the camera travels it |
| Story | separate cards | one **gold line** = his growth; a **gold head** = where he is now |
| Grammar | none | left -> right = time (past -> now -> goal); up = growth; below the waterline = hidden work |
| Open loops | none | a ghosted goal $X short; ghosted workflow stations 02/03 |
| Into the app | cut | camera pushes **through station 01's screen** into the real recording (intro-only edits pull back out at the end) |
| Ending (full edit) | - | a simple end slate on the app: dim, gold line, "Thanks for watching", fade to black |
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
2. **Transcribe** the raw with word timestamps (local MLX Whisper works offline, see docs/TOOLS-AND-API-KEYS.md) into
   `work/transcript-raw.json`, then **force-align** it (captions must pop on the spoken word; Whisper runs early):
   `~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-text-effect/scripts/align-words.py
   assets/media/raw.mp4 work/transcript-raw.json --out work/transcript-aligned.json`.
3. **Cut** in the speaker's own order: `work/edit.json` (start from [templates/edit.example.json](templates/edit.example.json)):
   drop filler lines, retakes and false starts (read the whole transcript; the cutter keeps the order), tighten pauses
   over ~0.42 s to ~0.26 s, `hold` 3.5 s. Cut decisions use `work/transcript-raw.json` (the approved pacing).
   `node .claude/skills/ryan-creative-elevation/scripts/cut.mjs <project>`. If the raw stops mid-sentence, end on the
   last complete line.
4. **Prep**: add `split` (`camCrop` of the footage's bubble, `extraHold` 2.5 for a full-length ending) and `captions`
   (`aligned`, `spell` for misheard brand names, `merge` for spoken tokens such as "at clip one" -> "@clip1") to
   `work/edit.json` (`extraHold` ~0.5 for a full edit: about 4 s after the last word for the end slate), then `node .claude/skills/ryan-creative-elevation/scripts/prep-media.mjs <project>`: it writes
   screen/voice/cam, the captions (aligned words mapped through the cut, spelling, merges, split tokens, capitals at
   cut joins) and, when the footage's bubble changes shape, `bubble.states` in the plan (with the bubble sound).
5. **Map the script onto the acts** ([references/story-design.md](references/story-design.md)): which line is the
   proof number, the goal and its gap, the method (and what he doesn't do), the career with real years, the promise
   (2-4 stations), the "most people stop at" tip, the line where he goes into the tool, and the closing line.
   Leave out any act the script doesn't support. Nothing gets drawn that isn't said.
6. **Plan** `elevation-plan.json` ([references/plan-format.md](references/plan-format.md); start from
   [templates/elevation-plan.example.json](templates/elevation-plan.example.json)). `world` holds the acts; `beats`
   the app-phase graphics. Full-length edits: no `world.exit`; an `endslate` beat after his last words, `fadeOut: 0.9`,
   `sfx.level: -4`, one designed format per highlight (see plan-format "Long walkthroughs"). Anchor every time to a
   phrase (anchors use the cleaned spellings: "7.50", "e-commerce", "Vidorra").
7. **Dry run**: `node .claude/skills/ryan-creative-elevation/scripts/build-elevation.mjs <project> --dry` - every camera
   move and beat with the words spoken there; fix every warning.
8. **Build**, then **check**: `node .claude/skills/ryan-creative-elevation/scripts/qa-elevation.mjs <project>` must
   report 0 errors.
9. **Render** (`npx hyperframes render --quality standard --output renders/<name>.mp4` from the project), then
   `qa-elevation.mjs <project> --render renders/<name>.mp4`: 0 errors, then LOOK at `work/qa/*.png` (every camera
   move, designed beat and the ending). Write VERIFY.md: the QA report, what was watched, measured, and heard.

## Error checks after generating (qa-elevation.mjs)

Every check is a mistake that reached a draft of this style. Details: [references/qa.md](references/qa.md).

| Check | Catches |
| --- | --- |
| C1 lines vs dots | a world line drawn with stroke-dashoffset (the gold head ran ahead of an invisible line, then the whole line popped in), or a line reveal not in step with its dot |
| C2 repeated formats | the same designed graphic twice in one video ("two animations seen is off"), a name card repeating the hook |
| C3 bare exits | a takeover that just cuts back to the app (use the gold light: `exit: "gold"`) |
| C4 bubble shape | the bubble mask not matching the footage's own bubble (a square behind a circle, a clipped ring) |
| C5 empty cards | a card up for seconds before its first item |
| C6 captions | Whisper times (early pops), misheard brand words, split tokens, a capital mid-sentence at a cut join |
| C7 the ending | a full edit ending on a story shot (world pull-back or `home`), no end slate, no fade, too little tail |
| C8 camera | two camera moves at once |
| C9 levels / bubble | full element-sound level on a long edit; the bubble scaling or popping |
| S1-S9, R0-R6 | (shared with ryan-depth-style) early-visible elements, ids, flicker, blend modes, media, bounce eases, music, preflight + lint; render length, black/white frames, one-frame pops, empty takeovers, true peak and loudness, review sheets |

## Fixed by default (do not reintroduce)

- World lines are revealed by clip masks that follow their dot (`reveal`/`revealAlong` in world.mjs), never dash draw-on.
- Bubble: follows the footage's own shape changes on the exact frame, with the bubble sound (prep-media + `bubble.states`).
- Ending of a full edit: SIMPLE, not part of the story (owner rejected a name card, the iceberg pull-back and the
  story "home" ending): no `world.exit` after his last words; an `endslate` beat (the app dims, his bubble stays, a
  thin gold line, "Thanks for watching", one glint) and `fadeOut`. Intro-only edits keep their pull-back exit.
- Takeovers leave on the gold light; checklist ticks ease without bounce; timeline dots stay hidden until they travel.
- The mix: 4x-oversampled true-peak limiter at -2 dBTP, re-measured to -14 LUFS (the AAC encode adds up to ~1 dB).

## Rules from the owner (inherited and new)

- No background music (owner: "I just don't like the bg music"). Voice + element sounds only.
- The facecam bubble never pops, shrinks or pulses; keep the footage's own bubble if it has one (ryan-skills), and
  follow its shape when it changes.
- Entrances smooth (focus pull, rise and settle), never bounce; effects quieter on long edits (`sfx.level -4`); no
  sound on bar fills; crop clips inside a player's edge (all from ryan-skills).
- No graphic format twice in one video; a designed beat at each real highlight (~every 1.5-2 min), pins between.
- Do not move the speaker's lines around in this style; cut only filler, retakes and false starts.

## Files

- [scripts/build-elevation.mjs](scripts/build-elevation.mjs): plan -> `index.html` (one paused timeline), SFX stem,
  mix, `work/cues.json`; `--dry`. App-phase beat types are the ryan-skills set plus `ring`, `focus`, `converge`,
  `checklist`, `stack`, `prompt`, `vault`.
- [scripts/world.mjs](scripts/world.mjs): the world - camera windows, spotlight, the line, the head, every act.
- [scripts/cut.mjs](scripts/cut.mjs): phrase-based cut with pause tightening, frame-snapped joins and a closing hold.
- [scripts/prep-media.mjs](scripts/prep-media.mjs): split the cut, prepare the captions, follow the footage's bubble.
- [scripts/qa-elevation.mjs](scripts/qa-elevation.mjs): the error checks; `work/qa/QA-REPORT.md` + review sheets; exit 1 on errors.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sampled sound palette (bundled HyperFrames SFX; synthesized fallback).
- [assets/elevation.css](assets/elevation.css): brand kit + world styles.
- [templates/](templates/): Ryan's approved 1:35 plan and cut list (`elevation-plan.example.json`, `edit.example.json`),
  the approved full-length edit (`elevation-plan.full.example.json`, `edit.full.example.json`), and a short plan for
  another speaker.
- [references/plan-format.md](references/plan-format.md), [references/story-design.md](references/story-design.md),
  [references/qa.md](references/qa.md), [references/prototype-notes.md](references/prototype-notes.md) (how the style
  was built and checked).
