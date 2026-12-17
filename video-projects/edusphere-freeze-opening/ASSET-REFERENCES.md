# Asset provenance

All website assets captured on 2026-09-18 from https://edusphere-ai.com/ using headless Chrome, without browser chrome. No login or private customer data accessed. Public demonstration figures are preserved, never presented as verified customer outcomes.

- `assets/site-capture/`: HyperFrames capture, 15 scroll screenshots, token/font extraction and archived visible content.
- `assets/ui/manifest.json`: individual UI/section capture selectors, text and bounds. 3× device-pixel capture. UI crops retain aspect ratio.
- `assets/mark-white.png`: https://edusphere-ai.com/brand/edusphere-mark-white.png
- `assets/mark-black.png`: https://edusphere-ai.com/brand/edusphere-mark-black.png
- `assets/logo-black.png`: https://edusphere-ai.com/brand/edusphere-logo-black.png
- `assets/inter.woff2`: Inter variable font downloaded from the website; original manifests retained.
- Teaching: real public demonstration dashboard and Pythagorean Theorem lesson/Q&A interface.
- Upload: website's own stylized upload artwork, not a live private upload screen.
- Students: public Ana Dela Cruz activity record. Same original record anchors enrollment, payment and grade continuity.
- Registrar, Finance, Command Center: public feature surfaces. No fabricated executive charts or dashboards.
- Governance: permissions matrix, audit history and teacher lesson-review UI captured directly.

# Audio

`assets/narration-original-24k.wav` and `assets/narration-48k.wav`: locally generated with existing Kokoro-82M, af_bella, language a, speed 1.03. Existing script imported for WAV writing and 48 kHz conversion. Native model duration alignment provides timestamps; independent existing local Whisper medium.en verifies spoken text. No cloud transcription.

`assets/music-original.wav`: original procedural instrumental composed specifically for this production by `scripts/score.py`. D minor ninth, B-flat major seventh, F major ninth, suspended C, F sixth resolution. Synthesized oscillators, no commercial recording or third-party sample used. Speech-envelope ducking baked into delivered stem.

`assets/sound-design.wav`: original synthesized low impacts and interface confirmations; cue map in `assets/sound-cues.json`. No sampled commercial sounds.

`assets/final-mix.wav`: 48 kHz stereo PCM 24-bit, voice first, music approximately 15.8 dB below voice by full-track RMS before mastering. Final normalization target -16 LUFS / -1.5 dBTP.

## Tutor update
- Source supplied by user: https://claude.ai/artifact/DStDzWBoeksq2eq7FWtq6r (EduSphere AI Keynote, slides 10–12).
- Original embedded avatar JPEG extracted without alteration: `assets/tutor/avatar.jpg`.
- Source HTML archived: `assets/tutor/source-keynote.html`.
- Reuse basis: user supplied the artifact as resources for this requested edit; independent likeness/licensing documentation was not supplied.
- English sample dialogue adapted from the deck's Taglish hypotenuse explanation, marked illustrative on screen.
- Triangle, framing, GSAP motion and waveform are original production graphics.
- Added speech: local Kokoro af_bella / am_adam. No paid API used.

## Freeze-frame opening update
- Technique only: Asim Nauwag, “SMOOTH FREEZE FRAME Transition | After Effects,” https://www.youtube.com/watch?v=HrZNImuaEBU. Transcript archived in `assets/opening/tutorial-transcript.txt`.
- `assets/opening/frozen-background.png` and `frozen-foreground.png`: native 4K browser captures of the existing EduSphere composition, using the original product assets.
- `assets/opening/transition-sfx.wav`: two original locally generated filtered-noise air sweeps, deterministic seed 731. Baked into final mix only within the opening; no commercial sound or sample.
