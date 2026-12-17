# VERIFY: Midnight Convenience Run V4, 2026-11-30

Deliverables: `renders/MIDNIGHT_CONVENIENCE_RUN_V4.mp4` (all layers) and `renders/MIDNIGHT_CONVENIENCE_RUN_CLEAN_V4.mp4`
(no text, stickers or hearts). Full log: `qa/qa-report.txt` (`bash qa/run-qa.sh`). V1–V3 are unchanged.

| Check | Result |
|---|---|
| Specs | 1080×1920 9:16, H.264 High, 24 fps, 344 frames, 14.333 s; AAC 48 kHz stereo |
| Ending | last frame 343 = shot 3 src frame 137, the look-back smile matched to the client's screenshot (white unit at left, no red post, cup bottom right) |
| Loudness | −14.2 LUFS, peak −3.0 dBFS (encoded) |
| A/V sync | lag 0 samples vs master.wav |
| Black / frozen / decode | none / none / no errors |
| Trims | all 8 segments: best PSNR = EDL frame (≈ 42.5–45 dB) |
| Flash timing | white peak on cut frames 56 and 308 |
| Interactive layers | present only in V4 and only at their times (caption 0–7, fit check 7.2–10.5, hearts 12.9–13.8, prompt 12.9–end); fit-check moved to the right column after the draft showed it covering the cup |
| HyperFrames | lint 0/0 (hard kills added after exit tweens), check passed (12/12 contrast), preflight passed |
| Song | stems balanced (808 ≈ −13.7, drums ≈ −15.2, hook ≈ −15.9, chords ≈ −19.7 LUFS before headroom); mix saturated softly, no clipping |

Review types: measured, plus sampled frames (key-frame tiles). **Not done:** listening. I can't hear the song,
so its catchiness, the vocal-chop tone, the 808 weight on phone speakers and the loop seam (14.333 → 0) need a
human ear. Also check the two bright flashes for comfort.
