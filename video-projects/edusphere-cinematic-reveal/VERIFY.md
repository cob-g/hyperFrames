# EduSphere AI — final verification

Date: 2026-09-18. Local production only; no paid API, publishing, or private application access.

## Delivered master

`renders/edusphere-ai-master-4k.mp4`: 3840 × 2160, H.264, 30 fps, 2,009 frames, **66.966667 seconds**, 48 kHz stereo AAC. Lightweight 1920 × 1080 copy: `renders/edusphere-ai-preview-1080p.mp4`.

Duration follows the complete requested script, calm Kokoro delivery, intentional pauses and closing hold. It exceeds the approximate 50–60s target by 6.97s; no speech was accelerated after synthesis to force a runtime.

Output and source checksums are in `DELIVERY-MANIFEST.json`.

## Results

| Area | Result | Evidence and scope |
|---|---|---|
| Branding | PASS | Official mark, live-site Inter and monochrome tokens; encoded logo/end-frame inspection. |
| Website accuracy | PASS | Public website claim map in CLAIMS.md; all UI from website captures. No invented numerical claims or private dashboards. |
| Subtitles | PASS, technical/visual | 22 phrase groups; maximum two rendered lines; native Kokoro alignment; all 138 tokens mapped; corrected two early boundaries; inspected encoded frames. |
| Voice sync/content | PASS, technical | Final narration supplies all timing; independent local Whisper recovered all script words, zero lexical differences. This does not certify perceptual pronunciation or voice naturalness. |
| Animation | PASS, sampled visual/structural | Complete chronological one-second encoded sequence plus 15fps strips at all 21 scene handoffs; no observed pop, blank transition or overflowing hero text. Deterministic GSAP; same mask language throughout. |
| Audio signal | PASS | Encoded master -16.0 LUFS integrated, 4.1 LU range, -1.5 dB true peak. Original score/SFX, speech-envelope ducking. No clipping. |
| Render integrity | PASS | Full-stream FFmpeg decode, expected frame count, correct streams/dimensions, no black interval detected using conservative threshold. |
| Full perceptual audiovisual review | NOT VERIFIED | No audio-capable perceptual review surface available. Automated playback, ASR and frame inspection do not substitute for listening/watching uninterrupted. |
| Projector / physical large display | NOT VERIFIED | Safe margins and downscaled readability checked; no physical projector test performed. |

## Checks

- Automated uninterrupted 1080p playback: reached the end, 2,009 decoded frames, zero dropped playback frames. This was muted technical playback, not a perceptual listen.
- Workspace preflight: passed.
- HyperFrames lint: zero errors. Four duplicate-image-discovery warnings reflect intentional repeated screenshots used as persistent product callbacks; no duplicated video/audio tracks. Captured results inspected.
- HyperFrames runtime/contrast validation: passed, no errors/warnings.
- Product-film plan validator: passed. Explicit adapter permits up to 0.8s visual anticipation around cinematic phrase openings (stock short-form limit is 0.2s); all remaining structural checks retained. Scene cuts recorded at output-frame boundaries.
- Footage validator: passed with zero video B-roll rows; these are animated authentic website screenshots, not moving B-roll recordings.
- All 22 captions fit in at most two lines; zero missing images.
- Silence pass: no removed ranges. Mistake pass: zero candidates. Cinematic pauses protected, original WAV retained.
- Acoustic-content check: local existing Whisper medium.en, no cloud service; `assets/asr-comparison.json` contains zero lexical differences after case/punctuation normalization.
- Inline composition timing manually checked against `assets/transcript.json`. External-subcomposition beat-sync validator is inapplicable because this film uses one root timeline.

## Visual review and corrections

Studio loaded and source hero frames inspected. Rendered draft checked in chronological sequence and full-size selected frames. All transition strips inspected. Fixed timeline registration, removed a conflicting y tween, corrected the upload artwork crop, added a shared final frame around the five recurring product surfaces, and corrected two caption boundaries before the final render. Final changed frames, final chronological contact sheets and transition strips retained in `renders/`.

## Audio and asset provenance

Narration: Kokoro **af_bella**, language **a**, speed 1.03; original 24k and editing 48k WAVs supplied. Music and SFX synthesized locally for this film; no third-party music recording or sample. Source and cue maps supplied. See ASSET-REFERENCES.md.

## Remaining limits

A human listening/uninterrupted audiovisual review and presentation-room test remain necessary for full exhibition sign-off. No claim of subjective premium quality, flawless voice naturalness, or real projector verification is made solely from automated checks. Main deliverables are rendered and available despite these explicit verification limits.
