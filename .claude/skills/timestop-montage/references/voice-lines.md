# Finding and cutting the hero's voice lines

Game audio mixes the hero, the announcer, other heroes, skill sounds, and music. The hero's
lines are short (1-4 s), recur, and are often said when the hero is alone (respawn, walking
to lane, recall). They are the narration of this style.

## Pipeline (`scripts/find_voice.py`)

1. **Separate.** demucs `htdemucs --two-stems=vocals` on the full match (17 min ≈ 2 min on
   Apple GPU). `vocals.wav` holds every voice; `no_vocals.wav` is the game sound you will
   time-map under the picture (so lines are never doubled or pitched by slow motion).
2. **Transcribe.** whisper.cpp large-v3 at word level (`-ml 1 -sow`) on the 16 kHz voice stem.
   Expect errors on stylised voices ("Abyss" → "abuse"); the announcer is easy.
3. **Group and measure.** Words → phrases (gap > 0.6 s splits). For each phrase: voiced
   regions on a 10 ms energy envelope (−40 dB threshold) give tight in/out points; median
   pitch helps tell heroes apart; announcer vocabulary is flagged.
4. **Pick.** Hero candidates are unflagged phrases. Compare pitch with a line you are sure of
   (Selena's lines measured 220-260 Hz median; the announcer 300-400 Hz). Look at the frame
   at each line: the hero alone on screen is a strong sign.
5. **Confirm.** Re-transcribe the tight clip with two models, and once with a `--prompt` that
   names the hero and their world. Only type a line when the models agree (or the prompted
   one matches a known line). Otherwise let it play untyped.

## Cutting (`scripts/voices.py`)

- Use the voiced region, padded 12 ms, with 24 ms fades; level every line to the same peak.
- Hero lines get a dark hall (2.2 s IR, 12 ms pre-delay) at ~0.3 wet; announcer calls stay dry.
- Place hero lines in quiet sections; place each announcer call ~0.1-0.2 s after the kill
  it names. A hero line may cross a cut (J/L-cut) — it binds the transition.
- `mix.mjs` ducks music to ~0.42 and game sound to ~0.3 under hero lines (60 ms attack,
  250 ms release), less under calls.

## Word timings for typing

whisper word starts are approximate; check them against the voiced regions and nudge so no
word appears before it is heard. Store `[word, source_seconds]` in `voice-cues.src.json`;
`voices.py` converts them to output times.
