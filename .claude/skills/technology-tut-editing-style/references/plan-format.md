# tut-plan.json format

All times in `timeline`, `recap.at` and `captions.onsets` are **voice times** (seconds into the narration
file). The builder adds `offset` (the cold-open length) for the video. Plate coordinates are pixels of the
cropped recording (`plateSize`), not the 2x upscaled plate files.
[../templates/tut-plan.example.json](../templates/tut-plan.example.json) is the complete STRIDE-tabs
lesson that every field below comes from.

## Top level

| Field | Meaning |
| --- | --- |
| `title` | page `<title>` |
| `brand` | `{ "name", "series" }`: the chrome crumb ("Proptix · Platform tour") |
| `voice` | narration file (default `assets/audio/vo.wav`), used whole |
| `transcript` | force-aligned word list (default `assets/transcript.json`) |
| `rects` | named element boxes (default `work/rects.json`): `{ "tabS": { "plate": "strategy", "r": [x0,y0,x1,y1] } }` |
| `plates`, `plateDir`, `plateSize` | plate names (files `<plateDir>/<name>.png`), folder, crop size `{w,h}` |
| `frame` | `{ "x", "y", "w" }` of the app frame on the 1920x1080 canvas; height follows the plate aspect. Keep the bottom <= 920 for 2-line captions. Default x 290, y 218, w 1340 |
| `maxZoom` | camera scale cap (default 2.2); the low end is the wide shot (frame w / plate w) |
| `offset` | seconds of silent cold open before the voice (default 1.6) |
| `cold` | `{ "kicker", "question" }`: the viewer's question (HTML, `<em>` = brand blue, `<br>` allowed) |
| `steps` | `[{ "letter", "name" }]`: one per narrated step; drives step labels and the rail |
| `rail` | `false` to hide the step rail |
| `captions` | `maxChars` (88 = 2 lines), `keywords` (words in sky blue), `fixes` (word -> word), `contextFixes` ("prev word" -> word), `onsets` ({"aligned start": measured start}) |
| `avoid` | `[{ "plate"?, "r", "why", "ignoreWide"? }]`: regions that must not be in a settled camera view (loading text, redaction blur); the builder warns |
| `recap` | `{ "at", "hold", "title", "lines": [3 strings, `<b>` allowed], "next" }` |
| `music` | `{ "bpm": 92, "gainDb": -15 }` generated bed (px-bed), or `{ "src": "assets/audio/music.mp3", "gainDb": -19 }` licensed track |
| `sfx` | `{ "level": -1, "mute": ["glide"], "enabled": true }` |

## Timeline events

One object per event; several keys may share an object (same `t`). `"_"` is a free comment (put the
spoken phrase there: it documents why the event happens).

| Keys | Effect |
| --- | --- |
| `plate` | dissolve to that plate (0.28 s). Put it ~0.12 s after the `click` that causes it |
| `cam` | camera move. Value: a rect name, an inline `[x0,y0,x1,y1]`, or `"WIDE"`. Options: `pad` (24), `s` (fixed scale), `cx` / `cy` (centre override, plate px), `dur` (0.9), `blur` (motion-blur the move, for moving fast past something you must not show). The first `cam` (at `-offset`, `dur` 0) is the start framing |
| `ring` + `until` (+ `tone`) | outline the element from `t` to `until`. Tones: `blue` (default, "this"), `green` (done / earlier), `amber` (caution, coming later), `rose` (not) |
| `rings` + `stagger` + `until` (+ `railWalk`) | ring a list in sequence (all stay until `until`); `railWalk: true` lights the rail chip by chip, `"cumulative"` keeps them lit |
| `ringsAt` + `targets` + `until` (+ `railWalk`) | rings on measured times (spelled letters); each ring hands over to the next |
| `click` | click pulse on the element (only for clicks that exist in the recording) |
| `step` | step label n (0-based): badge letter, "Step n+1 of N", name; rail: earlier = done, this = lit |
| `head` | free label `{ "kicker", "title", "letter", "titleAt"? }` (intro, "The key idea") |
| `note` + `until` (+ `tone`, `icon`) | a pill to the right of the step label, outside the app. Icons: dot, q, pin, calc, warn, clock, no, link, check, click |
| `rail` | `"idle"`, `"on"`, `"done"`, `"lit"` for all chips, or an array of states |

## What the builder writes

`index.html` (kit CSS inlined, one paused GSAP timeline registered as `window.__timelines["main"]`),
`assets/gsap.min.js`, `assets/audio/mix.wav` (voice + bed + effects, ducked, -16 LUFS),
`work/audio/{sfx,bed}.wav` and `work/cues.json` (every camera, ring, click, caption and sound with its
video time; use it to pick snapshot times).

## Warnings (from `--dry` and every build)

- ring partly outside the camera view (the camera does not show the element it outlines);
- element under 28 px tall on screen (phone test);
- a settled camera shows an `avoid` region;
- picture holds longer than 5.5 s;
- captions that would wrap to 3 lines;
- recap starting before the last word ends;
- frame bottom below 920 px.
