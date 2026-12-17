# tut-plan.json format (v2)

All times in `timeline`, `recap.at` and `captions.onsets` are **voice times** (seconds into the narration
file). The builder adds `offset` (the cold-open length) for the video. Plate coordinates are pixels of the
cropped recording (`plateSize`), not the 2x upscaled plate files.
[../templates/tut-plan.example.json](../templates/tut-plan.example.json) is the complete STRIDE-tabs v2
lesson that every field below comes from. Fields not listed here work as in v1.

## Top level

| Field | Meaning |
| --- | --- |
| `title` | page `<title>` |
| `brand` | `{ "name", "logo" }`: `logo` = trimmed PNG for a light background (cold open, recap, and the top bar when on); without it `name` is set in Poppins |
| `voice` | narration file (default `assets/audio/vo.wav`), used whole |
| `transcript` | force-aligned word list (default `assets/transcript.json`) |
| `rects` | named element boxes (default `work/rects.json`): `{ "tabS": { "plate": "strategy", "r": [x0,y0,x1,y1] } }`; with `"snap"` set, `tut-snap.py` measures the exact edge and adds `"hug": true` + `"radius"`, and the ring is drawn on that edge. `"band": true` draws a soft selected-row tint with a left accent bar instead of an outline: use it for rows packed in a list or dropdown (an outline there runs into the scrollbar or the next row; owner, Favouriting) |
| `plates`, `plateDir`, `plateSize` | plate names (files `<plateDir>/<name>.png`), folder, crop size `{w,h}` |
| `header` | `false` = no top bar (v2.2 look); default `true` |
| `base` | `[x0, x1]` or `[x0, y0, x1]` plate px: crop the base framing to that width (empty side margins out, a little closer), anchored at the top. v2.2: `[140, 1780]` = 1.17x |
| `bar` | top bar height when `header` is on (default 96); the stage is 1920 x (1080 - bar) |
| `captionZone` | bottom px of the stage kept free of zoom subjects (default 190) |
| `maxZoom` | camera scale cap (default 1.6, gentle); base is the scale that makes the plate cover the stage (1.0 for a 1920 x 984 plate under the bar), or the `base` crop's scale (1.17 for [140, 1780] with no header) |
| `camera` | `{ "zoomDur": 1.2, "returnDur": 1.1, "ease": "sine.inOut", "returnEase": "sine.inOut", "hold": 2.4, "minBase": 0.9 }` (defaults); see [base-camera.md](base-camera.md) |
| `offset` | seconds of silent cold open before the voice (default 1.6) |
| `cold` | `{ "kicker", "question" }`: the viewer's question (HTML, `<em>` = brand blue, `<br>` allowed) |
| `steps` | `[{ "letter", "name" }]`: one per narrated step; drives step labels and the rail |
| `rail` | `false` to hide the step rail |
| `captions` | `maxChars` (88 = 2 lines), `keywords` (words in sky blue), `fixes` (word -> word), `contextFixes` ("prev word" -> word), `onsets` ({"aligned start": measured start}), `splitAt` ([voice times]: these words start a new caption, for clean phrase breaks) |
| `avoid` | `[{ "plate"?, "r", "why", "ignoreBase"? }]`: regions that must not be in a camera view; in v2 prefer a `fill` patch, because base shows everything |
| `recap` | `{ "at", "hold", "title", "lines": [3 strings, `<b>` allowed], "next" }`; optional `padLeft` / `padRight` / `fontSize` (presenter lessons: keep the right side free for the bubble) |
| `music` | `{ "bpm": 92, "gainDb": -15 }` generated bed (px-bed), `{ "src": "assets/audio/music.mp3", "gainDb": -19 }` licensed track, or `false` for no background music (voice + UI effects only) |
| `presenter` | a talking-head clip whose own audio is the voice (an AI avatar or a filmed host); see "Presenter" below |
| `sfx` | `{ "level": -1, "mute": ["glide"], "enabled": true }` |

## Timeline events

One object per event; several keys may share an object (same `t`). `"_"` is a free comment (put the
spoken phrase there: it documents why the event happens).

