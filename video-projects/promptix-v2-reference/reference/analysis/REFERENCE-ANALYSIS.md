# Reference analysis: Promptix V2 (Proptix "Operator Launch", Lesson 01)

Source: `Promptix V2.mp4` (user-supplied file, workspace root). The film is a Proptix lesson. This
analysis covers the technique only. Frames, audio and transcript stay in this private folder.

Measured with `analyze-reference/scripts/breakdown.mjs --strip-fps 2`, a counter-region change
detector, 12.5 fps zoom strips at ten moments, pixel sampling on 13 full-size frames, EBU R128
loudness, spectrograms, and a local whisper.cpp transcript (`transcript/`, small.en, no upload).

## Measured facts

- 505.2 s (8:25), 25 fps, 1920x1080, full frame (no letterbox). AAC stereo 48 kHz.
- **2 hard cuts in 8:25**: 2.52 s (photo to navy hero panel, a wipe the detector saw as a cut) and
  459.4 s (light lesson to the navy outro). Every other change happens inside a persistent frame.
- 134 visual-change events, one every **3.8 s** on average. Most are small (0.013-0.02 change,
  one card or row). Chapter clears read 0.045-0.056; the two bookend switches read 0.17-0.86.
- **12 chapters** (counter `NN / 12`). Starts from the counter region: 01 hero 0.0, 02 44.0,
  03 89.2, 04 128.2, 05 170.8, 06 209.2, 07 246.0, 08 288.0, 09 ~332, 10 374.4, 11 415.4,
  12 outro 459.4. Chapter length is 37-46 s (mean 42 s).
- Tone: light chapters luma 0.77-0.87 and saturation 0.03-0.05. The navy bookends sit at luma
  0.18-0.32 and saturation 0.11-0.17. Overall average luma 0.72, saturation 0.06.
- Speech: 1,317 words in 504 s = **157 wpm**, 106 sentences (12.4 words each). Narration pauses
  (RMS below -30 dB): about 0.5 s at sentence ends, and **about 2.0 s at every chapter break**
  (87.6-89.7, 126.7-128.7, 169.5-171.4, 208.0-209.8, 244.5-246.4, 286.6-288.5, 330.9-333.0,
  372.9-374.9, 414.0-416.0, 458.0-459.9).
- Loudness: **-16.2 LUFS** integrated. Pauses sit at -30 to -35 dBFS RMS. That is not silence.
- **Music bed** (spectrogram, 87.4-89.8 s): a sustained pad at 180-450 Hz, a soft sub kick every
  0.65 s, and hi-hat ticks every ~0.16 s. That is **~92 BPM**, checked in three windows (85 s,
  240 s, 400 s). The bed runs under the whole film, about 18-20 dB under the voice, and never
  drops out.
- The hit map's 668 "hits" are voice syllables; picture-to-hit alignment (80/668) is meaningless
  here because the edit follows the words, not the music.

### Palette (sampled pixels)

| Role | Hex | Where |
| --- | --- | --- |
| Canvas | `#F4F8FE` | every light chapter |
| Card | `#FFFFFF` + soft shadow (`#E7EBF3` under the edge) | all cards |
| Ink (headline, titles) | `#0B1F3B` | headlines, row titles |
| Breadcrumb / counter ink | `#0B2644` | chrome |
| Body text | `#42516B` | subtitles, descriptions |
| Muted label | `#7B8799` | "THESE LESSONS ARE NOT" |
| Inactive number / ring | `#7B8EAE` / `#C0CFE9` | list badges |
| Rail / connector | `#9CB6D9` | list rail, trio connectors |
| Progress track | `#DBE5F1` | chrome progress, empty bars |
| **Brand blue** | `#1D6DE8` | accent word, kicker, badges, active outline, buttons |
| Blue on tint / tint | `#1556C4` / `#E6EFFF` | pills, icon tiles |
| Green (done) | `#1BA571` / text `#13875A` / tint `#E3F5ED` | checks, "Sound progress" |
| Amber (time, caution) | `#ED9A12` / tint `#FEF2DE` | Action, calendar, "Illustration only" |
| Violet (rhythm, property work) | `#7456EF` / tint `#EEE9FD` | Orbit, layer 3 |
| Rose (not, risk) | `#DE4468` / tint `#FCE7EC` | strikethrough, Risk identified |
| **Navy** (bookends, callouts) | `#04213D` | hero, outro, banners, dark cards |
| Navy raised / tile | `#0A3562` / `#11447B` | rows and icon tiles on navy |
| Ring on navy / glyph on navy | `#3D6A9D` / `#8DCAFE` | empty checks, icons |
| Text on navy rows | `#E3EDF9` | outro checklist |
| Sky accent (headline on navy) | `#4EB4FF` | "take the next step." |
| Sky label on navy | `#5EAFFF` | end-card subtitle |
| Caption pill / keyword | `#1A334D` / `#7ED8FF` | every caption |
| Check fill on navy | `#2C8AFD` | outro ticks |

