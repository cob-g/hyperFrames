# Worked teardown: the reference this skill was built from

A 17-minute YouTube walkthrough by Ryan, an AI UGC creator, of his workflow in the Vidorra app (edited with
Opus 5.5, supplied by the user on 2026-11-26). Studied for technique only: no footage, frames, faces,
clips or audio from it are in this skill. The private analysis (strips, frames, spectrograms, transcript)
stays in `video-projects/ryan-reference/reference/analysis/` (gitignored).

## Measured facts

- 1034.5 s (17:14), 1024x576 at 30 fps (WhatsApp re-encode; the master was likely 1920x1080), stereo
  44.1 kHz, audio band-limited to ~11 kHz by the re-encode. Picture area is the full frame (no bars).
- Average luma 0.68, saturation 0.04: a bright, near-neutral base (white app UI) with short dark,
  gold-accented takeovers.
- 160 visual-change events, 55 scored hard cuts. 18 of the first 30 events fall in the first 57 s.
- Hit map: 210 hits; only 17 have a picture change within 3 frames. Most hits are speech plosives and the
  UGC clips' own audio (dense clusters at 652-737 s and 845-930 s while generated UGC plays), not edits.
- Speech-gap level (clean gaps between 120-900 s): -42 to -46 dB RMS, with steady bands near 600-900 Hz
  and 1.3 kHz and soft transients about 0.65 s apart (likely a very quiet music bed, not proven).
- Transcript: local MLX Whisper large-v3-turbo (157 segments, word timestamps; private project folder).
- Colours sampled from frames: gold accent #FCD444 (arrow, chips), icon gold #ECBC34, number gradient
  white to #FCE48C, takeover background #010305 to deep navy, cards #14141C / navy, pill #1C1C24,
  facecam ring lime #A4CC74, caption pill ~#3C3C3C at ~85 % opacity with white text.

## Timeline of designed beats (watched on strips, 1 fps all; 4 fps for 0-60 s)

