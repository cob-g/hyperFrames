# Rhythm: hits, the plan, and timing

## Map the hits

```bash
node scripts/hit-map.mjs assets/audio/track.wav --out assets/hits.json
```

```text
track.wav: 14.613s, 17 hits, 17 ticks
[|..'''.'.''''.|..|.|.  |...'|..|..|..|...''|.|..|...|..''|..|.|...|..''']  | hit  ' tick  (blank) silence
hits:  0.06 2.96 3.51 4.05 4.79 5.87 6.42 6.96 7.69 8.78 9.33 9.87 10.60 11.69 12.23 12.78 13.51
silence: 4.435-4.76
quiet build: 0.569-2.786 (-24.1 dB)
phrase: every 2.91s from 0.056s, hit offsets [0, 0.54, 1.085, 1.814]
```

- **hit**: a loud accent (peak within 9 dB of the loudest moment, rise of 6 dB or
  more). The picture changes state here.
- **tick**: an audible smaller accent (count-ins, rolls). It drives small moves,
  such as one slat per tick.
- **texture** (`--all` only): a spectral change without a level rise. Ignore it
  unless the track has no drums.
- **silence**: below -50 dB RMS for at least 60 ms. **quiet build**: a long, low
  section before the drop.
- **phrase**: the repeating hit pattern, found by autocorrelation. Plan the moves
  per phrase.

Options: `--fps`, `--min-gap 0.1`, `--sensitivity 1` (raise it to catch more
accents), `--all`, `--json`. This is signal analysis; listen to the track before
trusting a missing or extra hit.

## The one-frame lead

In the reference, 16 of 17 picture changes land one frame before the rounded hit
frame. A cut slightly ahead of the beat reads as exactly on it. Compute each
state's time as:

```text
frame = round(hit * fps) - 1
at    = floor(frame / fps * 1000) / 1000     // truncate, never round up
```

Truncating keeps `at` just below the frame's timestamp, so the state is visible
on that frame and never a frame late. To print every lead time:

```bash
node -e "const m=require('./assets/hits.json');for(const h of m.hits){const f=Math.round(h.t*30)-1;console.log(h.kind.padEnd(5),h.t,Math.floor(f/30*1000)/1000)}"
```

## The plan file

`hype-plan.js` assigns one object literal in strict JSON, so the validator can
parse it:

```js
window.HYPE_PLAN = {
  "fps": 30, "duration": 14.6, "audio": "assets/audio/track.wav", "hits": "assets/hits.json",
  "loop": { "shot": "garage", "maxTail": 0.4 }, "minStateFrames": 3,
  "states": [
    { "id": "impact", "at": 0.033, "on": "hit",  "shot": "garage",  "move": "punch" },
    { "id": "slat-1", "at": 0.766, "on": "tick", "shot": "slatfill", "move": "slats" },
    { "id": "silence","at": 4.433, "on": "free", "shot": "helmet-c", "move": "mosaic + dots" }
  ]
};
```

The composition loads it with `<script src="hype-plan.js">` and reads every time
through `T(id)`. Video `data-start` values are static HTML, so the validator
cross-checks them against the plan.

`node scripts/validate-hit-sync.mjs video-projects/<slug>` checks that:

- each `on: "hit"` state is within ±1 frame of a hit, and each `on: "tick"` state is within ±1 frame of a hit or tick;
- no hit is left without a state (warning);
- no two states are closer than `minStateFrames` (warning);
- the loop opens and closes on `loop.shot`;
- every `<video data-start>` matches a state. Mark deliberate exceptions with `data-hm-free`.

## Section patterns

From the reference (phrase 2.91 s, about 0.55 s per state):

| Section | Sound | Picture |
| --- | --- | --- |
| Cold open | One impact | Subject in shadow, slow push; punch on the impact |
| Count-in | Ticks every 0.17-0.37 s | One slat per tick over the subject; on the last ticks, break into glitch blocks that leak the drop shot |
| Drop | First phrase hit | First clean hero frame; flash and punch |
| Matched run | Next hits | Same anchor; new location, then a new subject; strips or a burst behind a cutout |
| Inhale | Digital silence | Motion stops; mosaic blocks and small accents (two dots) |
| Slam | Loudest hit | Largest window (cross) behind the cutout; shake and flash; decay to negative |
| Mid phrases | Hits | Object wipe, micro-mask, body-as-window, second rider |
| Roll and hold | Rising ticks, then a hit | Pills rise on the roll, finish on the hit; clean hold of 0.4-0.6 s |
| Mirror world | Hits | Thin strip, then kaleidoscope with negative twins, then the real subject drops in |
| Speed | Ticks, then a hit | Slashes reveal the subject's own world; short hold |
| Collage | Hits | Tilted card with a frozen negative cutout; torn window behind a profile; world swap (neon) behind the same cutout |
| Loop | Final roll | Blinds close onto the opening frame |

