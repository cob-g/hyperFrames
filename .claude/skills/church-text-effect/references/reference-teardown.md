# Reference teardown: the box-flash caption reel

The worked analysis this skill is built from. It keeps measured facts, observations, and
interpretation apart. No frames, audio, or footage from the reference are in the kit; the
private copy lives in the project that measured it.

## Source and credit

- A Facebook reel by **Artzen Media** (uploaded 2026-11-04), a 51 s Premiere Pro tutorial for a
  "box flash" caption effect. Its caption credits the original effect to **@a16z** and
  **@livelifeinflow**, and states the method: "Every word starts as 2 frames of white background."
- The reel shows the effect twice: in the original interview clip (0-4.5 s) and recreated on the
  presenter (13.6-18 s and 44.4-46.6 s). This skill takes the mechanism, not the clip, the
  logo parody, the fonts by name, or the creator's brand.

## Measured facts

From `analyze-reference/scripts/breakdown.mjs` and 30 fps frame crops.

- 51.1 s, 30 fps, 1080x1920, full-frame picture area. Two hard cuts (scene score > 0.3) at
  13.6 s and 46.9 s; 27 visual-change events (one per 1.9 s). The scene detector misses most
  caption changes because they are small areas.
- Audio: 99 hits and 70 ticks, almost all speech syllables; one quiet build at 49.96-50.50 s.
  18/99 hits have a picture change within 3 frames. The picture follows **words**, not music.
- **Box length.** Every word shows a solid white rectangle for exactly **2 frames** (66.7 ms),
  then the word. Example: "first." box 15.100-15.133 s, word from 15.167 s.
- **Box size.** The box is the word's own footprint: "first." at a ~64 px sans gives a 132x70 px
  box (about 0.1 em past each side, 1.1 em tall). Premiere draws it as the text background.
- **Overlap.** Fast words overlap: the "every" box (13.667-13.700) and the "word" box
  (13.700-13.733) share frame 13.700.
- **Emphasis double flash.** The italic serif words ("white", "box") run box, box, word, box,
  word: 14.567-14.700 for "white", 14.767-14.900 for "box".
- **Lead.** Box onsets lead the measured speech onsets by about one frame ("white" 14.567 vs
  14.60; "box" 14.767 vs 14.80; "first" 15.100 vs 15.12).
- **Layout.** Lines are centred and laid out before the first word shows; nothing reflows.
  Line 1 "every word comes in" spans x 238-843 (56% of the width) with its top at ~335 px
  (17.5% of the height). Line pitch ~82 px (1.28x the sans size). Sans ~64 px (the Premiere
  panel reads Helvetica Neue Medium); serif italic ~80 px (1.25x).
- **Exit.** At 15.433 s all eight words are boxes; at 15.467 every box but "box", which shows as
  text; at 15.500 the boxes are gone.
- **Hero.** 15.500-15.667: "box" travels from its slot at the end of line 2 to the centre with
  heavy motion blur, landing about 2.5x larger. It drifts slowly until 16.3 s, then inverts to
  a white card (260x158 px) with coral text, measured **#D95053**, held to 18.0 s.
- **Original clip (0-4.5 s).** Smaller type at chest height beside the speaker's neckline,
  **right-aligned with tight leading** (lines almost touching): "*For* / anyone / of our /
  *listeners*", then "*start* with a *vision*" on one line. Its boxes carry a soft bloom that
  spills onto the shirt, and some re-flash over part of a word ("any[o]ne") before settling.
- **Staircase (44.4-46.6 s).** "and / *that's* / literally / *it!*": each word starts where the
  previous one ended, 30-60 px lower. The block slides left about 35 px over 0.6 s, the text
  turns coral over ~10 frames, one blank frame, then the cut to the call to action.

## Timeline of the reel

| Time (s) | Picture | Role |
| --- | --- | --- |
| 0.0-4.5 | "How to make this..." label; presenter leans toward a rounded phone card playing the original; the card punches in on the chest captions at 3.7 | Result first (the hook) |
| 4.5-13.6 | Chalkboard series ident, a view counter climbing to 1M on a zig-zag line | Social proof and brand |
| 13.6 | The chalkboard plate slides up off the presenter | Push wipe |
| 13.67-15.47 | "every word comes in / as a *white box* / first." builds in the headroom | The effect explains itself |
| 15.43-16.3 | Exit flash, "box" survives and flies to the centre | Hero |
| 16.3-18.0 | Inverted card on the spoken word "box" | Emphasis on the echo |
| 18-41 | Premiere UI above, presenter in a rounded card below; punch-ins and blurred scroll transitions | The steps |
| 44.4-46.6 | Staircase payoff, colour turn to coral, blank frame | Payoff |
| 46.9-51.1 | "comment BOX" in coral and white, project-file icon, follow button, "Peace!" | Call to action |

