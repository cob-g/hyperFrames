# Sound

## What the reference does (measured, not heard)

- **Voice-led.** One narrator at 157 wpm, 12.4 words per sentence, about 0.5 s of air at sentence
  ends and **about 2.0 s at every chapter break**. The picture follows the words.
- **A bed that never drops out.** A spectrogram of a pause shows a sustained pad (180-450 Hz), a soft
  sub kick every 0.65 s and hi-hat ticks every ~0.16 s, about **92 BPM**, about 18-20 dB under the
  voice. Pauses sit at -30 to -35 dBFS, not silence.
- **Loudness.** -16.2 LUFS integrated.
- **UI sounds: uncertain.** Broadband transients exist, but they may be the bed's hats. Nothing in the
  measurements proves clicks on cursor moves.

## How to build it

1. **Voice.** Use the client's narration, or generate one with the provider the user chooses (see
   `docs/TOOLS-AND-API-KEYS.md`; local Kokoro needs no key). Keep a calm 150-160 wpm. Local Kokoro
   runs fast, so `--speed 0.85` lands near the reference. Build each chapter separately and join
   them with **2.0 s of silence**, or ask the voice artist for the pause. Keep the raw takes; write
   joins to a new file.
2. **Word times.** Transcribe, then force-align before building, because caption phrases and every
   anchor depend on onsets. Whisper word times can be off by up to 2 s around pauses. Align with
   `.agents/skills/church-text-effect/scripts/align-words.py` (MMS, the kit's `align-venv`). Edits
   made after alignment, such as an inserted pause, must shift the later words by the same amount.
3. **Bed.** Either:
   - **`"music": { "generate": true }`:** [`scripts/px-bed.mjs`](../scripts/px-bed.mjs) composes an
     original bed (92 BPM, A major, A-F#m-D-E) arranged to the chapters. The hero gets pad and keys;
     statement chapters add a soft kick; lessons get the full groove with a plucked lift for their
     first two bars. The drums drop out in every pause and an air swell leads into the next chapter.
     The outro is a breakdown, and an A add9 chord swells into the end card. It is local and free; to
     audition: `node .agents/skills/proptix-editing-v5/scripts/px-bed.mjs --demo out.wav`.
   - **A licensed track:** a calm, steady instrumental (soft pad, light kick and hats, 85-100 BPM, no
     vocal, no drops). Source it through the `sound-design` skill and `docs/AUDIO-LIBRARY.md`; never
     download without the user's go-ahead. Set `music.gainDb` around -19; the builder loops it and
     fades it.

   The voice ducks the bed ~3.5 dB under speech (20 ms attack, 450 ms release), so the music breathes
   back in the pauses. The mix is normalised to -16 LUFS / -1.5 dBTP.
4. **UI sound effects (on by default).** The builder cues a modern UI sound on every picture event
   and mixes the stem between the bed and the voice. The user asked for audible pops and whooshes
   on the elements, so effects are part of the style; see the next section.

## The UI sound palette

[`scripts/px-sfx.mjs`](../scripts/px-sfx.mjs) synthesises every sound in code: original, deterministic,
no samples and no licences, so nothing binary lives in the skill. Pitched sounds are tuned to A major
pentatonic. Entrances inside a beat climb the scale (row 1, 2, 3… plays a small rising phrase), and
each cue pans with the element's x position. To audition the palette:

```sh
node .agents/skills/proptix-editing-v5/scripts/px-sfx.mjs --palette video-projects/<slug>/review/sfx-palette
```

| Picture event | Cue kind (sound) | Level | Placement |
| --- | --- | --- | --- |
| Row, node, card, chip, chart, satellite, photo chip, pillar enters | `pop`: a soft pitch-dropping "plip" with a glass octave | -11 dB | 0.05 s after the entrance starts; pitch = item index |
| Tag swap, "you are here", outline, detail card, meta, modal chip, path node | `tick`: a quiet FM glass tick | -17 dB | on the change |
| Checklist row, timeline check, foot tag, outro tick, "Confirmed" tag | `check`: two marimba notes up a fourth | -11 dB | on the pop |
| Cursor travels / clicks | `glide` (soft swish) / `click` (trackpad press + release) | -20 / -12 dB | mid-glide / on arrival |
| Strikethrough | `swish`: a grainy marker stroke | -12 dB | as the line starts drawing |
| Modal opens, push-in, chips align, satellites collapse | `whoosh`: rising air that peaks on contact | -13 dB | peak on the landing |
| Stage clears, modal closes, push-out, ghosts leave | `out`: falling air | -18 dB | as the blur-out starts |
| Headline, hero title, outro title, trend, meter segment | `rise`: a short pentatonic sparkle | -16 dB | on the first word |
| Callout banner, hub | `land`: a soft low thump with a bell | -10 dB | as it settles |
| Timeline turns green, tiles complete | `complete`: a strummed A add9 bell chord with sub | -9 dB | on the recolour |
| "× No" in a modal | `deny`: two soft falling blips | -12 dB | on the line |
| Hero wipe / navy→page dissolve / cut to the outro / end card | `wipe` / `swell` / `hit` / `resolve` | -10 / -15 / -8 / -8 dB | mid-slide / page settles / on the cut / on the wordmark |

Rules the builder applies:
- Three tiers, so the payoffs stand out:
  - payoff: complete, resolve, hit, wipe, land, swell, check;
  - reveal: pop, click, swish, deny, whoosh, rise;
  - texture: tick, out, glide, all low.
- At most two cues in any 0.35 s window, keeping the higher tier. The same kind never repeats within
  0.15 s, and texture cues stay 0.6 s apart.
- Chapter clears are silent (the bed's air swell carries the pause). `"mute": ["glide"]` is
  recommended: the click alone sells the cursor.
- The voice ducks the effects ~3 dB under speech (4 ms attack, 180 ms release), so a pop never sits
  on a consonant; in pauses they play at full level.
- Pans stay within ±0.6.
- The stem sits about 14-15 dB under the voice in integrated loudness, with peaks about 8-10 dB under
  the speech peaks.
- Plan controls: `"sfx": { "level": -3 }` trims everything; `"mute": ["glide", "out"]` drops kinds;
  `"enabled": false` turns effects off.
- The cue map is written to `px/sfx-cues.json` (time, kind, pitch, gain, pan and the event that
  triggered it), and the stem to `px/audio/sfx.wav`.

To use recorded effects instead (for example from the HeyGen catalogue after `npm run audio:login`),
keep `px/sfx-cues.json` as the cue map and replace the stem. Never mix both stems.

## Listen for

- No word is clipped by a chapter clear (the clear sits in the pause).
- The bed is audible in the pauses but never competes with consonants.
- The end card holds on the bed and fades out with it.
- Every pop lands with its element; nothing clicks on a frame where nothing moves.
- Effects stay under consonants; if a busy passage feels cluttered, mute `tick` or `glide` before
  lowering the whole palette.
