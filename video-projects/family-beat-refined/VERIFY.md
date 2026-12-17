# Verification: refined family Beat Edit

## Delivery

- Final: `renders/family-beat-refined-final-v4.mp4`
- Delivery copy: `/Users/cob/Downloads/Family Memories - Beat Edit Refined.mp4`
- SHA-256 of both: `c145e54c977b044ec034c2f372947114fdd49df0904cd04728e8654612e8b0d1`
- 42.000 seconds; H.264 1280×720 at 30 fps; AAC stereo at 48 kHz. The source files and earlier exports were preserved.

## Editorial choices

- The earlier `Family Memories - Beat Edit.mp4` is the creative baseline. The spoken reference introduction continues over moving footage. All three source videos already begin at the gathering, so the opening uses the widest moving view available; it is not a genuine outside arrival shot.
- The 11.5–16.6 second candid segment retains local, natural source audio. A close reaction replaced another wide reaction that looked too similar to that moment.
- The recorded officer scene uses original 1780 footage from 10.9–18.433 seconds at film 20.467–28.000. The natural sound was locally separated and cleaned, with some original ambience blended back. The added music bed is silent from 20.5–28.0 seconds, and the music and first montage cut start at 28.0 seconds. The speech end is estimated from noisy audio; its exact content is not certified by the unreliable automatic transcript.
- `editorial/plan_refined_v4.py` checks the 17 original moving-footage intervals for overlapping source ranges. A 0.2-second freeze deliberately repeats a frame from its adjacent shot for the effect; two different photos are used at separate points.
- The montage uses timed wipes, split and iris masks, diagonal reveals, warm framing and a short freeze. Four accents during the first photo reveal are excerpts from the user's Instagram reference; provenance and effects credits are in `assets/sfx/`. Other cues are in `editorial/sound-cues-refined-v4.json`.

## Checks

- `node ../../scripts/preflight.mjs .`: passed.
- `npx hyperframes lint`: 0 errors and 0 warnings.
- `npx hyperframes validate .`: no console errors; one sampled text element passed WCAG AA. This was run before the last single-shot substitution, which changed no text or styling.
- `validate-hit-sync.mjs` on `editorial/hit-plan-refined-v4.json` and `editorial/music-hit-map-v4.json`: 16 states, 0 failures, all at 0 frames offset; 1 warning lists intentionally unused music hits.
- HyperFrames Studio snapshots are in `editorial/studio-v4/`. Encoded draft and final review sheets, transition boundaries, hero frames and frame-by-frame officer/drop and freeze strips are in `editorial/render-review-draft-v4b/` and `editorial/render-review-final-v4/`. The last officer image is frame 839 and the first game image is frame 840 (28.000 seconds), with no black frame at the cut. The revised close reaction is present in the final review.
- Full final audio/video decode completed without errors. FFmpeg `blackdetect` reported no black frames. `ffprobe` confirmed 42 seconds and both streams. Final loudness measured −17.2 LUFS integrated and −2.3 dBFS true peak.
- Final audio waveform correlation checks show approximately 5 ms lag for the reference introduction, candid sound, processed dialogue stem and resumed song; see `editorial/audio-review-final-v4.log`. This verifies placement, not perceived intelligibility or mix quality.

## Limitation

The environment did not provide an audible review of the finished mix. The officer's intelligibility and the feel of the joins should be checked by listening, especially from 0:20 through the drop at 0:28. The environmental approach shot requested by the user was not present in the supplied folder.
