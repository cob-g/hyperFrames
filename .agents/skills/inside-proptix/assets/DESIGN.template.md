# Inside Proptix: design rules (first-minute draft)

Marketing film, 1920x1080, 30 fps. Story and script: `SCRIPT-STORYBOARD.md` (Scenes 01 and 02).
Exact voice timing: `work/timing.json` (absolute seconds, every word aligned).

## Style prompt

Premium Australian technology brand film. Calm, confident, lit navy space with one living cyan thread that
connects everything. Restrained motion graphics, no slideware. Warm and plain-spoken, never hype. Think a
high-end fintech launch film, but Australian and honest.

## Colours (Proptix brand; the storyboard's teal is provisional and NOT used)

| Role | Hex |
| --- | --- |
| Canvas navy (every designed scene) | #001D43 |
| Secondary navy / panels | #003877 |
| Brand blue | #008AFA |
| Cyan: the thread, highlights, key words | #00B0F3 (glow #7ED8FF) |
| Headings on navy | #F8FCFF |
| Body on navy | #B8D0E8 |
| Light surface (app frames, cards) | #F4F9FE, ink #001D43 |
| Warm golden-hour accents (Scene 01 street only) | #F2B66D, #E98A4F, #FFD9A0 |

Avoid full-screen linear gradients on navy (banding): use radial glows on solid #001D43.

## Type

- Outfit (600/700) for headlines, chapter cards and the title. Tight tracking (-2 to -4 px at 80+ px).
- Inter (400/500/600) for labels, UI text, chips.
- Already embedded by the root `index.html` (`@font-face` Outfit + Inter). Just use `font-family: Outfit` / `Inter`.
- Minimum sizes: headlines 64 px+, labels 24 px+, chips 22 px+.

## The thread (the film's signature)

- One cyan line (#00B0F3, 4 px, round caps, soft glow `drop-shadow(0 0 8px #00B0F3)`), drawn with SVG
  stroke-dashoffset. It is ALWAYS the thing that moves us from one beat to the next.
- Tangled = problem. Straight and taut = Proptix. A travelling bright node (8 px dot, #7ED8FF) can ride it.
- Never more than one thread on screen.

## Labels (tags)

Small pill, Inter 600 20 px, uppercase, letter-spacing 2px, padding 8px 16px, radius 999px:
- "Hypothetical scenario": bg #2A3E57, text #DCE7F3
- "Illustrative figures": bg #5A3F0E, text #FFD38A
- "In development": bg #3B2D6B, text #D9CCFF

## Layout rules

- Keep the bottom band y > 880 px EMPTY of important content: the root adds word-synced captions there.
- Keep the top-left 380x70 px corner empty: the root adds a small "DRAFT" chip there.
- Logo: `assets/brand/proptix-mark.png` (house mark, 134x144) + live text "proptix.ai" in Outfit 700, white on navy.
- No real people, no real agency logos, no emoji (they do not render).

## Motion

- Ease vocabulary: `power3.out` (arrivals), `expo.out` (snaps), `sine.inOut` (camera drift), `back.out(1.4)` (pops).
- Camera never sleeps: slow drift/scale 1.00 → 1.04 on every hold.
- Every element enters with motion; no exit tweens before a transition except where the beat is "things fall away".
- Each sub-composition timeline MUST fill its slot: end with `tl.to({}, { duration: SLOT }, 0)`.
- Deterministic only: no Math.random (use a seeded mulberry32 if you need scatter).

## What NOT to do

- No teal (#2EC4B6-style) storyboard palette, no generic blue #3b82f6, no Roboto.
- No stock "AI" glow-orbs, no lens flares, no 3D chrome text.
- No text over the bottom caption band; no `<br>` in body text.
- No hype copy, no exclamation marks.
