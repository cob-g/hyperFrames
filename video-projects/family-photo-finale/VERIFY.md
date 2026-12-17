# Verification: seven-photo ending

## Deliverable

- Final master: `renders/family-photo-finale-final.mp4`
- Delivery copy: `/Users/cob/Downloads/Family Memories - Final Photo Edit.mp4`
- SHA-256 of both: `d7ac99bf218ecb182b37d14e23f43d909239f7ea6743faf709460ec6f58f6d7e`
- 45.300 seconds; H.264 1280×720 at 30 fps; AAC stereo at 48 kHz.

## Edit

- The approved `Family Memories - Vocal Chorus Edit.mp4` is the source for the first 35 seconds. Its picture was re-encoded for the new composition; source-frame comparisons indicate the same timing with mean SSIM 0.9895. The officer scene, meme effects, and the original chorus drop are retained.
- The full AAC soundtrack was copied directly from the approved video into the final file after the HyperFrames render. Encoded-audio MD5 for the source and final is identical: `c30b01e5bb08aad4c9f1c9bd78287fca`.
- Frame 1049 is the last frame of the approved picture; frame 1050 is the first family photo at 35.000 seconds. All seven supplied JPEGs are represented once in the ending. Their source mapping and exact timings are in `editorial/photo-sources.json` and `editorial/photo-plan.json`.
- The photos are shown at their full 4:3 proportions over blurred backgrounds. Similar poses are separated where possible; transitions and the closing title match the earlier film.

## Checks

- Workspace preflight passed and HyperFrames lint returned zero errors and zero warnings. HyperFrames validate found no console errors.
- Hit validation has 7 states and 0 failures within one frame; the first photo intentionally leads the nearest hit by one frame to start exactly at 35 seconds. The unused-hit warning is intentional, as not every beat should trigger a photo change.
- Studio, draft, and final images were inspected. See `editorial/studio/`, `editorial/review-draft/`, and `editorial/review-final/` for the seven-photo overview, hero frames, transitions, the final title, and the frame-by-frame 35-second cut.
- The final MP4 fully decoded without errors. FFmpeg black detection reported no black frames; video and audio both start at 0 and have the same 45.3-second duration.
- The mix was not auditioned in this environment; the final's encoded audio is identical to the user's previously approved version.
