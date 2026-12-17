# ryan-reels formats

`work/reel.json` (the cut) is shared by both layouts. The default layout's plan is `split-plan.json`
([split-format.md](split-format.md)); `reel-plan.json` below is the **legacy card layout** (Shorts 04-07 of batch 1).

## work/reel.json (prep-reel.mjs)

| Field | Default | Notes |
| --- | --- | --- |
| `src` | `assets/media/raw.mp4` | the source video WITH its voice: a Classic cleaned cut (`work/raw.clean.mp4`) or a raw export |
| `transcript` | `work/transcript-aligned.json` | force-aligned words in the source's time (`{ words: [...] }` or a list) |
| `segments` | required | `[{ "label", "from", "to", "after"?, "tail"? }]`: `from` = the start of its first word, `to` = the end of its last word, first match after `after` seconds; the reel keeps them in this order |
| `pad` / `maxGap` / `keepGap` | 0.07 / 0.34 / 0.14 | head/tail pad of each line; pauses longer than `maxGap` inside a line are cut down to `keepGap` |
| `hold` | 3.0 | seconds of held last frame (silent) for the end card |
| `spell` / `merge` | none | `{ "Vidora": "Vidorra" }`, `[["at clip one", "@clip1"]]`; both become caption keywords |
| `layout` | `"split"` | `"split"` (default: split-plan.json + cam-bg.mp4 + the camera's keep-outs) or `"card"` (legacy reel-plan.json) |
| `captionsY` | 92.7% of the height | split: the recording's burned captions start at this y; the camera never looks below it |
| `bubble` | `"auto"` | the footage's lime-ringed bubble, found by its steady ring; `[x, y, size]` to give it; `false` = none |
| `crop` | `"auto"` | the app area: the 16:9 area left of the bubble from the top-left corner; or `[x, y, w, h]` |
| `d` / `pos` | 250 / `[770, 280]` | the bubble's size and top-left in the reel |

Writes `work/cut.mov`, `work/cutmap.json`, `assets/media/screen.mp4`, `assets/audio/voice.wav`, `assets/media/cam.mp4`,
`assets/transcript.json`, `work/prep-found.json`, `work/prep-check.png`, and `reel-plan.json`'s `duration`, `screen`,
`voice`, `transcript`, `cam`, `bubble` (+ a starter plan the first time).

## reel-plan.json (build-reel.mjs)

Top level as in ryan-skills' plan ([../../ryan-skills/references/plan-format.md](../../ryan-skills/references/plan-format.md))
with these differences:

| Field | Default | Notes |
| --- | --- | --- |
| `headline` | required | `{ "kicker", "text" (`*gold*`, `\|` = new line), "size"?, "width"? (670 beside the bubble), "top"? (262) }`; hides under takeovers |
| `card` | `{ x: 40, y: 600, w: 1000 }` | the app card; its height follows the crop's aspect |
| `bubble` | `{ d: 250, pos: [770, 280] }` | `pos` = top-left; `radius` and `states[].radius` in reel px; states switch on their frame |
| `captions` | `{ maxWords: 4, maxChars: 22, size: 56, top: card bottom + 64 }` | |

Times: numbers (seconds on the reel) or spoken phrases (`"phrase"`, `"phrase#2"`, `"phrase>"`, `"phrase+0.2"`).

## Beats (vertical layouts)

| type | tier | layout in the reel | fields (as in ryan-skills unless noted) |
| --- | --- | --- | --- |
| `hook` | takeover | portrait card 820x1458 centred on a blurred copy; swaps pop down under a white streak | `clips`, `w`, `h`, `drone` |
| `title` | takeover | name at y 380 (≤ 300 px), up to 4 cards fanned under it from y 820 | `name`, `kicker`, `cards`, `exit` (flash) |
| `counter` | takeover | kicker y 500, number y 560 (≤ 300 px), label y 900, pill y 1000, gold chart across the lower half | `from`, `to`, `prefix`, `suffix`, `countAt`, `countDur`, `label`, `pill`, `chart` |
| `progress` | overlay | 960x520 card in the app zone: coins left/right, bar between, chips along the bottom | `title`, `sub`, `from`, `to`, `fill`, `chips` (≤ 3), `flag`, `unlock` |
| `compare` | takeover | 2 phones 400x720 side by side from y 600, labels above | `items` (≤ 2) |
| `phones` | takeover | gold phone 440x790 at y 400, side cards swing out, badge above, slider at y 1330 | `center`, `sides` (≤ 4), `badge`, `slider` |
| `chapters` | takeover | wall drifting across the top, title at y 690, cards 900x170 stacked under it | `kicker`, `title`, `wall`, `cards` (≤ 4) |
| `timeline` | overlay | card in the app zone: tiles down a gold line, labels right, chips at the right edge | `kicker`, `title`, `nodes` (≤ 4) |
| `tip` | overlay | card in the app zone, ≤ 3 compact rows | `kicker`, `title`, `cols`, `rows` |
| `callout` / `section` | pin | pill centred on the app card's top edge (`pos` default `[540, 600]`); warns past 980 px | as in ryan-skills |
| `flow` | takeover | source phone on top, dashed arrow down, result card 860x484 below | `left`, `right`, `timer`, `pill` |
| `payoff` | takeover | phone on top; the number between a coin stack and a cash stack | `media`, `tags`, `coins`, `to`, `countAt`, `label`, `pill` |
| `hub` | takeover | title at y 380, hub at y 860, features stacked under it on a gold rail, merge into the hub | `kicker`, `title`, `hub`, `icon`, `items` (≤ 3), `merge` |
| `checks` | overlay | 960x560 card in the app zone: the clip framed in gold left, ≤ 4 ticks right, stamp under them | `media`, `kicker`, `title`, `items`, `stamp` |
| `prompt` | overlay | in the app zone: kicker, the white bar (wraps to more lines), notes stacked under | `kicker`, `icon`, `words`, `notes` |
| `vault` | takeover | title at y 380, 900x740 vault from y 720, 2x2 tiles, lock on its top edge | `kicker`, `title`, `items` (≤ 4), `lock` |
| `endslate` | pin | over the dimmed card: kicker, title (≤ 76 px), gold line at y 1010, optional gold `sub` chip, glint, fade to black | `kicker`, `title` ("Follow for more"), `sub`, `subIcon` (arrow) |

`stairs` is not part of the reel kit.
