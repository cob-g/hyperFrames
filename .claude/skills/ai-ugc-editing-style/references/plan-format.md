# ugc-plan.json

All times are **frames** at `fps` (24). One beat = `beatFrames` (14). Segments play back-to-back in order.
See [../templates/midnight-v4.plan.json](../templates/midnight-v4.plan.json) for the approved example.

```jsonc
{
  "title": "Midnight Convenience Run",       // used in comments / EDL
  "slug": "MIDNIGHT_CONVENIENCE_RUN",        // render names: renders/<slug>_<version>.mp4 and _CLEAN_
  "version": "V4",
  "fps": 24, "beatFrames": 14, "width": 1080, "height": 1920,
  "accent": "#5a1626",                       // optional: tick colour = the hero garment's colour
  "captionTop": 250, "fitCheckTop": 930,     // optional layout nudges (px)
  "heartAt": [500, 930],                     // optional: big heart's left/top (px) on the freeze frame
  "clips": {
    "shot1": { "file": "assets/video/shot1_coffee_run.mp4", "role": "walk-out hook" },
    "shot3": { "file": "assets/video/shot3_look_back.mp4", "denoise": true,      // gated/pumping floor -> light FFT denoise + room-tone lift
               "ambienceGain": -7 }                                               // optional: override the auto match to -38 LUFS
  },
  "segments": [
    { "id": "A1", "clip": "shot1", "src": 12, "len": 56, "in": "open" },
    { "id": "A2", "clip": "shot1", "src": 100, "len": 28, "in": "flash" },      // THE DROP: must start on a bar (x56)
    { "id": "B1", "clip": "shot2", "src": 63, "len": 28, "in": "whip" },
    { "id": "B2", "clip": "shot2", "src": 101, "len": 28, "in": "punch" },
    { "id": "D",  "clip": "shot4", "src": 36, "len": 84, "in": "whip", "push": true },
    { "id": "C1", "clip": "shot3", "src": 59, "len": 56, "in": "vwhip" },
    { "id": "FZ", "clip": "shot3", "src": 115, "len": 14, "in": "flash", "freeze": true },
    { "id": "C2", "clip": "shot3", "src": 116, "len": 22, "in": "resume" }        // last frame = src 137 (the hero)
  ],
  "caption":  { "text": "pov: midnight coffee run ☕", "until": "D" },          // omit "until" to hold to the end
  "fitCheck": { "segment": "D", "title": "fit check", "items": ["burgundy bomber", "white tee", "light-wash denim", "iced coffee ☕"] },
  "likes":    { "segment": "FZ" },
  "prompt":   { "text": "rate the fit 1–10 👇", "from": "FZ" },
  "roomTone": { "clip": "shot1", "from": 0.1, "len": 1.3 }                     // seconds: a steady stretch with no steps
}
```

## `in` types

| in | Effect | Rule |
|---|---|---|
| `open` | 1.04→1 settle | first segment only |
| `flash` | flash block on the cut + punch (or the freeze photo when `freeze: true`) | ≤ 2 in total, ≥ 1 s apart; the non-freeze one on a bar |
| `whip` | horizontal zoom-whip, alternating direction | on a beat; location changes |
| `punch` | 1.07→1 jump cut | on a beat; same location |
| `vwhip` | vertical whip continuing a tilt-down | on a beat; once |
| `resume` | 1.05→1 after the freeze | must follow the freeze |
| `cut` | plain cut | rarely; the style prefers a meaning per cut |

`src` is the source frame shown at the segment's first frame. `len` is in frames. A freeze shows a still of
`src` (extracted by the builder); the segment after it should start at `src + 1` of the same clip.

## Choosing `src`

- Use the contact sheets (4 fps: tile i = frame 6i) to find each gesture. Then check the exact frames at
  full resolution.
- Start a segment where the gesture is already moving. End it before the gesture resolves, so the cut carries
  the energy.
- Skip each clip's first ~0.3–0.5 s (AI clips often settle or lose details, e.g. a missing straw) and its last
  frames.
- The **last frame** of the film is the hero frame the client would pause on. Make it the end of the last segment.
