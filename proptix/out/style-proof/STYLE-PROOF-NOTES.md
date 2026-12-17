# Style proof (S00 to S02): notes for approval

Render: `out/style-proof/proptix-operator-lesson01-styleproof-v3.mp4` (0:00 to 1:31.2). v2 replaced the first 6 seconds; v3 applies your notes on v2 (see "v3 changes").
Captions: `out/style-proof/proptix-operator-lesson01-styleproof.srt` (sidecar, not burned in).
Measurements and checks: see "Measured" at the end (filled in from the rendered file).

## What the proof shows

| Time | Beat | Tool |
|---|---|---|
| 0:00 | Cinematic 3D glide over the light-mode proptix.ai hero: camera at a constant 24° and focal length, travelling down the page; the navigation bar, headline, subline, buttons and hero card lift 34 to 50 px off the page in sequence and hover with small drift and 1 to 2° tilts; their soft shadows stay on the page | EffectCraft (`work/ec/proptix-glide.ecproj`): live-DOM cutouts with true alpha, restrained depth of field, motion blur |
| 0:00 | Quiet ambient pad, airy whooshes on the three lift groups, two soft sparkles | synthesised (`audio/CREDITS.md`) |
| 0:03.7 | "You aren't measured by the amount of content you consume." plays over the glide | |
| 0:06.4 | The page eases into soft focus and falls away into the navy as the riser builds; title hit at 0:08.3, music enters | HyperFrames |
| 0:10.6 | Chapter chime; the Operator's desk (laptop with real Proptix footage, notebook, sticky notes, keys, five-bar waveform pulsing with the voice) | EffectCraft (3D camera, lights, soft shadows, DOF, motion blur) |
| 0:15.7 | Real Proptix footage; "First pipeline" / "Existing opportunity" cards on their words merge into "Same goal" | HyperFrames over supplied footage |
| 0:23 | "Clarity on": Direction, Next decision, Support icons on their words | HyperFrames |
| 0:29 to 0:39 | Desk returns (four camera set-ups) between one-second previews of scenes 04, 09 and 11 on "how the Operator experience works", "what we expect from you", "first meaningful action" | EffectCraft + HyperFrames |
| 0:39.5 | "Start from zero": a blank form fills itself from the existing profile card (labelled "Illustration") | HyperFrames |
| 0:43 | Desk; the corner checklist arrives on "what matters next" | EffectCraft + HyperFrames |
| 0:47.3 | Chime; bubble "So... more videos to watch?"; checklist collapses to its three boxes | EffectCraft + HyperFrames |
| 0:51 | "Execution" on its word; gag: "Lesson 45/46/47 of 212" slams in (warm, tilted); the cursor rubber-band selects all on "not watching more content" and swipes it away in 6 frames; music drops out and returns on the next downbeat; the headline is what remains | HyperFrames |
| 0:55.6 | Real Proptix screen recording on a tilted plane: Strategy / Opportunities / Rhythm tags | EffectCraft + HyperFrames |
| 1:00.7 | Three strips (Clarity, Action, Evidence) slide in one per word; evidence strip stamped | HyperFrames |
| 1:06.5 | One definition at a time: "What deal. And why." / "Specific. Realistic." / "Investigated. Completed." | HyperFrames |
| 1:19 | "Busy" meter maxes out on "busy"; evidence tray: one document stamped | HyperFrames |
| 1:21.7 | Decision beat "Walking away from a deal: progress?"; options pop on their words; cursor hesitates; "Both count" stamps on "Both" | HyperFrames |
| all | Assembly, narration chain, music bed with ducking and gag drop-out, sound effects, captions, export | FilmCraft 0.2.1 |

## v3 changes (your notes on v2)

- **Cold-open sound.** The element sounds are now a modern UI/motion set (synthesised): a bright left-to-right swish as
  the navigation bar lifts, pitched pops for the two headline lines, a glass tap for the subline, a left pop and a right
  pop for the two buttons (placed where they sit on screen), a low "whoomp" as the product card rises, and a light
  ascending shimmer as it settles. The quiet ambient bed stays.
- **Laptop screen (0:12 and every desk shot).** Each screen-facing camera now focuses on the screen itself (it was
  focused on the desk in front of it), the aperture is smaller, and the screen footage has an unsharp mask, so the
  Proptix interface is crisp.
- **0:54.** "02 · EXECUTION" is gone. The corner checklist no longer sits in the corner as three empty boxes: it
  appears in full at the end of scene 01, leaves after the scene 02 bubble, and will come back only when a box ticks
  (end of scene 03, end of scene 08) and for the finale.
- **1:01 to 1:05 strips.** Clarity, Action and Evidence are now three landscape cards, each showing a complete, sharp
  Proptix app screen (strategy snapshot, deal search, property analysis) instead of cropped slices. The street
  address and prices on the deal-search and analysis screens are blurred. The full-screen definitions behind
  "What deal. And why." etc. now use sharp full-HD frames.

## Changes from the brief, and why

0. **Cold open (v2, your note).** The thumbnail fly-over, the "Videos watched" counter, its flip to "Decisions made: 1"
   and the bubble "Great. Another 200 videos." are gone; the first 6 seconds are the floating proptix.ai page. The
   brief's "no music until the title hit" is replaced by the quiet ambient bed you asked for in the glide.

