# Audio credits: Proptix Operator, Lesson 01

## Narration

Supplied by the client, final takes, used whole and unaltered in timing, speed and pitch
(processing in the mix only: 80 Hz high-pass, light de-essing, 3:1 compression).

| Part | File |
|---|---|
| Cold open | `audio/cold-open-take3-48k.wav` |
| 01 | `audio/part01-welcome-takeC-48k.wav` |
| 02 | `audio/part02-execution-take4-48k.wav` |
| 03 | `audio/part03-outcomes-take4-48k.wav` |
| 04 | `audio/part04-connected-take2-48k.wav` |
| 05 | `audio/part05-lessons-take5-48k.wav` |
| 06 | `audio/part06-orbit-take6-beat-48k.wav` |
| 07 | `audio/part07-layers-take3-line5fix-48k.wav` |
| 08 | `audio/part08-workspace-take7-48k.wav` |
| 09 | `audio/part09-rhythm-take3-48k.wav` |
| 10 | `audio/part10-support-take4-beats-48k.wav` |
| 11 | `audio/part11-first-action-take7-48k.wav` |
| 12 | `audio/part12-wrapup-take6-finalfix-48k.wav` |

## Music

`audio/music/alex-morgan-tech-circuit-data-stream-578473.mp3` ("Tech Circuit Data Stream",
Alex Morgan), supplied by the client. Licence: as held by the client (not verified by us; please
keep the licence record with the project). Edited on bar lines (measured 108.8 bpm, 2.205 s bars)
with 60 ms equal-power crossfades; see `work/audio/music-plan.json`.

## Sound effects

No licensed sound effects were found in the project folder and there is no licences folder, so
every effect was synthesised for this lesson by `work/scripts/synth-sfx.py` (deterministic
numpy/scipy synthesis, no samples, no downloads). Original work made for this project.

| Sound | File | How it was made |
|---|---|---|
| Soft whoosh A | `work/sfx/whoosh-a.wav` | band-passed noise sweeping 300 Hz to 2.6 kHz |
| Soft whoosh B | `work/sfx/whoosh-b.wav` | band-passed noise sweeping 1.8 kHz to 380 Hz |
| Pop | `work/sfx/pop.wav` | pitch-dropping sine blip |
| Tick (signature) | `work/sfx/tick.wav` | two-tone woody tick with a short bell partial |
| Stamp thud | `work/sfx/stamp.wav` | low sine thud, low-passed noise body, paper slap |
| Soft keyboard | `work/sfx/key-0.wav` to `key-5.wav` | filtered noise click with a low thock, six variants |
| Mouse click | `work/sfx/click.wav` | two short transients (press, release) |
| Swipe | `work/sfx/swipe.wav` | fast bright noise sweep |
| Riser | `work/sfx/riser.wav` | noise and A-minor chord sweeping up |
| Soft hit | `work/sfx/soft-hit.wav` | low boom with a bell shimmer |
| Chime (chapter marker) | `work/sfx/chime.wav` | two soft FM bells, E5 then B5 |
| Counter ticking | `work/sfx/counter-ticks.wav` | accelerating mechanical ticks, 2 s |
| Flatline tone | `work/sfx/flatline.wav` | 1 kHz sine |
| Cricket | `work/sfx/cricket.wav` | three amplitude-modulated 4.6 kHz chirps |

| Ambient pad (cold open) | `work/sfx/ambient-pad.wav` | quiet A-major add9 sine pad with filtered air, slow swell |
| Airy whoosh | `work/sfx/whoosh-air.wav` | soft breathy low-passed noise swell |
| Sparkle | `work/sfx/sparkle.wav` | six soft high pings with shimmer |
| Swish up | `work/sfx/swish-up.wav` | bright rising noise swish, panned left to right |
| Pitched pops | `work/sfx/pop-e5.wav`, `pop-a5.wav`, `pop-cs5-left.wav`, `pop-e5-right.wav` | short pitched sine pops (E5, A5, C#5 left, E5 right) |
| Glass tap | `work/sfx/glass-tap.wav` | short bright FM tap |
| Sub drop | `work/sfx/sub-drop.wav` | low "whoomp", sine sweeping 140 Hz to 42 Hz |
| Digital shimmer | `work/sfx/digital-shimmer.wav` | ascending A-major blips, ping-pong, short echo |

Where each sound is used, with its timecode and level: `out/cue-sheet.md`.
