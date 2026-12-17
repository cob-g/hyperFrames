# elevation-plan.json

`video-projects/<slug>/elevation-plan.json`. The builder turns it into `index.html`, `work/audio/sfx.wav`,
`assets/audio/mix.wav` and `work/cues.json`. Never hand-edit `index.html`.

## Times

Every time is seconds or a phrase from `assets/transcript.json` (the cut's retimed words): `"phrase"` (start of the
first match), `"phrase#2"` (second mention), `"phrase>"` (end of the phrase), `"phrase+0.2"` / `"-0.35"` (offset).
Words match without case or punctuation, as the transcript spells them (Whisper writes digits: "$2 ,000" is two
words, `"3 weeks ago"`). World anchors search from the start of the video, so pick phrases that are unique, or use `#n`.

## Top level

| Field | Notes |
| --- | --- |
| `screen` | `{ "src", "crop"?: [x, y, w, h] }` the cut screen recording; `crop` (16:9) cuts off burned-in captions or a baked bubble. Station 01's screen uses the same crop, so the swap into the app is exact |
| `cam` | `{ "src" }` the facecam. `bubble` as ryan-skills: `d`, `margin`, `shape`, `radius`, `face`, `ring: false` + `glow: "edge"` to keep a bubble already in the footage |
| `voice`, `transcript`, `duration` | the cut voice, the retimed words; `duration` = last word + the closing hold |
| `captions` | `{ maxWords: 5, maxChars: 30, keywords: [], fixes: { "Vidora": "Vidorra", "7.50": "7:50" } }`; numbers and keywords show gold |
| `music` | `false` (default; the owner rejected the bed). `{ "src", "gainDb" }` only for a track the owner supplies |
| `sfx` | `{ "level": 0, "mute": [] }` |
| `world` | the story acts, below |
| `beats` | app-phase graphics (they play while the real recording is on screen, between `enter` and `exit`) |

## world

Every act is optional; `enter` needs `promise`, `exit` needs `enter`, `iceberg` needs `promise`. Acts are listed in
story order and must be in time order.

```jsonc
"hook":   { "dotAt": 0.05, "name": "RYAN", "nameAt": "Ryan", "kicker": "AI UGC CREATOR",
            "date": { "text": "NOV 24", "at": "November", "more": " · 7:50 PM ET", "moreAt": "7" } },
"proof":  { "at": "Today,", "countAt": "done", "countDur": 1.8, "prefix": "$", "to": 500, "suffix": "", "decimals": 0,
            "label": { "text": "IN COMMISSION", "at": "commission" },
            "origin": { "label": "DAY 1", "chip": "BRAND NEW ACCOUNT", "at": "brand new account" } },
"goal":   { "at": "I'm a silver", "from": { "letter": "S", "label": "SILVER CREATOR", "at": "silver" },
            "plantAt": "creator on this account+0.2", "chip": { "text": "2 WEEKS IN", "icon": "clock", "at": "two weeks ago" },
            "to": { "letter": "G", "label": "GOLD" }, "reachAt": "$30 away", "gap": "$30 TO GO", "goalAt": "gold." },
"method": { "at": "All through AI", "cards": ["assets/media/clip1.mp4", "..."],            // 1-5 portrait clips or images
            "not": [ { "text": "SLIDESHOWS", "icon": "layers", "at": "slideshows,-0.35" }, { "text": "ORGANIC POSTING", "icon": "phone", "at": "organic posting-0.2" } ],
            "strikeAt": "posting.+0.15", "allAt": "It is all AI",
            "chip": { "text": "100% AI CONTENT", "icon": "sparkle", "at": "all AI content+0.35" },
            "ruler": { "from": "8s", "to": "15s", "at": "8 to 15" } },
"career": { "at": "So if you're new", "kicker": "ABOUT RYAN", "kickerAt": "a little bit about", "unit": 200, "payoffAt": "months ago.+0.42",
            "segments": [ { "label": "Amazon Robotics", "sub": "Senior software engineer", "years": 9, "yrs": "9 YRS",
                            "from": "senior", "to": "nine years+0.2", "labelAt": "Amazon Robotics", "yrsAt": "nine years",
                            "chip": { "text": "PRIME DAY", "icon": "star", "at": "Prime Day" } },
                          { "...": "...", "camAt": "And then I was-0.05", "camX": -1210, "camDur": 1.0 },
                          { "label": "AI content", "years": 0.55, "yrs": "6–7 MO", "gold": true, "from": "...", "to": "..." } ] },
"promise":{ "at": "this video,+0.3", "kicker": "IN THIS VIDEO", "title": "MY *AI UGC* WORKFLOW",      // *words* render gold
            "stations": [ { "n": "01", "label": "What I do", "icon": "play", "at": "what I do" }, "... 2-4 stations" ] },
"iceberg":{ "at": "It is a lot more", "tip": [ { "text": "MIRROR SELFIES", "icon": "phone", "at": "mirror-0.15" }, { "text": "SHOE VIDEOS", "icon": "film", "at": "shoe video-0.1" } ],
            "note": { "text": "✓  THOSE ARE GREAT", "at": "Those are great-0.05" },
            "diveAt": "But I think", "massAt": "there's a lot more-0.2", "driftAt": "And I wanna show" },
"enter":  { "lightAt": "So first,", "pushAt": "what you wanna do-0.1", "landAt": "to this application+0.05" },
"exit":   { "at": "I'll run you+0.5", "titleAt": "my workflow.", "home": false },   // intro-only edits: pull back and relight the title
// full edits: no exit - end on an "endslate" beat + fadeOut (the story "home" ending, exit.home: true, was rejected)
"windows":{ "chart": [750, -330, 2300] }   // optional: override a camera window [centre x, centre y, width] in world px
```

