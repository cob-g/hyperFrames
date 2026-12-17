# EduSphere AI — freeze-frame opening v3

Current project: `/Users/cob/HyperFrames/video-projects/edusphere-freeze-opening`

Latest request: faster, more engaging first six seconds; professional freeze-frame transition based on the provided Asim Nauwag tutorial. Implemented using frozen real UI foreground/background plates. Details: `OPENING-UPDATE.md`.

Previous approved Adaptive AI Tutor project remains at `../edusphere-adaptive-tutor`; original film at `../edusphere-cinematic-reveal`.

Duration 87.866667 seconds, 30 fps. New motion ends before original reveal at 6.625. Narration and later timeline unchanged, including tutor scene 27.090–47.990.

Build source: `scripts/build-film.cjs`, `components.css`; generated composition `index.html`. Opening assets: `assets/opening/`. Rebuild with `node scripts/build-film.cjs`. Frozen-plate capture: `scripts/capture-opening.cjs`. Original local added sound generation: `scripts/opening-sound.py` (requires previous v2 final mix as reference); final WAV is self-contained.

No API key or new installation required. Existing Kokoro voice is preserved: af_bella, language a; student example am_adam. No voice regenerated in this update.

Deliverables: `renders/edusphere-ai-freeze-opening-master-4k.mp4`, `renders/edusphere-ai-freeze-opening-preview-1080p.mp4`. Review scope/evidence: `VERIFY.md`.

The tutor avatar remains a supplied still portrait with a speaking indicator, not lipsynced footage. Do not imply a live captured tutor session.