### Type and grid (1920x1080, measured)

- **Poppins Bold** for statements: chapter headlines (~76 px, tight tracking), hero title
  (~104 px), outro (~92 px), row titles in lists (~36 px SemiBold), the end-card wordmark (~128 px,
  wide tracking).
- **Inter** for everything functional: kicker and breadcrumb (700, uppercase, +0.14-0.16 em),
  subtitles (400, ~32 px), labels, pills, app UI, captions (600, ~44 px).
- Margins 120 px left and right. Breadcrumb cap line at y≈60 with a 6 px blue bar. The progress
  bar is 12 segments, x 682-1668, 74 px wide with a 9 px gap, 4 px tall. The counter sits
  right-aligned at x 1800. Kicker at y≈140, headline cap top at y≈172, subtitle at y≈278, stage
  from y≈330 to y≈880. The caption pill spans y 940-1021 and is centred.

## Timeline (picture / sound)

| Time | Picture | Sound |
| --- | --- | --- |
| 0:00-0:02.5 | Full-bleed photo of three people at a laptop; three white chips pop on ("Suburb research", "Renovation planning", "Due diligence") | voice "Welcome to Operator", bed |
| 0:02.5 | Navy panel wipes in from the left over 0.4 s to 48 % width; chips blur out | |
| 0:03-0:15 | Breadcrumb; headline blur-types word by word; subtitle phrases reveal as spoken; CLARITY/ACTION/EVIDENCE nodes draw in with connectors; footer "LESSON 01 · ORIENTATION & ACTIVATION" | |
| 0:15-0:24 | Chips on the photo, then a white "THE GOAL: CLARITY ON" card whose rows land on each spoken noun | |
| 0:24.8 | Hero blurs out; navy typographic beat "IN THIS LESSON / What we'll cover", 3 rows, one per clause | |
| 0:33-0:44 | "THE GOOD NEWS / You don't start from zero": empty bar, label struck rose and dimmed, new bar fills blue then cyan | |
| 0:44 | Content blurs out; full-frame dissolve navy to `#F4F8FE` (0.5 s); chrome fades in; kicker; headline types with blue accent word | ~2 s pause before 0:44 |
| 0:48-0:52 | Ghost stack of video thumbnails + "More content for its own sake"; rose strike draws on "content"; the stack drifts left and fades | |
| 0:52-1:16 | Three chips; trio tiles (blue/amber/green); focus walk: active tile full colour, others at ~35 %; example cards blur-resolve under each; green evidence bar fills | |
| 1:16-1:29 | Example deal A (blue) vs B (rose); "✓ Sound progress" tags; navy callout banner with sky keywords | |
| 1:29-2:08 | Ch03: five numbered timeline nodes, one per sentence; chips; navy "Completion =" callout with struck mini-icons; checks pop in turn; the whole timeline recolours green | 2 s pause at each break |
| 2:08-2:51 | Ch04: three scattered chips snap into one row ("work as one"); navy app panel and white support panel fill row by row, a link icon joins them; quote bubbles stack, are labelled rose and dim; the property record gets a blue outline and a green tag | |
| 2:51-3:29 | Ch05: numbered list with a rail, row 1 "YOU ARE HERE"; side cards; struck "A waiting room"; navy card with progress | |
| 3:29-4:06 | Ch06: blue ORBIT hub, the ring draws, satellites pop and collapse in; side cards light in turn; hub shrinks aside; "YOUR FOCUS" vs struck "NOT THE GOAL" | |
| 4:06-4:48 | Ch07: three full-width layer rows with tags; modal "THREE COMPETING PROGRESS BARS?" over the blurred list, bars race, rose "× No"; tags personalise ("You: Operator") | |
| 4:48-5:32 | Ch08: drawn app frame with an amber "Illustration only" pill; the cursor clicks the sidebar; panes swap; rows outline on the spoken field; push-in on "Done when" and back; a grey block grows into a navy "Section not available yet?" card | |
| 5:32-6:14 | Ch09: week grid of meetings clears to four blocks; four step cards with a focus walk and checks; "REPEAT WEEKLY" bracket; rose burst bars vs blue steady bars + green trend; struck "Reports for their own sake" | |
| 6:14-6:55 | Ch10: question card blur-resolves; 2x2 support cards, the cursor walks each one while others dim; a request checklist fills as chips fly in | |
| 6:55-7:39 | Ch11: steps + STRIDE table; cursor; rows outline; Confirmed / Updated / Flagged tags; navy "Flag it. Don't guess." modal; outcome callout | |
| 7:39.4 | Content blurs out on the light page, then a **hard cut** to navy; 0.4 s hold | ~2 s pause |
| 7:40-8:14 | "You are ready to / take the next step." types (second line sky); glowing mountain-path illustration rises; checklist ticks per question; white action card + amber tag; blue "NEXT / LESSON 02" button; blur-out; closing statement types; blur-out | |
| 8:14-8:25 | End card: PROPTIX wordmark, sky "OPERATOR LAUNCH · LESSON 01 COMPLETE", blue Next button; no caption | bed tail |

