# Reference analysis

Source: https://www.facebook.com/reel/915487111529933 (Artzen Media )
Measured by analyze-reference/scripts/breakdown.mjs. Fill the worksheet after viewing every strip.

## Measured facts

- 51.115s, 30 fps, 1080x1920; picture area 1080x1920 at y=0.
- Hard cuts (scene score > 0.3): 13.6, 46.9.
- Visual change events: 27 (about 1.89s each): 1.4, 1.833, 2.267, 2.4, 2.733, 3.667, 5, 5.433, 5.867, 6, 6.333, 7.433, 7.6, 7.933, 10, 13.6, 18.033, 18.167, 24.433, 27.4, 27.533, 29.033, 32.233, 41.1, 44.367, 46.933, 50.933.
- Average luma 0.31, saturation 0.07 (0-1 scales).
- Audio:

```text
reference.mp4: 51.115s, 99 hits, 70 ticks
[|'||'||||.'||||'||'||||||||'||||||||||||'|||||||'|||||'||||||||'||'||''']  | hit  ' tick  (blank) silence
hits:  0.22 1.67 2.00 2.75 3.76 4.04 4.52 5.04 5.63 5.97 6.22 8.09 8.71 8.94 9.42 9.65 9.89 10.17 10.45 11.60 11.98 12.26 13.97 14.60 14.80 15.12 15.46 16.06 16.34 17.01 17.39 17.70 18.09 18.27 18.80 19.92 20.41 20.77 21.31 21.58 22.19 22.47 22.89 23.06 23.25 23.63 24.54 25.45 25.83 26.09 26.61 26.96 27.10 27.55 27.90 28.09 28.37 29.34 30.39 30.65 30.91 31.29 31.63 32.40 32.66 32.80 33.18 33.69 33.83 35.03 35.25 35.48 36.15 36.38 36.94 37.21 37.36 37.96 38.32 39.35 39.57 39.93 40.39 41.17 41.38 41.71 42.04 42.51 42.73 43.46 43.76 44.26 44.47 45.70 45.83 46.33 46.63 48.26 48.56
quiet build: 49.958-50.503 (-27.1 dB)
```

- Hits with a visual change within 3 frames: 18/99.

Strips: [0-3.2s](strips/strip_01.png), [3.2-6.4s](strips/strip_02.png), [6.4-9.6s](strips/strip_03.png), [9.6-12.8s](strips/strip_04.png), [12.8-16s](strips/strip_05.png), [16-19.2s](strips/strip_06.png), [19.2-22.4s](strips/strip_07.png), [22.4-25.6s](strips/strip_08.png), [25.6-28.8s](strips/strip_09.png), [28.8-32s](strips/strip_10.png), [32-35.2s](strips/strip_11.png), [35.2-38.4s](strips/strip_12.png), [38.4-41.6s](strips/strip_13.png), [41.6-44.8s](strips/strip_14.png), [44.8-48s](strips/strip_15.png), [48-51.11s](strips/strip_16.png). Each tile is 0.067s.

## Timeline

| Time (s) | Picture | Sound |
| --- | --- | --- |
| 0.0-4.5 | "How to make this..." label; presenter leans toward a rounded phone card playing the original interview with the effect; punch-in on the chest captions at 3.7 | speech |
| 4.5-13.6 | Chalkboard series ident, counter 563K to 1M on a zig-zag line, hand-lettered single-word captions | speech |
| 13.6 | Chalkboard plate slides up off the presenter | cut (scene 0.3+) |
| 13.67-15.47 | "every word comes in / as a *white box* / first." builds word by word in the headroom; 2-frame box per word; emphasis double flash | each box ~1 frame ahead of its word |
| 15.43-15.67 | All boxes (1 frame), all but "box" (1 frame), "box" flies with blur to centre | spoken "and" |
| 16.3-18.0 | Inverted card: white, coral #D95053 italic "box" | spoken "box" |
| 18-41 | Premiere UI above, presenter card below, punch-ins, blurred scroll transitions | speech |
| 44.4-46.6 | Staircase "and / *that's* / literally / *it!*", drift left, colour turn to coral, 1 blank frame | speech |
| 46.9-51.1 | "comment BOX" CTA, project icon, follow button, "Peace!" | cut at 46.9; quiet build 49.96-50.50 |

Frame evidence: `frames/demo_*.png` (13.5-17.5 s at 30 fps), `frames/orig_*.png` (0-4 s),
`frames/end_*.png` (41-46.9 s), `frames/full_*.png`.

## Why it works

The ten lenses are answered in full, with timestamps, in the skill built from this analysis:
`.claude/skills/church-text-effect/references/reference-teardown.md`. Summary:

1. State change: one per spoken word in the demos (3-4/s); no cuts, no motion.
2. Anchor: speaker and laid-out words never move; no reflow.
3. Layers: footage, then type; no plates.
4. Shape family: the word's own rectangle as entrance, exit, and emphasis card.
5. Grade: natural warm footage, white type, one coral accent for payoffs.
6. Sound: follows speech, boxes lead words by ~1 frame; 18/99 hits matched because caption
   changes are too small for the scene detector.
7. Build is the sentence; slam is the hero flight and inversion.
8. Breathing: finished blocks hold still; the hero holds ~2.5 s.
9. Format: 9:16, type in headroom (17-30%) or chest, ~6% width type.
10. Ending: colour turn, blank frame, CTA.

**Energy:** the footage and type never move; all the energy comes from 66 ms white flashes at
speaking rate, so the frame feels percussive while staying calm and readable.

## Transferable rules

See the skill's teardown (ten rules). Built into `church-text-effect`.

## Limits

Measured: cuts, events, luma/saturation, hit map, box timing and geometry on 30 fps crops of
0-4, 13.5-17.5, 41-46.9 s. Watched: all strips and sheets. Not listened to: audio was measured
only. Uncertain: the serif's name, the hero blur method, whether partial-word re-flashes in the
original clip are deliberate.
