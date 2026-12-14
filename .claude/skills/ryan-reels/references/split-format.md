# split-plan.json (build-split.mjs): the default reel layout

The worked plan is [../templates/split-plan.example.json](../templates/split-plan.example.json): Short 01 v4, the
owner-approved reel. `build-split.mjs` rebuilds it to match v4 (same graphics, the same 34 sounds; two placed 20 ms apart).

## Times

A number (seconds on the cut) or a spoken word / phrase from `assets/transcript.json`, matched whole with
punctuation ignored: `"Vidorra.io"`, `"This#2"` (the 2nd time it is said), `"Vidorra#2>"` (the END of it),
`"First,-0.05"` / `"go#2+0.03"` (offsets), `"cheaper than Higgsfield"` (words in a row). Read `--dry`: every mark
prints with the words spoken there. A word he says twice resolves to the FIRST time unless numbered: `"right now#2"`,
`"me#2>"` (Short 07 v2 put its counter and end card 8 s early until they were numbered).

## Top level

| Field | Default | Notes |
| --- | --- | --- |
| `title` | | the page title |
| `duration` | last word + 3 | prep writes it (the cut + `hold`) |
| `transcript` / `voice` | `assets/transcript.json` / `assets/audio/voice.wav` | prep writes them |
| `screen` | | `{ src, size: [w, h], keepOut: { bottom, rects: [[x0, y0, x1, y1, name]] }, window? }`: the full recording and where the camera must never look (his burned captions from `bottom`, his old bubble in a rect). Prep fills it from the bubble it finds; check `work/prep-check.png`. With `crop` in `work/reel.json` (a browser window on a desktop) `screen.mp4` is that window and `window` = the crop: every camera / ring / player coordinate is then in the window's own px, and the builder warns when a shot shows anything above or below it |
| `face` | `{ d: 500, top: 1150, zoom: 1.1666, punch: 1.13, joins: "auto" }` | `src` cam.mp4 (his bubble; use `assets/media/cam-hd.mp4`, the local Real-ESRGAN upscale from `proof-first/scripts/upscale-face.py`, when the bubble is small), `bg` cam-bg.mp4 (his room blurred); `zoom` pushes the lime ring out of the circle; `joins` = the cut's joins (`work/cutmap.json`), each toggles a 1.0/1.13 punch-in; joins under the hook are skipped |
| `captions` | `{ maxChars: 16 }` | `from` (the first caption word, default the first after the hook), `chunks` (hand-chunked, `"~words"` = skipped) or none = auto (≤ 3 words, ≤ `maxChars`, breaks after punctuation and pauses > 0.35 s), `keywords` (gold), `fix` (`{ "i'll": "I'll" }`) |
| `camera` | `[]` | shots in order: `{ "at", "cut": [cx, cy, k] }` or `{ "at", "dur", "to": [cx, cy, k], "ease"? }` (power3.inOut; sine.inOut for slow drifts). `(cx, cy)` = the recording point that lands at panel (540, 600); `k` = zoom |
| `beats` | `[]` | below, in time order |
| `accent` / `accent2` / `ring` / `sfxLevel` | `#FCD444` / `#D9A00F` / `#A4CC74` / -5 | the Ryan defaults: leave them out |

## Beats

Each type once per reel (`ring` may repeat). Panel beats sit over the app (y 0-1000); the captions and face stay.