A second caption system runs through the whole reel: one hand-lettered word at a time at chest
height. It never shares a position with the demonstrated effect, so the two never compete.

## Why it works (the ten lenses)

1. **State change.** In the demos nothing cuts and nothing moves: each spoken word is one state
   change, three or four a second. The energy is in the flashes, not the camera.
2. **Anchor.** The speaker and every placed word stay put. The block is fully laid out before
   it appears, so each word lands exactly where the eye will read it.
3. **Layers.** Footage, then type. No plate, no pill, no card behind the words.
4. **Shape family.** One shape, the word's own rectangle, does three jobs: the entrance (one
   box), the exit (every box at once), and the emphasis (the inverted card). A single idea,
   reused, reads as a system.
5. **Colour.** Natural, warm footage; pure white type; one accent (coral) kept for payoffs only:
   the hero card, the colour exit, and the call to action.
6. **Sound.** The picture follows speech: almost every word in the demos gets a box, one frame
   ahead of its sound, so each word lands like a soft click you can see.
7. **Build and slam.** The build is the sentence itself; the slam is the hero (exit flash,
   flight, inversion).
8. **Breathing.** A finished block holds still; the hero holds ~2.5 s over the speech that
   follows. The flicker comes in bursts, separated by stillness.
9. **Format.** 9:16, type in the headroom (17-30% of the height) or on the chest, nothing low in
   the frame where the platform UI sits. Small type (~6% of the width) reads as editorial, not as
   shouting.
10. **Ending.** Colour turn, one blank frame, then the call to action: the effect is closed on
    purpose, not cut off.

**Energy in one sentence:** the footage and the type never move; all the energy comes from 66 ms
white flashes at speaking rate, so the frame feels alive and percussive while it stays calm,
editorial, and easy to read.

## Why it suits sermons and church media (interpretation)

- An italic serif beside a plain sans reads as scripture, hymnal, and editorial typography: it
  feels reverent without being ornate.
- Restraint: no bounce, no scale-pop, no emoji. The words carry the weight.
- Preachers lean on single words and repeat them. The emphasis double flash and the hero map
  directly onto that cadence ("He is *faithful*... *faithful*").
- A white flash before each word is a quiet light-and-reveal image, and the held hero gives a
  sermon's big idea room to land through a pause.

## Transferable rules

1. Every word enters as a box the size of the word for two frames at 30 fps, then the word.
   There is no other entrance.
2. Lay out the whole phrase first and reveal words in place. Words never move or reflow.
3. Two faces: a neutral sans for the sentence and an italic serif (about 1.25x) for the one or
   two words the speaker leans on. Emphasis words flash twice.
4. A phrase exits as all of its boxes at once for two frames, then clears. The exit rhymes with
   the entrance.
5. One keyword may survive the exit: it shows through the last flash frame, flies with blur to
   about 2.5x, holds with a slow drift, and can invert to an accent card on a later beat.
6. Box onsets lead the spoken word by one frame.
7. Type lives in negative space and never on the face: headroom when there is headroom, chest
   on dark clothing, otherwise lower-middle. Keep one anchor for a run of phrases.
8. One accent colour, used only for payoffs.
9. A staircase layout for short closing lines (five words or fewer), drifting slowly.
10. If narration captions run too, separate them from the editorial captions by position and face.

## Kit defaults this style breaks, and why it stays coherent

- The hyperframes scene rules want every element to animate in with a tween. Here the entrance
  is a hard two-frame state change. It stays coherent because the box *is* the entrance: it is
  deliberate, consistent, and frame-exact for every word.
- MOTION_PHILOSOPHY asks for a single sans. This style pairs a sans with an italic serif, but
  only on chosen words, so the serif reads as voice, not decoration.

## Limits

- Measured: cuts, visual events, luma and saturation, the audio hit map, and box timing and
  geometry on 30 fps crops of 0-4, 13.5-17.5, and 41-46.6 s.
- Watched: every 15 fps strip and the frame sheets. Not listened to: the audio was only measured,
  so nothing here claims anything about music or tone of voice.
- Uncertain: the serif's name (Newsreader Italic is the closest open-licence match found); whether
  the hero blur is a motion-blur effect or a transform with shutter; whether the partial-word
  re-flashes in the original clip are deliberate.
