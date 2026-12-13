# Footage: from a service recording to framed shots

## Selection

Transcribing the service, choosing the arc, snapping to silence, and the review cut are in
[selection.md](selection.md). In short:
- read the whole sermon before choosing;
- the story must compound (context, build, payoff);
- cut in measured silence, never at Whisper's word times;
- the user approves a plain review cut before any design.

## Extraction (`extract-shots.mjs`)

- `keeps.json` lists source in and out points in seconds. `snap-cuts.mjs` writes it from the
  selection; a hand-written one works too. Each clip gets 0.5 s handles, every 15th frame a keyframe,
  and PCM sound.
- **Re-cuts:** a clip is cut again when its keep, handle, mask, or source changes (`<id>.cut.json`).
  When its timing changed, its words are replaced too, ready to align again.
- **Pauses:** lengthen one into measured silence where a line must land, with the keep's `tail`.
  The snap never runs into the next voice. The reel gained about 1 s after the question, and about
  0.4-0.7 s after "malayuan", "Brother Saul." and the payoff.
- **Spelling:** `spelling` in the selection (`{ "Ananayas": "Ananias" }`) corrects the transcript's
  names in the clip words.
- **A burned-in lower-third** (a livestream's scripture bar): give `mask.from` (the row where the
  ramp starts) and `mask.solid` (the bar's top row). The bar is painted in the floor ink, so the
  reframing can be loose.
  - Without it, keeping the bar under the floor forced a scale near 2.6: a head at a third of the
    frame, and soft.
  - Keep `mask.ink` equal to `palette.ink`. When the palette changes, re-extract with `--force`;
    aligned words are not touched.
- **Words:** the source words are written per clip (`<id>.words.raw.json`), then `align-clips.py`
  aligns them.

## Framing

- **Probe:** run `build-all.mjs <project> --probe` and read `ce/probe/shot-NN.png` (first, middle
  and last frame).
- **Scale:** 1.85-2.35 on a 1080p wide shot puts the head at 20-28% of the frame. Change it at most
  cuts (2.05, 2.0, 2.25, 2.1, …).
- **A speaker who walks across a short shot** (the hook walked 0.7 → 0.42 of the width in 1.5 s):
  `follow: false` with `x` midway (0.565) at a looser scale (1.85). He walks into the frame. A follow
  lags and loses him mid-gesture.
- **A walk inside one line** ("hindi sa malayuan… Malapitan"): split the shot at the pause into
  two shots with a reframe cut, and start the second at his position (`x`). Do not zoom while he
  walks: the zoom grows from where his face was.
- **The `lag` warning:** check that shot's probe. A warning under 0.5 on a locked walking shot is
  expected.
- **The projector:** it throws slide text onto the speaker's face. That is in the source; say so in
  VERIFY.md.
