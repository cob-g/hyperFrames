# ce-plan.json

Times are in seconds of the source (`in`, `out`) or are phrases from the transcript (`at`, `from`,
`to`, `until`). Phrases match word by word, ignoring case and punctuation, searching forward. The
builder rounds everything to whole frames.

```json
{
  "title": "Before you feel ready",
  "fps": 30,
  "clips": { "talk": "assets/footage/talk.mp4" },
  "transcripts": { "talk": "assets/footage/talk.json" },
  "brand": { "wordmark": "your.church" },
  "shots": [ ... ],
  "rule": { "from": "...", "to": "..." },
  "tags": [ ... ],
  "heroes": [ ... ],
  "bed": { "file": "assets/audio/bed.mp3", "from": 0 },
  "hit": "assets/audio/hit.mp3"
}
```

## Top level

| Field | Default | Meaning |
| --- | --- | --- |
| `title` | | Page title and `DESIGN.md` heading |
| `fps` | 30 | Film frame rate |
| `clips` | required | Name to file, inside the project |
| `transcripts` | | Clip name to word list in that clip's time, for sound that comes from the clips. Written by `npm run transcribe:local` |
| `voice`, `words` | | A separate voice file on the film's timeline and its word list in film time. Use these instead of `transcripts` when the clips have no usable sound |
| `brand.wordmark` | | The italic mark in the corner, on every frame. Keep it short: 8 to 12 characters |
| `brand.logo` | | The brand's own artwork (a transparent PNG in the project), used in place of the wordmark. `brand.logoBox` is `{ x, y, w }` in stage pixels |
| `palette` | `ink #16241c`, `cream #f2f1e5`, `gold #e4c37d` | Take `ink` from your own footage's darkest coloured clothing or wall. It must not be pure black |
| `css` | | Extra CSS for the page, after the kit (for example a different dim, or a rule without its white highlight on a light floor) |
| `glimpseInk` | `ink` | The tags' text colour over a full paper glimpse. Set it to a dark colour when the floor is light |

