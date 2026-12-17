# VERIFY: combined v3 - benchmark edit (renders/ryan-combined-v3.mp4), 2026-11-28

Brief: GaryVee as a creative benchmark (video-projects/garyvee-benchmark/reference/analysis/REFERENCE-ANALYSIS.md), adapted
to our style ("combined": the glass and the room). Same footage as v1/v2 (the depth full edit's cut), re-sequenced.

- Cut (work/reel.json via ryan-reels prep-reel, 18 line ranges, no extra pause trims inside lines, 0.18 s tail on each line):
  proof first (0:00 "Today, I have done almost $500 in commission on a brand new account... 8 to 15 second videos"), then
  "My name is Ryan", the story, the agenda, then the walkthrough in order. Dropped: "Hey, and welcome to the channel" and the
  date; most of the example clip's own audio; the 2nd and 3rd retellings of the @clip1 prompt; "four different photos /
  this one looks good too"; some UI reading (Google Drive / photo library) and "the UI is so easy" fillers.
  8:01 -> 6:26 (383.3 s + 3 s hold). Bubble shape changes re-detected: circle 87.2 s, rounded square 212.57 s.
- Plan: 29 beats. Cold open on the $500 odometer (no results hook, no "RYAN" title); the name as a pill on the glass at
  "My name is Ryan"; point cards (new `point` beat): Number one / Motion control, Step 1 Choose a clip, Step 2 The prompt,
  Step 3 Your character, Step 4 Wear it (1.7-2.6 s each, pane door + gold light in and out); captions.highlight (gold box
  on one key word per phrase); punch-ins on the face only at the 17 joins (cam 1.08; the app is never zoomed).
- Build: dry run no warnings; qa-combined static 0 errors (lint file-size note). Mix -14.3 LUFS, -2.4 dBTP.
- Render 386.24 s: qa-combined --render 0 errors, 0 warnings (no black/stray white frames, no pops, no empty takeover,
  -14.3 LUFS, -2.3 dBFS, Apple AAC).
- Watched: snapshots of the cold open, the name pill, every point card, caption highlights; 30 fps sheets of the Step 2
  card in/out (pane swings away under the gold light, title flips in; title flies through, app swings home). Audio
  measured, not listened to.
- Measured vs the benchmark: 21 designed beats after 1:00 in 5.4 min (v2: 18 in 7.0 min); hard cuts 2.0/min (ours move
  instead of cutting; the benchmark's 8.7/min comes from multi-camera talks and B-roll receipts we do not have yet);
  longest stretch without a designed beat 42 s.