## Why it works

1. **How it changes state.** Almost never by cutting. The page stays and its contents change:
   rows, chips and cards enter one at a time; a focus outline moves; a stage clears with a blur
   while the chrome holds. There is one wipe at 0:02.5 and one hard cut at 7:39, both into navy,
   so the bookends feel like a different room. About one state every 3.8 s.
2. **What stays anchored.** The chrome (breadcrumb, 12-segment progress, `NN / 12`), the kicker and
   headline block at x 120, and the caption pill at the bottom centre never move inside a
   chapter. Only the stage below y 330 changes. The anchor breaks only at the bookends.
3. **Layer stack.** Canvas → chrome → kicker and headline → stage (cards over a soft shadow) →
   cursor and modals → caption pill. Modals dim and blur the stage behind them; they never cover
   the headline.
4. **Shape family.** One family: white rounded cards (radius ~16), tinted rounded icon tiles,
   pills, circles for numbers and nodes, 4 px lines. Navy is the same shapes inverted. Nothing is
   tilted, torn or textured. Variation comes from arrangement (list, trio, timeline, grid, hub,
   app frame, chart), never from new shapes.
5. **Base grade vs treated inserts.** A pale, nearly colourless page (saturation 0.03-0.05) with
   five semantic hues at low saturation inside tiles. The colour spike is meaning: blue = brand
   and "you are here", green = done, amber = time and caution, violet = rhythm and property work,
   rose = "not" and risk. Navy marks a beginning, an end, or a rule to remember (callout banners).