1. **Accent colour.** The logo has no blue; you chose the logo violet (#8454C0, deep #3C0C84).
2. **FilmCraft version.** The MCP-configured 0.6.0 CLI binary is missing; you approved the 0.2.1 CLI from
   `~/Projects/filmcraft` (headless). Everything below that says FilmCraft ran on 0.2.1.
3. **Fly-over depth of field.** EffectCraft's depth of field on the 8K thumbnail wall rendered at 146 s per frame.
   The fly-over is one flat plane, so depth maps to screen height: I rendered it sharp (with EffectCraft motion
   blur) and applied a depth-matched tilt-shift blur in post. Desk and product-macro shots use EffectCraft's real DOF.
4. **Motion blur on 2D graphics.** HyperFrames has no motion blur, so scenes render at 120 fps and three of every
   four subframes are blended to 30 fps (a 270 degree shutter).
5. **Hard cuts.** The HyperFrames skill bans jump cuts; your brief asks for a cut about every 2 s like the
   reference. I followed the brief: cuts are on the frame grid, motivated by a word or a camera move.
6. **Sound on key words.** "Every graphic lands on its word" and "no accent on top of a key word" pull against each
   other. Visuals land one frame before the word; each sound lands 1.5 frames before its visual; accents (whooshes,
   stamps, swipes, chimes, hits) were moved into gaps where they would otherwise peak on a key word, and one
   (the Clarity definition wipe) was left silent to keep accents at least one second apart. Checked by script.
7. **Chapter chimes** play at each scene's first visual beat, which can sit in the pause before its narration file
   (S01 at the cut to the desk, after "Welcome to Operator"; S02 in the pause before "The Operator experience").
8. **Corner checklist and the 36 px minimum.** Three 36 px lines would take about 700 x 260 px of every frame, so the
   checklist shows in full when it arrives (and when it ticks or moves), then collapses to its three boxes.
9. **Headlines.** The S02 headline appears as the thing that remains after the gag is swiped away (about 2 s), the
   only full sentence on screen apart from the decision question, which the brief specifies.
10. **Fonts.** Hanken Grotesk (lesson voice), JetBrains Mono (the viewer's typed voice), Anton (the "not" things).
    The site's Poppins is not used: it would make the viewer's voice and the brand look the same.
11. **Total length.** Narration alone is 7:45; with the 6 s end screen and the minimum gaps the lesson will run about
    8:05 rather than 7:50 (no narration is cut or sped up).
12. **Music tempo.** The supplied track measures 108.8 bpm (brief: 95 to 105). It is used as supplied.
13. **Privacy.** Only privacy-safe stretches of the hero demo are used (0 to 1 s, 7 to 10 s, 21 to 28 s; the other
    stretches show street addresses and price ranges). A visible price on a laptop screen in the "Action" strip is
    blurred. The step screenshots with addresses and prices are not used in this proof.

## Open questions

- **Bubble in S00.** It referred to the counter, so it went with it. Bring a thought bubble back somewhere in the cold
  open, or leave the glide clean?
- **S12 callback.** The brief brings back "Decisions made: 1" from the cold open in scene 12. With the counter gone,
  should S12 introduce it fresh, or drop the callback?

## Things I could not do

- **Listen.** I can't hear audio here. I checked the soundtrack by measurement only (loudness, true peak, cue timing,
  accent spacing, ducking curves). Please listen to the mix, especially the synthesised effects and the music
  drop-out around 0:51 to 0:54.

## Measured (on the encoded proof file)

| Check | Result |
|---|---|
| Container / video | MP4, H.264 High, 1920x1080, 30 fps, 14.0 Mbps |
| Audio | AAC-LC 320 kbps, 48 kHz stereo |
| Duration | 91.200 s (2,736 frames) |
| Integrated loudness | -13.9 LUFS (target -14 ±1) |
| True peak | -2.3 dBTP (limit -1 dBTP) |
| Loudness range | 2.7 LU |
| Narration bus | sample peaks -6.0 dBFS before the master stage (high-pass 80 Hz, de-esser, 3:1 compressor, -6 dB limiter) |
| Music under narration | -24.8 to -28.9 LUFS short-term (centre of each phrase, 2 s steps); lower only in the gag drop-out and the track's own break |
| Music in the long gap before S02 | -18.6 LUFS short-term |
| Sound effects | peaks -13.6 dBFS at mix stage; the master stage adds +2.2 dB (loudest effect about -11.4 dBFS in the final) |
| Black frames | none (ffmpeg blackdetect, 2 frames, pixel threshold 0.06) |
| Frozen picture over 5 s | none (ffmpeg freezedetect) |
| Accent spacing / key words | 18 accents, all at least 1.0 s apart, none peaking on a key word (`work/scripts/build-cues.py`) |
| Keyword sync spot check | "First pipeline", "Direction", "Execution", "Strategy", "Specific", "Both count": nothing 2 frames before the onset, entering on the onset frame, landed 2 frames after |
| 1 fps visual review | all 91 frames viewed; fixed before this export: a one-frame gap at the S01/S02 join, a giant selection box, wrapped gag rows outside title-safe, an invisible gauge needle, an empty half-second before "Clarity on", the bubble over a white screen |

## Editable project files

- 3D: `work/ec/proptix-3d.ecproj` (generated by `work/scripts/build-ec.py`)
- Scenes: `hf/s00/index.html`, `hf/s01/index.html`, `hf/s02/index.html` (shared: `hf/shared.css`, `hf/shared.js`, `hf/timing.js`)
- Assembly and mix: `work/fc/proptix-lesson01-styleproof.fcproj` (built by `work/scripts/build-fc.py`, levels in `work/audio/mix-settings.json`)
- Timing: `work/vo-words.json`, `work/timing.md`; cues: `work/audio/cues.json`
