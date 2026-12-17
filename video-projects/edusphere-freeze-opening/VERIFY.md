# Verification — freeze-frame opening v3

Date: 19 September 2026. Scope: first 6.625 seconds of the approved Adaptive AI Tutor film. No narration or later scene timing changes.

## Completed checks

- **Brand / source fidelity — PASS:** uses existing EduSphere UI captures and Inter brand typography. No tutorial video footage, stock footage, new claims, or invented statistics introduced.
- **Composition — PASS:** preflight, lint (zero errors), runtime validation (zero errors, zero contrast failures), layout checks (zero missing images).
- **Subtitles / timing — PASS:** subtitle JSON/SRT and narration are byte-identical to v2; maximum two lines. Opening voice and pause retained at their original timestamps.
- **Visual review — PASS within sampled-frame scope:** inspected all eight draft contact sheets across the full 87.867-second film, plus 16 encoded hero/transition frames and 15 source opening frames. Frozen foreground, background scaling, typography landing, reveal handoff, tutor scene, and ending checked. Studio preview loaded and played. No overflow, distorted plates, missing assets or discontinuities found in inspected frames.
- **Audio measurements — PASS:** PCM mix -16.0 LUFS integrated, 3.9 LU loudness range, -1.5 dBFS true peak. Only two quiet original transition sweeps added. Audio samples after 6.625 seconds exactly match v2.
- **Preservation — PASS:** later-scene builder source and existing CSS retained. Narration, captions, tutor phrase data and scene timing map match v2. Previous project folders preserved.

## Scope of review

Automated browser playback is muted and does not establish subjective audio quality. Visual review uses encoded stills and transition samples rather than a human continuous audiovisual screening. A projector or physical large display has not been tested. Those checks are not claimed as PASS.

Lint retains five non-blocking warnings: four intentional repeated-source UI images across separate scenes, and one generated-file length warning. Footage validator finds zero talking-head footage scenes and is not evidence of video quality.

## Evidence

- `assets/lint-v3.json`, `assets/runtime-v3.json`, `assets/layout-qa.json`
- `assets/audio-analysis-v3.txt`
- `assets/opening/preservation.json`, `audio-preservation.json`, `provenance.json`
- `renders/draft-opening-contact.jpg`, `renders/v3-draft-page-1.jpg` through `-8.jpg`
- `assets/playback-draft-v3.json` (automated playback)

Master-specific encoding checks are recorded below after export.

## Final master — completed

- **Render integrity — PASS:** 3840 × 2160, H.264, 30 fps, 2636 frames, exact duration 87.866667 seconds. AAC stereo 48 kHz. Complete decode produced no warnings/errors. Black-frame scan found no intervals at the documented 0.08-second threshold.
- **Master opening review — PASS within sampled-frame scope:** 32 encoded frames across 0–8 seconds inspected at quarter-second intervals. `renders/master-opening-contact.jpg` shows the faster reveals, frozen cutout, delayed background alignment, final hold, and logo handoff.
- **Freeze hold — PASS:** foreground and parent transforms remain identical from 3.4 to 4.4 seconds while background transforms change. `assets/opening/freeze-hold-check.json`.
- **Encoded audio — PASS for measured levels:** -16.1 LUFS integrated, 3.9 LU loudness range, -1.2 dBFS true peak; no clipping. `assets/master-audio-v3.txt`.
- **Preview — PASS:** 1920 × 1080, 30 fps, same duration; encoder reported no warnings/errors. 7.6 MB.
- **Draft playback — completed with display drops:** automated browser playback reached the end, reporting 2636 frames and 6 dropped display frames during concurrent rendering. This is not zero-drop playback certification; the encoded master contains all 2636 frames and decodes cleanly.

No unresolved composition, asset, subtitle, or encoding defects found. Subjective listening, continuous human audiovisual review, and physical projector testing remain unverified as stated above.