6. **Picture to sound.** The picture follows the **words**, not the music. An element enters on
   the onset of the phrase that names it (row "Confirm Strategy & Readiness" at 179.3 s, "Next,
   we'll confirm…" at 179.1-179.3 s). A strike draws on the key noun ("content", 50.2 s). A focus
   move starts on the phrase onset and finishes ~1 s before the noun it points at (395.2 → 396.0 s,
   "platform" at 397.3 s). The 92 BPM bed is a floor, not a clock.
7. **Builds, silences, slams.** No slams. The build is cumulative: three to six elements gather on
   the stage, then the completion moment (checks pop in sequence, a timeline turns green, a callout
   banner lands) is the payoff. Every chapter break is a ~2 s narration pause in which the stage
   clears and the counter ticks. That is the breath.
8. **Where it breathes.** After each completion the full state holds 2-4 s with no change while
   the voice finishes. Inside a beat, holds of 1.5-3 s between additions are normal.
9. **Format.** 16:9 lesson. A product-UI language (cards, pills, sidebars, cursor) makes the
   explainer look like the product. Honesty labels ("Illustration only: your screens may differ",
   "Illustration with example data only") sit on every drawn interface. Captions are always on,
   one line, phrase-length, with brand terms in sky blue.
10. **Ending.** Navy outro: a checklist the viewer answers, one action, the next lesson as a
    button, a closing statement, then a still end card. It is a button, not a loop.

**Energy in one sentence:** the page, the chrome and the voice never stop, while exactly one card,
word or outline changes at a time; the contrast comes from focus (full colour against 35 % dim)
and from two navy bookends against a pale page.

## Transferable rules

1. Keep a persistent chrome (breadcrumb, segmented progress that fills through the chapter,
   `NN / total`). Viewers of a long lesson always know where they are and how much is left.
2. One idea per chapter: a blue kicker (what kind of idea) and a Poppins headline (the idea),
   optionally one blue accent word. The stage only illustrates the headline.
3. Make every spoken noun a visual at its phrase onset: a row, chip, card or node, one at a time.
   Do not put whole sentences on the stage; the caption already carries them.
4. Spotlight by dimming: the active item is full colour with a 2-3 px blue outline; the others drop
   to ~35-45 % opacity. Move the focus (or a cursor) before the noun lands.
5. Negation is visual: show the "not" thing as a ghost, draw a rose strike on its key word, dim it,
   then bring in the replacement. "Not X, but Y" in one beat.
6. Every beat ends in completion: checks pop in order, a bar fills, the structure turns green, or a
   navy callout states the rule with sky keywords. Then hold.
7. Clear the stage with a blur-out during the narration pause between chapters; never cut. The
   chrome and canvas stay; only the counter and progress move.
8. Navy bookends: a photo-plus-panel hero and a checklist-plus-next-button outro frame the light
   lesson. The switch into the outro is the one hard cut.
9. One shape family, five semantic hues in tinted tiles, a pale canvas. Never decorative colour.
10. Captions: one line, phrase-length (≤ ~42 characters), dark pill, brand terms in sky blue,
    crossfading on phrase changes.

## Broken kit defaults (and what keeps it coherent)

- **Fonts.** The kit's typography guide bans Inter and Poppins and discourages two sans-serifs.
  The style is brand-locked to exactly that pair. It stays coherent because each font has one job:
  Poppins makes statements, Inter carries every functional label. The weight split (Poppins 700 vs
  Inter 400/600) and colour (ink vs grey vs blue) do the separating.
- **Repeated entrances.** The kit asks for varied eases and no repeated entrance in a scene. Here
  the same soft blur-rise is used for every element on purpose: it feels like product UI, and the
  meaning is carried by colour and focus, not by motion novelty.
- **Exits between scenes.** The kit says the transition is the exit and forbids clearing before it.
  This style clears the stage with a blur-dissolve, and that dissolve is the transition. The frame
  is never empty: the canvas, chrome and caption stay up through it, during a narration pause.

## Limits

- Measured: cuts, events, tone, palette pixels, layout coordinates, loudness, pause positions,
  bed tempo, speech rate. Watched: every 2 fps strip (0-505 s) and 12.5 fps strips at 0.0, 2.0,
  43.0, 48.4, 65.0, 87.8, 175.6, 318.4, 394.0 and 458.0 s. Not watched in real time.
- Not listened to. The music bed and its tempo are inferred from spectrograms and band levels.
  Whether there are UI sound effects (clicks on cursor moves) is **uncertain**; there are broadband
  transients but they could be the bed's hats.
- whisper.cpp word times are rough (±0.3 s) and stretch word ends to the next word, so in-sentence
  gaps come from audio levels, not the transcript.
- Font identification (Poppins, Inter) is by letterform; sizes are estimated from cap heights
  (±4 px).

## Files

- `breakdown.json`, `strips/` (2 fps), `sheets/`, `overview/`, `zoom/` (12.5 fps), `frames/`
  (full size), `spectrum_*.png`, `transcript/` (local, private).
- Skill derived from this: `.claude/skills/proptix-editing-style/` (named by the user's request).
