# Footage and music

## Footage

Best to worst: the user's own shoot of one subject, one stock creator's series
(same subject, location, and light), then mixed stock graded to match.

What the style needs:

| Role | What to find | Count |
| --- | --- | --- |
| Hero close-ups | Helmet, face, or product, front-on and centred, static or slow | 3 or more, for a matched run |
| Action | Wheelie, jump, drift: the whole subject in frame, clean background | 1-2 |
| Passes | A subject crossing the frame with motion blur | 1-2 |
| Profiles | Side-on rider or subject; sitting or standing with the vehicle | 2 |
| Plates | Sunset through bare trees, autumn trees, a highway at dusk, city lights, light trails | 4-6 |

Prefer landscape footage of at least 1920x1080 at 24-30 fps, with a clear
silhouette for cutouts and the subject fully in frame.

Sources with free licences that allow commercial use (check each site's current
licence before using it):

- **Pexels** (pexels.com/license): no API key is needed to download.
  `https://www.pexels.com/download/video/<id>/` redirects to the MP4. Search
  pages may block scripted fetches; browse them in a browser or through a web
  fetch tool. The download may be smaller than the page lists (for example,
  3364x1440 for a 3840x1644 original); probe the file you get.
- **Mixkit**, **Pixabay**, and **Coverr**: similar licences, each with its own terms.

Keep raw files in `video-projects/<slug>/assets/footage/raw/` (gitignored), and
record every clip in `assets/footage/SOURCES.md`:

```markdown
| File | Source page | Creator | Licence | Used as |
| --- | --- | --- | --- | --- |
| pexels-4608280.mp4 | https://www.pexels.com/video/man-on-a-motorbike-at-high-speed-4608280/ | 8K | Pexels licence | helmet-a, helmet-b |
```

The demo's picks, as a starting search: 4608280 and 4608281 (bike-mounted
helmet), 9606652 (black helmet), 9607286 (wheelie), 9607195 and 9606661 (sunset
rider, sitter), 4922672 (night side-tracking), 33825901 (pass-by), 33109039
(highway toward camera), 28209492 (dark garage), and plates 36509067, 36004894,
32638097, 34528208, 7437432.

The fast rebuild added more of Anastasia Shuraeva's stunt series, which keeps one
rider across the cuts: 9607153 (burnout at night), 9607149 (stoppie), 9607288
(stoppie toward the camera), 9607284 (night spin with helmet), 9606708 (two
riders), 9606709 (rider among towers, rear wheel), and 9606647 (bike in a
sunbeam). It also added 14305787 (vertical burnout in smoke, for a full-frame
slam), 5277739 (exhaust detail), and 19120614 (gloved hand on the lever). Fast
cuts need many short, distinct moments; one 20 s clip can supply three or four.

For slow-motion glides, the v3 rebuild used 9607195 at 4.5 s (the seated rider,
an orbit into a sun flare: the opening), 9606709 at 2.0 s (a tracking shot of him
riding past towers, 0.45x) and at 4.6 s (his helmet, 0.5x), and 33109039 at 2.7 s
(0.4x). Gimbal moves at 25 fps interpolate cleanly; check spinning wheels.

## Music

- Use a track the user owns or has licensed for the platform. The kit's audio
  library (`docs/AUDIO-LIBRARY.md`, `npm run audio:music`) is one source.
- The style needs a track with clear accents: drums, impacts, or risers. Run
  `scripts/hit-map.mjs` on a candidate before committing; you want 1-2 hits per
  second, a phrase, and ideally one gap before a big hit.
- Mix: music at full level, no voice. Keep loudness near -14 LUFS for social
  platforms, and check true peak with `ffmpeg -af ebur128=peak=true`.

### A reference's own audio

Users often want "the same music as the reference". Instagram and TikTok
"original audio" belongs to its creator. Extracting it for a private study or
timing demo is the user's call, but:

- keep it inside the gitignored project;
- record in `DESIGN.md` and `VERIFY.md` that it must not be published;
- for a publishable version, find a licensed track and replan against its hit
  map. The plan and shots carry over; only the times change.

## Never

- Never copy footage, audio, or frames into the kit, a style library, or a
  template. `npm run check` fails on media outside ignored folders.
- Never present stock footage as the user's own shoot or the reference creator's work.
