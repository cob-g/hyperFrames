# Scene 01 verification

Composition [s1-open.html](../../compositions/s1-open.html) covers 00:00.00–00:45.00 in a single HyperFrames timeline. The hand-drawn [street illustration](../../assets/s1/golden-hour-street.svg) also supplies the thumbnail crops in the mock listings and course player. The host portrait is a labelled silhouette for the pending HeyGen avatar and name.

## Picture and timing

| Absolute time (s) | Beat |
| --- | --- |
| 0.00–4.20 | Australian street at golden hour. Slow push and rise. Open-home sign slides onto the footpath at 2.00. |
| 4.20–14.40 | Browser at 4.20, tab count at 4.72, spreadsheet at 5.60, course at 9.40, paused badge at 9.86, inbox at 10.88, sticky notes at 11.06 and 11.88, phone at 11.40 and message at 12.32. The thread draws from 4.40 to 13.00. The statement reveals from 12.60 to 14.11. |
| 14.40–16.20 | Brief freeze, then the thread snaps taut at 14.60. Cards fall away while the bright node crosses the line. |
| 15.04–21.40 | “Sound familiar?” followed by “Not short on information.” at 18.25 and “Short on a way to connect it.” at 20.46, leading the corresponding spoken words by about one frame. |
| 22.00–40.40 | Host silhouette with lower third at 23.00. Enterprise Circle welcome at 25.14. Learning, Research, Analysis, People and Action join the thread at 33.26, 34.00, 34.80, 35.56 and 36.26. They converge on the house from 37.32. |
| 40.40–45.00 | Thread moves into the ring drawing at 40.79. The Proptix mark and wordmark enter at 41.59. “Property investing. Reimagined.” enters at 42.94 and holds through the scene boundary. The title’s line sits at y=483, aligned to Scene 02’s opening line. |

## Suggested sound effects

| Time (s) | Cue |
| --- | --- |
| 0.00–4.20 | Distant mower and birds. |
| 2.00 | Soft wooden sign landing. |
| 4.20, 5.60, 9.40, 10.88, 11.06, 11.40, 11.88 | Browser, sheet, course, inbox, first sticky, phone and second sticky arrivals. Keep the close arrivals light. |
| 4.72, 9.86, 12.32 | Tab counter tick, pause click, soft text arrival. |
| 14.60, 14.66 | Signature thread pluck, followed by a short falling whoosh. |
| 21.90, 37.32, 40.40 | Soft whooshes into the portrait, into the house, and from the house into the rings. |
| 40.99, 41.13, 41.26, 41.39, 41.57 | Light ring ticks, one per label. |
| 41.59, 42.46, 42.94 | Proptix mark hit, ring collapse whoosh, soft title hit. |

## Verification results

- Project preflight passed. HyperFrames lint reported **0 errors and 3 warnings**. Two warnings refer to root caption track density on tracks 20 and 21. The scene file triggers a size advisory because its six beats share one SVG thread and timeline.
- HyperFrames Check passed with no runtime or motion issues, no layout issues across 14 sampled frames, and all 70 contrast checks passing.
- The animation map flagged intentional layering during the street dim, window drop, chip gather, and title hold. Longer tweens are the drawing and camera drift. The pause around 16–17 s holds the question and taut thread.
- All 11 hero PNGs were captured at 1920×1080 and visually reviewed. The logo loaded at 41.8 s. I also checked the full disconnected statement, the gathering chips, and the title handoff on transition frames.
- I checked six frames in nonchronological seek order. Five matched pixel for pixel. The 1.5 s street shot varied by 143 pixels at the illustration edges, with a maximum channel difference of 9 out of 255.

| Time (s) | PNG |
| --- | --- |
| 1.5 | [Street push](frame-00-at-1.5s.png) |
| 3.5 | [Open-home sign](frame-01-at-3.5s.png) |
| 8.6 | [Tabs and spreadsheet](frame-02-at-8.6s.png) |
| 12.8 | [Window pile](frame-03-at-12.8s.png) |
| 15.4 | [Sound familiar?](frame-04-at-15.4s.png) |
| 18.8 | [Information](frame-05-at-18.8s.png) |
| 21.0 | [Connect](frame-06-at-21s.png) |
| 26.0 | [Host and welcome](frame-07-at-26s.png) |
| 36.6 | [Five connected chips](frame-08-at-36.6s.png) |
| 41.8 | [Rings and Proptix mark](frame-09-at-41.8s.png) |
| 44.2 | [Title and taut thread](frame-10-at-44.2s.png) |
