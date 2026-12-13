# Review notes: Proptix Operator, Lesson 01 "Welcome to Operator" (v1)

Deliverables in `out/`: `proptix-operator-lesson01-v1.mp4`, `proptix-operator-lesson01-v1-master.mov`,
`proptix-operator-lesson01-v1.srt`, `chapters.txt`, `cue-sheet.md`, this file. Measurements are at the end.

## What was built

| Scene | Start | What happens on screen | Tools |
|---|---|---|---|
| S00 Cold open | 0:00 | 3D glide over the light-mode proptix.ai hero, page elements lift off and hover; title "Welcome to Operator" | EffectCraft, HyperFrames |
| S01 Welcome | 0:10 | The Operator's desk (laptop with Proptix footage, notebook, notes, keys, voice waveform); cards, icons, three previews, the self-filling form; checklist arrives | EffectCraft, HyperFrames |
| S02 Execution | 0:47 | Bubble; "Lesson 45/46/47 of 212" gag deleted by the cursor; tilted product footage; Clarity / Action / Evidence; busy meter vs evidence tray; "Both count" | EffectCraft, HyperFrames |
| S03 Five outcomes | 1:31 | A five-item list grows in a sidebar beside the laptop, one miniature per outcome; a "100% WATCHED" trophy is nudged off the desk; box 1 ticks | EffectCraft (desk, trophy with real shadows), HyperFrames |
| S04 One connected environment | 2:11 | Tilted Proptix footage with Learning and Coaching joined by a drawn line; Proptix tags around the laptop; Learn / Manage / Ask; one speech bubble duplicates five times and collapses into one property record | EffectCraft, HyperFrames |
| S05 Five Launch lessons | 2:46 | "7-DAY CHALLENGE!!!" swiped away; a giant numbered list on a tilted plane with depth blur, "You are here" pin; bubble; Launch and your deal moving side by side | HyperFrames (CSS 3D), EffectCraft |
| S06 Orbit | 3:25 | Headline; the Orbit ring with five satellites; bubble; "Participate"; the fork (more opportunities / a live property); tick boxes fall away, one arrow remains | HyperFrames, EffectCraft |
| S07 Journey layers | 4:01 | Bubble on the notebook; three glass layers float apart with rack focus; STRIDE; competing progress bars race, freeze and fold away; an Operator in Orbit with two properties | HyperFrames (CSS 3D), EffectCraft |
| S08 Proptix workspace | 4:38 | Tilted macro of Proptix footage with the cursor touring it and five labelled cards; profile captured once; a property's analysis / documents / status / next milestone; a vague task rewrites itself; dotted "Coming" tiles; box 2 ticks | EffectCraft, HyperFrames |
| S09 Weekly rhythm | 5:15 | Bubble; a week of meetings pops down to four blocks; a loop with a travelling pulse; a frantic burst then two weeks of silence (flatline and a cricket); measurable progress | HyperFrames, EffectCraft |
| S10 Right support | 5:55 | Bubble; four lanes, each question drops into its lane on the route's name; the four things to bring tick in; puzzle pieces become one record | HyperFrames, EffectCraft |
| S11 First practical action | 6:34 | Calm push into the laptop; the Situation & Strategy card (labelled Illustration); Confirm / Update / Uncertain; bubble; a suspiciously round figure is deleted and tagged "To confirm"; pull back | EffectCraft, HyperFrames |
| S12 Before Lesson 2 | 7:13 | Checklist moves to centre; bubble; ten new tasks collapse to one; Lesson 2 card; the cold-open page recedes; "Decisions made: 1"; box 3 pulses under the cursor | EffectCraft, HyperFrames |
| S13 End screen | 7:59 | The action to complete, next lesson, box 3 still empty and pulsing | HyperFrames over the desk |

Assembly, narration chain, music, sound effects, captions and export: FilmCraft 0.2.1
(`work/fc/proptix-lesson01-v1.fcproj`).

## Changes from the brief, and why

