---
name: ai-ugc-editing-style
description: Edit AI-generated fashion / lifestyle UGC clips (Seedance, Vidorra, Kling, Veo, Sora, "Red Runner" reference-first shots, or real phone footage) into the client-approved "Midnight Convenience Run" V4 style, a vertical 1080x1920 fit-check reel in HyperFrames. A friend's-iPhone look, ungraded footage, and one beat grid (14 frames = 102.86 BPM). Fit-check jump cuts land a new gesture on every beat or two. The transition grammar gives each move one meaning. A phone-camera flash on the drop. Zoom-whips on location changes. Punch-in jump cuts inside a location. A vertical whip continues a tilt-down into a burgundy-to-burgundy match cut. A flash freeze turns the hero look-back into a snapped "photo". Native-sticker interactivity: a held lowercase "pov:" caption, fit-check pills that tick in on the beat, TikTok double-tap hearts on the freeze, and a closing "rate the fit 1–10 👇" prompt that bookends the opener. An original modern pop / R&B-trap song (808, claps, trap hats, pumping chords, vocal-chop hook) arranged to the picture: filtered intro, drop, half-time beat switch, build, second drop, a hard stop for the freeze. It ends on the hero frame so the video loops. Plan-driven (ugc-plan.json) with prep, build, song, mix and QA scripts. Use for "ai-ugc-editing-style", "AI UGC edit", "fit check reel", "fashion UGC", "edit these AI clips like the midnight coffee run", "same style as the Midnight V4", or 2-6 short AI fashion clips that should become a 10-16 s engaging vertical reel.
---

# AI UGC editing style

This skill reproduces the approved **Midnight Convenience Run V4** on new footage: a 14.3 s vertical fit-check
reel cut from four 5-10 s AI clips. Building the shipped example plan reproduces that edit (picture PSNR 51 dB
mean / 48 dB min vs the approved render; song envelope r = 0.999). The style is **creative simplicity**:
- The clips do the work and stay ungraded.
- Every effect means one thing and lands on the beat.
- The text feels like something a creator typed on a phone.

Read before planning:
1. [references/style-guide.md](references/style-guide.md): the grammar, timings, text and song rules, and why.
2. [references/plan-format.md](references/plan-format.md): `ugc-plan.json`.
3. [references/gotchas.md](references/gotchas.md): every bug the original edit hit, with its fix.
4. [references/midnight-teardown.md](references/midnight-teardown.md): the worked example and how the client steered V1 → V4.

Also follow the workspace contracts: [hyperframes](../hyperframes/SKILL.md) (composition rules) and
[hyperframes-cli](../hyperframes-cli/SKILL.md) (lint, render). The generated `index.html` already follows them.
Change the **plan** and rebuild rather than hand-editing generated HTML.

## Workflow

`SK=.claude/skills/ai-ugc-editing-style/scripts` (from the workspace root).

1. **Project.** `npm run new-video -- <slug>`, or `npx hyperframes init <dir> --example blank --resolution portrait --non-interactive`.
   Copy (never move) the clips to `assets/video/` with short role names (`shot1_walk.mp4`, …). Record SHA-256 of the originals.
2. **Prep and look.** `node $SK/prep-ugc.mjs <project> assets/video/*.mp4`, then read `qa/prep/PREP.md` and **every** sheet.
   - Pick the gesture beats per clip (walk-out, adjust, sip, hair touch, smile, tilt-down, look-back).
   - Note weak openings and endings, and AI artifacts (hands, straw, cup, face drift).
   - Note any clip whose floor is gated (it gets `"denoise": true`).
   - Check each chosen in-point at full resolution with `ffmpeg -ss <t> -frames:v 1`.
   - Distinguish technical analysis, sampled-frame inspection and real playback in your notes; never claim you listened.
3. **Plan.** Write `ugc-plan.json` from [templates/midnight-v4.plan.json](templates/midnight-v4.plan.json):
   - Segments go on the 14-frame grid, and the drop flash goes on a bar downbeat (frame multiple of 56).
   - Choose the hero (usually the look-back smile) and **end on it**.
   - Set the caption, fit-check items, likes and prompt.
   - The scripts validate the grid and the flash rules and refuse a bad plan.
4. **Build.** `node $SK/build-ugc.mjs <project>` writes `index.html` and `EDL.md`. It also extracts the freeze still,
   installs and namespaces the flash block, and bundles the font.
5. **Score and mix.** `node $SK/make-song.mjs <project> && node $SK/mix-ugc.mjs <project>` produce the song, stems, SFX
   and ambience, mastered to `assets/audio/master.wav` at −14 LUFS.
6. **Check.**
   - `npx hyperframes lint` and `npx hyperframes check` (contrast must pass).
   - `node scripts/preflight.mjs <project>`.
   - `npx hyperframes snapshot --describe false --at <t,…>`. Always pass `--describe false`: otherwise snapshot uploads frames to Gemini when a key is set.
   - Look at the caption, sticker and heart positions against the actual heads, cups and faces. Snapshot seeks are about one frame early; trust renders for exact timing.
   - Do a draft render and tile the frames around every transition.
7. **Render both versions** (24 fps, default frame extraction; **never** `--video-frame-format png`, which darkens midtones):
   ```sh
   npx hyperframes render --strict --fps 24 --quality high -o renders/<SLUG>_<VER>.mp4
   npx hyperframes render --strict --fps 24 --quality high --strict-variables --variables '{"showText":false}' -o renders/<SLUG>_CLEAN_<VER>.mp4
   ```
8. **QA.** `node $SK/qa-ugc.mjs <project>` checks specs, frame count, black/frozen frames, decode, loudness,
   frame-exact trims, flash-on-cut, A/V sync, and layer presence. Fix every FAIL and re-render. Then look at the
   transition tiles and a 3 fps contact sheet of the encoded file. Write `VERIFY.md` with what was measured, what was
   looked at, and what still needs a human ear (the song, the loop seam, flash comfort).
9. **Deliver.** Give the two MP4 paths, the project path, specs, the EDL, the song's provenance (original, generated
   locally), QA results and what needs listening. Never publish or upload unless asked.

## Adapting to other footage

- **No details / tilt-down clip:** drop the half-time bar or give it to a close-up gesture, and use a plain `whip`
  instead of `vwhip` into the hero.
- **No look-back:** the hero is any best-smile-to-camera; freeze on it and end on it.
- **Landscape or other ratios:** decide on a reframe first (out of scope for the builder).
- **Other products** (bag, shoes, drink): rename the fit-check items, change `accent` to the hero garment colour, and
  rewrite the caption and prompt in the same lowercase native voice.
- **Longer edits:** keep 10-16 s; add jump-cut beats, not new effect types. One use per effect type, as specified in
  the style guide.
