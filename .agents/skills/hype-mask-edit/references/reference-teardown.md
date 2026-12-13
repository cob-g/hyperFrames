# Teardown: the masked bike reel this skill is built from

Source: Instagram reel by @tasticcontent (Linus Lindblad, "Tastic Masking"), sound
by @rjpasin. Studied for its technique only. Its footage and audio belong to the
creators; never copy them into the kit, a style library, or a published edit.

## Measured facts

| Measure | Value |
| --- | --- |
| Duration / frame rate | 14.6 s, 30 fps, 1440x2560 |
| Picture area | 1440x808 (16:9) centred at y=876; black bars above and below |
| Visual states | about 25, one every ~0.55 s |
| Hit alignment | 16 of 17 hits have a picture change; the change lands on the hit frame or one frame before it |
| Hard swaps | 12 instant changes (scene score > 0.3 inside the picture area); none reads as a plain cut |
| Tone | average luma ~0.3, saturation ~0.08 on a 0-1 scale: dark, desaturated base with short treated spikes |
| Loudness | about -14 LUFS integrated |
| Text | none |

## Sound structure (from `scripts/hit-map.mjs`)

```text
hits:  0.06 2.96 3.51 4.05 4.79 5.87 6.42 6.96 7.69 8.78 9.33 9.87 10.60 11.69 12.23 12.78 13.51
silence: 4.435-4.76
quiet build: 0.57-2.79 (-24 dB), soft ticks about every 0.37 s
phrase: every 2.91 s, hit offsets [0, 0.54, 1.085, 1.814]
```

- One impact on frame 1 opens the reel.
- 0.57-2.79 s: a quiet bed with ticks counting in. The picture builds in step.
- 2.96 s: the drop. From here a four-hit phrase repeats every 2.91 s (a syncopated
  3+3+4 sixteenth pattern; roughly 82 BPM if each phrase is a bar).
- 4.44-4.76 s: true digital silence, then the biggest slam at 4.79 s.
- Short rolls (rising ticks) lead into phrase starts at 8.78 s and into the loop.

## Timeline

| Time (s) | Picture | Sound |
| --- | --- | --- |
| 0-0.5 | Dark garage; helmet turning in shadow | Impact on frame 1 |
| 0.5-2.9 | Horizontal slats with thin red outlines slide in one by one over the helmet, each a window into thermal-coloured footage; they shatter into blocky glitch fragments | Quiet bed, ticks |
| 2.94 | First clean hero frame: helmet dead centre | Drop |
| 3.47 | Same helmet framing, new location; a strip across the eyes shows other footage | Hit |
| 4.03 | A different helmet in identical framing; radial zoom burst behind | Hit |
| 4.4-4.75 | Pixel mosaic and two coloured dots | Silence |
| 4.77 | Cross-shaped window; wheelie rider cut out in front of it | Slam |
| 5.13 | The rider turns into an inverted white silhouette | Decay |
| 5.83 | A thrown helmet fills the frame as an object wipe; snowy close-up | Hit |
| 6.40 | Only the visor changes colour (micro-mask) | Hit |
| 6.93 | New sunset background; the rider's body becomes a window into other footage | Hit |
| 7.67 | A second rider blasts in with motion blur | Hit |
| 8.0-8.73 | Rounded vertical pills open onto a highway shot; clean hold until 9.2 | Roll, hit |
| 9.3-10.57 | Thin strip; mirrored kaleidoscope trees; inverted twin riders, then a triptych with the real rider dropped on top | Hits |
| 11.2-11.67 | Diagonal slashes and mosaic open onto a speed-warped shot; short hold | Hit |
| 12.2-12.77 | Tilted picture card; passing rider frozen as a negative cutout; torn-paper polygon window behind a side profile | Hits |
| 13.5 | World switches to neon edge-detect colours around the dark rider | Hit |
| 14.0-14.6 | Black rounded bars close like blinds; returns to the opening garage frame | Roll into loop |

## Why it works

1. **It transforms instead of cutting.** Changes are instant and on the hit, but
   the anchored subject, a mask edge, or an object wipe carries the eye across,
   so the reel feels like one shot mutating. That continuity invites rewatching.
2. **One anchored subject.** Helmet or rider sits at the same place and scale in
   nearly every state, so swaps read as transformations. The eye never searches,
   which is what makes 0.55 s per state readable.
3. **The layer sandwich.** Real background plate, then a shape window showing other
   footage, then the subject cutout on top, overlapping the window's edge. That
   overlap is the 3D pop.
4. **A shape family, not a repeated move.** Slats, strips, a cross, dots, pills,
   slashes, torn paper, a tilted card, blinds, and the body as a window. Almost
   every move appears once; all are hard-edged, so it reads as one style.
5. **Real versus treated colour.** Plates are dark, natural, teal-shadowed with warm
   sunset highlights. Footage inside windows is pushed to extremes (thermal,
   negative, mirrored, neon edges, mosaic). The contrast tells the eye which layer
   is which, instantly.
6. **The sound is the edit.** Every state change sits on a hit. The phrase repeats,
   so the viewer predicts the next hit and gets paid off each time.
7. **Quiet before loud.** Count-in build, drop, then real silence before the
   biggest slam. Energy comes from contrast, not volume.
8. **Dense but breathing.** Two clean holds (8.8-9.2, 11.7-12.2) reset the eye.
9. **Cinematic band in vertical.** 16:9 letterbox inside 9:16 reads as film, keeps
   horizontal footage intact, and stays clear of the platform's buttons.
10. **Seamless loop.** The last frame returns to the first, so replays happen.

The energy: a violent, changing world around a calm, centred subject.

This style deliberately breaks the general HyperFrames advice to pick one primary
transition. Rules 2 and 4 are what keep it coherent; keep both whenever you vary moves.
