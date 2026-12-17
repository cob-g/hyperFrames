# EduSphere AI launch film

Project: `/Users/cob/HyperFrames/video-projects/edusphere-cinematic-reveal`

- Main master: `renders/edusphere-ai-master-4k.mp4`
- Viewing copy: `renders/edusphere-ai-preview-1080p.mp4`
- Source: `index.html`, `components.css`, `scripts/build-film.cjs`
- Narration: `assets/narration-48k.wav`
- Subtitles: `assets/captions.json`, `assets/subtitles.srt`
- Timing: `assets/transcript.json`, `assets/phrases.json`, `assets/scene-map.json`
- Audio: `scripts/score.py`, `assets/music-original.wav`, `assets/sound-design.wav`, `assets/final-mix.wav`
- Provenance: `ASSET-REFERENCES.md`, `assets/ui/manifest.json`, `assets/site-capture/`
- Verification: `VERIFY.md`, `renders/`, `assets/*validation.json`, `assets/asr-comparison.json`

Rebuild HTML: `node scripts/build-film.cjs`. Regenerate the technical plan: `node scripts/build-plan.cjs`. Source artwork is captured, not redrawn.

Render: `npx hyperframes render --quality high --resolution 4k --workers 1 --output renders/edusphere-ai-master-4k.mp4`.

Voice environment: existing `../../.venv-tts/bin/python`; do not reinstall Kokoro. `scripts/generate-narration.py` imports the established workspace voice helper and retains native model duration alignment. Regeneration may change timing, so regenerate all dependent captions, composition and score.

Known review limits: no human auditory audition or real projector/large-screen test. Do not convert the technical passes into a claim those subjective checks were performed.