| Keys | Effect |
| --- | --- |
| `plate` | dissolve to that plate (0.28 s). Put it ~0.12 s after the `click` that causes it |
| `cam` | camera move. Value: a rect name, an inline `[x0,y0,x1,y1]`, or `"BASE"` (the whole app). Options: `pad` (24), `s` (fixed scale), `cx` / `cy` (centre override, plate px), `dur` (1.2 in / 1.1 back), `blur`, `stay` (no automatic return after this zoom), `hold` (seconds before the automatic return). The first `cam` (at `-offset`, `dur` 0) is the start framing, normally `"BASE"` |
| `ring` + `until` (+ `tone`) | outline the element from `t` to `until`. Tones: `blue` (default, "this"), `green` (done / earlier), `amber` (caution, coming later), `rose` (not) |
| `rings` + `stagger` + `until` (+ `railWalk`) | ring a list in sequence (all stay until `until`); `railWalk: true` lights the rail chip by chip, `"cumulative"` keeps them lit |
| `ringsAt` + `targets` + `until` (+ `railWalk`) | rings on measured times (spelled letters); each ring hands over to the next |
| `click` | click pulse on the element (only for clicks that exist in the recording) |
| `step` | step label n (0-based): badge letter, "Step n+1 of N", name; rail: earlier = done, this = lit |
| `head` | free label `{ "kicker", "title", "letter", "titleAt"? }` (intro, "The key idea") |
| `note` + `until` (+ `tone`, `icon`) | a pill to the right of the step label, outside the app. Icons: dot, q, pin, calc, warn, clock, no, link, check, click |
| `rail` | `"idle"`, `"on"`, `"done"`, `"lit"` for all chips, or an array of states |

## Presenter (avatar or host on camera)

When the narration comes from a talking-head video (an AI avatar such as the Tutorial 01 avatar, or a
filmed host), extract its audio as `assets/audio/vo.wav` and crop its picture to the person (pillarbox
off, silent, CRF 14) as `assets/video/<name>.mp4`. The clip plays as ONE continuous muted video from the
first word (data-start = `offset`), on the voice's clock, so the lips always match; the edit only cuts
between it and the app. Never trim, retime or speed the clip.

**Cut her silent head (owner, Favouriting):** avatar clips start with ~1 s of Sage waiting before her first
word, which shows on the intro card as a pause. Measure the first onset (`tut-onsets.py vo.wav --env 0 2`)
and cut BOTH the picture and the voice at the same frame-exact time (a multiple of 1/25 s), so the first word
lands ~0.2 s after the card fades in: `ffmpeg -i avatar-raw.mp4 -ss <CUT> ...` (output seeking, for both
`vo.wav` and `avatar.mp4`), then shift the transcript and every plan time by -CUT and note it in
`"_headTrim"`. Check a frame of the cut clip against the raw clip at CUT later (they must match). This is the
only trim allowed: the clip still plays as one continuous piece.

```json
"presenter": {
  "src": "assets/video/avatar.mp4", "size": [814, 1080], "card": [150, 70, 800], "duration": 64.08,
  "segments": [
    { "t": -0.25, "until": 7.85, "kicker": "Tutorial 01", "title": "Complete your <em>situation&nbsp;profile</em>",
      "sub": "before you research a suburb or property", "subAt": 0.6,
      "chips": [{ "t": 6.13, "text": "Not just an account form", "tone": "rose" }] },
    { "t": 32.15, "until": 37.75, "kicker": "The most important instruction", "title": "Answer <em>honestly</em>" }
  ],
  "pip": { "...": "see the talking bubble below" }
}
```

- `size`: the cropped clip's pixels; `card`: [left, top, height] of the portrait card (width follows the
  aspect); the side title sits to its right. `duration`: the clip length (the video must not outlive it).
- `segments` are voice times. A segment fades in (0.45 s, `fade`) over the app, with the card settling and
  the kicker, title (`<em>` = brand blue; use `&nbsp;` to keep a phrase together), `sub` (at `subAt`) and
  `chips` (on their words; tones blue / rose / green) arriving in order; a swish marks each cut.
  `"chipsRow": true` lays the chips out in a wrapping row, so a list ("archetype, time, capital, ...")
  can build in word by word on the card instead of ringing small body text in the app (owner's preference
  on Tutorial 05: no word-by-word rings on paragraph text; keep the presenter big with motion on the right).
