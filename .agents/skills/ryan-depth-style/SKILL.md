---
name: ryan-depth-style
description: "Ryan depth style: the Ryan-skills vibe and pacing (screen recording + the presenter's own facecam bubble, word-by-word caption pill, navy/gold Inter graphics landing on the spoken word, front-loaded beats, one modern sound per element, no music) with a 3D motion language. The app, with his face, swings away into the dark like a door for every dark graphic and flies back from the other side; consecutive graphics pass like doors; the hook is a 3D carousel that turns per clip; the name is split-flap; the money number is a rolling odometer over a chart standing in 3D; cards swing down from their top edge or stand up like dominoes; the goal coin spins to gold; 'not this' phones are dealt in from deep space and flip over to a red NOT THIS back; a phone carousel swings round; a card turns over to reveal the reframe; the app recedes in depth behind overlay cards. Ships with a QA script (qa-depth.mjs) that checks the build and the render for the errors this style has produced. Use for 'Ryan depth style', 'the 3D version', 'the depth one', 'make it like the depth video', or a screen-recording walkthrough that should feel more dimensional than ryan-skills."
---

# Ryan depth style

Approved by the owner on Ryan's first 1:33 ("I love it") after he found a polish pass on v8 "a bit the same":
he wanted a different motion language with the same vibe and pacing. Same inputs, cut and beat plan as
[ryan-skills](../ryan-skills/SKILL.md); different renderers. Read [references/motion.md](references/motion.md) for
every move and its numbers.

| Kept from ryan-skills | Changed to depth |
| --- | --- |
| navy-black + gold #FCD444, Inter 900, tracked gold kickers, chips, the caption pill (5-6 words, spoken words lit) | entrances: split-flap flips, domino stand-ups, swing-downs from the top edge, deals from depth - each with a small overshoot and settle |
| beats on the spoken word, front-loaded (8-10 in the first minute), the same plan format | takeovers: the app (and his face) swings away like a door and returns from the other side; takeover to takeover = door swing |
| the presenter's own lime-ringed facecam bubble, never popped or pulsed | the bubble rides inside the app window, so app + face move as one object |
| light-leak white flash out of the name title and the money counter | overlays: the app tilts back, shrinks and darkens (depth) instead of blurring |
| one sound per element (bundled SFX), voice-first, no music | hook carousel, odometer, 3D chart panel, coin spin, phone carousel, flip-to-back cards |

## Workflow

1. **Project** `npm run new-video -- <slug>`; raw in `assets/media/`.
2. **Transcribe** the raw with word timestamps (local MLX Whisper offline is fine) -> `work/transcript-raw.json`.
3. **Cut** in the speaker's order: `work/edit.json` (start from [templates/edit.example.json](templates/edit.example.json)),
   drop only throwaway lines, pauses > 0.42 s -> 0.26 s, `hold` ~1.2 s.
   `node .agents/skills/ryan-depth-style/scripts/cut.mjs <project>`, split `cut.mov` into `assets/media/screen.mp4` (no
   audio), `assets/audio/voice.wav`, and crop the facecam (or the footage's own bubble, 1 px inside its ring) into
   `assets/media/cam.mp4`. Result clips: original exports, or crops 3 px inside the player edge.
4. **Plan** `depth-plan.json` - the ryan-skills beat format plus the app-phase beats; start from
   [templates/depth-plan.example.json](templates/depth-plan.example.json); fields in
   [references/plan-format.md](references/plan-format.md). Anchor every time to a spoken phrase.
5. **Dry run** `node .agents/skills/ryan-depth-style/scripts/build-depth.mjs <project> --dry` - read every line (said
   vs shown), fix every warning.
6. **Build** (without `--dry`), then **QA, static**:
   `node .agents/skills/ryan-depth-style/scripts/qa-depth.mjs <project>` - must report 0 errors.
7. **Render** a draft (`npx hyperframes render --quality draft --output renders/<name>.mp4` from the project), then
   **QA, render**: `node .agents/skills/ryan-depth-style/scripts/qa-depth.mjs <project> --render renders/<name>.mp4`.
   It must report 0 errors; fix warnings or explain them. Then **look** at `work/qa/*.png` (every takeover's in/out at
   30 fps and 2 fps strips of the whole edit) - see "Error checks" below for what to read for.
8. Write VERIFY.md: the QA report, what was watched, and that the audio was measured (and heard, if it was).

## Error checks (qa-depth.mjs)

Every check exists because the defect shipped in a draft of this style. Details: [references/qa.md](references/qa.md).

| Check | Catches |
| --- | --- |
| S1 shows before its entrance | an element authored hidden that the builder pre-sets visible (ring pulses, sparks, shimmer, the timeline's travelling dots all sat on screen early) |
| S2 / S3 | duplicate ids; tweens aimed at ids that don't exist |
| S4 two opacity tweens at once | flicker (hook turns faster than their fades) |
| S5 blend modes | `mix-blend-mode` greyed the red X stamp in render - use a filter on the media |
| S6 / S7 | tweens after the end, takeovers > 9 s; videos without ids (frozen), missing files, player borders on clip edges |
| S8 owner rules | music or bed set; bounce/back/elastic eases |
| S9 | `scripts/preflight.mjs` and `npx hyperframes lint` |
| R0-R4 render | duration; black frames; white frames outside the planned flash; one-frame pops; a takeover showing an empty dark screen > 1 s |
| R5 audio | true peak must stay below -1 dBFS (AAC raised a -1.5 dB master to -0.8); loudness -15 +/- 1.5 LUFS |
| R6 sheets | 30 fps sheets of every transition + 2 fps strips for the human look |

**Gates that need eyes (the script cannot see them):** each transition is ONE gesture (no stop-then-move, no pop
between frames); flips swap faces at 90 deg with nothing showing through; nothing under the facecam bubble or the
caption pill; card and chip text inside their edges; numbers on screen equal the numbers spoken; every graphic type
uses the depth entrances (a flat focus-pull is a regression).

## Do not

- Do not add music; no bounce/back/elastic eases (overshoot-and-settle only).
- Do not pop, shrink or pulse the facecam bubble; it moves only as part of the app window.
- Do not animate an element's opacity from two tweens at once; keep each flip's front and back as separate elements
  (front 0 -> 90 deg, swap, back -90 -> 0 deg) rather than relying on preserve-3d backfaces.
- Do not ship with QA errors, and do not treat a clean report as proof of quality - read the sheets.

## Files

- [scripts/build-depth.mjs](scripts/build-depth.mjs) - plan -> `index.html`, `assets/audio/mix.wav`, `work/cues.json`; `--dry`.
- [scripts/qa-depth.mjs](scripts/qa-depth.mjs) - the error checks; writes `work/qa/QA-REPORT.md` and sheets; exit 1 on errors.
- [scripts/cut.mjs](scripts/cut.mjs) - phrase-based cut; [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs) - the sound palette.
- [assets/depth.css](assets/depth.css) - brand kit + depth styles.
- [templates/](templates/) - Ryan's approved plan, an edit list.
- [references/motion.md](references/motion.md), [references/plan-format.md](references/plan-format.md),
  [references/qa.md](references/qa.md), [references/prototype-notes.md](references/prototype-notes.md).