| Time | Spoken anchor | Picture | Sound (spectrogram) |
| --- | --- | --- | --- |
| 0.0-2.6 | "Hey and welcome to the channel" | Cold hook: four finished AI UGC clips, one every ~0.6 s, each a rounded portrait card floating over a blurred copy of itself | broadband whoosh per swap (0.35, 2.7 s) |
| 2.7-4.0 | "My name is Ryan" | Takeover: kicker "AI UGC CREATOR" (gold, tracked), giant white "RYAN", four UGC cards fan up from below; one-frame warm orange flash at 3.0 s | noise burst + low hit on the name |
| 4.0-5.6 | "November 24th, 7:50 pm Eastern" | Back to the app; facecam squircle bottom-right; captions only | — |
| 5.7-11.0 | "almost $500 in commission on a brand new account" | Takeover: kicker "TODAY · NOV 24", number counts $0→$83→$333→$440→$488→$499→$500 (ease-out), gold line chart draws in from the right, "IN COMMISSION" lands on "commission", pill "• BRAND NEW ACCOUNT" on "brand new account" | rising pitched tick ladder 6.7-7.6 s (1.7→5 kHz), a landing transient at 8.9 s, a bright chime with partials at 1.8/2.2/2.9 kHz at 11.3 s |
| 11.0-20.0 | "silver creator … two weeks ago … $30 away from hitting gold" | Overlay card on the dimmed, slightly blurred app: "SILVER → GOLD", silver coin, bar fills, chip "2 WEEKS IN" on "two weeks ago", flag "$30 TO GO" on "$30 away", gold coin lights up on "gold" | whoosh in, sustained tone while filling (17.6-18.3 s), high pop on the flag (25.6 s region) |
| 20.0-22.5 | "all through AI content" | Back to the app (un-dim) | whoosh out |
| 22.5-26.0 | "slideshows, organic posting" | Takeover: phone mockup per word ("SLIDESHOWS", "ORGANIC POSTING", one with a REC badge); a red X stamps each | two deny stamps |
| 26.0-28.0 | "all AI content, 8 to 15 second videos" | Fan of UGC phones, centre phone gold-framed, badge "100 % AI CONTENT", a 8s-15s slider under it | pop on the badge |
| 33.5-51.5 | career story | Overlay "ABOUT RYAN / From code to content": node per job (robot arm, shield, cart, sparkle) joined by a gold line that draws node to node, year chips ("9 YRS", "3 YRS", "~4 YRS", "6-7 MO") pop on the spoken numbers, last node is a filled gold tile | pop per node, tick per chip |
| 52.0-57.0 | "what I do, what I look for, and how to go about it" | Takeover over a blurred wall of UGC: "RYAN'S / MY AI UGC WORKFLOW" (MY AI UGC in gold gradient), three numbered cards land one per phrase | whoosh + three pops |
| 57-1034 | the tutorial | Screen recording full frame, facecam bubble bottom-right, one caption pill. Designed beats now every ~1-2 min | — |
| 80.6 | "this application called Vidorra" | Brand pill (gold icon disc, "VIDORRA / vidorra.io") with a curved gold arrow drawn to the URL bar | whoosh on the arrow |
| 112.5 | "So number one, motion control" | Section pill top-centre: gold disc icon, "01", "MOTION CONTROL / swap anyone into a clip" | pop |
| 254 | (picks up his phone) | Bubble grows and morphs circle → rounded square while he shows his phone | — |
| 367-372 | "it says sent … within two seconds it's in the editing app" | Takeover: phone with "SENT" chip → dashed arc → app thumbnail, "≈ 2 SEC" timer chip, "IN THE EDITOR" pill | pops on each chip |
| 506-509 | "jacket for jacket, hoodie for hoodie, t-shirt for t-shirt" | Overlay TIP card "Film in the same type of piece": YOU FILM IN → AI DRESSES IN rows, outline garment → gold garment + green check, one row per spoken pair | whoosh, check per row |
| 571 | "integrated with ElevenLabs" | Brand pill top-centre (no arrow) | pop |
| 597.5 | "moving on to AI videos" | Section pill "02 AI VIDEOS" | pop |
| 905-918 | "used about 88 credits … roughly $200 in commission, just one video" | Takeover: gold-framed phone playing the UGC result with tags (SEEDANCE 2.5 · 10 SEC · MIA), coin stack "88 CREDITS", dashed arrow, cash stack, $198→$200 count, "IN COMMISSION", pill "FROM JUST ONE VIDEO" | rising tick ladder again (~913 s) |
| 925.5 / 935.5 | "AI image" / "the queue section" | Section pills "03 AI IMAGE", "04 QUEUE" | pop |
| 1034 | "Thanks for watching" | Ends on the app; no end card | — |

## Why it works (ten lenses)

1. **State changes.** Three tiers. (a) Takeover: a full dark scene for a number, a name, a list (0-57 s,
   367 s, 905 s). (b) Overlay: a dark card over the app, dimmed to ~45 % and blurred a touch, so you
   stay "inside" the product (11 s, 33 s, 506 s). (c) Pin: a small pill or arrow on top of the live app
   (80 s, 112 s, 571 s). Plain cuts happen only into and out of takeovers; every other change is a fade or a
   pop.
2. **Anchors.** The facecam bubble is the one constant: bottom-right, same size, same lime ring, for 17
   minutes. Captions sit at one place (bottom centre). The app is never reframed. Graphics vary;
   positions do not.
3. **Layer stack.** App recording (full frame) → dim + blur layer (overlays only) → card / takeover →
   caption pill → facecam bubble on top (it even sits above overlay cards; it hides only for takeovers).
4. **Shape family.** Rounded rectangles with 20-28 px radius, pill chips, circles (coins, icon discs,
   bubble). One accent colour (gold) on navy-black; red only for "no", green only for "done". Icons are
   simple gold line or filled glyphs in a dark rounded tile.
5. **Base versus inserts.** The base is bright and neutral (the white app, sat 0.04); every designed beat
   is dark with gold light (radial glow behind the hero, gold gradient type). The contrast flip alone
   tells the viewer "this is a key fact". The gold matches the app's own yellow buttons, so the graphics
   feel native to the product.