A light floor (the speaker in white): \`ink\` is the floor's off-white, \`cream\` becomes the dark type colour, and \`gold\` a
deeper gold that reads on white. Give the dim a white veil in \`css\` (a dark dim turns the floor grey under dark type),
take the white highlight out of the rule, set \`glimpseInk\`, and paint any masked source area in the new floor colour.
| `grade` | `high-key` | `high-key` holds whites under full, leans green, lifts shadows. `clean` does the same with no green lean, for warm wardrobes. `none` leaves the source alone |
| `exposure` | | Gamma, for example 1.25, when the room is too dark |
| `temperature` | | Kelvin for ffmpeg's `colortemperature`, for footage with a colour cast. Lower is warmer |
| `snap` | true | Move word times out of pauses found in the voice |
| `pages` | auto | Your own caption pages, see below |
| `lufs` | -14 | Mix target |
| `endHold` | 0 | Seconds of black after the last shot, when there is no `coda`, for a closing sound to ring into. The picture fades over the last nine frames of the shot |
| `zoomDur` | | The length in seconds of every zoom move, for quick zooms. See `zoom` under shots |
| `openHit` | true | A sub hit under the first word |
| `captions` | true | `false` builds no caption pages, for a film whose words another layer carries |
| `layers` | | Sub-compositions mounted over the room, see below |

## shots

A list in film order. Each one is a hard cut. When the sound comes from the clips, each shot brings
its sound and its words with it.

| Field | Default | Meaning |
| --- | --- | --- |
| `clip`, `in`, `out` | required | Which clip and which part, in seconds |
| `size` | 1 | Multiplier on the automatic scale. Measured range is 0.97 to 1.14. Change it at most cuts |
| `scale` | auto | Stage pixels per source pixel, replacing the automatic scale (which makes the head about a fifth of the frame) |
| `headTop` | 0.05 | Where the crown sits, as a fraction of the height |
| `seedX` | | Where the speaker is at the shot's start, as a fraction of the source's width. Use when other people are in the shot, so the matte follows the right person |
| `follow` | true | `false` locks the camera |
| `x`, `topAt` | | Starting camera centre and crown height, as fractions of the source. `topAt` also locks the height |
| `zoomFrom` | 1 | The picture's zoom on the shot's first frame. 1 or more |
| `zoom` | none | The shot's zoom moves, one after the other. See below |

### zoom

Only when the brief asks for zooms. A move grows the picture from the speaker's face; the floor, the
type, and the mark stay still. The builder never lets a shot go under 1, which would show its edge.

| Field | Meaning |
| --- | --- |
| `to` | The zoom this move ends on |
| `at`, `atEnd` | Starts on a phrase's first word, or the end of its last word. Default: where the last move ended |
| `lead` | Frames to start before that |
| `until`, `untilEnd`, `dur` | Ends on a phrase's first word, the end of its last word, or after this many seconds. Default: the end of the shot |
| `ease` | A GSAP ease. Default `ceZoom` with `zoomDur`, otherwise `sine.inOut` |

```json
{ "clip": "talk", "in": 932.7, "out": 937.32, "zoomFrom": 1.05, "zoom": [
  { "to": 1, "until": "the harvest is now" },
  { "to": 1.27, "at": "is now", "lead": 3, "dur": 0.9, "ease": "power2.inOut" }
] }
```

Set `zoomDur` at the top level for quick moves. `"zoomDur": 0.56` gives every move that length and the `ceZoom` curve,
copied from the Premiere smooth zoom the user chose (Adobe Video's short): a slow start, nearly all the distance in
the last third, and a short soft landing, measured at 1.00 to 1.46 in 14 frames at 25 fps. Between moves the picture
holds. Use `"lead": 14` so a move lands on its word, and look out for phrases that come twice in a shot: the search
finds the first.

On the first film the user rejected slow creeping zooms, then 34 quick moves as spam. What they kept: normal size is
1.0, and a zoom is one gesture on a line that matters, in on the impact word, then back to normal when the line
ends. That film has eight gestures in 78 s, up to 1.35x, and most shots have none. A gesture may run across a cut:
give the next shot that `zoomFrom` and bring it back there.

The tutorial also calls for motion blur. Render at 120 fps and average down to 30, which blurs only what moves within
a frame, and no frame spans a cut:

```sh
npx hyperframes render --quality high --fps 120 --output renders/<slug>-120fps.mp4
ffmpeg -i renders/<slug>-120fps.mp4 -vf "tmix=frames=4,select='eq(mod(n\,4)\,3)',setpts=N/30/TB" -r 30 -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -c:a copy renders/<slug>-final.mp4
```

## rule

`{ "from": phrase, "to": phrase }`. A gold rule that draws out under the captions while these words
are spoken and lifts the captions above it. It disappears at the next cut. Use once, on the hook.

## tags

| Field | Meaning |
| --- | --- |
| `label` | Short capitals |
| `num` | A chapter number in gold, such as `"01"`. Leave it out for a show name or a verse |
| `gold` | The label itself in gold. Use for scripture |
| `at` | Phrase, or `"start"` |
| `until` | Phrase, `"cut"`, `"hero"`, or `"end"` (the default) |

A tag within 8 frames of a cut moves onto the cut. A later tag replaces an earlier one. A hero clears
them all.

## heroes

| Field | Default | Meaning |
| --- | --- | --- |
| `from`, `to` | required | The spoken words the statement covers. `to` may be `"end"`. Captions stop for this span |
| `dim` | `cut` | `cut` dims in 11 frames; `slow` over 55 frames and to a lighter level, for a closer |
| `hit` | none | `mid` for a short quiet sub under the arrival; `end` for the long one; `open` is the loudest |
| `exit` | fade | `end` holds the statement into the final fade |
| `top` | 1040 | Centre of the first line, in stage pixels |
| `lines` | required | The stack, top to bottom |

Each line has a `kind`, and starts on `at` (a phrase), or `with: "prev"`. `lead` starts it that many
frames before the word.

| Kind | Fields | Look |
| --- | --- | --- |
| `kick` | `text`, `wide` | Tracked capitals, faded in. `wide` is for two or three words |
| `big` | `text` or `parts`, `size` | Black weight, up to 105 px, fitted to 84% of the width. Mark gold words `*LIKE THIS*` |
| `mid` | `text`, `size` | The line under `big`, up to 81 px |
| `read` | `text`, `byWord` | Italic serif. `byWord` shows each word as it is spoken |
| `rule` | | The gold rule, drawn from the left |

`parts` is for a line built from words as they are spoken, each at its final place from the start:

```json
{ "kind": "big", "size": 92, "parts": [
  { "text": "WITH", "at": "with" },
  { "text": "GOD", "at": "god", "gold": true, "hit": true, "scale": 1.2 }
] }
```

`hit: true` on a part puts the hero's sub hit on that word.

Example statement:

```json
{ "from": "you do not", "to": "obey", "dim": "cut", "hit": "mid", "lines": [
  { "kind": "kick", "text": "YOU DO *NOT* NEED AN ANSWER TO", "at": "you do not" },
  { "kind": "big", "text": "*EVERY SINGLE*", "at": "every single", "lead": 7 },
  { "kind": "mid", "text": "QUESTION", "with": "prev" },
  { "kind": "read", "text": "before you obey.", "at": "before you" },
  { "kind": "rule", "with": "prev" }
] }
```

## coda

`{ "at": phrase, "text": "NGAYON.", "hold": 1.8, "size": 150 }`. An optional last word: the picture fades
to black ending on that word, and it stands alone in gold, where the big line sat, on the long sub.
`hold` is how many seconds of black follow the last shot. Then nine frames to true black. Use it when
the last word of the film can answer the first line.

`coda.exit` is a number of frames: the word leaves that long after it arrives, instead of at the very end, so it can
go on a closing sound (`sfx` with `"at": "coda", "shift"` the same number) while that sound rings over black.

`coda.zoom: { "from": 1.5, "frames": 20, "drift": 0.93 }` brings the word at the viewer and lets it recede for the
rest of the hold.

`coda.reverb: { "decay": 8, "level": -9, "also": "sa buhay nyo", "alsoGain": -7, "bedSend": 12, "bedLead": 1.4, "fade": 0.8 }`
rings the last word on in one long, smooth hall. `level` sets the tail's loudest third of a second against the
voice, `also` sends the last word of another phrase in at `alsoGain`, and with `bed.stop` the last `bedLead`
seconds of the music go in `bedSend` dB up. `fall: { "semitones": 7, "lowpass": 1200 }` makes the tail go down: from
the last word on it slides lower in pitch, quickly at first, and darkens. See [sound-design.md](sound-design.md).

## glimpses

A visit to the [white-minimal-reel](../../../../.agents/skills/white-minimal-reel/SKILL.md) look, built by that skill's own builder. The voice
runs on over a paper still life with the spoken words set around it, then the film cuts back to the speaker.

With `"full": true` the scene fills the frame and sets all its own words: no floor, no captions, and the mark and tags
turn to ink on the paper. Without it the scene sits under the floor, and the caption stays on: use that for a very short
visit. Do not mix the two in one film. The first real film has five full scenes in 76 s, two of them whole shots.

```json
"glimpses": [
  { "id": "notlater", "full": true, "from": "the harvest is not", "onCut": true, "extend": 5,
    "object": { "src": "assets/objects/stopwatch.png", "x": 540, "y": 790, "w": 540, "rotate": -7, "motion": "settle" },
    "words": [
      { "text": "The harvest is", "match": "the harvest is", "role": "small", "y": 270, "size": 76, "sfx": "pop" },
      { "text": "NOT LATER", "match": "not later", "role": "hero", "layer": "back", "y": 440, "size": 230, "width": 1200, "sfx": "hit" }
    ] }
],
"glimpseTokens": { "base": "#efe9df", "gold-top": "#c39a55", "gold-bottom": "#4a1f26", "ink-bottom": "#260e16", "font-text": "\"CE Archivo\", sans-serif" },
"glimpseStyle": { "vignette": 0.28, "grain": 0.1 },
"glimpseCss": ".wm-bg-blinds{opacity:.2}.wm-bg-rough{opacity:.3}",
"glimpseSfx": {
  "in": { "file": "assets/audio/air-sweep-2637.mp3", "peak": 0.48, "from": 0.15, "len": 0.72, "level": -9 },
  "out": { "file": "assets/audio/swoosh-3115.mp3", "peak": 0.1, "len": 0.5, "level": -13 },
  "pop": { "file": "assets/audio/pop-3005.mp3", "peak": 0.02, "len": 0.18, "level": -14, "highpass": 120 },
  "hit": { "file": "assets/audio/bass-hit-2299.mp3", "peak": 0.08, "from": 0.03, "len": 0.5, "level": -9, "fadeOut": 0.2 }
}
```

| Field | Meaning |
| --- | --- |
| `from`, `lead` | Starts this many frames before a phrase's first word (default 4). Cut in during a pause, so the 140% settle ends as the words arrive |
| `onCut` | Starts on the cut before that word instead, and replaces the rest of the shot |
| `to`, `after` | Ends this many frames after a phrase's last word. Default: at the next cut, which is cleaner |
| `extend` | Frames past that end, so a last word that lands late stays up. Stop before the next caption appears |
| `enter`, `exit` | `"push"` chains two scenes with that skill's blur push; give the first `exit` and the second `enter` |
| `css` | Extra CSS for the scene. Fade an object's cut-off base into the paper with a mask on `#wm-<id>-obj .wm-obj-body`, and lower its `shadow.opacity`: a mask on the shadow clips it to a hard edge |
| `object`, `depth`, `words`, `stroke`, `blindAngle`, `camera` | As in that skill's scene format. Words must be in spoken order: the builder times each one from the voice, searching forward |
| word `sfx` | A name from `glimpseSfx`, played on the word's first frame |
| `glimpseSfx` | `in` plays on a cut into a scene, `push` on a blur push, `out` on the cut back. The rest are named for words. Fields are as in `sfx` |
| `glimpseTokens` | That skill's `--wm-*` values, without the prefix. Mix the film's ink into its gold and ink gradients, and lighten its paper towards the room's wall |

