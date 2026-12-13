# Style guide: the approved "Midnight V4" grammar

The client's words at each step: "make it more engaging", "make it more creative", "end it on this frame",
"I don't like the background music, make it like modern songs", then "I love this editing style". Every rule
below came from that loop. Keep them, or the result stops being this style.

## 1. Feel

- **A friend's iPhone, not an ad.** Footage stays ungraded unless `media-treatment --analyze` finds a real
  imbalance; the original needed none. No grain, LUTs, beauty filters or fake shake.
- **Creative simplicity.** The simplicity comes from few effect types, each with one meaning, all on one beat grid.
  The uniqueness comes from the effects being *motivated*: a camera flash at night, the camera's own tilt becoming
  the transition, a snapped "photo" of the look-back.
- **Engagement** comes from a new gesture every beat or two, plus native social stickers that invite a reaction.

## 2. Structure (the arc)

| Beat | What the viewer gets | Typical length |
|---|---|---|
| Hook | Walking out / into frame, full outfit on frame 1, caption up immediately | 1 bar (56 f) |
| Drop | Flash + punch to a close gesture (jacket adjust + smile) | 2 beats |
| Pose | Zoom-whip to a new location; jump cuts: sip → hair touch → smile | 3 × 2 beats |
| Details | Zoom-whip in; half-time music; the camera tilts down; fit-check pills tick in; slow push | 1.5 bars |
| Hero | **Vertical whip** continuing the tilt into the next shot (garment front → garment back match) | 1 bar |
| Photo | Flash freeze on the hero smile (1 beat), double-tap hearts, prompt appears | 1 beat |
| Out | Motion resumes and **ends on the hero frame** (no walk-off, no outro), so it loops | ~22 f |

Total 10-16 s (the original is 14.333 s, 344 frames).

## 3. The grid

- 24 fps. One beat = **14 frames** (102.857 BPM), one bar = 56 frames. Every cut, pill and effect is on it.
- The drop flash sits on a bar downbeat. Whips, punches and the vwhip sit on beats.
- Starts are floored to the microsecond, and media starts are frame/24 rounded to 6 dp (the builder does this).

## 4. Transition grammar (one meaning each; never mix them up)

| Move | Meaning | Spec | Uses |
|---|---|---|---|
| **Flash** (registry `editorial-flash-overlay`) | the drop / the photo | wash peaks ON the cut frame (host starts 0.58 s + 1 frame before), ~0.3 s recovery; outgoing scale 1→1.035 (0.12 s), incoming 1.1→1 (0.42 s, power3.out) | max 2, never within 1 s |
| **Zoom-whip** | new location | out: scale→1.16, x ∓70, blur 14 px over 4 f (power3.in); in: from 1.16 / ±70 / 14 px over 5 f (power3.out); directions alternate | location changes only |
| **Punch-in jump cut** | next gesture, same place | incoming 1.07→1 in 0.3 s (power3.out) | inside a location |
| **Vertical whip** | the tilt keeps going | out: y 0→−170, scale→1.16, blur 16 px, 4 f; in: y 170→0, 1.16→1, 16→0 px, 6 f | once, out of the tilt-down shot |
| **Push** | build into the exit | 1→1.06 from 2 beats into the details shot to 4 f before its end (sine.in) | details shot |
| **Freeze photo** | the moment | 1 beat still, scale 1→1.05 (sine.out); resume from the next source frame at 1.05→1 (0.5 s) | once, on the hero smile |
| **Open settle** | frame 1 already moves | 1.04→1 over 1.2 s | first shot |

## 5. Text and interactive layer (native-sticker voice)

- **Caption:** one lowercase "pov:" line plus an emoji (e.g. `pov: midnight coffee run ☕`). Figtree 500, 52 px,
  #F7F2EA with a layered soft shadow (no box), centred at y ≈ 250–315. Held from frame 0 like a TikTok text
  sticker. It **leaves inside the whip** into any shot whose subject passes through y 250–315 (a tilt-down or a
  close face).
- **Fit check** (details shot): "fit check" title, then 2–5 cream pills (#F7F2EA 95%, ink #1C1214, tick in the
  garment colour `accent`, Figtree 600 36 px), **one per beat**, each with a pop SFX. Right column ending at x 930,
  clear of the action rail (x > 940, y 700–1440); move them if a prop rides through. They leave with the vwhip.
- **Double-tap hearts:** one large and two small #FF2D55 SVG hearts on the garment, one frame after the freeze
  flash; they float up and fade.
- **Closing prompt:** `rate the fit 1–10 👇` in the caption's slot (a bookend), from the freeze to the last frame.
  The 👇 nudges twice.
- **Safe zones:** nothing in the top 240 px, the bottom 480 px, or the right rail. Never put text on a face; never
  cover the hero garment's key detail or the cup.
- The clean version hides every text and interactive layer (`--variables '{"showText":false}'`).

## 6. The song (original; a modern song, not a bed)

- F minor loop: Fm9 | Dbmaj9 | Abmaj7 | Eb6/G.
- **Sounds:** saturated 808 with a pitch-drop punch, kick, layered clap, 16th trap hats with triplet rolls, a
  supersaw pad pumping hard on the kick, a formant-filtered "vocal-chop" hook (phrases A/B) with ping-pong delay.
- **Form follows the picture:**
  - filtered intro with the hook "through a wall", a riser, and a ~70 ms inhale;
  - the drop on the flash;
  - a half-time beat switch under the details (sticker pops);
  - a snare roll and riser into the vwhip, where drop 2 brings the hook up an octave;
  - a **hard stop** on the freeze, then a snap-back;
  - a last hit on the final downbeat, cut on the last frame (it loops).
- **SFX:** two-click phone shutter on the flashes, panned whooshes on the whips, a falling whoosh on the vwhip,
  pops on the pills, a "bloop" on the heart.
- **Mix:** song ≈ −11 LUFS before mastering; source ambience matched to −38 LUFS per clip, then +8 dB (about 17 dB
  under the song); room-tone bed under gated clips; master −14 LUFS, true peak ≤ −1.5.

## 7. Don't

- Don't add a flash to every cut, a third flash, effect stacks, glitches, speed ramps or random zooms.
- Don't use the generic soft "background music" bed. The client rejected it.
- Don't add an outro, an end card, a fade to black, or the subject walking out of frame at the end.
- Don't use thick fonts, all-caps headlines, boxed captions (pills are the only boxes), or brand logos.
- Don't put text over faces. Don't cover the cup or props (move the stickers).
- Don't use slow motion on 24 fps AI footage (it stutters or warps). Freeze instead.
