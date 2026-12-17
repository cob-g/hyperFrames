# Plan format (`px-plan.json`)

> **proptix-editing-v5:** run `scripts/build-proptix-v5.mjs`. It supplies the v5 values of `fps`, `theme`,
> `motion`, `layout`, `palette`, `sfx`, `captions.style` / `maxChars` and `cover.hold` / `live` / `captions`, so a
> plan leaves them out (any value set here overrides the default). `cover.still` is required (or `"cover": false`).
> Extra beat: `rings` (the v5 opener): `items` `[{ "title", "desc", "icon", "at" }]`, area `[0, 30, 1680, 340]`,
> one per chapter. See [v5-spec.md](v5-spec.md) and `templates/px-plan.v5.example.json`.

Every beat type is shown in [../templates/px-plan.example.json](../templates/px-plan.example.json) (the standard demo lesson); the v5 lesson itself is [../templates/px-plan.v5.example.json](../templates/px-plan.v5.example.json). Keys
that start with `_` are ignored (use them for the script or notes).

## Anchors

Every `at`-style field takes an **exact phrase** from the transcript (case and punctuation do not
matter; "90-day" matches "90 day") or a number of seconds. Each phrase is searched from the start of
its chapter, so anchors only need to be unique within a chapter; add `#2` for a second occurrence
("your goal#2"). A missing phrase stops the build and says where it was found instead. Anchor an
element to the **first words of the phrase that names it**, not to the noun at the end. The builder
leads by 0.1 s.

## Top level