1. **Cold open** (your notes on v1 and v2): the thumbnail fly-over, the "Videos watched" counter and its bubble are gone;
   the first seconds are the floating proptix.ai page with a quiet ambient bed and modern UI sounds. The brief's
   "no music until the title hit" is replaced by that quiet bed.
2. **"Decisions made: 1" in S12**: with no counter in the cold open there is nothing to bring back, so it appears for the
   first time on "sound property decisions". The callback to the cold open is the floating proptix.ai page itself, which
   returns and recedes on "you aren't measured by the amount of content you consume".
3. **Corner checklist** (your note on v2): it shows in full only when something happens to it (arrives at the end of S01,
   box 1 ticks at the end of S03, box 2 at the end of S08, centre stage in S12, box 3 pulsing in S12 and S13) and is out of
   the corner in between.
4. **Accent colour** is the logo violet, not blue (the logo has no blue; your choice).
5. **FilmCraft 0.2.1** CLI (the configured 0.6.0 binary is missing; you approved 0.2.1).
6. **Length 8:05** rather than 7:50: the narration alone is 7:45 and is not cut or sped up; with the minimum gaps and the
   6 s end screen the lesson runs 8:05.4.
7. **Music tempo** measures 108.8 bpm (brief: 95 to 105). Used as supplied.
8. **Tool split**: the giant numbered list (S05), the glass layers (S07) and the Orbit ring (S06) are built in HyperFrames
   with CSS 3D and per-layer depth blur rather than EffectCraft, so that every row and label lands on its word without
   re-rendering 3D plates. EffectCraft does the desk, the tilted product footage, the trophy and the camera moves.
9. **Motion blur on 2D**: HyperFrames scenes render at 120 fps and three of every four subframes are blended (270 degree shutter).
10. **Headlines** sit where the scene can show a sentence for at least about two seconds without fighting a key-word
    graphic: at the start of S03, S06, S08 and S11; as what remains after the gag in S02 and S05; as three column titles in
    S04; in the centre of the loop in S09; over the lanes in S10; over all three layers in S07; after the ten tasks collapse in S12.
11. **STRIDE** is shown as its six letters only; the six stage names would add a full line of small text to a scene that
    already carries three labels (the brief says "if shown").
12. **Sound on key words**: graphics land on their word; each sound sits 1.5 frames before its visual; accents (whooshes,
    swish, swipe, stamp, chime, soft hit, sub drop) are at least 1 s apart and never peak on a key word. To keep that rule a
    few cuts are silent (S03 return to the desk after the trophy, S07 cut to the desk example, S08 cut to the property card)
    and the S07 bars freeze just after "bars" rather than on it. Checked by script for all 563 cues.
13. **Gag drop-outs**: the music goes silent for each "not" gag and returns on the next downbeat: S02 playlist, S03 trophy,
    S04 same story, S05 7-day challenge, S07 progress bars, S09 frantic burst plus the two weeks of silence, S12 ten tasks.
14. **Chapter chimes** play at each scene's first visual beat, which can sit in the pause before its narration file.
15. **Scene boundaries** sit a few frames after the previous part's last word (the timing table puts them at the start of
    each narration file); `out/chapters.txt` lists the boundaries as cut.
16. **S10 card wording**: the third question card reads "Funding, planning, legal, construction" (the narration says
    "...legal or construction"); with "or" the card wrapped to four lines with "or" alone on one. Captions carry the exact words.
17. **S12 callback**: the cold-open page recedes and fades without the planned blur; a CSS blur on that tilted video
    container rendered the video black, so it is darkened with an overlay instead.

## Honesty rules (brief section 9)

- **Product footage is atmosphere.** Real Proptix footage appears only on the desk laptop, on tilted planes and on the
  workspace macro, never with an instruction to click a particular control. Only privacy-safe stretches of the public demo
  are used (styles, renovation previews and maps; the stretches with street addresses and price ranges are excluded). The
  step screenshots with an address or price are blurred where they appear (S02).
- **Planned features**: S08 shows unreleased workspace features only as dotted outline tiles labelled "Coming", with no
  feature names.
