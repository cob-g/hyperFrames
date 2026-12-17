# Midnight Convenience Run: Edit Decision List (V4: V3 ending on the look-back smile + interactive layers + original song)

Timeline: 1080 × 1920, 24 fps, 344 frames, 14.333 s. Shot order: 1 → 2 → 4 → 3. **Last frame = 343** (the look-back smile the client picked).
Grid: one beat = 14 frames (0.5833 s, 102.86 BPM); one bar = 56 frames (2.333 s). Every event sits on it.
Reference studied: `../reference/analysis/REFERENCE-ANALYSIS.md` (its technique only; none of its footage, text or audio is used).

Sources: byte-identical copies of the untouched originals (SHA-256 in `qa/source-hashes.txt`).
`shot1` = `A-single-continuous-10-second-handheld-iPhone-video (1).mp4`,
`shot2` = `A-single-continuous-8-second-handheld-iPhone-video-casually (2).mp4`,
`shot3` = `Create-a-single-continuous-8-second-handheld-iPhone-video.mp4`,
`shot4` = `midnight-hf-v2/Create-a-single-continuous-5-second-handheld-iPhone-fashion.mp4` (copied, untouched).

| Seg | Timeline frames (s) | Source | Source frames (s) | Beat | Into this segment |
|---|---|---|---|---|---|
| A1 | 0–55 (0.000–2.333) | shot1 | 12–67 (0.500–2.792) | walks out of the store, full outfit | opens moving (1.04 → 1.0 settle) |
| A2 | 56–83 (2.333–3.500) | shot1 | 100–127 (4.167–5.292) | jacket adjust + smile | **FLASH** (the drop) + shutter, 1.10 → 1.0 punch |
| B1 | 84–111 (3.500–4.667) | shot2 | 63–90 (2.625–3.750) | end of the sip | **ZOOM-WHIP** → (new location) + whoosh |
| B2 | 112–139 (4.667–5.833) | shot2 | 101–128 (4.208–5.333) | hair touch | jump cut, 1.07 → 1.0 punch |
| B3 | 140–167 (5.833–7.000) | shot2 | 154–181 (6.417–7.542) | smile to camera | jump cut, 1.07 → 1.0 punch |
| D | 168–251 (7.000–10.500) | shot4 | 36–119 (1.500–4.958) | smile + hand on the jacket, then the camera tilts down over jacket, cup, jeans | **ZOOM-WHIP** ← + whoosh; caption leaves in the blur; slow push 1.0 → 1.06 from 8.17 s |
| C1 | 252–307 (10.500–12.833) | shot3 | 59–114 (2.458–4.750) | walks off, turns, looks back | **VERTICAL WHIP**: the tilt keeps falling (D streaks up), C1 rises from below; burgundy front → burgundy back |
| FZ | 308–321 (12.833–13.417) | shot3 still | frame 115 (4.792) | the "photo": look-back smile | **FLASH** + shutter + music stops; still pushes 1.0 → 1.05 |
| C2 | 322–343 (13.417–14.333) | shot3 | 116–137 (4.833–5.708) | the look-back smile holds; **ends on it** (before she turns away at src ~140) | resumes at 1.05 → 1.0; final hit at 14.000 |

Clip starts are rounded **down** to the microsecond (e.g. 4.666666, 9.916666) so the frame time always
falls inside its clip. Rounding up left frame 238 black and shifted B2/C2 by one frame in the first render.

## Transition grammar (one meaning per type)

- **Flash** (`editorial-flash-overlay`, two namespaced copies in `compositions/`): only on the two big moments:
  the drop and the photo freeze. The white wash peaks on the cut frame (56 and 224) and recovers in about 0.3 s.
  That's within the recipe's limits: never strobing, never two within one second.
- **Zoom-whip** (CSS scale 1.16 + 70 px drift + 14 px blur, 4 frames out / 5 frames in): only where the
  location changes (store door → storefront lean → outfit details), in opposite directions.
- **Vertical whip** (y ∓170 px, scale 1.16, 16 px blur): only out of Shot 4. It continues the camera's own tilt-down
  into Shot 3, a match cut on the burgundy jacket (front → back).
- **Jump cut + punch-in** (1.07 → 1.0 in 0.3 s): new gestures inside one location, as in the reference.
- **Freeze-frame:** the look-back smile becomes a snapped photo for one beat, then motion resumes from the same frame.

## Caption

`pov: midnight coffee run ☕`: held over Shots 1–2 (0–7.0 s), like the reference's single sticker, at y ≈ 250–315.
It leaves inside the blur of the whip into Shot 4, because that shot's tilt-down passes her face through the caption band
(her head top is at ~y 270). Shots 4 and 3 stay clean.
Figtree 500, 52 px, #F7F2EA, soft layered shadow, no box. The clean version hides it.

## Interactive layers (V4; hidden in the CLEAN version)

| Layer | Timeline | Detail |
|---|---|---|
| Opening caption | 0–7.0 | `pov: midnight coffee run ☕`, leaves in the whip into Shot 4 |
| Fit check | 7.17 title; pills pop on beats 7.583 / 8.167 / 8.750 / 9.333; out with the vertical whip at 10.5 | "burgundy bomber", "white tee", "light-wash denim", "iced coffee ☕"; cream pills, burgundy tick; right column ending at x 930 (the cup rides up the left; the action rail starts at x 940); a "pop" per pill |
| Double-tap hearts | 12.875–13.833 | one large and two small #FF2D55 hearts on the jacket back as the freeze flash clears; float up and fade |
| Comment prompt | 12.9–14.333 (to the last frame) | `rate the fit 1–10 👇` in the opening caption's slot (bookend); the 👇 nudges twice |

## Audio map (original song: scripts/make-song.mjs, F minor, 102.86 BPM)

| Time | Song | SFX |
|---|---|---|
| 0–2.333 | INTRO: filtered chords + vocal-chop hook, riser, ~70 ms silence | — |
| 2.333 | DROP 1: 808, kick, clap, trap hats, pumping chords, hook phrase A | shutter + impact |
| 3.5 / 7.0 | hook phrase B, hat rolls | whooshes |
| 7.0–9.333 | BEAT SWITCH: half-time, triplet hats, 808 hold, sparse hook answer | pop × 4 (stickers) |
| 9.917–10.5 | snare roll + riser | |
| 10.5 | DROP 2: hook up an octave | falling whoosh + impact |
| 12.833–13.417 | FREEZE: drums and 808 stop; chords/hook muffled tails | loud shutter, heart pop |
| 13.417 | snap back (kick + 808 on beat 4), hook note | |
| 14.000 | last hit; cut at 14.333 (loops) | |

Source ambience sits ~17 dB under the song (footsteps and store air only).