| Field | Meaning |
| --- | --- |
| `title` | page and DESIGN.md title |
| `brand` | `{ "name": "PROPTIX", "series": "OPERATOR LAUNCH" }` for the breadcrumb and app frames |
| `fps` | 30 (default) |
| `voice` | `{ "src", "transcript", "offset" }`: the voice file, word timestamps (`[{text|word,start,end}]`, `{words:[]}` or `{segments:[{words}]}`), an optional delay in seconds |
| `music` | optional `{ "src", "gainDb": -19, "fadeOut": 4 }` (a looped licensed bed) or `{ "generate": true, "bpm": 92, "gainDb": -14 }` (an original bed from px-bed.mjs, arranged to the chapters). Either way the bed is ducked ~3.5 dB under speech and the mix is normalised to -16 LUFS |
| `music` omitted | no bed at all: voice and effects only (the v3 Essential revision) |
| `sfx` | optional `{ "level": 0, "mute": ["glide"], "enabled": true, "gain": { "hit": -10, "pop": -4 } }`: UI sound effects cued from every picture event (on by default). `gain` offsets single kinds in dB; the v3 revision used `hit -10, resolve -8, complete -8, land -7, check -6, wipe -4, pop -4`, which keeps every effect at least 13 dB under the voice; see [sound.md](sound.md) |
| `motion` | optional `"simple"`: plain fades and short rises. No blur on enters, exits, dims or the modal, no overshoot on pops, and headlines rise as one line instead of word by word |
| `layout` | optional `"airy"`: more room. The head sits 30 px lower, the stage starts at 370 px and is 530 px tall (area presets shrink to match; `bottom` is `[0, 434, 1680, 96]`), list rows are 84 px on a 122 px pitch, card gaps are 40 px. Re-fit numeric `area` rects to the 530 px stage |
| `palette` | optional `{ "bg": "#001D43", "secondary": "#003877", "primary": "#008AFA", "accent": "#00B0F3", "heading": "#F8FCFF", "desc": "#B8D0E8" }`: the client's opening colours. The hook (hero) panel, breadcrumb, title accent, pillars, chips and outcome card use them (dark glass rows with filled round checks), and every navy surface uses `bg` |
| `theme` | optional `"tutorial"`: the same editing dressed as a professional course for an adult (30+) audience. A thin progress line on the top edge, the brand with `brand.label` at the left and a "Step n of N · kicker" pill at the right (steps = light chapters); a step-number badge replaces the kicker beside each lesson headline; Outfit headlines with a soft highlight under accent words; left-aligned white lower-third captions; flat bordered cards with round icons; selected-row focus (left bar + light fill) and gentler dimming (0.55); callouts become "Key takeaway" boxes (`label` to rename); no text under 22 px. Hero: `image` sits in a laptop, centred first, then beside the title at `wipeAt` (`imageNote` prints under it). Outro: a "Lesson summary" label over the checks and `upNext` `{ at, lesson, title, line, cta }` replaces the illustration; the end card drops it too |
| `cover` | optional, tutorial theme: `{ "hold": 5, "label", "title" (`*accent*`), "desc", "image", "features": [{ "icon", "title", "line" }] }`: a thumbnail-style still that holds `hold` seconds with nothing moving, then dissolves (0.45 s) into the hero. Everything else, the voice included, starts `hold` seconds later (numeric plan times are shifted too). With `"live": true` there is no lead-in: the voice and captions play over the still from 0 s, nothing moves for `hold` seconds, then the still comes alive (`card` `{ kicker, at, x, y, w, items: [{ text, icon, at }] }` builds on the spoken words while the feature row dims) and clears into the first chapter. Use a live cover instead of a hero chapter. A client-made still: `"still": "assets/images/cover.png"` (1920x1080) replaces the drawn cover (label, title, desc, image, features, card are ignored); with `live`, `"at"` is the phrase where it comes alive, `"glow": [x, y, w, h]` rings a panel of the picture, and `"marks": [{ "label", "at", "box": [x, y, w, h], "text": [x, y, w, h], "ring": [cx, cy, r] }]` light rows of the picture on their words (`box` the selected-row highlight, `text` a patch in the panel colour that covers the row's placeholder bars and shows `label`, `ring` a one-off pulse on its check). `"capTop": 812` moves the captions spoken over the cover to that y (72 px pill) so they sit in a free band of the picture. A plain still (`still` + `live`, no `card`, no `marks`) holds untouched until the first chapter's `at` phrase, then dissolves (0.4 s, from 0.45 s before the phrase) into that chapter, whose kicker waits for the dissolve; `"captions": false` hides the captions spoken over the still, so they start with the first chapter |
| `brand.logo` | optional, tutorial theme: a mark image shown top left through the film beside `brand.display` (for example `proptix.ai`) as live text that turns light on navy pages and ink on the light page; the hero and outro crumbs then show only `brand.series` |
| `captions.style` | `"pill"` (tutorial theme): the centred caption pill, dark with a faint light edge so it reads on light and navy pages, instead of the lower third. `"navy"`: the original centred navy pill (#1A334D, white Inter 600, sky-blue keywords) in any theme |
| `captions` | `{ "maxChars": 42, "keywords": ["Orbit", "Deal Clinic"], "script": ["assets/audio/vo/c01.txt", …], "fixes": { "orbit": "Orbit" } }`: keywords turn sky blue (multi-word allowed). With `script`, captions and anchors use the script's words, and the transcript only supplies timing (number words match digits). `fixes` replace single transcript words when there is no script. `"numberGlue": true` (opt-in, off in v5) keeps a number with the word after it when a caption breaks for length ("the next / thirty days", not "the next thirty / days") |
| `chapters` | the list below, in spoken order |

## Chapters

All chapters take `at` (the first spoken words of the chapter; the first chapter defaults to 0).
Chapters count toward `NN / total` except `statement` and `endcard` (override with `"count"`).

| `type` | Fields |
| --- | --- |
| `lesson` (default) | `kicker`, `headline` (one `*accent*` allowed), `headlineAt`, `subtitle`, `subtitleAt`, `beats` |
| `statement` | a navy chapter without chrome: same fields as a lesson; use `list` (compact navy rows), `meter`, `callout` |
| `hero` | `image` (optional; without it a navy page with a glow), `wipeAt`, `title`, `titleAt`, `subtitle` (string, or `[{ "text", "at" }]` revealed phrase by phrase), `pillars` `[{ "icon", "label", "at" }]`, `meta`, `imageChips` `[{ "text", "icon", "hue", "x", "y", "at" }]` (chips that enter before the wipe leave with it), `imageCard` `{ "kicker", "items": [{ "text", "icon", "hue", "at" }], "at", "x", "y", "w" }` |
| `outro` | `title` `["line 1", "line 2 (sky)"]`, `titleAt`, `illustration` `{ "labels": [3], "at" }`, `checklist` `[{ "text", "at", "tickAt" }]`, `action` `{ "kicker", "title", "line", "tag": { "text" }, "at" }` (replaces the checklist), `next` `{ "text", "at" }`, `closing` `{ "at", "lines": [l1, l2], "lines2At" }` |
| `endcard` | `wordmark`, `sub`, `next`, `hold` (seconds, default 7), `after` (seconds after the last word, default 2.2) or `at` |
| any | `enter: "dissolve"` makes a navy chapter dissolve in instead of cutting |

Leave **about 2 s of narration silence between chapters**, plus 1-1.5 s more after a payoff. The
builder warns below 1.2 s. The finished stage holds through the pause and clears 1.15 s before the
next chapter's first word.

### Recipes

- **Hook:** a `hero` with `imageCard: { "kicker": "By the end of this lesson", "items": [{ "text": "Goal
  confirmed", "icon": "check", "hue": "green", "at": "your goal" }, …] }`.
- **Payoff callout:** `{ "type": "callout", "at": "<the chapter's last phrase>", "text": "Your *goal* … " }`.
  Give the main beat an `area` that stops above y 460, so the callout band (y 474-570) is free.
- **Quick check:** add ~3 s of silence. In it, place a `card` (`kicker: "Quick check: which route?"`,
  `title: "“question”"`, `foot: { "text": "answer", "hue": "green", "icon": "check", "at": <s> }`), plus a
  focus step on the answer (`{ "index": n, "at": <s> }`; numeric seconds are fine).

## Beats

Every beat takes `area`, `clear` and, unless noted, `at`.
- `area` is a name or `[x, y, w, h]` in stage pixels (the stage is 1680 x 570 at x 120, y 330):
  `full`, `left` (1040 wide), `right` (550 at x 1130), `wide` (1180), `side` (430 at x 1250), `center`
  (1200 at x 240), `top` (h 330), `bottom` (a 96 px band at y 474), `left-top`, `right-top`.
- `clear: true` (or a phrase) blurs out every beat still on the stage 0.55 s before this one starts.
  The builder warns when two live beats overlap; fix that with `clear` or a different `area`.
- A beat's start is its `at`, or its first item's `at`.

| `type` | Fields |
| --- | --- |
| `list` | `items` `[{ "title", "desc", "icon", "hue", "tag": {text,hue}, "tagTo": {text,hue,at}, "at" }]`, `style` (`"layers"` for full-width rows with a right tag), `active` `{ "index", "label", "at" }`, `focus` `[{ "index", "at" }]`, `dim`, `release` |
| `nodes` | `style` `"tiles"` or `"timeline"`; `items` `[{ "icon", "hue", "label", "desc", "at", "detail": { "kicker", "title", "lines", "tags", "at" } }]`; `focus` (cumulative: visited items stay lit); `complete` (phrase, or `{ "at" }`: timeline checks pop and it turns green; tiles all light); `detailTop` |
| `cards` | `items` `[{ "kicker", "title", "desc", "quote", "icon", "hue", "at" }]`, `cols`, `cardHeight`, `focus`, `cursor: false` to walk without a cursor, `dim`, `release` |
| `chips` | `items` `[{ "text", "icon", "hue", "at" }]`, `layout` `"stack"`, `"row"` or `"scatter"` + `alignAt`, `align` `"start"` or `"end"` |
| `strike` | `label`, `at`, `strikeAt` (the key word), `leaveAt` (ghosts drift away), `ghost: "none"` for a bare label, `ghosts` (count) |
| `card` | `kicker`, `kickerBlue`, `title`, `icon`, `hue`, `solidIcon`, `lines`, `kv` `[[key, value]]`, `tags`, `strike` (phrase or `{ "at" }`: strikes the title), `outlineAt`, `outlineHue: "green"`, `foot` `{ "text", "hue", "icon", "at" }`, `navy: true`, `fill: true`, `blurIn: false` |
| `callout` | `text` (with `*keywords*`), `icon`, `at`, `aside` `{ "text", "at", "strikeAt" }` (a small struck note on the right). Default area `bottom` |
| `checklist` | `title`, `icon`, `hue`, `at`, `items` `[{ "text", "at", "from": "left" }]`, `highlight` `{ "index", "at" }` |
| `modal` | `theme` `"navy"` or `"white"`, `kicker`, `title` (with `*accent*`), `bars` `[{ "hue", "value" }]` (racing bars), `chips` `[{ "text", "at" }]`, `line` `{ "text", "at" }`, `no` `{ "text", "at" }` (rose "× …"), `at`, `closeAt`. Dims and blurs the live beats; default area `[340, 40, 1000, 490]` |
| `bars` | `charts` `[{ "title", "hue", "values" (0-1), "labels", "at", "trend": { "at", "tag": { "text" } } }]` |
| `hub` | `label`, `at`, `sats` `[{ "text", "angle" (0 = top, clockwise), "at" }]`, `collapseAt`, `size`, `ring`, `satRadius` |
| `meter` | `rows` `[{ "label", "at", "strikeAt", "segments": [{ "text", "hue", "width" (0-1), "at" }] }]` (for navy statement chapters) |
| `app` | `nav` `[{ "text", "icon" }]`, `views` `[{ "title", "icon", "badge", "cards": [{ "kicker", "value", "icon", "hue" }] }` or `{ "rows": [[key, value]] }]`, `startView`, `crumb`, `honesty`, `at`, `steps` `[{ "nav", "at" }, { "row", "tag": {text,hue,icon}, "at" }, { "zoom": row, "scale", "at" }, { "unzoom": true, "at" }]` |
| `html` | `html` (your markup, positioned inside the area; `{{icon:name}}` becomes a kit icon), `steps` `[{ "sel", "do": "in" or "out" or "dim" or "lit" or "draw", "at", "to", "d" }]`; give the markup the `px-pre` class where it should start hidden |

Hues: `blue`, `green`, `amber`, `violet`, `rose`. Icons are listed in
[design-system.md](design-system.md#icons).

## What the builder prints

- A chapter table: number, id, type, start and end in seconds, and the head.
- The picture events and the average gap between them (the reference changes something every
  3.8 s), plus the longest hold.
- Warnings:
  - short chapter pauses;
  - overlapping beats;
  - anchors closer together than a move can finish;
  - elements on screen for under 1.2 s;
  - chapters over 75 s;
  - holds over 9 s;
  - unknown icons;
  - an app left pushed in.
