# Design system: every device, with code

Layer stack, back to front (see `templates/example/index.html`):

```
#cam (punch, shake, heartbeat)
  #zoom (grade + defocus via CSS vars --sat --bri --con --blur)
    video#gameplay          plates: virtual camera + lens, baked by plates.py
    .hold > video#holdN     fire-hold overlays (colorhold), opacity-animated
#abyss   hero-colour tint (mix-blend-mode: color)
#vig     vignette (heartbeat pulses)
#dust    ambient particles that obey the edit clock
#leak    warm light leak (screen) — ending only
#vflare  hero-colour radial flare (screen) — transitions
#bloom   white radial bloom (screen) — impacts, transitions
.ring    shock rings — impacts
#scope + #tgt   predicted path + target ring — time-stop 1
.bar     2.39:1 letterbox with readouts (TIME STOP, speed, IMPACT IN)
.hero    hero lines (serif italic, typed per word)
.call    announcer calls (thin wide caps, growing ladder)
#stamp, #card   name stamp, true-numbers end card
#dip, #flash, #grain
```

## Palette and type

Name one meaning per colour: night `#06070B` (canvas), spell `#FF7A1A` (only the spell and
the countdown), hero `#8B5CFF` (keyword glow, tint), bone `#F3F0EA` (type, impact white),
ash `#9AA3AE` (labels). Hero voice: EB Garamond italic 56 px, keyword 84 px with a hero-colour
glow. World voice: Montserrat 300 caps, `letter-spacing: .32em` (static — never tween it).
Readouts: JetBrains Mono 24 px, values 38 px bold in spell colour.

## Hero line, typed on its spoken words

`voices.py` writes `voice-cues.js` with `words: [[word, src, out]]`. One span per word:

```js
tl.fromTo(span, { opacity: 0, y: 16, filter: 'blur(10px)' },
  { opacity: 1, y: 0, filter: 'blur(0px)', duration: .34, ease: 'power3.out', immediateRender: false }, out - .04);
```

Exit the whole line ~0.5 s after its last word with blur + rise. Vary the line's position
(top-left, bottom-left, centre-left); one line on screen at a time.

## Announcer ladder

Each call: hairline rule (scaleX 0→1) + word (scaleX 1.45→1, blur 14→0, `expo.out`).
Grow size with the streak (e.g. 68 → 82 → 98 → 124 → 152 → 196 px). Keep the bottom edge
fixed (~930 px) so bigger words grow upward. A sub-line in spell colour ("FLAMESHOT · 0.60 S")
only on calls that close a time-stop.

## Time-stop 1 (the drop)

- Letterbox closes over the slow-in (`scaleY` 0→1, ~1.3 s, `power2.inOut`).
- At the freeze: white flash 0.8 → 0, fire-hold overlay to opacity 1 in 0.12 s, small shake.
- Scope: an SVG line from the projected spell tip to the projected target, dashed and drawn
  in with `stroke-dashoffset`; a target ring with `TARGET`. Tracks come from
  `plates.py` (`xy` → `track`, `fs_xy` → `fs_track`), so they stay locked to the frozen
  frame through camera moves. Hide them during the second-angle defocus pull.
- Readouts: `TIME STOP`, speed `0.30× → 0.00× → 0.25×`, `IMPACT IN 0.60 s` (source seconds
  from the frozen frame to the impact). Count down with `tl.set(el, {textContent})` in 0.05 s
  steps over the resume — deterministic under seeking.
- Impact: hold off, letterbox open, flash + bloom + rings + shake + grade pop.

## Time-stop 2 (the inhale)

Same readouts and fire hold (callback), but the score drops to a heartbeat. Pulse `#cam`
scale (+2.2 %, then +1.3 % 0.2 s later) and the vignette on each beat pair. Second-angle
defocus on a heartbeat. Its impact starts the climax.

## Dust on the edit clock

Particles drift with a warped time W(t): rate 1 normally, ~0.3 in slow-ins, 0 in freezes,
0.25 while time crawls back. Build piecewise tweens per particle from the rate table; skip
zero-rate segments, so they hang in the air exactly when the footage does.

## Optical transitions

`defocus(t)`: `--blur` 0→14 px in 0.12 s before the cut, back to 0 over ~0.45 s, with
`#cam` scale 1.045→1. Combine with a white bloom (impact-adjacent cuts), the hero-colour
flare (character beats), or a dip from black (bookends). Never two identical in a row.

## Fire hold

`colorhold=color=0xff7a1a:similarity=0.2:blend=0.08,eq=contrast=1.12:brightness=-0.03`
keeps orange fire and drains the rest. Wider similarity (0.35) leaks yellow-greens back in.
For a blue/purple spell, pick its colour from a frame and test on two stops.

## Hero tint

A solid hero-colour layer with `mix-blend-mode: color` at 0.5 opacity recolours the frame
while keeping luminance — use it for the hero's "power" line and the final freeze.

## End card

Pull focus (`--blur` 12 px) and dim the grade 0.3 s before the card. MVP label in hero
colour, the rating huge and thin (Montserrat 200), name tracked, K/D/A in mono. Warm leak
drifts in; fade to black over the last 0.75 s.

## Lint traps seen in this style

- Tween transforms, never `left/top` (the reticle follows tracks via `x/y`).
- Never tween `letterSpacing`.
- No template-literal `querySelector`; guard optional children with `getElementById(...).children`.
