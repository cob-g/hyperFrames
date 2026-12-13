# Midnight Convenience Run: DESIGN.md (V4)

## Style Prompt
A friend's iPhone clip of a late-night coffee run, not an advertisement. The footage
carries everything: real handheld motion, cool-white storefront light, a deep
burgundy bomber against the night. Graphics are what a creator would type in the
TikTok/Instagram text tool: small, lowercase, one caption held the whole video
(as in the studied fit-check reference). V2 cuts a new gesture every beat or two, and
uses the night's own language for its transitions: a phone-camera flash and a snapped
photo.

## Colors
| Role | Hex | Use |
| --- | --- | --- |
| Overlay text | `#F7F2EA` | warm off-white, all on-screen text |
| Text shadow | `rgba(10, 8, 12, 0.35–0.7)` | layered soft halo (2–48 px blur), no box |
| Reference: jacket | `#5A1626` | protect it; never put type on the jacket |
| Reference: night | `#07080B` | the dark sky the type leans against |

## Typography
- Figtree, weight 500, lowercase, 52 px on a 1080 × 1920 canvas, tracking −0.005em.
- Emoji uses the system color emoji font (Apple Color Emoji on macOS renders).
- No headline sizes, no background boxes, no stroke, no kinetic type.

## Layout
- The single caption is centred at y ≈ 250–315: under the platform header and above
  her head in every shot (her head top reaches ~y 360 in the look-back).
- Bottom 480 px and the right 140 px from y 900–1650 are left clear for TikTok/Reels UI.

## Motion
- Caption: 0.2 s fade-in, then static to the end.
- Grid: beat = 14 frames (102.86 BPM). Every cut is on a beat.
- Flash (editorial-flash-overlay): only the drop (2.333 s) and the photo freeze (9.333 s).
- Zoom-whip (scale 1.16, 70 px, 14 px blur, 4 + 5 frames): only on location changes (3.5 s, 7.0 s).
- Jump cut + punch-in (1.07 → 1.0, 0.3 s): gesture changes inside a location.
- Freeze: one beat, push 1.0 → 1.05, resume from the same frame.
- No speed ramps, fake handheld shake, grain or beauty filters.

## Interactive layer (V4)
- Native social stickers, used sparingly. Fit-check pills: cream `#F7F2EA` at 95%, ink `#1C1214`, burgundy tick
  `#5A1626`, Figtree 600 36 px, fully rounded, soft shadow. One pill per beat.
- Double-tap heart `#FF2D55`, only on the photo freeze.
- The closing prompt reuses the opening caption's slot and style (a bookend).

## What NOT to Do
- No orange-and-teal or cinematic grade; correction stays within a few percent.
- No text over her face, the jacket, the cup or the outfit.
- No logos, brand names or watermarks; stickers only as listed above.
- No captions/subtitles (there is no dialogue).
- No intro card or outro card.
- No flash on every cut, and never two flashes within one second.
