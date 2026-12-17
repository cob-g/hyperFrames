---
name: timestop-montage
description: Build a cinematic, voice-narrated gameplay highlight or ~2-minute story cut in the "time stop" style - the hero's own in-game voice lines (cut from the match audio) typed on screen word by word, a HUD-free zoomed virtual camera, and a musical drop where time FREEZES instead of speeding up (world drains to grey, only the spell keeps its colour, a scope predicts the hit and an "impact in 0.60 s" countdown runs as time crawls back). Use this whenever the user wants a cinematic / storytelling / "aesthetic" game edit, a hero-voice edit, a slow-motion or time-freeze montage, an edit "like" a reference that uses the hero's voice and bloom/defocus transitions, or hands over a match recording (MLBB, LoL: Wild Rift, Honor of Kings, any MOBA or shooter) and asks for something more creative than a fast kill montage, or wants the match "shortened to the important scenes" with the hero's real voice - even if they never say "time stop".
---

# Time-stop montage

A 30-60 s, 60 fps highlight where a few extraordinary moments are stretched instead of many
moments being chopped. The hero narrates in their own voice; the game almost stops while
light, focus, and music do the moving. Everything runs locally: FFmpeg, whisper.cpp,
demucs, Apple Vision OCR on macOS, HyperFrames. No paid APIs, no licensed music.

Read [references/reference-teardown.md](references/reference-teardown.md) once: it explains
*why* the style works (measured on the reference that inspired it). Then
[references/design-system.md](references/design-system.md) for every device with code, and
[references/worked-example.md](references/worked-example.md) for a complete 60 s edit
(Selena, MLBB) built with these scripts.

**Two modes.** A *highlight* (30-60 s, the best moments stretched) is the default. A *story
cut* (~2 min, "the match shortened to its important scenes": the start, a plan that pays off,
the kills, an ending) adds a match clock + K/D/A, chapter slates, and the player's quick chat
as a team feed: read [references/story-cut.md](references/story-cut.md).

## The style in ten rules

1. **The hero narrates.** Use the hero's own voice lines from the match audio, never TTS.
   Type each line word by word on its spoken word, in a serif italic: the hero's voice.
2. **Two voices, two faces.** Announcer calls (KILLING SPREE, GODLIKE...) are the world's
   voice: wide-tracked thin caps, centred low. Their size grows with the streak.
3. **Hide the game.** Zoom 1.6-2.7x on a virtual camera, soft lens edges, vignette; blur
   any screen-space HUD (toasts, buttons) out of the plate. The match becomes a film.
4. **Invert the drop.** On the musical drop, time stops. The world drains to grey and only
   the spell keeps its fire (colour hold). A scope line predicts the hit; a factual
   countdown ("IMPACT IN 0.60 s", source seconds to impact) holds, then ticks as time crawls.
5. **Answer the first stop.** The second time-stop inverts again: the music vanishes to a
   heartbeat, the same countdown returns, and its impact releases the climax.
6. **Second angle inside one instant.** During a stop, jump the frozen frame to a closer
   framing behind a defocus pull, as if a second camera existed.
7. **Optical transitions only.** Defocus pulls, blooms, a violet/hero-colour flare, dips
   from black. No wipes, no glitch slices.
8. **Colour is an event.** Dark, cool, desaturated base. Spell colour only in stops. White
   only on impact. The hero's colour (tint, keyword glow) for their power. One warm leak
   at the end.
9. **Few moments, long holds.** 6-12 clips in 60 s; the best play gets 10-14 s.
10. **Quiet bookends, true numbers.** Open from black and silence on the hero alone; close
    on their last line and a stat card (MVP rating, K/D/A) read from the match. Never
    invent a number; never type a line whose wording is uncertain.

## Setup

- Project: `npm run new-video -- <slug>`; set `meta.json` to 1920x1080 (or 1080x1920), 60 fps.
- Python env for the scripts: numpy, pillow, scipy (a scratch venv is fine).
- Voice separation: `uv venv <scratch>/demucs-venv --python 3.11 && uv pip install --python <scratch>/demucs-venv/bin/python demucs soundfile`
  (the htdemucs weights download once into `~/.cache/torch`).
