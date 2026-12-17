# DESIGN.md: Proptix Operator, Lesson 01 "Welcome to Operator"

## Style Prompt

A calm, lit, deep-navy world with one violet accent, built around an "Operator's desk" seen
through a slow 3D camera. White key words land on the spoken word; nothing else is written
on screen. The viewer's doubts appear as typed thought bubbles in a different, mono voice,
and the "not" things in the script arrive loud, warm and tilted, then get swiped away by the
cursor. Warm, dry, light: a smile, not a sketch. Finance-adjacent, so it never looks like a
sales video.

## Colors (each hue owns one meaning)

| Token | Hex | Role |
|---|---|---|
| `--navy-0` | `#050A18` | Deepest background, vignette edge |
| `--navy-1` | `#0A1430` | Main background |
| `--navy-2` | `#12214A` | Raised panels, cards |
| `--navy-3` | `#1D3266` | Card borders, desk-mat highlights |
| `--violet` | `#8454C0` | **Proptix accent** (sampled from the logo highlight). Progress, the brand, ticks |
| `--violet-deep` | `#3C0C84` | Logo deep tone. Filled accent surfaces |
| `--violet-ink` | `#B99AF0` | Violet for small text on navy (passes 4.5:1) |
| `--white` | `#F4F6FB` | Key words, labels |
| `--mist` | `#A9B3CC` | Secondary labels |
| `--warm` | `#FF7A4D` | **Only** the "not" things (gags) and the "busy" meter |
| `--warm-light` | `#FFB27A` | Highlights on warm elements |
| `--paper` | `#EEF0F7` | Thought-bubble paper (the viewer's voice) |

Do not use the website purple `#592e83` as the main colour (client instruction).

## Typography (one font per voice)

- **Hanken Grotesk** (300 / 500 / 800): the lesson's voice. Key words, headlines, labels.
  Tracking −0.03em at display sizes.
- **JetBrains Mono** (400 / 500): the viewer's inner voice, only in thought bubbles, typed at
  18 characters per second.
- **Anton**: the "not" things only, uppercase, rotated −4° to −7°, warm.

Minimum text size 36 px at 1080p. All text inside title-safe (192 px left/right, 108 px top/bottom).
Australian spelling ("prioritise", "behaviour", "analyse").

## Motion

- Ease out over 10 to 12 frames (0.33 to 0.4 s); pop-ins overshoot slightly (`back.out(1.4)`).
  No linear motion except constant-speed camera drift.
- A visual that illustrates a word lands 1 frame before the word's force-aligned onset
  (`work/vo-words.json`); its sound lands 1 to 2 frames before the visual.
- Camera never sleeps: every shot drifts, pushes or orbits. Nothing static for more than 5 s.
- Motion blur on: 3D plates use EffectCraft motion blur; 2D layers are rendered at 120 fps and
  shutter-blended to 30 fps.
- Gags: about 2 s on screen, then a cursor swipe of about 6 frames.

## Texture

Soft radial vignette, light film grain on top of everything, a pool of light on the desk.

## Product footage and drawn UI (honesty rules)

- Proptix footage is atmosphere ("this is Proptix"), never "click here".
- Anything drawn that looks like interface carries a small "Illustration" label.
- Unreleased features: dotted outline tiles labelled "Coming".
- Blur any name, address or financial figure in footage.

## What NOT to Do

- No full sentences on screen except the scene headline.
- No warm colour on anything except the "not" things.
- No linear easing, no bounces bigger than a slight overshoot.
- No real client data, invented statistics, testimonials or claims.
- No full-screen linear gradients (banding); use radial glows.
