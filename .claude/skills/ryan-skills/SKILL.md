---
name: ryan-skills
description: "Ryan-skills: edit a screen recording plus a facecam into a creator walkthrough in the style of Ryan's \"My AI UGC workflow\" video, in HyperFrames, 1920x1080. The app recording fills the frame; the presenter sits in a round facecam bubble bottom-right (lime ring, glow that follows the voice, grows into a rounded square when he shows something to camera); captions are one dark pill whose words light up as they are spoken; dark navy and gold motion graphics land on the exact word: a cold hook of results, a name title with a flash, animated money counters with a rising chart, Silver to Gold progress bars, red-X 'what I don't do' phones, a career timeline, numbered chapter cards, brand callouts with curved arrows, '01 SECTION' pills, tip cards, 'sent in 2 seconds' flows and a credits-to-cash payoff. Every animated element has its own synthesized sound (whoosh, pop, rising tick ladder, chime, cash, deny, check, fill, draw, morph) under a voice-first -14 LUFS mix. Graphics are front-loaded (8-10 in the first minute, then one every 1-2 minutes). Use for 'Ryan-skills', 'Ryan style', a YouTube tutorial or workflow walkthrough with a facecam bubble, a screen-recording explainer with word-by-word captions and animated counters or progress bars, creator, AI UGC, SaaS, side-hustle or income walkthroughs, or 'edit it like the Ryan video'."
---

# Ryan-skills

Screen recording + facecam bubble + word-by-word captions + dark/gold motion graphics, each with its own
sound. Built from a teardown of Ryan's 17-minute "My AI UGC workflow" walkthrough
([references/teardown.md](references/teardown.md)); everything here is original (code, icons, sounds),
nothing from that video is copied.

## Why the style works

1. **Front-loaded proof.** The first minute is a run of designed beats (name, a money counter, a progress
   bar, "what I don't do", a career timeline, the chapter list), about one every 5 s. After that the
   walkthrough breathes: about one beat every 1-2 minutes, mostly small pills.
2. **Graphics follow words, not music.** Each label, chip, X and card lands on the word that names it.
   Only 17 of 210 audio hits in the reference had a picture change: it is a speech edit.
3. **One contrast flip.** The base is a bright, neutral app; every key fact flips to a dark navy card lit
   with gold. The gold is the product's own accent, so graphics feel native to the app.
4. **Constant anchors.** The face bubble (same corner, same size, same lime ring) and the caption pill
   never move. Graphics vary; positions do not.
5. **Three tiers, lightest first.** Takeover (numbers, names, lists) > overlay card on the dimmed app
   (status, story, tips) > pin on the live app (brand callout, section pill).
6. **A sound for every element.** Whoosh in, pop on chips, a rising tick ladder under counters, a chime or
   cash on landing, deny on an X, check on done, all quietly under the voice.
7. **Callback.** The opening money counter returns as the payoff near the end, with the same ladder.

## Inputs

- **Screen recording** (16:9; 1920x1080 or larger), **facecam** of the same take, and the **voice** (the
  facecam's mic track or a separate WAV). Both videos must be in sync: record them together (OBS with two
  outputs, or a recorder that saves screen and camera separately) or clap once on camera at the start.
- Results to show (finished clips, screenshots), the product's accent colour, and the numbers the
  presenter will say (so counters match the voice exactly).
- Use the original exports of the results. If a clip has to be cropped out of a screen recording (an app's
  player), crop 3 px INSIDE the player's edge and measure the edge rows and columns against the rows 12 px in:
  any difference is the player's border, and it shows as a bright line along the card's edge, most of all on
  dark clips (owner caught it on a night street clip).
- **Footage that already has a bubble or captions burned in** (an earlier export): `screen.crop` cuts them
  off (e.g. `[0, 0, 852, 479]` of a 1024x576 file: the top-left 16:9 area above the captions and left of the
  bubble) and our captions go back on top. KEEP the footage's own bubble as it is (owner: "the raw has that,
  leave that"): crop its exact pixels 1 px inside its ring (measure the ring box first), place them at the
  raw's own size and corner, `"ring": false, "glow": "edge"`, `radius` a little rounder than the ring.
  Never re-draw a ring around it, and never include app pixels outside the ring: over a dimmed app they
  read as a pale halo. Tested on the
  first minute of Ryan's raw (`video-projects/ryan-test-raw`).

## Workflow

1. **Project.** `npm run new-video -- <slug>`. Raw files stay untouched in `assets/media/`.
2. **Sync and stack** (when screen and cam are separate files): put them side by side in one file so every
   cut hits both at the same frame:
   ```bash
   ffmpeg -i assets/media/screen.mp4 -itsoffset <cam_offset> -i assets/media/cam.mp4 -filter_complex \
     "[0:v]scale=1920:1080,setsar=1[s];[1:v]scale=-2:1080,setsar=1[c];[s][c]hstack[v]" \
     -map "[v]" -map 1:a -c:v libx264 -crf 16 -c:a aac work/stack.mp4
   ```
