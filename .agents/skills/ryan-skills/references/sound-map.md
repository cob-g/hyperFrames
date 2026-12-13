# Sound map: one sound per animated element

The reference gives every graphic its own small sound and keeps all of them under the voice. When the kit's
bundled HyperFrames SFX are installed (`raw-media/hyperframes-audio/sfx`, Pixabay Content License, see its
CREDITS.md), `scripts/ryan-sfx.mjs` builds the element sounds from those recorded, modern UI sounds
(owner asked for "modern sound effects on the elements popping up"): pop = a pitch-stepped `ping` on the
`pop` body, tick = a 90 ms `ping` climbing the scale, whoosh/out/swipe/draw = `whoosh-short` at different
rates, slam = `impact-bass-1` + `whoosh`, chime = `sparkle` + `ping`, cash = `sparkle` + `ping` + `pop`,
deny = `error`, check = `notification`, land = `pop` + a short whoosh. Each file's own lead-in silence is
skipped (ONSET table) and layers are aligned on their transients. Without the library the original
synthesized versions below are used. Placement: Each sound's transient (`hit`) lands on the frame the element makes contact.

| Element | Sound | Level (dB, before mix) | Placement | Why |
| --- | --- | --- | --- | --- |
| Opening bed | `drone` sub rumble (44-78 Hz + low noise, wide), swells slightly | -17 | from the first frame to the white flash | measured in the reference's side channel: a rumble under 0-3.45 s that stops after the flash |
| Hook clip swap | `shutter` short bright tick (~2.8 kHz blip + click) | -16 | each swap | reference: ~2.7 kHz chirps at every swap, no whoosh |
| Name reveal | `zip` tone rising ~210 → 670 Hz + air, with the gold streaks | -15 | the streak sweep | reference: a rising tone under "RYAN" |
| White-flash exit | `riser` (two rising mid tones + air, 0.85 s) then `flash` (impact-bass-1 + sparkle + bright air) | -17 / -8 | riser ends on the white peak; the hit 80 ms before it | reference: mid-band swell into its loudest intro moment at 3.0 s |
| Takeover / overlay enters | `whoosh` rising air, peaks on contact | -15 | t + 0.12 | announces "a key fact" |
| Takeover / overlay leaves | `out` falling air | -22 | until - 0.18 | quiet release; skipped between chained takeovers |
| Overlay card settles | `land` soft thump + bell | -13 | t + 0.45 | weight for the card |
| Counter steps | `tick` FM ticks climbing a D-major pentatonic | -17 | 10 ticks spaced like the ease-out (dense, then slower) | the build: pitch rises with the number |
| Counter lands | `chime` two bells a fifth apart | -13 | end of the count + a 1.08 scale bump | the release |
| Money payoff lands | `cash` bright bell cluster + coin shimmer | -12 | end of the payoff count | money gets its own colour of sound |
| Label / pill / chip / badge | `pop` pitch-dropping plip, pitch climbs per beat | -14 | the word it names | each word gets a small accent |
| Progress bar fills | none by default (owner: annoying); `fillSound: true` restores the `fill` glide | -21 | fill start | |
| Line, arrow or dash draws | `draw` soft rising swish | -20 | draw start | |
| Goal unlocked | `chime` | -13 | unlock | |
| Red X stamp | `deny` thud + two falling blips | -12 | stamp | "no" in sound |
| Green check / row done | `check` two marimba notes up a fourth | -13 | check pop | "yes" in sound |
| Bubble grows / changes shape | `morph` airy swell + glint | -21 | the morph's settle | |
| Takeover light sweep | `whoosh` | -15 | as the streaks cross | replaces the takeover's own whoosh |
| Card rises from the bottom (title cards, compare phones, gold phone, chapter cards) | `bubble`: the reference's own three card pops (`assets/sfx/ref-bubble-1..3.wav`, used in order, the title's 3 cards 100 ms apart), else a synthesized up-gliding "bloop" | -15 | as the card starts to rise | the owner asked for "that exact sound"; it replaces every other sound on those cards (no zip, riser or whoosh) |

## Rules

- Classic defaults (owner, 2026-11-26): `sfx.level` -5 dB on everything; the bubble on rising cards; no zips, and a
  riser only into a white flash (the counter's flash keeps its riser; the title's does not); no music bed; true-peak
  ceiling -2.5 dBTP and an Apple AAC remux. The `zip` row above is no longer used by default.

- Levels (owner, 2026-11-26: "lower down a bit"): every kind sits 3-4 dB under the first version (pops,
  whooshes and ticks 4 dB). The table's numbers are the old ones; `KINDS` in `ryan-sfx.mjs` is the source.

- Voice first. Effects are ducked under the voice with a sidechain compressor (fast attack 4 ms, release
  160 ms); the premix is measured, gained to -14 LUFS integrated and limited to about -1.5 dB true peak (two
  passes: single-pass loudnorm stopped at -16.5 LUFS on real speech). Check the encoded
  file with `ffmpeg -af ebur128=peak=true`.
- Never two identical sounds within 0.12 s; never more than two non-tick sounds within 0.3 s (the higher
  priority wins: slam/cash > chime/land/deny > check/whoosh/swipe > pop/fill/draw/morph > tick/out).
- Counter ticks are one gesture: they are exempt from crowd thinning but keep 50 ms apart.
- Pops climb a pentatonic scale inside a beat (labels, chips, cards), so a run of chips plays as a
  small rising phrase rather than the same blip repeated.
- Music is optional. The reference most likely has a very quiet bed (the speech gaps sit around -45 dB RMS
  with steady tones and soft transients ~0.65 s apart; inferred from measurement, not heard). If you add
  one, use `music.src` with a licensed or locally generated track at about -24 dB, ducked. Graphics never
  wait for the music; they follow words.
- Audition the palette: `node .agents/skills/ryan-skills/scripts/ryan-sfx.mjs --palette work/sfx` writes
  every sound plus `counter-ladder.wav` (ticks + chime as a counter plays them).
- To retune: change `KINDS` gains (all cues of a kind) or `sfx.level` (all effects) in the plan; mute a
  kind with `sfx.mute`.
