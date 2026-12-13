# ryan-plan.json

One file per project (`video-projects/<slug>/ryan-plan.json`). `build-ryan.mjs` turns it into
`index.html`, the effects stem, the mix and `work/cues.json`. Never hand-edit `index.html`; change the plan
and rebuild. A complete working plan is [../templates/ryan-plan.example.json](../templates/ryan-plan.example.json).

## Times

Every time field takes a number (seconds on the edited recording) or a spoken phrase from the transcript:

| Form | Meaning |
| --- | --- |
| `"commission"` | start of the first "commission" (beat starts: after the previous beat; parts: from the beat's start) |
| `"two weeks ago#2"` | the second mention |
| `"brand new account>"` | the END of the phrase |
| `"commission+0.2"` / `"-0.1"` | offset in seconds |

Words are matched without case or punctuation (`"$500"` matches `500`), as the transcript spells them:
Whisper writes digits ("3 weeks", "$2 ,000" splits into `2` and `000`), so read the transcript before
writing anchors. `--dry` prints every resolved time with the words spoken there.

## Top level

| Field | Default | Notes |
| --- | --- | --- |
| `screen` | required | `{ "src", "mediaStart"?, "fit"?: "cover" \| "contain", "crop"?: [x, y, w, h] }` the screen recording, full frame; `crop` (16:9, recording px) cuts off burned-in captions or a baked bubble |
| `cam` | none | `{ "src", "mediaStart"? }` the facecam. Omit for no bubble |
| `voice` | cam file | the voice (WAV, or any file with audio). `voiceStart` trims its head |
| `transcript` | `assets/transcript.json` | words `[{ text, start, end }]`, `{ words: [...] }`, or Whisper `segments[].words[]` |
| `duration` | last word + `tail` (1.2 s) | |
| `accent` / `accent2` / `ring` | `#FCD444` / `#D9A00F` / `#A4CC74` | gold accent, its darker edge, the bubble ring. Sample the accent from the product's own UI |
| `bubble` | `{ d: 290, margin: 40, corner: "br" }` | see below |
| `captions` | on | `{ maxWords: 6, maxChars: 34, keywords: [], fixes: {}, enabled }` |
| `beats` | `[]` | the designed moments, below |
| `music` | none | `{ "src", "gainDb": -24 }` a bed looped and ducked under the voice. The owner rejected music on Ryan edits: only a track he supplies |
| `sfx` | on | `{ "level": -5, "mute": ["tick"], "enabled": true }` (owner: element sounds -5 dB) |
| `bubbleCards` | true | the bubble pop on every card that rises from the bottom (title cards, compare phones, gold phone, chapter cards) |
| `cardsOnlyBubble` | true | those cards make no other sound: no zip, riser or whoosh with them (owner: "only the bubble") |
| `bubbleSource` | the reference | the reference's own three pops (`assets/sfx/ref-bubble-1..3.wav`, copied in from the private `raw-media/ryan-ref/`); `"synth"` = the synthesized lookalike |
| `loudness` | -14 | integrated LUFS of the mix (YouTube); the build re-measures until it lands within 0.3 LU |
| `truePeak` | -2.5 | true-peak ceiling (dBTP) of the 4x-oversampled limiter; remux with Apple AAC (`-c:a aac_at`) so the delivered file stays under -1 dBTP |

The defaults ARE the Classic choices: leave these fields out unless the owner asks for something else.

### bubble

```json
"bubble": { "d": 290, "corner": "br", "margin": 40, "face": [640, 330, 560],
  "states": [{ "at": "let me show you on my phone", "shape": "squircle", "scale": 1.25 }, { "at": "back to the app", "shape": "circle" }],
  "hide": [["phrase or s", "phrase or s"]], "glow": true }
```

- `face`: `[cx, cy, size]` in facecam pixels: the square that fills the bubble. Default: centre, 75 % of the
  short side. The dry run warns when the crop leaves the frame.
- `shape`: the starting shape, `"circle"` (default) or `"squircle"`; with `d`, `margin` and `face`
  this can sit exactly over a bubble already baked into the footage.
- `states`: circle (screen leads) and squircle at `scale` (the presenter shows something to camera). For the
  footage's own bubble, `{ "at", "shape", "radius"?, "instant": true }` switches the mask on that exact frame with the
  bubble sound; `prep-ryan.mjs` writes these from the footage (Classic: rounded square, circle at 95.9 s, rounded
  square radius 82 at 225.8 s).
- `glow`: steady halo by default (the reference); `"voice"` follows the voice level; `"edge"` a tight lime
  glow on the bubble's own edge (for a kept, baked-in bubble); `false` none.
- `ring`: `false` draws no ring (the footage's own ring is inside the crop). `radius`: exact corner radius.
- The bubble never pops or shrinks: takeovers cover it. `hide: [[from, to]]` fades it for extra windows.

### captions

One dark pill at the bottom centre. A phrase (up to `maxWords` / `maxChars`, broken at sentence ends,
commas after 3+ words and pauses over 0.6 s) shows at once; each word lights from 40 % to 100 % on its
start time. `keywords` are tinted gold. `fixes` maps a transcript word to its display form
(`{ "Fedora": "Vidorra" }`). Whisper's split tokens (`7` `.50`, `p` `.m.`, `$2` `,000`) are joined
first, so a fix can target the joined word (`{ "7.50": "7:50", "p.m.": "PM" }`). Captions hide during takeovers and stay above overlays.
`"only": "overlays"` draws them only while the app is dimmed: for footage that already has burned-in
captions (the dim + blur makes those unreadable; elsewhere the footage's own captions show).

## Beats

Every beat has `type`, `t` (start) and `until` (end; type default if omitted). Takeovers leave by
`"exit"`: `"cut"` (default, back to the app), `"flash"` (light leak → white flash, riser + flash hit),
`"drop"` (default when another takeover starts at `until`: falls ~240 px and blurs), `"gold"` (the scene softens
and grows 4 % as the gold streaks cross: the exit for every takeover after the first minute), `"fade"`. Tiers:
**takeover** (full dark scene; bubble and captions hide), **overlay** (card on the dimmed, blurred app),
**pin** (small element on the live app).

| type | tier | use it when the voice says … | fields |
| --- | --- | --- | --- |
| `hook` | takeover | (cold open, before the name) | `clips: [src…]` portrait results, one every `(until - t) / n` s (reference: 4 in 1.6 s); `w`, `h`; `drone: false` to drop the rumble bed |
| `title` | takeover | the name itself (`t: "Ryan-0.04"`) | `kicker`, `kickerAt`, `name` (revealed letter by letter), `cards: [src…]` fanned below, `exit` (`"flash"` by default: light leak → white flash on `until`; `"fade"` for a plain fade) |
| `counter` | takeover | a proof number ("$500 in commission") | `kicker`, `from` (0), `to`, `prefix`, `suffix`, `decimals`, `countAt` (the word before the number, e.g. `"done-0.08"`), `countDur` (1.3), `label: {text, at}`, `pill: {text, at}`, `chart` (true), `landSound` (chime) |
| `progress` | overlay | a level, goal or status ("$30 away from gold") | `title`, `sub`, `from: {letter, label}`, `to: {letter, label}`, `fill: [[at, pct, dur]…]`, `chips: [{text, at, icon}]`, `flag: {text, at}`, `unlock`: at, `fillSound` (false: the bar fills silently) |
| `compare` | takeover | what you do NOT do ("no slideshows, no organic") | `items: [{label, media, rec, at, x}]` (`x` = when the red X stamps) |
| `phones` | takeover | "it's all X" (a body of work) | `center`: media, `sides: [media…]`, `badge: {text, at, icon}`, `slider: {at, from: 8, to: 15, max: 20}` (sides blur away, range slider with a running playhead) |
| `timeline` | overlay | a career / story in steps | `kicker`, `title`, `nodes: [{icon, label, sub, at, labelAt, gold, chip: {text, at}, note: {text, at}}]` (`at` = the role word, `labelAt` = the company name) |
| `chapters` | takeover | the agenda ("what I do, what I look for, how") | `kicker`, `title` (`*words*` in gold), `wall: [media…]` blurred strip drifting right to left (`wallSpeed` px/s, 70), `cards: [{icon, label, at}]` |
| `callout` | pin | a product or brand is named | `icon`, `title`, `sub`, `pos: [x, y]` (pill centre), `arrowTo: [x, y]` (curved gold arrow) |
| `section` | pin | a new chapter starts ("number one, motion control") | `n` ("01": the gold number badge), `icon`, `title`, `sub`, `pos`. For "step 1" wording leave `n` out and write `"Step 1 · Choose a clip"` as the title (Classic) |
| `tip` | overlay | advice in pairs ("jacket for jacket") | `kicker` (TIP), `title`, `cols: [left, right]`, `rows: [{from, to, label, at}]` (icons) |
| `flow` | takeover | "send it and two seconds later it's in the editor" | `left: {media, chip: {text, at, icon}}`, `right: {media, at}`, `timer: {text, at}`, `pill: {text, at, icon}` |
| `payoff` | takeover | the result in money ("88 credits made $200") | `media`, `tags: []`, `coins: {text, label, at}`, `from`, `to`, `prefix`, `countAt`, `countDur` (1.2), `label`, `pill` |
| `hub` | takeover | a feature list, "everything in one place" | `kicker`, `title` (`*gold*`, `\|` breaks), `hub` (centre label), `icon`, `items: [{icon, label, at}]` (3: left, right, below), `merge: {text, at}` (they fly into the hub, it lights, the pill lands). Classic: `"exit": "gold"` |
| `checks` | overlay | details he points at in a result ("the shadow... the sign...") | `media` (the clip, framed in gold), `kicker`, `title`, `items: [{text, at}]` (ticked on their words, ≤ 5), `stamp: {text, at}` (his verdict) |
| `prompt` | overlay | he reads a prompt or formula out | `kicker` ("Directions"), `icon`, `words: [{text, at, chip}]` (each types in on its word; `chip: true` = a gold token), `notes: [{token, text, at}]` under the bar |
| `vault` | takeover | a saved collection, library or roster | `kicker`, `title`, `items: [{icon, label, at}]` (≤ 4 tiles drop into the vault), `lock: {text, at}`. Classic: `"exit": "gold"` |
| `stairs` | takeover | a mid-video workflow in steps | `kicker`, `title`, `steps: [{icon, label, sub}]` (≤ 4, climbing a gold stair line), `each` (0.62 s). Never as the ending (owner: "a bit too much") |
| `endslate` | pin | after the last complete line | `kicker` (the topic), `title` ("Thanks for watching"); runs to the end: dim, gold line, title, glint, fade to black. Anchor `"<last words>.>+0.3"` |

Media fields take a path (`"assets/media/clip.mp4"`) or `{ "src", "mediaStart" }`. Images (png/jpg/webp)
work everywhere; videos play from the beat's start. Takeovers and overlays of the same tier must not
overlap; back-to-back takeovers merge (no caption or bubble flash between them).

Icons: sparkle, cart, shield, code, robot, play, search, list, check, x, clock, phone, dollar, chart,
globe, bolt, user, mic, image, film, layers, rocket, trophy, shirt, jacket, hoodie, send, lock, star,
wave, arrow (original line glyphs in `build-ryan.mjs`; add more there).

Each takeover and overlay format is used once per video; `callout` and `section` pins may repeat
(`qa-ryan.mjs` checks it). See [classic-recipe.md](classic-recipe.md) for which line fires which format.

## Output

- `index.html`: one root composition, one paused GSAP timeline (`window.__timelines.main`).
- `assets/audio/mix.wav`: voice (high-pass, gentle compression) + effects (ducked under the voice) +
  optional bed, loudness-normalised.
- `work/audio/sfx.wav`: the effects stem alone. `work/cues.json`: beats, every part time with the words
  spoken there, and every placed sound.
- `assets/ryan/*.jpg`: blurred stills for hook backgrounds and chapter walls (made once with ffmpeg).
