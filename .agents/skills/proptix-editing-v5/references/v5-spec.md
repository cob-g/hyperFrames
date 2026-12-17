# The v5 finish: every setting and why it is there

v5 is the client-approved version of Proptix "Operator Launch, Lesson 02: Confirm your strategy", delivered as
`video-projects/proptix-lesson02-client/proptix-lesson02-essential-tutorial-aus-v5.mp4` (2:21). It was built
in `video-projects/proptix-style-skilltest-v11` (the reference project: plan, voice, assets, VERIFY.md).
The user said: "ok I love it".

How it got there (2026-11-17/18): three tier samples (Essential, Professional, Signature) -> the Essential
was chosen and revised round by round. Each row below is a request from the user; the value is what they
approved. Keep them all unless a new brief says otherwise.

## Audience and tone

- Adults 30+, a professional course lesson. Calm, readable, never flashy.
- No text under 22 px. Body text #33435A, muted #5C6A7E. Dimmed items stay at 55 % (not 35-45 %).

## Opening (the most specific part of v5)

| Time | What the viewer sees | Why |
| --- | --- | --- |
| 0-~4.8 s | The client's designed cover image, completely still. No captions, no animation, no lockup. The voice starts at 0.6 s ("Welcome to Lesson Two...") | "the first 0-5 seconds is stale"; the still works as the thumbnail |
| ~4.8-5.2 s | The still dissolves (0.4 s) into chapter 1, starting 0.45 s before its first phrase | "the moment that script 'we'll look at your goal' the still screen should fade" |
| 5.2 s on | Chapter 1: a navy statement. Kicker (waits for the dissolve) + headline, then one glass card per topic with a glowing cyan icon ring (`rings` beat), each on its spoken word. Captions start here | "the goal, budget and target market should be in next screen"; "caption ... visible the moment that next screen visible" |

- The cover image is supplied by the client (16:9; scale it to exactly 1920x1080), or generated in the same design
  with `px5-cover.mjs` (every series: "LESSON 0N" pill, never "STEP"; the proptix.ai logo lockup and the rest of the left
  side never change, only the right side is dynamic: `"illustration": "corners"`). The panel drawing and the rings
  are the lesson's own subject (`scene`, `rings`), never the same panel on every lesson. Do not draw over it, do
  not animate on top of it, do not put captions on it (user feedback on v10).
- The voice is paced so chapter 1's phrase lands at ~5.25 s (`px5-voice.py --land`), but never with a dead pause:
  when the welcome line before it is short ("Welcome to the EC Operator Deal Path." ends at ~2.6 s), land the phrase
  ~0.8 s after that line ends (3-4 s) instead of padding silence to 5.25 s. The still then holds ~3 s. (Operator Deal
  Path L02 v2: "the pause at the beginning just to get the 5 second stillness is noticeable".)

## Chrome and brand (theme "tutorial")

- A thin progress line on the top edge.
- The brand lockup top left on every page after the cover: the logo mark + live "proptix.ai" (Outfit 700,
  38 px). The name switches colour with the page (ink on the light page, #F8FCFF on navy). It fades out at the
  end card, which shows its own large lockup.
- Next to it the series label ("Operator Launch · Lesson 02"); on the right a pill "Step n of N · <kicker>".
- Lesson headlines in Outfit, with a step badge (01-06) beside them; the accent word in brand blue with a soft
  highlight. The badge rises with its headline.
- Logo mark: `video-projects/proptix-style-skilltest-v11/assets/brand/proptix-mark.png` (cropped from the client
  logo `video-projects/Technology-tutorial-v2/assets/brand/logo.png`, whose text is dark navy, so the name is
  live text instead). Brand display name is "proptix.ai" (lower case).

## Colour

Client palette (from their opening reference): background navy #001D43, secondary #003877, primary #008AFA,
accent #00B0F3, headings #F8FCFF, descriptions #B8D0E8. Every navy surface uses #001D43. Lesson pages stay on
the light page #F4F8FE.

## Lesson pages

- Cards are flat with a 1.5 px border (#D6E2F0), radius 14, icons in round tiles.
- Focus = a selected row (7 px blue left bar + light fill), not an outline; other items dim to 55 %.
- Takeaways are "Key takeaway" boxes (#EAF5FF, blue left bar), not navy banners.
- Spacing "airy": more room under the chrome, between rows, cards and beats.
- Motion "simple": no blur on enters/exits/dims, no overshoot on pops, headlines rise as one line.

## Captions

- The ORIGINAL navy pill: #1A334D at 96 %, white Inter 600 44 px, centred at y 940-1022, one line of at most
  42 characters, brand keywords in sky #7ED8FF. ("lets bring back the old dark navy blue"; the near-black pill of
  v5-v9 drafts was rejected.)
- Captions use the script's words; the transcript only times them.
- No captions over the opening still.

## Closing

- Navy outro: the title, a "Lesson summary" checklist that ticks on each spoken item, the closing lines, and an
  "Up next: Lesson 03" card on "In Lesson Three".
- End card: the full lockup (logo mark 128 px + "proptix.ai"), the "Lesson complete" line and the next lesson.
  No illustration.

## Sound

- NO music bed ("lets remove the bg sound thats not needed").
- UI effects kept but quiet ("too loud", then "still too loud"): pops about -25 dB under the voice. Per-kind
  gains: hit -10, resolve -8, complete -8, land -9, wipe -4, check -10, pop -9, rise -4, tick -3, swish -3,
  click -2 dB; glide muted.
- Master -16 LUFS, about -1.5 dBTP.

## Voice and pacing

- Voice: HeyGen, Australian, "Sage". The user records the HeyGen preview as a screen recording; extract its audio.
  A bad line is fixed with a new HeyGen take of that whole scene, spliced in inside the scene gaps with its level
  matched (v5: +0.34 dB).
- 0.6 s lead-in; scene gaps of 2.5 s or more become 1.4 s chapter breaks; every other pause stays as spoken
  ("natural pause only": no inserted holds after completions); a silent quick check gets 2.2 s.
- Force-align before building; keep word order monotonic (the "ninety-day plan" stutter came from an aligner
  that placed "90" after "day plan", and a cutter that replayed audio). After any voice change, transcribe the
  final render and compare it with the script (`px5-check-script.py`); v5 scored 1.000.
- This voice's "We'll" is usually transcribed "You'll". Anchors must match the transcript; captions still show
  the script.

## Deliverable

1920x1080, 30 fps, `--quality high`. Lesson 02 runs 141.5 s with 10 chapters.