- Where to cut to the presenter: the intro and the one instruction the lesson turns on (two segments). Show
  the app for everything the voice describes or names on screen. With `pip` there is no outro card: the
  bubble carries the closing line into the recap. Without `pip`, the last segment fades out (over `fade`)
  before the clip ends and before `recap.at`.
- Holds inside presenter segments are not "static frames" (the dry run ignores them).

**The talking bubble (`pip`): the standard for avatar lessons** (owner-approved on Tutorial 01, v4). Use two
presenter segments (the intro and the one key instruction); between and after them the card shrinks into a
round bubble that glides to the empty top-right corner, where she keeps talking (in sync) while the app
plays. The next segment grows it back into the card. After the last segment it stays a bubble; at the recap
it glides beside the recap lines and grows while she says the closing line, then holds her last frame to
the end of the video. Do not add an outro card.

```json
"pip": { "at": [1722, 12], "d": 160, "face": [397, 440, 460], "dur": 0.85, "glow": true,
         "tag": { "name": "Sage", "w": 96 },
         "end": 63.95, "recap": { "at": [1500, 300], "d": 290 },
         "holdLast": "assets/video/avatar-last.png" }
```

- `at` / `d`: the bubble's top-left and diameter on screen (default: top right, 160 px). Put it where the
  app is EMPTY. Top right is usually free once the account name is filled; do not sit it on the app's own
  logo (the owner noticed a re-set logo: `dock`, below, is a last resort).
- `face`: [centre x, centre y, size] of the circle in the clip's own pixels: draw it on a few frames first;
  include hair and a little shoulder. `dur`: the morph time (power3.inOut). A white rim + blue line rings it.
- `glow`: a blue halo that follows the voice level (10 steps a second), like a call's speaking light; it
  settles when she stops talking.
- `tag`: a name pill under the bubble. The owner wants the NAME ONLY ("Sage"); `role` exists but leave it
  out. `w`: the pill width (about 96 for a short name). The tag travels and grows with the bubble.
- `end`: voice time the last bubble window runs to (just after the last word). Required for the bubble to
  stay after the last segment.
- `recap`: where the bubble goes at `recap.at` ([x, y] top-left and diameter). Start the recap during the
  closing line (`recap.at` ~ the start of "In the next tutorial..."; the "Next" button then lands near the
  end of that line) and lay the recap out to leave the right side free: `"recap": { "padLeft": 160,
  "padRight": 470, "fontSize": 44, ... }`. The builder does not warn that the recap starts before the last
  word when `pip.recap` is set: that is intended.
- `holdLast`: a PNG of the clip's last frame (`ffmpeg -sseof -0.2 -i avatar.mp4 -update 1 -q:v 1
  avatar-last.png`), shown under the video, so when the clip ends the bubble holds on it instead of fading
  out; set `presenter.duration` to the clip's exact length. The owner: "make Sage remain on that last frame".
- `dock`: only if the bubble must sit on the app's own logo: cover that logo block (plate px, header colour)
  and set the brand logo beside the bubble (`logo` = [x, y, height] in plate px); it scrolls with the header.
- If the last presenter segment ends less than 1.6 s before `recap.at`, the card morphs straight into the
  recap bubble (no stop in the corner: two overlapping moves showed an empty ring, Tutorial 07).
- Tried and rejected by the owner: a "nod" (the bubble leaning toward each highlight). Do not add it.

## What the builder writes

`index.html` (kit CSS inlined, one paused GSAP timeline registered as `window.__timelines["main"]`),
`assets/gsap.min.js`, `assets/audio/mix.wav` (voice + bed + effects, ducked, -16 LUFS),
`work/audio/{sfx,bed}.wav` and `work/cues.json` (every camera, ring, click, caption and sound with its
video time; use it to pick snapshot times).

## Warnings (from `--dry` and every build)

- ring partly outside the camera view (the camera does not show the element it outlines);
- ring under the caption zone while zoomed;
- a settled camera shows an `avoid` region;
- picture holds longer than 5.5 s;
- captions that would wrap to 3 lines;
- recap starting before the last word ends;
- plate aspect different from the stage (base would crop).