| type | when he says... | fields |
| --- | --- | --- |
| `hook` | (0 s) | `end` (the white flash, e.g. `"First,-0.05"`), `clips` `[{ src, at?, mediaStart? }]` (the first at 0; each later one pops in on `at`; cut them with clip-reel.mjs), `kicker` (+ `kickerIcon`, default spark), `small` (the lead-in words, shown small, each on its word; `smallSay` if the shown words differ), `lines` `[{ text: "WHEN *AI*", say: "when AI", size? }]` (each shown word lands on the matching spoken word; `*gold*`; 178 px; the builder estimates each line's width from Inter 900 letter widths, fitted to renders within 2 %, and names the `size` that fits: wide letters W / M need it, "OVERWHELMING" fits at 120, not 136) |
| `typebar` | a URL / a search / a name to type | `at` (typing starts), `text` (≤ 16 chars), `icon` (lock), `top` (330), `button` `{ text, at, check?, icon?, top? }` (a gold button lands, ticks on `check`), `out` |
| `counter` | the proof number | `in`, `kicker` (`*x*` = muted), `from`, `to`, `decimals` (0; 1 for "2.5" / "1.7K"), `prefix`, `suffix`, `countAt`, `landAt`, `word` `{ text, at }`, `bars` `[{ label, value (%), at, tone: grey\|gold, tag? }]` (≤ 3, optional), `out` (gold light). Slides up over the panel; under ~6.5 s |
| `list` | a set he names one by one (platforms, steps) | `in`, `kicker`, `icon`, `rows` `[{ label, icon, at }]` (1-4), `toggle` (true: toggles flip gold + `status`), `status` ("Connected"), `box` [x, y, w, h] (90, 290, 900, 610 for 1-3 rows; 90, 190, 900, 740 for 4), `out`. Dims the app, so not while he points at details in the app. Rows are 150 px, shrunk to fit a given box; the builder warns when they cannot fit (Short 06 v2 shipped a 4th row hanging out of the 3-row card) or a label will not fit its row (with toggles about 13 characters; `"toggle": false` gives about 20) |
| `ring` | a number / button / row he points at | `at`, `rect` [x, y, w, h] in RECORDING px (zooms with the camera), `radius` (20), `pop` (1.12), `dur` (0.3), `moves` `[{ at, dur, dx?, dy? }]` (follow the page's own scroll), `out`, `outDur`, `gain` |
| `chips` | "same as X or Y", a short comparison, or a checklist of what he points at | `at`, `kicker`, `chips` `[{ text, at, tone: gold\|dark\|outline }]` (one row: the builder warns when it is wider than the card), `box` (110, 752, 860, 214; [40, 752, 1000, 214] for two long chips), `out`. Does not dim the app. Bring it in just before the first chip (an empty card for 2 s reads as a mistake) |
| `pop` | a value on screen he reads out | `at`, `kicker`, `value`, `icon`, `sub`, `from` [x, y] (the value's centre in recording px: the card flies out of it), `label` `{ text, at }`, `out`. Dims the app |
| `payoff` | the result he shows ("like this") | `in`, `out`, `media` (a 1080x1920 clip), `mediaStart`, `player` [x0, y0, x1, y1] (the player in recording px: the clip opens out of it to full frame; open when the player is actually on screen: find the frame), `lines` `[{ text, at, gold?, size? }]` (168 / 150 px), `kicker` (a chip at the top), `captions` (true: his captions stay on, over the result: for a result that speaks, her words captioned), `long` (true, with `captions`: a result that speaks its whole script may run past 6.5 s). For lip sync with a speaking result, start `media` at the raw time that `in` lands on (`in` = the range's cut time + (raw - range start)) |
| `comment` | "comment X and I'll send you..." | `at` (the box rises), `word`, `typeAt` (his word, typed), `dimAt`, `note` `{ text, at }`, `rewards` (≤ 2): `{ kind: "card", icon, lines: ["Full", "script"], at }` / `{ kind: "ticket", big: "30% OFF", small, at }` |
| `endcard` | (after his last word) | `at` (e.g. `"Vidorra#2>+0.12"`), `kicker` ("COMMENT"), `word` (his word, in a gold speech bubble), `sub` (a line under it, e.g. "Full video on the channel"), `tail` (false: no speech-bubble tail, for "FOLLOW FOR / MORE" when he gives no comment word). Holds ≥ 2.3 s (`hold` in work/reel.json) |
| `note` | a caution or an aside ("none of that is guaranteed", "it's repetitive") | `at` (the card + `kicker` chip rise), `titleAt` (the title lands on its own word; without it the title shows with the card, often before he says it), `title` (≤ 22 characters, `*gold*`), `icon`, `sub`, `subAt`, `top` (700), `out`. A dark card at the panel's bottom; does not dim the app |
| `pick` | "the best pages all use the same one", one of many | `in` (a navy takeover), `kicker`, `items` `[{ src, at? }]` (2-8 face tiles, 200x266; cropped from the app's grid), `pick` (index), `pickAt` (the others dim and blur, the pick moves to centre at `scale` 1.75 with a gold ring), `swap` (a sharper picture of the pick for its close-up), `pickY` (500), `label` `{ text, at }` (a gold chip under it), `out` (gold light). Tiles land before `pickAt` (the builder squeezes their stagger and warns): give the panel ≥ 1.2 s before the pick |

Icons: lock, arrow, check, note, camera, users, link, bag, doc, send, user, heart, bubble, spark, play, dollar, star,
chart (any other name draws nothing).

## Cut (work/reel.json) options for the split layout

`crop` [x, y, w, h]: the app window inside a desktop recording (screen.mp4 = the window; the bubble is still found on
the full frame). `clamp` (e.g. 0.03): a range's head / tail never reaches into the previous / next word's sound (joins
without clipped syllables). Per segment: `pad`, `tail`, `maxGap` (e.g. 2.0 keeps a result video's own pauses, which
the default 0.6 s gap would cut). `captionsY`: where his burned captions start (the camera's bottom keep-out).

## Writes

`index.html`, `assets/audio/mix.wav` (voice + effects, -14 LUFS, -2.5 dBTP limiter), `work/audio/sfx.wav`,
`work/cues.json` (`camera` keys, `marks` = every transition for the QA strips, `sfx` as placed).