## Density and duration

- States at least 3 frames apart; most 0.5-0.75 s apart at 80-90 BPM.
- Moves run 0.12-0.28 s and finish before the next hit.
- Under about 70 BPM, use two moves per beat; over about 120 BPM, change state
  every other hit and let ticks drive the small moves.
- When the result feels slow, use the 16th grid below rather than shortening moves.

## Fast pacing: the 16th grid

One state per hit reads as slow when the hits sit 0.5-0.7 s apart. For a faster
edit, cut on the drum pattern between the hits as well:

```bash
node scripts/grid-accents.mjs assets/audio/track.wav --hits assets/hits.json --out assets/hits-dense.json --table
node scripts/validate-hit-sync.mjs video-projects/<slug> --hits assets/hits-dense.json
```

The grid slot is the phrase period divided by 32 (a 16th note when the phrase is
two bars). Each slot gets a kick, snare, and hat score from 0 to 9, and slots
scoring 5 or more become ticks. In the reference track (165 BPM, slot 0.091 s),
the kicks fall on slots 0, 6, 12, and 20 of each phrase, the claps on 4, 16, and
24, and the build is a run of 16th hats. The grid assumes programmed drums at a
steady tempo, so read the `--table` against the music.

The fast demo ([templates/example-fast/](../templates/example-fast/)) has 80
states in 14.6 s (5.5 per second against v1's 2.2). Its first version measured
3.9 picture changes per second, against 2.3 for the reference, but its opening
cut between unrelated shots and read as noise. The current version (v3) keeps the
80 states, opens on one rider in one shot, and measures 3.8 changes per second
(3.0 in the first 5 s).

| Section | Grid | Picture |
| --- | --- | --- |
| Count-in | 8ths | A slow glide around one subject; one slat per 8th, each the same shot in another look |
| End of the build | 16ths | Glitch blocks jump every 16th; one 2-frame negative strobe |
| Pre-drop | Quiet | Letterbox bars squeeze to a centred slit (120 px or more) on the subject's eyes; slow push in |
| Drop phrase | Kicks and claps | The same subject in slow motion, one unbroken shot; accents on the claps and hats (2-frame negative, eye strips, echo trails, RGB), then a cut to his helmet |
| Into the silence | 16ths | Zoom-step dive into the visor |
| Silence | None | A drained freeze of the last frame, creeping closer, with two small accents |
| Slam | Loudest hit | Break the frame to full 9:16, then stacked bands on the next 8ths |
| Snare roll | Roll hits | Zoom steps with a negative frame; the hit resets the zoom into a slow-motion pan |
| Hat run before a phrase | 16ths | Zoom-step stutter toward the subject, alternating looks |

- Speed reads only against stillness. Keep one inhale and one or two clean
  holds of 0.35-0.7 s; slow-motion glides make the best holds.
- Fast cuts read only when the viewer knows the subject. Before the first drop,
  stay on one subject and change looks, not shots.
- Mark deliberate off-accent steps (dives, stutters, silence accents) `"on": "free"`
  and set `"minStateFrames": 2`.
- Strobe frames (negative, crimson, RGB split, invert) last 2 frames and sit on
  accents. Alternating looks faster than three flashes per second exceeds common
  photosensitivity guidance (WCAG 2.3.1), so review the strobes before publishing.
- Write the plan from slots and accents (`plan-src.mjs`), not typed times, and
  generate `index.html` from it (`build.mjs`). With 80 or more layers, typed
  starts and durations drift.

Measure the pace of a draft against its reference as the share of frames whose
mean luma difference from the previous frame exceeds 8/255:

```bash
node -e "const r=require('child_process').spawnSync('ffmpeg',['-v','error','-i',process.argv[1],'-vf','scale=135:240,format=gray','-f','rawvideo','-'],{maxBuffer:1<<30}).stdout,p=135*240,n=r.length/p;let e=0,l=-9;for(let i=1;i<n;i++){let s=0;for(let j=0;j<p;j++)s+=Math.abs(r[i*p+j]-r[(i-1)*p+j]);if(s/p>8){if(i-l>1)e++;l=i}}console.log((e/(n/30)).toFixed(2),'changes/s')" draft.mp4
```

## The loop

Make the last state the opening shot. Conform a frozen first frame
(`"freeze": true`) and reveal it with the closing move, so the final frame equals
frame 0. Check it:

```bash
ffmpeg -v error -i draft.mp4 -vf "select='eq(n\,0)+eq(n\,LAST)'" -fps_mode passthrough -f rawvideo -pix_fmt gray - | \
  python3 -c "import sys;b=sys.stdin.buffer.read();h=len(b)//2;print(sum(abs(x-y) for x,y in zip(b[:h],b[h:]))/h)"
```

Replace `LAST` with the final frame index. Aim for a mean absolute difference
below 2 out of 255.