- whisper.cpp (`whisper-cli`) with a model in `~/.cache/hyperframes/whisper/models/`
  (large-v3 best for game voices; medium.en as a cross-check).
- Keep caches and stems in the scratch directory, never in the repo.

Run every script **from the project folder**: `python <skill>/scripts/plates.py --edit edit.json`.

## Workflow

1. **Study the reference** (if given) with `analyze-reference`. Note how it builds, where it
   stops time, and how it ends. Never reuse its footage or song.
2. **Find the moments.**
   - Kills and spell casts: extract HUD crops at 5 fps and OCR them
     (`scripts/hud/ocr.swift`, compile with `swiftc -O`), then `node scripts/hud/events.mjs`.
     MLBB crop recipe and the event logic are in [references/finding-moments.md](references/finding-moments.md).
   - Shop/menu intervals: `node scripts/hud/shop_intervals.mjs hud-ocr.jsonl` → `skip_src`.
   - Look at labelled sheets around every candidate (the montage skill's `sheet.py` or an
     ffmpeg tile). Pick moments by spectacle: spell kills, long-range finishes, streak
     calls (GODLIKE, LEGENDARY), multi-kills. The sheets are the ground truth.
3. **Find the voice.** `python scripts/find_voice.py VIDEO --out <scratch>/voice --demucs-python <demucs-venv python>`.
   It separates voice from game sound, transcribes the voice stem, and prints every phrase
   with tight voiced in/out points, pitch, and an announcer flag. Hero lines are the
   unflagged phrases whose pitch matches a line you know is the hero. Confirm the wording of
   every line you will type: `python scripts/find_voice.py --confirm <vocals.wav> T0 T1 --prompt "<Hero>, <their world>."`.
   See [references/voice-lines.md](references/voice-lines.md).
4. **Design on the beat grid** (default 100 BPM, 0.6 s beat). Write `edit.json` (format in
   the worked example): clips with `pieces` (speed keyframes around an anchor; speed 0 =
   freeze), `zoom` camera keys, `freeze`, `impacts` with source `xy`, `lens`, `scrub`,
   `skip_src`. Put the drop (first freeze) near 20% of the edit and the second stop near 65%.
   Check with `python scripts/timemap.py edit.json`.
5. **Preview framing cheaply.** `python scripts/preview.py edit.json` tiles the source with
   the camera window drawn on it. Fix anything showing HUD, a shop, or action off-frame.
6. **Render plates.** `python scripts/plates.py --edit edit.json` → `assets/clips/gameplay.mp4`
   + `edit-plan.json/js` + `analysis/timeline.json`. Then `node scripts/holds.mjs` (fire holds).
   Check frames at every impact; correct hit points that the projection puts on a name bar.
7. **Sound.** Write `voice-cues.src.json` (hero lines with word times; announcer calls),
   then `python scripts/voices.py <vocals.wav>`, `python scripts/game_audio.py <no_vocals.wav>`,
   `node scripts/score.mjs`, `node scripts/mix.mjs` (−14 LUFS, voice-ducked).
8. **Compose.** Start from [templates/example/index.html](templates/example/index.html).
   Adapt the per-edit blocks (hit overrides, call ladder, hero exits, the stop blocks).
   Lint, `npx hyperframes check`, snapshot every hero moment and read the sheets.
9. **Verify the draft.** `npx hyperframes render --quality draft --fps 60`, then
   `node scripts/review.mjs renders/<draft>.mp4`: black frames, seam strips, A/V sync (hit map
   offsets), loudness. Fix, then render `--quality high`. Write `VERIFY.md`; say plainly that
   signal checks are not listening.

## Quality bar

- No HUD, shop, minimap, or skill button in any frame (2 fps sheet of the final).
- Slow motion has no double images (optical-flow frames are on by default; `"flow": false` to disable).
- Every typed word appears within 0.05 s of being spoken; no uncertain line is typed.
- Every impact and drop at 0-frame offset in the render's hit map; −14 LUFS ±0.5, ≤ −1 dBTP.
- Freezes read as frozen: plate, dust, and countdown all stop; only light and camera move.
