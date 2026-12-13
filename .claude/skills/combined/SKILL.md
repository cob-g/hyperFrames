---
name: combined
description: "combined: the Classic Ryan style (ryan-skills) and the Ryan depth style (ryan-depth-style) merged into one edit with one motion grammar, 'the glass and the room', in HyperFrames, 1920x1080. The app recording is a pane of glass with the presenter's own lime-ringed bubble on it; the dark navy/gold brand world is the room behind it. Notes on the glass (pills, callouts, captions, checklists) use the Classic language (focus pulls, gloss sweep); the story's objects in the room (results carousel, split-flap name, odometer, 3D chart, dealt phones, NOT-THIS flip cards, vault) use the depth language; and every transition between them is one motivated physical gesture: the pane swings away/back like a door while the gold light slides across it as a reflection (Classic's streak made physical), doors between rooms catch the same light, overlays are a rack focus (the pane tilts back and goes soft while the card swings down into focus), the proof moments keep the white light-leak flash, and each result arriving in the hook carousel catches the white streak. Same beat plan format, owner sound defaults (the reference's bubble pops, no zips/risers, no music, -14 LUFS) and QA as the depth style. Use for 'combined', 'combine Classic and depth', 'Ryan style with 3D transitions', or a Ryan walkthrough that should mix both looks."
---

# combined: the glass and the room

Classic ([ryan-skills](../ryan-skills/SKILL.md)) and depth ([ryan-depth-style](../ryan-depth-style/SKILL.md)) are
both owner-approved on Ryan's walkthrough. This style is not "some beats of each": it gives each language the
plane it belongs to and makes every transition between the planes one physical gesture with a reason.

## The grammar

| Plane | What lives there | Language | Why |
| --- | --- | --- | --- |
| **The glass**: the app pane, his bubble stuck to it | pills (product, section, step), callouts with arrows, captions, the realism checklist, rings around real buttons | **Classic**: focus pulls (blur to sharp, short drift), the gloss sweep across pills | they are notes written on the glass: they come into focus on it; the gloss is literally light crossing glass |
| **The room**: the dark brand world behind the pane | results carousel, split-flap name, odometer, 3D chart, dealt phones, flip-to-back verdicts, coin spin, vault, chapter cards | **Depth**: deals, flips, stand-ups, rise-and-settle in 3D | they are objects: they have weight, travel through space, and turn over when their state changes |

| Transition | The gesture (one motion, one sound) | Why it moves that way |
| --- | --- | --- |
| Glass to room (takeover in) | the pane swings away like a door (rotateY 34°, out to the left, 0.62 s) while a gold reflection slides across it right to left | stepping behind the app to tell the story; the gold light is the room's, caught by the turning glass (Classic's gold streak, made physical) |
| Room to glass (takeover out) | the objects fly past the camera; the pane swings home from the other side and the reflection slides across it left to right as it lands | coming back to the tutorial; the gold sweep that ended Classic's takeovers now rides the returning glass |
| Room to room | the old scene swings away on its left hinge carrying a gold glint, the new one swings in on its right hinge | doors between rooms catch the same light |
| Glass to card (overlay) | rack focus: the pane tilts back 9°, shrinks to 0.9 and goes soft (blur 6, brightness 0.42) while the card swings down from its top edge out of blur into focus, the same 0.6 s | the camera's focus moves from the glass to the card held in front of it |
| Proof moments (name, money) | the warm light-leak white flash; at the peak the pane is home | shared by both styles: the camera flash of proof |
| Hook | the results carousel turns one step per card; the arriving card catches a white streak and lands over-bright, then settles to its colour | depth's carousel + Classic's swap streak: light catches a surface as it turns to face us |
| Ending | the last frame dims and softens in place, "Thanks for watching" flips in, glint, fade to black | the approved ending of both (no pull-back) |

Rules: one sound per gesture (the swing carries the whoosh; the glint is silent); the blur exists only while
something enters; nothing bounces; the bubble moves only with the pane; each format once (pins repeat).

## Workflow

Same inputs and plan format as the depth style; the plan file is `combined-plan.json`.

1. **Media.** Prepare the cut, screen, cam, voice and transcript with the parent skills' tools: `ryan-skills`
   (`prep-ryan.mjs` after cut-silences + cut-mistakes) or `ryan-depth-style` (`cut.mjs`). An existing Classic or
   depth project's prepared media can be linked as is.
2. **Plan** `combined-plan.json`: the depth plan format ([../ryan-depth-style/references/plan-format.md](../ryan-depth-style/references/plan-format.md))
   with the ryan-skills beat types; start from [templates/combined-plan.example.json](templates/combined-plan.example.json).
   Anchor every time to a spoken phrase. The owner's sound choices are defaults (bubble pops on rising cards from
   `raw-media/ryan-ref/`, no zips/risers, effects -4 dB, true peak -2.5); leave them out.
3. **Dry run** `node .claude/skills/combined/scripts/build-combined.mjs <project> --dry`: fix every warning.
4. **Build**, then `node .claude/skills/combined/scripts/qa-combined.mjs <project>`: 0 errors.
5. **Render** from the project: `npx hyperframes render . -o renders/<name>.mp4 --quality standard`, then
   `node .claude/skills/combined/scripts/qa-combined.mjs <project> --render renders/<name>.mp4`: 0 errors.
6. **Look** at `work/qa/*.png`: every takeover in/out at 30 fps. Read each transition as one gesture: the glint
   rides the pane (it must not cross the room on its own), the pane lands as the glint leaves, overlays defocus the
   pane while the card sharpens (never both soft or both sharp). Write VERIFY.md.

## Files

- [scripts/build-combined.mjs](scripts/build-combined.mjs): plan -> `index.html`, `assets/audio/mix.wav`,
  `work/cues.json`. The depth builder plus the grammar above (search `COMBINED`).
- [scripts/qa-combined.mjs](scripts/qa-combined.mjs): the depth QA checks for `combined-plan.json`.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sound palette with the reference's bubble pops.
- [assets/combined.css](assets/combined.css): the depth kit + the glass reflections (`#pglint`, `.dglint`).
- [templates/combined-plan.example.json](templates/combined-plan.example.json): the demo's plan (Ryan's walkthrough).
- The demo: `video-projects/ryan-combined` (private).