3. **Clean the talk** with the kit's `cut-silences` then `cut-mistakes` on `work/stack.mp4` (review-gated,
   their retimed transcript feeds step 5). Then split the cut file back:
   `crop=1920:1080:0:0` → `assets/media/screen-cut.mp4`, `crop=iw-1920:1080:1920:0` →
   `assets/media/cam-cut.mp4`, and the audio → `assets/audio/voice.wav`.
4. **Transcribe** with the user's chosen provider (`docs/TOOLS-AND-API-KEYS.md`; local MLX Whisper works
   offline) into `assets/transcript.json` with word timestamps. Reuse the retimed transcript from the
   cutters when it exists; never mix original and cut timestamps.
5. **Beat sheet.** Read the transcript and mark the moments (the "use it when" column of
   [references/plan-format.md](references/plan-format.md)): every money or growth number, the name, a
   status/goal, things he does not do, the backstory, the agenda, each product named, each new section,
   each tip, each "it only takes X", and the final result. Aim for 8-10 beats in the first 60 s, then a
   pill or callout at least every 2.5 minutes. Keep takeovers under ~9 s; the app and face carry the video.
   Long walkthroughs: the big designed beats must not stop after the first minute (owner: "why are the graphics
   only at the beginning"). Give each real highlight one takeover or overlay, about one every 1.5-2 minutes: a
   feature list he names (`chapters` cards on each word), a striking result (`phones` with a badge), a roster or
   list (`chapters`), a prompt or rule (`tip`); pins in between. Still a tutorial: never two takeovers in a row.
6. **Plan.** Write `ryan-plan.json` (start from [templates/ryan-plan.example.json](templates/ryan-plan.example.json)).
   Anchor every time to a spoken phrase, not a number, so beats land on the word. Set `accent` from the
   product UI, `bubble.face` to frame the face, and `bubble.states` where he shows something to camera.
7. **Dry run:** `node .claude/skills/ryan-skills/scripts/build-ryan.mjs <project> --dry` prints each beat
   and part with the words spoken there. Read every line: a chip must appear on its own word, not an
   earlier mention (use `#2`). Fix every warning.
8. **Build** (without `--dry`), then `node scripts/preflight.mjs <project>` and `npx hyperframes lint`
   from the project (both must be clean), preview in Studio, render a draft, and run the gates below.

## The style

| Element | Spec |
| --- | --- |
| Canvas | 1920x1080, 30 fps; screen recording full frame (`fit: contain` for odd sizes) |
| Palette | base = the app; graphics on #04060B with a gold glow (top) and navy glow (bottom); accent #FCD444 (sample from the product), edge #D9A00F, red #EF3E4F = no, green #2EC46B = done, bubble ring lime #A4CC74 |
| Type | Inter 900 for titles, numbers (tabular) and labels; tracked uppercase gold kickers (0.32em); captions Inter 600 44 px |
| Facecam bubble | 290 px circle or squircle (27 % radius), bottom-right 40 px in, 7 px lime ring, steady soft glow; part of the base layer: it never pops, shrinks or slides (owner: "the avatar animation should not be like that"); takeovers simply cover it, overlays dim the app under it; optional morph to a larger squircle when he shows something to camera |
| Captions | one dark pill (rgba(38,39,43,.86), radius 16) 34 px above the bottom; ≤ 6 words / 34 chars; spoken words 100 %, unspoken 40 %; product names gold |
| Motion | every entrance is a focus pull: blur 8-18 px → sharp, opacity, a short drift (cards 60 px up, chips 10 px), power3.out / expo.out, 0.4-0.75 s; never back.out or bounce (owner: "not as smooth as the reference"); the blur exists only while entering |
| Takeover | the app CUTS to the dark takeover under a fast gold streak (crosses in ~0.2 s, whoosh); takeovers leave by a cut back to the app, the light-leak white flash (`exit: "flash"`), or, when another takeover follows, by dropping ~240 px out of frame as they blur (`drop`); the next takeover's cards rise from below the frame; captions hidden; the chapter wall drifts right to left |
| Rise and settle (`riseIn`) | every card that comes up from below (title fan, chapter cards, compare phones) rises decelerating, travels PAST its spot, then eases back down onto it (owner: "smooth pop up coming down"). Measured on the reference by tracking card edges per frame: title cards rise ~0.46 s (power1.out) from below the frame, overshoot ~52 px, settle 0.4 s sine.inOut, then float up ~8 px; chapter cards rise 0.32 s (power2.out), overshoot ~60 px, settle 0.4 s; compare phones overshoot ~26 px. Verify a render by tracking the same edges on ours and the reference |
| Frame-matched beats (first minute) | title: name letter by letter ~45 ms apart, four LARGE cards (320x532, a fan ~63 % of the width tucked under the name) rise from below with the outer cards first and their tilt easing out; counter: kicker, "$0" resolves from blur, ease-out count ~1.3 s, jagged gold chart revealed left→right through the second half, glow pulse on landing, label resolves word by word, dark pill, white-flash exit; compare: phones rise from below the frame, X stamps land at 2.3x blurred and snap in 0.2 s; phones: gold phone rises, side cards swing out from behind it, badge with ✦, then the sides blur away for an 8s–15s range slider with a running playhead and time; timeline: tile on the role word, company name sharpens on its own word; chapters: cards 410x253 at y 628 rise and settle; title band at y 330 over a dim, heavily blurred strip of separate 206x412 cards drifting right to left |
| Opening (reference 0-3.3 s) | hook: the first card slowly pushes in; at each swap the next card lands on top oversized (1.3x), blurred and over-bright while a white light streak crosses the frame, then pops down to size and sharpens in ~0.3 s (owner: "the other card is popping down… with a white light sweep"), with a shutter tick; a low rumble bed under it all; name: gold streaks + rising zip, letters resolve one by one (R, RY, RYA, RYAN), cards rise, kicker last; exit: a warm light leak (orange → magenta → purple) blooms into a white flash on a riser + deep flash hit, then the app fades in from white (`exit: "flash"`, default for `title`; usable on any takeover). Owner: "get that transition like a white flash… and that sound instead of whooshing" |
| Overlay | app dims to 42 % and blurs 6 px over 0.45 s; card 40 px radius focuses in (blur 14 → 0, 26 px rise, 0.65 s); timeline lines and dots run behind the tiles |
| Pin | pill 118 px tall, gold disc icon, focuses in from 24 px above, then a gloss highlight sweeps across it; curved gold arrow draws in 0.45 s |
| Counter | ease-out cubic over 1.6-2 s, per-frame text, gold chart line draws beneath, label and pill on their words, 1.08 bump on landing |
| Sound | [references/sound-map.md](references/sound-map.md): one modern sampled sound per element (the kit's bundled SFX, layered and pitch-stepped; synthesized fallback), ducked, -14 LUFS, re-measured until it lands, through a 4x-oversampled true-peak limiter at -2 dBTP (headroom for the AAC encode) |

## Gates before delivery

- Lint and preflight clean (0 errors, 0 warnings): media without an `id` renders frozen; too many heavy
  CSS layers (blur filters, radial gradients) render black, which is why blurred backgrounds are made
  offline and takeovers share one backdrop.
- Dry run: every part lands on its own word; no beat overlaps; first-minute density 6-10.
- Watch a 2 fps strip of the draft (`ffmpeg -i draft.mp4 -vf "fps=2,scale=320:-1,tile=6x8" strip_%02d.png`)
  and full-size frames of every beat: no text over the chart line, card or bubble; no clipped titles;
  chips uppercase; no caption flashes between back-to-back takeovers; the face is centred in the bubble.
- Numbers on screen equal the numbers spoken.
- Audio: `ffmpeg -i draft.mp4 -af ebur128=peak=true -f null -` gives about -14 LUFS and a peak below -1 dB;
  look at a spectrogram of a counter: the tick ladder must be visible above the voice floor. Listen when an
  audio-capable review is possible; record in VERIFY.md what was measured and what was heard.

## Do not

- Do not reuse the reference's footage, faces, UGC clips, logos or audio; the user's own recordings and
  results go in.
- Do not put graphics on music beats or invent numbers; every graphic is said.
- Do not move the bubble or captions around; do not zoom the app (the reference never does).
- No sound on progress-bar fills (owner: annoying); the fill is silent unless `"fillSound": true`.
- Before showing a render, build reference-vs-ours 30 fps sheets of every beat in the first minute (same crop,
  same time window) and fix any entrance, exit or layout that is not the same: the owner's standard is "the
  replication of the reference's editing style; if an animation is not as smooth and polished, fix it".
- Do not stack takeovers for more than ~9 s or fill the walkthrough with them; after the first minute use
  pins and short overlays, plus one designed takeover at each real highlight (~every 1.5-2 minutes).
- Do not hand-edit `index.html`; change the plan and rebuild.

## Files

- [scripts/build-ryan.mjs](scripts/build-ryan.mjs): plan → `index.html` (one paused timeline), effects stem,
  mix, `work/cues.json`; phrase-anchored times; `--dry` said-vs-shown report and warnings.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sound palette and stem renderer; `--palette <dir>` to audition.
- [assets/ryan-kit.css](assets/ryan-kit.css): bubble, captions, tiers, cards, coins, phones, chips, pills.
- [templates/ryan-plan.example.json](templates/ryan-plan.example.json): a 46 s plan that uses all 13 beat
  types (the demo built and rendered when this skill was made).
- [references/plan-format.md](references/plan-format.md): every field and beat type.
- [references/sound-map.md](references/sound-map.md): the sound for each element, levels, mix rules.
- [references/teardown.md](references/teardown.md): the measured and watched breakdown of the reference.
