# Verification — November 1 family film, v4

## Delivery

- Film: `/Users/cob/Downloads/November-1-Family-Hype-v4.mp4`
- Project render: `renders/november-one-hype-final.mp4`
- Size: 214,861,118 bytes
- SHA-256: `40a6af74d4a51d77f97ef7fdd2eb93cb2c094ae94a03038d14f91ffc2144cb61`
- Downloads copy verified byte-for-byte by SHA-256.
- 90.000 seconds, 1920 × 1080, 24 fps, 2,160 frames; H.264 video and stereo AAC at 48 kHz.
- Range-capable local preview: http://127.0.0.1:4576/preview.html

## Editorial revision

The authorized v4 revision adds person masks, an officer cloning meme, reaction cards, beat transitions and quiet sound accents to the existing 90-second story. It uses the hype-mask-edit and sound-design skills, retaining the family film's simplicity styling and landscape delivery. The user's 90-second story and landscape brief take precedence over generic short-loop or vertical template defaults.

There are 25 effect events, 30 planned states and 21 sound cues. The actual uniformed officer is cut from the original frame and appears as one, two and three copies at 43.000–45.333 seconds, with a smaller callback at 53.042–54.292 seconds. The editorial captions are “PLOT TWIST” and “×3”; no dialogue is invented. Original faces and visible bodies are preserved in the masks.

The previous cut supplies the story plate and lossless audio mix. Setup, the officer's interruption, family reactions, music build and closing group photograph retain their timing. The opening 5.25 seconds retain natural sound before music enters. The continuous interruption audio at 39.833–54.333 seconds remains in place. Local sound effects are mixed quietly around these moments. Raw footage and all previous exports remain preserved.

## Structural and render checks

- Root project preflight passed.
- HyperFrames lint: zero errors and zero warnings (`review/lint.log`).
- HyperFrames validate: no errors; both text elements pass WCAG AA (`review/validate.log`).
- Hit-sync validator: zero failures. Its 38 unused-hit warning reflects intentional story holds, documented individually in `hype-plan.js`.
- The bundled animation-map command could not load `@hyperframes/producer`. A headless Studio inspection supplied `review/animation-map.json`: one finite 90-second timeline, 66 tweens, no runtime errors, no infinite repeats and no animation beyond the endpoint.
- Final high-quality render completed successfully.

## Visual review

Studio was inspected before rendering. The encoded draft was reviewed through 673 extracted frames covering the modified passages and three frames on each side of their boundaries, plus a one-frame-per-second overview of the complete story. Evidence is in `review/draft-frames/`. The mask entrance sequence was explicitly checked at the one-, two- and three-copy states, including its later callback and staggered reaction cards.

Fifteen hero frames from the final encode were inspected in `review/final-frames/hero-sheet.jpg`. The officer meme was also inspected at full 1920 × 1080 in `review/final-officer.png`. Mask edges, titles, timing, face placement and the ending were reviewed. The longest near-static interval is 30 frames and corresponds to intentional still imagery.

The final file decoded completely with exit code 0 and no decoder errors. Automated scanning found no unintended black frames before the planned closing fade.

## Audio and browser checks

Final encoded audio measures -14.1 LUFS integrated and -3.5 dBTP. Correlation with the intended master shows 0 ms offset. Full A/V decoding passed. These are technical checks; no claim is made of listening by ear or watching the entire final film in real time.

Headless browser checks verified native playback around 16.6, 43.8, 54.5 and 83 seconds, with advancing video frames and no media errors. Browser metadata reports 90 seconds at 1920 × 1080. A 1,024-byte Range request returned HTTP 206 with the correct Content-Range. Evidence: `review/playback.json` and playback screenshots.

## Provenance

All processing stayed local. Masks derive from the user's existing footage. Music and base audio reuse assets from the prior authorized cut. Sound effects were sourced from the local library; attribution is retained in `assets/sfx/HYPERFRAMES-CREDITS.md`. No external upload, paid call, generated identity or fabricated spoken quote was used. The private project remains gitignored.
