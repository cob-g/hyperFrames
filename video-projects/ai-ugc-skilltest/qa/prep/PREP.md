# Footage prep

Technical analysis + sampled sheets. Read every sheet before planning; listen where flagged.

## shot1_coffee_run.mp4

- 1080x1920, 24/1 fps, 241 frames, 10.042 s, transfer bt709
- audio: aac 48000 Hz 2 ch; -37.0 LUFS, peak -10.4 dBFS; RMS p10 -42 / p90 -35 dB
- speech check (local Whisper): [00:00:00.000 --> 00:00:09.960]   ♪ ♪  (♪ or [music] alone = no dialogue)
- picture averages: Y 112.4 U 131.0 V 126.4 SAT 7.5 (compare clips; also run `npx hyperframes media-treatment --analyze` once built)
- sheet: qa/prep/shot1_coffee_run_sheet.png (4 fps, tile i = i/4 s, frame = tile × 6); spectrogram: qa/prep/shot1_coffee_run_spec.png

## shot2_casual_pose.mp4

- 1080x1920, 24/1 fps, 193 frames, 8.042 s, transfer bt709
- audio: aac 48000 Hz 2 ch; -36.9 LUFS, peak -13.8 dBFS; RMS p10 -40 / p90 -37 dB
- speech check (local Whisper): [00:00:00.000 --> 00:00:07.960]   *door opens*  (♪ or [music] alone = no dialogue)
- picture averages: Y 125.5 U 132.7 V 124.3 SAT 8.7 (compare clips; also run `npx hyperframes media-treatment --analyze` once built)
- sheet: qa/prep/shot2_casual_pose_sheet.png (4 fps, tile i = i/4 s, frame = tile × 6); spectrogram: qa/prep/shot2_casual_pose_spec.png

## shot3_look_back.mp4

- 1080x1920, 24/1 fps, 193 frames, 8.042 s, transfer bt709
- audio: aac 48000 Hz 2 ch; -30.5 LUFS, peak -7.7 dBFS; RMS p10 -45 / p90 -30 dB -> gated/pumping floor: set "denoise": true for this clip
- speech check (local Whisper): [00:00:00.000 --> 00:00:07.960]   ♪ ♪  (♪ or [music] alone = no dialogue)
- picture averages: Y 98.1 U 130.5 V 127.6 SAT 6.6 (compare clips; also run `npx hyperframes media-treatment --analyze` once built)
- sheet: qa/prep/shot3_look_back_sheet.png (4 fps, tile i = i/4 s, frame = tile × 6); spectrogram: qa/prep/shot3_look_back_spec.png

## shot4_outfit_details.mp4

- 1080x1920, 24/1 fps, 121 frames, 5.042 s, transfer bt709
- audio: aac 48000 Hz 2 ch; -40.8 LUFS, peak -25.6 dBFS; RMS p10 -44 / p90 -42 dB
- speech check (local Whisper): [00:00:00.000 --> 00:00:04.960]   ♪♪  (♪ or [music] alone = no dialogue)
- picture averages: Y 84.7 U 130.2 V 130.7 SAT 10.2 (compare clips; also run `npx hyperframes media-treatment --analyze` once built)
- sheet: qa/prep/shot4_outfit_details_sheet.png (4 fps, tile i = i/4 s, frame = tile × 6); spectrogram: qa/prep/shot4_outfit_details_spec.png

## Next

Pick gesture beats per clip from the sheets, check hands/cup/face at full resolution at each in-point,
then write ugc-plan.json (see references/plan-format.md).