6. **Sync.** Graphics follow words, not music: each label, chip and stamp lands on the word that names it
   (the counter's "IN COMMISSION" on "commission", "2 WEEKS IN" on "two weeks ago", one X per product
   word, one card per "what I do / what I look for / how"). 17/210 hit matches confirms this is a speech
   edit, not a beat edit.
7. **Builds and slams.** The number counter is the build: it eases out over ~2 s under a rising pitched
   tick ladder and lands with a chime. The slam is the name title (noise burst + flash). Money is always
   the climax (the $500 counter at 6 s, the $200 payoff at 913 s), and both use the same tick ladder, which
   makes the second one feel like a callback.
8. **Breathing.** After 57 s the edit relaxes into a plain walkthrough with 1-2 minute gaps between beats.
   The density curve is front-loaded: ~1 beat per 5 s in the hook, ~1 per 90 s in the body. The captions
   and the live bubble keep it from ever feeling static.
9. **Format.** 16:9 YouTube walkthrough. Captions short (3-7 words) in a dark pill, the phrase shown at
   once with spoken words full white and unspoken words dim (karaoke). The bubble keeps the human face on
   screen for trust; it grows to a rounded square when he shows something to the camera (254 s).
10. **Ending.** No end card: it ends on the app with "Thanks for watching". The polish is spent up front.

**Energy in one sentence:** the app and the bubble hold still while dark-and-gold graphics pop on the exact
spoken word with a small sound each, front-loaded into the first minute, and the contrast comes from
flipping a bright neutral screen to a dark, gold-lit card for every number that matters.

## Transferable rules

1. Front-load: 8-10 designed beats in the first 60 s (name, a proof number, a progress or status card,
   what-I-don't-do, a credibility timeline, the chapter list), then about one beat per 60-120 s.
2. Every beat is word-anchored: the element enters 0-0.15 s before its word; secondary labels land on
   their own words inside the same beat.
3. Three tiers only: takeover (numbers, names, lists), overlay card on the dimmed app (status, story,
   tips), pin (brand pills with arrows, numbered section pills). Pick the lightest tier that works.
4. One accent colour sampled from the product's own UI; dark navy-black cards; red = no, green = done.
5. Animated numbers always count with ease-out and a rising tick ladder, then land with a chime; money
   numbers get a pill underneath that qualifies them ("brand new account", "from just one video").
6. The facecam bubble is constant: same corner, same ring, above overlays, hidden only for takeovers;
   grows to a rounded square when the presenter shows something to camera.
7. Captions: one dark pill, short phrases, spoken words lit, never more than one line.
8. Each animated element gets its own small sound (whoosh in, pop on chips, tick ladder on counts,
   chime on landing, deny on X, check on done) under a voice-first mix; graphics never wait for music.
9. Reuse the money counter as a callback near the end to pay off the opening promise.
10. Numbered section pills (01, 02, 03 …) mark each chapter of the walkthrough at the moment it starts.

## Broken kit defaults, and why it stays coherent

- Kit tutorials keep the camera calm and graphics minimal; this style adds dark full-screen takeovers in
  a tutorial. It stays coherent because the takeovers are confined to the hook and money moments, and
  every one uses the same palette and type.
- Kit captions are usually two-line script text; here captions are short single-line karaoke phrases.

## Limits

- Watched: every 1 fps strip (22 sheets), 4 fps sheets for 0-60 s, full-size frames at 31 moments, the
  bubble every 4 s and at 2 fps around 140-164 s and 236-266 s.
- Audio: measured only (hit map, spectrograms of 0-30 s and ten beat windows, gap RMS). Not listened to.
  The exact SFX samples, the presence and style of a music bed, and the voice processing are inferred.
- The reference is a 1024x576 WhatsApp re-encode: fonts are identified by look (a heavy geometric grotesk
  such as Inter/Archivo Black for titles, a clean sans for captions), not by metadata.
- Animation curves were judged from 4 fps strips (enter ~0.3-0.5 s, ease-out); exact durations are
  approximate.
