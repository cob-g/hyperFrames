# Sound

The approved reel's soundtrack is the voice, a music bed that never stops, and short designed sounds
on the film's moves. Everything below is in [../templates/ce-plan.example.json](../templates/ce-plan.example.json).
The builder renders one premixed `ce/audio/mix.wav` at -14 LUFS, with a true peak at or under -1 dBFS.

## Voice

- **Source:** each shot brings its own sound, with short fades at the joins and a 70 Hz high-pass.
- **Level:** a livestream feed can sit near -31 LUFS; the master gain (about +17 dB) brings it up.
- **Checks:** listen to every join, and run unprompted speech recognition on the final mix. Every line
  must be heard as said.

## The bed

**Choosing the track:**
- **The user's track is welcome.** "Use this as bg music" with an OBS capture of a song was the
  final bed. Copy only its audio stream, record where it came from, and remind the user to check the
  rights before posting (platforms mute or claim tracks).
- **Otherwise,** use a licensed, slow, beatless track: pads, soft piano or choir.
  - Shortlist by measurement (level spread under about 20 dB, little onset energy, no strong
    periodicity), then listen.
  - Download with provenance:
    `node .claude/skills/church-editing-style-improve/scripts/fetch-asset.mjs <url> <project>/assets/audio/<name>.mp3 --page <page> --license "<licence>" --title "<title>" --author "<author>"`.
  - Mixkit's music is free to use. "Voxscape" (Eugenio Mininni, https://assets.mixkit.co/music/571/571.mp3)
    measured steadiest of 16 ambient tracks.

**Placing it.** Map the track, then choose `bed.from` so its moments land on the film's:

```sh
~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-editing-style-improve/scripts/music-map.py <track> --land <track_s>=<film_s>
```

The approved bed started at 9.32 s into the track:
- its full arrangement (and its first full beat) sat on frame 0, under the opening impact;
- its own re-entry after a short break (60.09 s) landed on the cut into the payoff (film 50.77 s);
- its full lift arrived on the payoff's key word.

**Designing it** (in the plan; the builder renders `ce/audio/bed-designed.wav`):

```json
"bed": { "file": "assets/audio/bed.m4a", "from": 9.32, "gain": -26.5, "highpass": 100, "leanBack": true,
         "close": { "from": "to god", "until": "you are beyond", "lowpass": 650, "blend": 2.0, "stop": 0.25 } }
```

- `gain` -26.5 puts the bed about 22 dB under the film's level (the reference measured 22-27).
- `highpass` 100 leaves the low end to the voice and the sub hits.
- `leanBack` slides the bed behind an 850 Hz low-pass while the thesis dims the room on its cut, and
  brings it back as the room returns.
- `close` closes it over from the closer's first words and stops it after the word before the last,
  so the last word lands in silence on the sub.
- **Never `drop`.** Cutting the music out under "He said, Brother Saul." got "why is the bg music
  gone?" `bed.drop` exists only for a brief that asks for it.

## Designed sounds

| Moment | File (source) | Cue in the plan | Level |
| --- | --- | --- | --- |
| Opening | `whoosh-deep-impact-1143.mp3` (Mixkit sfx 1143) + the `hit` | `"at": "<first word>", "peak": 0.62, "highpass": 140`; open hit on frame 3 | -9 |
| Zoom gestures | `air-zoom-vacuum-2608.mp3` (Mixkit 2608) | `"at": "<zoom word>", "peak": 0.45, "highpass": 200` | -15 |
| Into the thesis | `riser.mp3` (kit, Pixabay) | `"at": "<thesis first words>", "shift": -4, "from": 0.6, "len": 2.8, "peak": 3.3, "fadeIn": 0.6, "highpass": 160`, ending on the cut; the `mid` hit lands under it | -15 |
| Numbered tags | `swoosh-3115.mp3` (Mixkit 3115) | `"at": "<point words>", "shift": -2, "peak": 0.15, "highpass": 300` (drop one that falls on a glimpse's cut back) | -17 |
| Question collapse | `swoosh-3115.mp3` | `"at": { "caption": "hero", "word": "sino", "shift": 1 }` | -17 |
| Word flight | `air-zoom-vacuum-2608.mp3` | `"at": { "caption": "hero", "word": "malapitan", "shift": 2 }` | -14 |
| Into the payoff | `whoosh-cinematic.mp3` (kit) reversed | `"at": "<payoff first words>", "shift": -6, "from": 2.9, "len": 1.2, "reverse": true, "fadeIn": 0.35, "highpass": 220` | -16 |
| The closing card | `impact-bass-1.mp3` (kit, a 60 Hz sub) | `"at": { "caption": "card", "shift": 1 }, "peak": 0.1, "lowpass": 180, "fadeOut": 0.2, "decay": { "start": 0.12, "fade": 1.8, "length": 1.95 }` | +1 |
| Glimpses | `air-sweep-2637`, `swoosh-3115`, `pop-3005`, `bass-hit-2299` (Mixkit) | `glimpseSfx` in, out, pop on small words, hit on the hero word | -9 / -13 / -14 / -9 |

**Where the files come from:**
- **Mixkit:** fetch with `fetch-asset.mjs https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3 …`
  (Mixkit Sound Effects Free License).
- **The kit's own** (`riser`, `whoosh-cinematic`, `impact-bass-1`): copy from `raw-media/hyperframes-audio/sfx/`
  (Pixabay licence) and record their provenance.

**Hits:**
- `hit` (open, mid) is `impact-bass-1.mp3`. It is a sustained 808 that holds for 2.1 s and stops
  dead, so the builder shapes every hit by default (`hitShape`: an exponential decay from 0.05 s over
  0.85 s, kept 0.92 s).
- The closing ring uses `decay` on its cue for the same reason. Never let a sub stop dead.

**Caption cues:** they resolve from `church-text/cues.json` on the build's second pass (`build-all.mjs`):
- `hero`: the hero word's flight;
- `card`: the last card word's box;
- `word`: a caption word's box, with `last` or `nth`.

## Levels and checks

- **Targets:** -14 LUFS, true peak at or under -1 dBFS, and the bed at -35 to -40 dB in the pauses
  (no dead air).
- **Reported by** `verify.mjs`: the church audit's loudness, true peak, bed-in-pauses, sub hits on
  their cues, and designed sounds on their cues.
- **Mix-only changes:** remux `ce/audio/mix.wav` into the last final with
  `ffmpeg -i <final> -i ce/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k`. The render's
  audio is that file with zero offset.
- **Listen at full speed:** the bed under the voice, every join, the riser into the thesis, the
  return on the payoff, and the closing ring.