What each act draws, and when:
- `hook`: the gold head pulses in at `dotAt`; the name resolves letter by letter around `nameAt` (short, one word);
  the date chip appears at `date.at`, its second part at `moreAt`.
- `proof`: camera to the chart on `at`; from `countAt` the head climbs the growth curve for `countDur` seconds with
  the number riding on its tip (tick ladder, chime on landing); `label` under the number; `origin` marks Day 1.
- `goal`: camera to the track; the "from" coin at the head; the ghosted goal coin + dashed track planted at
  `plantAt` (plant it as soon as the tier is named); on `reachAt` the head runs the track and stops short; `gap`
  bracket; `goalAt` makes the goal coin glow once and return to a ghost (it stays open).
- `method`: cards rise under the track (fuel) at `at`; `not` items appear as dashed ghost cards, struck at `strikeAt`
  and dropped; `allAt` frames every card gold; `chip` under the cards; `ruler` under the middle card.
- `career`: camera pulls back to the world at `at`, a dashed baseline appears to the left (the empty past); a silver
  dot draws each segment from `from` to `to` (years x `unit` px, so it is to scale); labels on `labelAt`, the years
  bracket on `yrsAt`; `gold: true` turns the dot gold (the present); the last segment ends exactly at Day 1.
  The first segment's camera moves at `from - 0.75` (or `camAt`); later segments move only when they have `camAt`.
  `payoffAt` pulls back to the whole world (the long build vs the spike) - needs ~1.5 s of air before `promise.at`.
- `promise`: camera flies to the stations; they rise and settle; each label lights on its `at`. Station 01's screen
  plays the real recording behind a veil.
- `iceberg`: camera up to the waterline; the tip outline and its 1-2 chips; `note`; on `diveAt` the camera dives;
  the hidden mass is drawn around the stations at `massAt`; `driftAt` starts a slow push toward station 01.
- `enter`: station 01 lights at `lightAt` (veil lifts); the camera pushes from `pushAt` to `landAt` (1.5-2.5 s)
  until station 01's screen fills the frame, then the real recording takes over (invisible swap).
- `exit`: at `at` the world returns (same frame), the camera pulls back to the dive window (or the promise window);
  `titleAt` relights the title with station 01.

## beats (app phase)

The ryan-skills beat types work here (`callout`, `section`, `tip`, `flow`, `payoff`, `progress`, `counter`, ...), plus:

| type | fields |
| --- | --- |
| `ring` | `rect: [x0, y0, x1, y1]` in recording px (mapped through `screen.crop`), `pad`, `radius`, `pitch`, `label`? - a gold outline drawn around the real UI element on its word |
| `focus` | `rect`, `zoom` (1.1), `drift: true` - a slow push on part of the app |
| `converge` | `items: [{ text, icon, rect, at }]`, `merge: { text, at }`, `target: [x, y]` - chips beside UI items fly together into one pill |
| `checklist`, `stack` | as in the retention prototype: a ticked list card; "most people stop at" -> strike -> reveal |

List beats in time order (a beat's start is searched after the previous beat's start).


## Long walkthroughs (full-length edits)

- The world story covers the intro; `enter` pushes into the app and the walkthrough stays in the app to the end. No
  `world.exit`: the ending is an `endslate` beat after his last words (`{ "type": "endslate", "t": "last words>+0.3",
  "kicker": "My AI UGC workflow", "title": "Thanks for watching" }`) and `fadeOut: 0.9` (owner: "a simple ending,
  don't connect it to the story"). The story "home" ending still exists (`exit.home: true`) but the owner rejected it.
- In the app phase give each real highlight ONE designed beat and never reuse a format in the same video (owner):
  `converge` (features merge into one pill), `checklist` (details ticked beside the live clip), `prompt` (the app's
  prompt typed word by word: `words: [{text, at, chip?}]`, `notes: [{token, text, at}]`), `vault` (a kept collection:
  `items` (4), `lock: {text, at}`, `exit: "gold"`), `tip` (rule in pairs). Pins (`callout`, `section`) in between.
- Takeovers that return to the app: `exit: "gold"` (the scene softens as gold streaks cross).
- Footage with its own bubble that changes shape: detect the frames (lime ring in the crop's corners) and add
  `bubble.states: [{ at, radius }]`; the mask switches on that frame and the bubble sound plays (`sound: false` to mute).
- Long edits: `sfx: { level: -4 }`. The mix is true-peak limited (`truePeak`, default -2 dBTP) and re-measured to
  `loudness`.
- Cut with the same transcript the approved intro used (pacing), and map force-aligned word times through
  `work/cutmap.json` for the captions.
