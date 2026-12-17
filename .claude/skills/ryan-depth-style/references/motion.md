# The depth motion language

All moves are GSAP tweens with `transformPerspective` (each element carries its own perspective), except the
carousels, which need a stage: `.st3d` (CSS perspective) > `.wrap3d` (`translateZ(-R)`, preserve-3d) > `.ring3d`
(preserve-3d, GSAP `rotationY`) > items (`rotateY(theta) translateZ(R)`, backface hidden).

## Transitions

| Move | Spec |
| --- | --- |
| App swings away (takeover in) | `#scrP` (app + bubble) home -> `{ rotationY: 34, rotationX: 4, scale: 0.42, x: -600, y: -20, opacity: 0, borderRadius: 44 }`, perspective 2200, 0.62 s power2.inOut, starting 0.06 s before the takeover; the dark backdrop is behind the app (z 0) and is on for the whole window; whoosh |
| Takeover content (in) | push in from depth: scale 0.84 -> 1, opacity 0 -> 1, 0.62 s power3.out, 0.08 s after the start |
| App returns (takeover out) | from the other side: `{ rotationY: -34, x: 600, ... }` -> home, 0.62 s power3.out, 0.14 s before the end; the takeover content "flies through" (scale 1 -> 1.16, opacity -> 0, 0.4 s power2.in) |
| Takeover -> takeover | doors: the old one swings away on its LEFT hinge (`transformOrigin 0% 50%`, rotationY 0 -> 75, 0.55 s power2.in); the new one swings in on its RIGHT hinge (rotationY -72 -> 0, 0.62 s power3.out) |
| Flash exits | title and money counter keep the light-leak white flash; at the white peak the app is set home instantly |
| Overlay (card on the app) | `#scr` tilts back: scale 1 -> 0.9, rotationX 0 -> 9, brightness 1 -> 0.42, blur 0 -> 3 px, 0.6 s power3.inOut; back in 0.45 s; then `transformOrigin` is reset to `0 0` (focus beats depend on it) |

## Entrances

| Helper | Spec | Used for |
| --- | --- | --- |
| `flipDown` | rotationX -92 -> 0 from the top edge (or 90 -> 0 from the bottom edge), opacity 0 -> 1, 0.4-0.55 s power3.out, perspective 600-900 | split-flap letters, kickers, labels, chips, pills, the slider, the odometer block |
| `standUp` | from flat: rotationX 86 -> -7 (0.42 s power2.out) -> 0 (0.32 s sine.inOut), origin at the bottom | timeline tiles (origin 150 px = the tile's base), chapter cards |
| swing-down | rotationX -84 -> 7 (0.5 s power2.out) -> 0 (0.34 s sine.inOut), origin top, perspective 1800 | progress card, tip card, stack card, flow result card |
| deal | from `{ x: +-300, y: 220-260, z: -1400, rotationY: +-60-70, rotation: x5 }` -> rest, 0.62 s power3.out | compare phones, flow and payoff phones |
| flip-over | front rotationY 0 -> 90 (0.2-0.24 s power2.in), hide it, back rotationY -90 -> 0 (0.3-0.4 s power2.out) | NOT THIS backs, the stack's reveal |

## Signature pieces

- **Hook carousel**: R 980, 38 deg per card, cards 470x836; each swap turns the ring one step
  (`min(0.5, each - 0.04)` s power3.inOut) and swaps the lit card (others 0.4 opacity); the blurred backdrop follows
  the front card; the stage pushes 0.95 -> 1.03 across the hook.
- **Title**: letters flip down 0.07 s apart (perspective 700); cards thrown up from y 700 with rotationX 62 on a
  shallow arc (rotationY -off x 16), overshoot to -40 / -6 deg, settle; outer cards first.
- **Odometer**: one strip per digit, low digits spin most (strips capped at ~30 numbers but always land on the right
  digit), power3.out over the count, each column 0.07 s later than the one on its left; ticks climb; chime + 1.05 bump.
- **3D chart**: a 2100x560 panel at `rotateY(-24deg) rotateX(12deg)`, grid + gradient area + a line that draws with a
  glowing dot riding its tip (sampled along the line by arc length).
- **Coin spin**: dull coin rotationY 0 -> 90, gold coin -90 -> 720 deg (1 s power3.out), spark burst.
- **Phone carousel**: R 1000, sides at +-26 / +-52 deg; the ring swings in from rotationY 150 (1 s power3.out), drifts
  0 -> -4 deg; gloss sweeps the gold phone; side phones fade for the slider.
- **Card turnover (stack)**: the "most creators stop at" card turns over to its gold-bordered back with the reframe.
