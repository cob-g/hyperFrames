# depth-plan.json

Same format as ryan-skills' plan ([../../ryan-skills/references/plan-format.md](../../ryan-skills/references/plan-format.md)):
phrase-anchored times (`"phrase"`, `"phrase#2"`, `"phrase>"`, `"phrase+0.2"`), the same top-level fields and the
same beat types. The builder renders them with the depth motion language. Differences and additions:

## Top level

| Field | Notes |
| --- | --- |
| `screen` | `{ "src", "crop"?: [x, y, w, h] }` - `crop` (16:9) cuts off burned-in captions or a baked bubble |
| `cam`, `bubble` | the facecam; to keep a bubble already in the footage: `cam` = a crop 1 px inside its ring, `bubble: { d, margin, shape: "squircle", radius, face, ring: false, glow: "edge" }` at the footage's own size and corner. The bubble lives inside the app window and moves with it |
| `captions` | `{ maxWords: 6, maxChars: 34, keywords: [], fixes: { "7.50": "7:50", "p.m.": "PM", "Vidora": "Vidorra" } }` |
| `music` | `false` (the owner rejected background music); `bed` must not be set |
| `duration` | the cut's length (last word + the closing hold) |

## Beats

List beats in time order. Tiers decide the transition: **takeovers** (hook, title, counter, compare, phones,
chapters, flow, payoff) swing the app away; **overlays** (progress, timeline, tip, stack) tilt the app back;
**pins** (callout, section, ring, focus, converge, checklist, recap) play on the live app.

| type | depth rendering | fields beyond ryan-skills |
| --- | --- | --- |
| `hook` | 3D carousel, one turn per clip | `clips` (3-5) |
| `title` | split-flap name; cards thrown up on an arc; white-flash exit (default) | `exit` |
| `counter` | odometer over a 3D chart panel | `countAt` (the word before the number), `countDur` 1.3, `exit: "flash"` |
| `progress` | card swings down; coin spins to gold | `fill: [[at, pct, dur]...]`, `chips[].gold` |
| `compare` | phones dealt from depth; flip to NOT THIS backs on `x` | - |
| `phones` | 3D phone carousel; `slider` stage | `slider: { at, from, to, max }` |
| `timeline` | tiles stand up (domino); line + travelling dot | `nodes[].labelAt` |
| `chapters` | title words flip; cards stand up; blurred wall drifts | `wall`, `dock` (with `tracker`) |
| `stack` | card swings down; chips flip; strike; turns over to the reveal | `items`, `note`, `strike`, `result: { text, sub, kicker, at }` |
| `callout`, `section` | pill flips down (callout arrow draws) | - |
| `tip`, `flow`, `payoff` | card swings down / phone dealt from depth / number flips up | - |
| `ring` | gold outline around a real UI element (recording px) on its word | `rect`, `pad`, `radius`, `pitch`, `label` |
| `focus` | slow camera push on part of the app | `rect`, `zoom`, `drift` |
| `converge` | chips beside UI items merge into one pill | `items: [{ text, icon, rect, at }]`, `merge: { text, at }`, `target` |
| `recap` | split-flap callback pills; the active one lights gold | `items: [{ label, icon }]`, `active: { at, index }`, `top` |

`exit` on takeovers: default is `"swing"` when another takeover starts at `until` (doors), otherwise `"through"`
(fly through the camera as the app returns); `"flash"` = the light-leak white flash.
