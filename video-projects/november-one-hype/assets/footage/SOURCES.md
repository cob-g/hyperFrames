# Local sources

- `base-story.mp4`: symlink to the verified v3 family edit in `../november-one-story/renders/november-one-story-final.mp4`; derived from the user's `/Users/cob/Downloads/;nov1` recordings and family photos. Kept at 90 seconds.
- `assets/frames/`: exact stills from that film. No generated people or altered faces.
- `assets/cutouts/caller.png`: caller at film time 16.5s, extracted locally with Apple Vision.
- `assets/cutouts/officer.png`: uniformed officer at film time 43s, source crop x680/y185/w420/h895. Apple Vision matte, then manual alpha cleanup of unrelated limbs and background. The visible body is from the source; no missing body parts were generated.
- Music and family voices: the prior lossless master, including the song the user originally requested. No new music download or footage upload.
- Sound effects: local HyperFrames/Pixabay effects; credits and source manifest in `assets/sfx/HYPERFRAMES-CREDITS.md` and `assets/audio-library/manifest.json`.
- Font: local Archivo; OFL in `assets/Archivo-OFL.txt`.
- Mask helper: `.agents/skills/hype-mask-edit/templates/hype-mask.js` copied locally and actually used for SVG mask choreography.
