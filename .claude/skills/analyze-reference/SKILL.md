---
name: analyze-reference
description: Break down a reference video (reel, Short, ad, hype edit, trailer) to explain why its design, editing style, pacing, frame types, and energy work, using measured cuts, picture-area detection, frame strips, a brightness profile, and an audio hit map. Use when the user shares a reference link or file and asks what makes it good, wants its style analyzed or matched, or wants a skill or edit built from it. Produces a private REFERENCE-ANALYSIS.md; it never copies the reference's footage or audio into a deliverable.
---

# Analyze a reference

Input: a reference URL or file the user supplied, plus their question (match the
style, explain it, or turn it into a skill). Output: `REFERENCE-ANALYSIS.md`,
`breakdown.json`, frame strips, and sheets in a private folder, usually
`video-projects/<slug>/reference/analysis/` (gitignored).

## Rules

- Study technique, never copy assets. Keep the download, its audio, and its frames
  inside the private project. Do not add them to the kit, a style library, or a
  published edit. Credit the creator in the analysis, and name any skill you
  derive after the technique rather than the creator's brand.
- Measurements are evidence, not conclusions. Read every strip before explaining
  anything. If you only measured the audio, say so; never claim you heard it.
- Keep measured facts, observations, and interpretation in separate sections.

## Workflow

1. **Measure.** From the repo root:

   ```bash
   node .claude/skills/analyze-reference/scripts/breakdown.mjs <url-or-file> \
     --out video-projects/<slug>/reference/analysis
   ```

   It downloads URLs with `yt-dlp` (plus `reference.info.json` for credits),
   finds the picture area with `cropdetect` (letterboxing), scores scene changes
   inside that area, finds visual-change events, profiles luma and saturation
   every 0.5 s, and runs [`scripts/hit-map.mjs`](../../../scripts/hit-map.mjs) on
   the audio: hits, ticks, digital silences, quiet builds, and the repeating
   phrase. It then reports how many hits have a picture change within 3 frames,
   and the offset. Strips cover the picture area at 15 fps, 48 tiles (3.2 s) per
   sheet. If `yt-dlp` fails (private posts, cookies), ask the user for the file.
2. **Watch.** Read every strip in order, then the full-frame sheets for layout.
   Extract full-size frames at each hit and at any moment you cannot explain:

   ```bash
   ffmpeg -v error -ss <t> -i reference.mp4 -frames:v 1 -vf "crop=<picture area>" frame_<t>.png
   ```

   Fill the timeline table: time, picture (subject, layers, mask shape, look),
   and sound (hit, tick, silence).
3. **Explain.** Answer the ten lenses in [references/worksheet.md](references/worksheet.md),
   citing timestamps. End with one sentence on the energy: what moves, what
   stays still, and where the contrast comes from.
4. **Transfer.** Write "Transferable rules" as mechanisms a new edit can reuse
   with different footage, and "Limits" (what was measured, watched, listened to,
   and what stays uncertain). Note any rule the style breaks in this kit's
   defaults, and what keeps it coherent anyway.
5. **Route.** Hand the rules to the skill that will build the edit:
   - music-driven montage with masked transitions: `hype-mask-edit`
   - talking-head reel or short ad: `short-form-edit`, together with its
     [reference worksheet](../short-form-edit/references/reference-analysis.md)
   - long-form visual world: `video-storytelling`
   - motion graphics from a brief: `make-a-video`

   When the user wants a new skill, write it from the transferable rules, not
   the timeline, and include a worked teardown as a reference file.

## Reading the measurements

- **Hard cuts that do not look like cuts** are matched or masked swaps: the
  subject holds still while everything around it changes. Score the picture area,
  not the full frame; black bars dilute the scene score.
- **Offsets of -1 frame** across most hits mean the picture leads the beat by a
  frame. Copy the lead when you match the style.
- **A stable phrase period** (for example, 4 hits every 2.91 s) means the viewer
  can predict hits. Plan one visual state per hit, and vary the move within the phrase.
- **Digital silence just before a loud hit** is an inhale. Find what the picture
  does during it.
- **The luma/saturation profile** separates a dark base grade from short treated
  spikes.
- **Hits matched X/Y** shows how strictly the picture follows the music. Unmatched
  hits are often deliberate holds; check them in the strips.

## Compare a draft with its reference

Run the same script on your render. Compare the hits matched, offsets, pace,
luma, and saturation side by side, and build both strip sets at the same
`--strip-fps` to compare state by state. If your hit map matches the
reference's, the soundtrack survived the render in sync.

## Limits

`cropdetect` can miss bright or textured bars; confirm the picture area on a
sheet. The hit map uses spectral flux; vocals and pads can hide accents, so tune
`--sensitivity` and listen when you can. Downloading from social platforms may
be restricted by their terms; prefer files the user provides.