Leave these words out of `pages`. Keep type above y 1560, clear of the mark. A script word needs `["ink", "solid"]` to
read at this size, and must not sit on the object.

Set a hero word's `size` so it fits by itself (about 240 for seven letters of Anton, under the camera's 1.14x), with a
`width` too wide to shrink it. The fit can measure before the font loads, so a word that relies on it came out a different
size in the snapshot and in the render. Check type on a render, not only a snapshot.

## Outputs added for the other layers

- `ce/words.json`: the film's words after the checks against the voice. The caption layer is built from it.
- `ce/glimpse-scenes.json` (when there are glimpses): the scene windows for white-minimal-reel's motion audit.

## layers

`[{ "id": "church-text", "src": "compositions/church-text.html", "track": 20, "above": false }]`. Each one is
mounted for the whole film above the floor and the dim and under the final fade, or over the fade
with `above: true`. A missing `src` is only warned about, because a layer is often built from this
build's `ce/words.json`: the film's words after the checks against the voice, written on every
build.

To use [church-text-effect](../../church-text-effect/SKILL.md) box-flash captions instead of the gold
word, set `captions: false` and add its sub-composition here. The order is: build this film, build
the captions from `ce/words.json` with `--subcomp`, then build this film again. Leave the words
under the heroes uncaptioned in that plan, and end each caption's exit flash before a cut.