- **Drawn interface carries "Illustration"**: the S01 form, S03 sidebar, S04 panels and record, S05 tracks, S07 property
  cards, S08 cards and tiles, S10 record, S11 Situation & Strategy card, S12 action card.
- **No real client information**: Property A and Property B, the task "Request a borrowing estimate from my broker", the
  date "Fri 5 Dec" and the ten to-do items are invented and generic. The one figure, "$1,000,000" in S11, is the brief's
  deliberately suspicious invented number; it is deleted on screen and tagged "To confirm". The racing percentages in the
  S07 gag are part of the joke and make no claim.
- **No invented statistics, testimonials or claims** in narration-supporting graphics.

## Things I could not do

- **Listen.** I cannot hear audio here; the soundtrack was checked by measurement (loudness, true peak, cue timing,
  accent spacing). You watched and listened to the v1 file on 14 Nov 2026 and approved the music level under the
  narration, the absence of gaps and the word sync.

## Open questions for the client

1. ~~Is the 8:05 running time acceptable (narration alone is 7:45)?~~ Accepted (14 Nov 2026).
2. ~~The music measures 108.8 bpm, above the brief's 95 to 105. Keep it, or supply a slower track?~~ Keep it (14 Nov 2026).
3. Do you want the STRIDE stage names spelled out in S07?
4. Any wording changes to the invented examples (task text, to-do items, property labels)?

## Measured (on the delivered files)

| Check | Result | Target |
|---|---|---|
| Duration | 485.4 s (8:05.4), 14,562 frames | about 8 min, no cut narration |
| Frame rate, size | 30 fps, 1920x1080 | 30 fps, 1920x1080 |
| `proptix-operator-lesson01-v1.mp4` | H.264 High, 14.0 Mbps; AAC LC 320 kbps, 48 kHz stereo | 12-16 Mbps; AAC 320 kbps, 48 kHz |
| `proptix-operator-lesson01-v1-master.mov` | ProRes 422 HQ (apch), 10-bit 4:2:2; PCM 48 kHz stereo; 12.9 GB | ProRes 422 HQ |
| Integrated loudness | -13.8 LUFS (mp4 and master) | -14 LUFS +/-1 |
| True peak | -1.8 dBTP (mp4), -1.9 dBTP (master) | <= -1 dBTP |
| Loudness range | 3.0 LU | |
| Black frames (2+ frames) | none | none |
| Frozen stretches over 5 s | none | none |
| Scene placement | every frame of all 14 scenes matches its scene render at the same frame index (mean 54.7-56.7 dB PSNR; a one-frame shift drops to 43-50 dB) | frame-exact |
| Captions | 141 cues, sequential, no overlaps, 3.68 s to 479.24 s; Proptix, STRIDE, Orbit, Deal Clinic, Enterprise Circle spelled correctly | sidecar, not burned in |
| Sound cues | 563 cues, 76 accents; accents at least 1 s apart and never peaking on a key word (script check) | brief section on sound |

How the picture was reviewed: every scene's final render was stepped through at 1 fps (S00-S02 before the v3 approval,
S03-S13 on 14 Nov), checking clipped text, safe areas, static frames and legibility. That review found and fixed:
the S04 brand lockup lost against the laptop screen (now on a glass panel), a stray "Framework" label left on screen in
S05, dots at the ends of undrawn lines (seen in S06; the same fix applied to the line draws in S04, S05, S09 and S12),
misaligned property cards in S07, the S09 "Two weeks of
silence" label crossed by the returning pulse, a four-line wrap with an orphaned "or" in S10, the S11 thought bubble
covering the card title and its Illustration tag, and the S12 callback page rendering black for two seconds. The
affected scenes were re-rendered and each fix was checked in the new render.

Checks skipped at your request (you approved these by watching the v1 file): the 20-word keyword sync spot check, a
separate measurement of the music level under the narration and in the gaps, and a second 1 fps pass over the
assembled file (the assembled file is frame-identical to the reviewed scene renders, see Scene placement).
