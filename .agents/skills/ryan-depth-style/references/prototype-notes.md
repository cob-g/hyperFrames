# Prototype notes: how the depth style was built

Prototype project: `video-projects/ryan-depth-test` (private, gitignored); its predecessor (the "improved v8"
polish pass the owner found "a bit the same") is `video-projects/ryan-improved-test`.

Same vibe and pacing as v8 (navy/gold, Inter, beats on his words, the same cut and plan, the white-flash title
exit, one sound per element, no music). The motion language is new: everything moves in 3D space.

- App portal: for every dark takeover the app (screen + his facecam, one window) swings away into the dark like a
  door (rotateY 34, scale 0.42) and flies back in from the other side when the takeover ends.
- Door hand-offs: consecutive takeovers swing past each other (old on its left hinge, new on its right hinge).
- Overlay cards: the app recedes in depth (tilts back 9 deg, shrinks to 0.9, darkens) instead of blurring.
- Hook: a 3D carousel of his results that turns one card per swap.
- RYAN: split-flap letters; result cards thrown up on a shallow 3D arc.
- $500: an odometer (rolling digit strips) over a chart panel standing in 3D, a glowing dot riding the line.
- Silver->Gold: the card swings down from its top edge; the gold coin SPINS to gold (720 deg) with sparks.
- Not this: phones dealt in from deep space with a spin; on its word each phone flips over to a red NOT THIS back.
- 100% AI: a 3D carousel of phones swings round into place.
- Timeline tiles and chapter cards stand up like dominoes; labels and chips flip down (split-flap).
- Most creators stop at: the card turns over to reveal "There's a lot more to it".
- Callout, recap pills: split-flap.
Files: work/build-depth.mjs, work/depth.css (+ improved.css), ryan-plan.json (same plan as the improved version).

## Packaging (2026-11-26)
- Ryan rebuilt from templates/depth-plan.example.json with the skill: 1,111 of 1,123 animation ops identical to the
  approved prototype; the 12 others are fixes the new QA found (timeline dots visible early; hook turns overlapping).
  QA: 0 errors, 0 warnings on the render.
- QA validated on a control: the prototype render fails S1 with 3 errors (the dots).
- Second speaker ("Alex", 48 s, synthetic media, all 13 beat types): QA clean; looking at the strips found tip /
  section / flow / payoff still using flat entrances - converted to swing-down, split-flap and deals from depth.
