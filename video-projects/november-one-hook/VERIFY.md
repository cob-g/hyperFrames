# Verification — November 1 family film, v5

## Revision and scope

The current request adds an engaging 5–10-second opening hook, repeats the person cutout framing selected in the user's screenshot, and makes the pace slightly faster. The new hook is 7.5 seconds. Six selected shot tails and holds totaling 7.5 seconds were removed from the previous 90-second story, leaving 82.5 seconds of story and an exactly 90-second complete film. Source playback and speech remain at 1x. The original 14.5-second officer exchange remains continuous at 42.083–56.583 seconds. Previous versions and raw media remain preserved.

The opening follows the caller's laugh, the family's reaction, a quick officer teaser and a return to laughter, then sweeps to EARLIER THAT NIGHT. Cream person outlines, coral and teal silhouette echoes and horizontal picture windows match the supplied reference. The actual officer cloning gag and callback remain later in the story. Editorial captions are not dialogue quotes. No faces, gestures or body parts were fabricated.

The project uses hype-mask-edit, sound-design, HyperFrames and GSAP. The user's established landscape family-film format and approximately 90-second story take precedence over generic vertical-loop defaults. It is private and gitignored; all processing remained local.

## Picture, music and audio sources

The verified v3 picture plate is read directly through eleven timed clips; no extra intermediate picture encode is introduced. Its separate natural-sound stem is retimed with the same frame-accurate EDL (`plan/edit.json`). Working stems remain in assets/audio/. Tiny 8 ms fades suppress join discontinuities. The requested local song plays as one continuous passage, quietly entering at 2.75 seconds, opening fully on the family laughter at 56.583 seconds, then finishing eleven whole chorus bars and three echo taps. Cue and music maps are retained. Local SFX credits remain in assets/sfx/HYPERFRAMES-CREDITS.md.

## Structural and animation checks

- Preflight passed: visible 1920×1080 root at zero, registered synchronous main timeline.
- HyperFrames lint: zero errors and zero warnings.
- HyperFrames validate: no errors or warnings; sampled caption passes WCAG AA at 13.24:1 contrast. Other labels were checked in the rendered frames.
- Hit-sync validator: 41 states, zero failures. Its unused-hit warning reflects 35 deliberate clean story holds, documented in hype-plan.js.
- Headless Studio animation inspection: 103 finite tweens, duration 90 seconds, no runtime errors or animation beyond 90 seconds. The custom inspector uses GSAP directly because the bundled animation-map helper's optional producer dependency was unavailable in the preceding revision.
- All picture videos are muted; the mastered audio is the sole playback mix.
- Input SHA-256 hashes are saved in review/render-input-hashes.json.

## Draft review

Studio was reviewed before rendering at 1.25, 4.6, 7.5 and 46 seconds. Ten full-size layout snapshots cover the hook, the return to the story, the selected framing, officer clones and chorus. The encoded draft was inspected through 918 frames covering every effect interval and three frames on either side of each boundary, across ten contact pages, plus a one-frame-per-second overview of the full film. The encoded hook hero was also viewed at full 1920×1080. Masks, captions, face placement, staged clone arrivals, shot joins and the keepsake ending were reviewed.

Draft technical audit: 90 seconds, 2,160 frames at 24 fps, 1920×1080, stereo AAC at 48 kHz; complete decode passed with no errors; no unintended black frames before the final fade. Audio measures -14.1 LUFS integrated, -2.7 dBTP, and 0 ms offset from the intended master. The 37-frame near-static interval is an intentional frozen person composition. Waveform measurements and frame extraction do not constitute listening by ear or viewing the entire film in real time; no audio-capable perceptual review surface was available.

## Final delivery

High-quality strict-all rendering completed successfully. The final encode was checked at fourteen hero moments, including the first subject pop-out, the officer teaser, the body wipe, return to the setup, later clone gag, chorus, reaction cards and keepsake ending. See review/final-frames/hero-sheet.jpg and its manifest. The two unused black cells in the contact sheet are padding, not video frames.

Final encoded audit: 90.000 seconds; 1920×1080; 24 fps; 2,160 frames; stereo AAC at 48 kHz. Complete decode passed without errors. There are no unintended black frames before the planned closing fade. The longest near-static interval is 38 frames, an intentional freeze composition. Final audio measures -14.1 LUFS integrated and -2.7 dBTP, with 0 ms correlation offset from the intended master. Evidence: review/audit-final.json.

Native browser playback advanced correctly at six sampled moments around 0.6, 4.2, 7.25, 45.75, 56.583 and 83 seconds, without media or runtime errors. Metadata reports the correct dimensions and duration. A 1,024-byte Range request returned HTTP 206 and the correct Content-Range. Headless browser tests disabled Pointer Lock and used muted playback; they do not establish perceptual audio quality. Evidence: review/playback.json and playback screenshots.

All fifteen original story shots remain, with their average duration reduced from 6.0 to 5.5 seconds (8.33% shorter). Timing evidence: review/pacing-comparison.json. All composition and media input hashes still match the inputs used for rendering.

- Delivered film: `/Users/cob/Downloads/November-1-Family-Hook-v5.mp4`
- Bytes: 204,645,926
- SHA-256: `cfd0789b684c7fc50bc044416c6dae3dbdf9c902bb647459e757240349f03cd3`
- Downloads copy verified byte-for-byte by SHA-256.
- Local Range-capable preview: http://127.0.0.1:4578/preview.html

All previous exports remain preserved. No publication or external upload was performed.