## pages

By default the builder pages the words: at most four words, a break at each sentence, a break at a
comma after three words or more, a break in a pause over 0.55 s, and a long last word on its own
page. To set them by hand, list strings in order, leaving out the words under heroes:

```json
"pages": ["Minsan po kasi kaka-perfect", "na ito ng mga", "skills natin, ng mga", "ginagawa natin."]
```

Each string uses up as many transcript words as it has, in order, and shows your spelling. So it is
also how to correct a word without touching the timing. The word counts must add up.

## bed and hit

`bed: { "file", "from", "gain", "close" }`. A slow track with no beat, set `gain` dB against the voice
(default -26). `close: { "from": phrase, "until": phrase, "lowpass": 650, "blend": 2.2, "after": 0, "stop": 0.2 }`
closes the music over from one phrase and stops it after another, so the last word lands in silence.
`stop: { "after": phrase, "shift": 0, "fade": 0.04 }` cuts it after a phrase instead, for `coda.reverb` to carry on.
`hit` is one file, used at every cue; see [sound-design.md](sound-design.md).

The designed bed (any of these makes the builder render `ce/audio/bed-designed.wav` from `file` and `from`):

| Field | Meaning |
| --- | --- |
| `highpass` | A low cut in Hz (100 on the approved reel), so the voice and the sub hits own the low end |
| `leanBack` | `true`: the bed slides behind a low-pass (`leanLowpass`, 850 Hz) while each statement with `dim: "cut"` holds, and comes back as the room returns |
| `drop` | `{ "from": phrase, "to": phrase, "return": 0.1 }` cuts the bed out from the cut nearest the first phrase to the cut nearest the second. **Off by default**: the user's films keep the music on |

`hitShape` (default `{ "start": 0.05, "fade": 0.85, "length": 0.92 }`, `false` to turn it off) gives every hit
an exponential decay, so a sustained sub (an 808 that holds and stops dead) lands as a short hit.

## sfx

Designed sounds, each placed on a frame. Every field but `file` and a cue is optional:

| Field | Meaning |
| --- | --- |
| `file` | The sound, inside the project |
| `at`, `atEnd` | Cue: `at` is a phrase's first word, `"start"`, `"coda"`, or a frame; `atEnd` is a phrase's last word's end |
| `shift` | Frames to move the cue |
| `from`, `len` | The part of the file to use, in seconds |
| `peak` | A time in the file that lands on the cue, usually its loudest moment |
| `reverse` | Play the part backwards, ending on the cue |
| `level` | dB of its loudest third of a second against the voice (default -6) |
| `highpass`, `lowpass`, `fadeIn`, `fadeOut` | Shaping |
| `decay` | `{ "start", "fade", "length" }`: an exponential fade from `start` over `fade` seconds, keeping `length` seconds. For a sustained sound such as the closing card's sub ring |
| `at` (caption cue) | `{ "caption": "hero", "word": "sino", "shift": 1 }` (a hero word's flight), `{ "caption": "card", "shift": 1 }` (the last card word's box), or `{ "caption": "word", "word": "...", "last": true }` (a caption word's box). Resolved from `church-text/cues.json` (`captionCues` to change the path); skipped with a warning on the build's first pass |
