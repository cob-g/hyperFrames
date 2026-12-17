---
name: ryan-skills
description: "Ryan-skills (the Classic style): edit a screen recording plus a facecam into a creator walkthrough in the style of Ryan's \"My AI UGC workflow\" video, in HyperFrames, 1920x1080, in one run that reproduces the owner-approved Classic edit (video-projects/ryan-full-edit/renders/Classic.mp4). The app recording fills the frame; the presenter's facecam bubble sits bottom-right (the footage's own lime-ringed bubble is kept and its shape changes are followed); captions are one dark pill whose words light up as spoken; dark navy and gold motion graphics land on the exact word: a cold hook of results, a name title with a white-flash exit, money counters with a rising chart, Silver to Gold progress, red-X 'what I don't do' phones, a career timeline, chapter cards, brand callouts with curved arrows, section pills, a feature hub, a realism checklist, the app's prompt typed word by word, a saved-assets vault, tip cards, and a simple 'Thanks for watching' end slate. Each graphic format appears once; later takeovers leave on a gold light. Every element has its own sound (the reference's own bubble pop on every rising card, no zips or risers), voice-first -14 LUFS, no music. Includes media prep (split, bubble detection, caption fixes) and a QA layer that checks the owner's rules after the build and the render. Use for 'Ryan-skills', 'Ryan style', 'Classic', 'edit it like the Ryan video', a YouTube tutorial or workflow walkthrough with a facecam bubble, a screen-recording explainer with word-by-word captions and animated counters, or creator, AI UGC, SaaS, side-hustle or income walkthroughs. For vertical Shorts/Reels in the same style use ryan-reels."
---

# Ryan-skills (Classic)

Screen recording + facecam bubble + word-by-word captions + dark/gold motion graphics, each with its own sound.
Built from a teardown of Ryan's 17-minute "My AI UGC workflow" walkthrough ([references/teardown.md](references/teardown.md)),
then refined over every owner note on the full edit. The approved result is **Classic**
(`video-projects/ryan-full-edit/renders/Classic.mp4`, 7:45). This skill rebuilds Classic byte for byte from its plan,
and its defaults are Classic's choices, so a new video gets the same style in one run:
[references/classic-recipe.md](references/classic-recipe.md) is the beat sheet to copy.

## Why the style works

1. **Front-loaded proof.** The first minute is a run of 8 designed beats (results, name, a money counter, a status
   bar, "what I don't do", the body of work, the backstory, the chapters), about one every 7 s.
2. **Graphics follow words, not music.** Each label, chip, X and card lands on the word that names it.
3. **One contrast flip.** The base is the bright app; every key fact flips to a dark navy card lit with gold.
4. **Constant anchors.** The face bubble and the caption pill never move. Graphics vary; positions do not.
5. **Three tiers, lightest first.** Takeover (numbers, names, lists) > overlay card on the dimmed app (status,
   story, tips) > pin on the live app (brand callout, section pill).
6. **Highlights keep coming.** After the first minute the walkthrough breathes (pins), but each real highlight
   gets one designed takeover or overlay, about every 1.5-2 minutes, each in a format not seen before.
7. **A sound for every element**, quietly under the voice; the reference's own bubble pop on every card that rises.
8. **A clean exit.** Later takeovers leave on a gold light; the video ends on a simple end slate.

## Inputs

- **Ryan-style raw export** (the usual case): one 16:9 file with the app, the presenter's lime-ringed bubble
  bottom-right and burned-in captions. `prep-ryan.mjs` finds the bubble, crops the 16:9 area above the captions and
  left of the bubble, and keeps the bubble's own pixels (owner: "the raw has that, leave that").
- **Separate screen + facecam** (16:9 screen 1920x1080+, a cam of the same take, the voice): stack them side by
  side before cutting so every cut hits both (see "Separate files" below).
- Results to show (finished clips, screenshots, original exports), the product's accent colour, and the numbers
  the presenter says (counters must equal the voice).
- Clips cut out of an app's player: crop 3 px INSIDE the player's edge (its border shows as a bright line on dark
  clips; the QA flags it).

## One-run workflow

Run every step; each has a check. Commands are from the repo root; `P=video-projects/<slug>`.

1. **Project.** `npm run new-video -- <slug>`; the raw goes to `$P/assets/media/raw.mp4` untouched.
2. **Words.** Transcribe with the user's provider (`docs/TOOLS-AND-API-KEYS.md`; local MLX Whisper works offline),
   then force-align so captions pop on the spoken frame:
   `~/.cache/hyperframes/align-venv/bin/python -I .agents/skills/church-text-effect/scripts/align-words.py $P/assets/media/raw.mp4 <whisper.json> --out $P/work/transcript-aligned.json`.
3. **Cut.** `cut-silences` (gap 0.55 s, breaths kept) on the aligned words → `work/raw.silenced.mp4`; then
   `cut-mistakes` on that file and its retimed transcript. Read the whole transcript yourself too: retakes,
   false starts, fillers before a restart, and an export that stops mid-sentence (end on the last complete line).
   Record every decision in `work/CUT-REVIEW.md` and `work/approved-cuts.json`; intentional repetition stays.
   The result: `work/raw.clean.mp4` + `work/source.mistakes-transcript.json` + `work/source.mistakes-edl.json`.
4. **Prep.** Write `work/prep.json` with the brand spellings and spoken tokens, e.g.
   `{ "spell": { "Vidora": "Vidorra", "Fedora": "Vidorra" }, "merge": [["at clip one", "@clip1"], ["at character", "@character"]] }`,
   then `node .agents/skills/ryan-skills/scripts/prep-ryan.mjs $P`. It writes screen.mp4 (+5.6 s held tail for the
   end slate), voice.wav, cam.mp4 (the bubble 1 px inside its ring), assets/transcript.json (fixed words), the
   bubble's shape changes, and the plan's media fields. **Look at `work/prep-check.png`**: blue box = screen crop
   (no burned captions, no bubble inside), red box = bubble crop (ring just inside).
5. **Beat sheet.** Read the transcript and map it onto the Classic recipe
   ([references/classic-recipe.md](references/classic-recipe.md)): the 8-beat first minute, a callout on the product
   name, one designed takeover/overlay per highlight (hub, checks, prompt, vault, tip, flow, payoff), section pills
   on numbered steps, callouts on claims and timings, the end slate. Every format once.
6. **Plan.** Write the beats into `ryan-plan.json` ([references/plan-format.md](references/plan-format.md)). Anchor
   every time to a spoken phrase (`"They have everything-0.1"`), never a bare number; a chip on its own word
   (`#2` for a later mention). Later takeovers get `"exit": "gold"`.
7. **Dry run.** `node .agents/skills/ryan-skills/scripts/build-ryan.mjs $P --dry` prints every beat and part with
   the words spoken there. Read every line; fix every warning.
8. **Build + QA.** `node .agents/skills/ryan-skills/scripts/build-ryan.mjs $P` then
   `node .agents/skills/ryan-skills/scripts/qa-ryan.mjs $P`. Fix every ERROR (rebuild, rerun) and read every
   warning. **Look at `work/qa/beats-sheet.png`**: one frame per beat, taken from the page itself.
9. **Render**, from the project dir (`cd $P`): `npx hyperframes render . -o renders/<name>-render.mp4 --quality standard`
   (a 7:45 edit takes ~7 min), then remux the mix with Apple AAC so the encode cannot push the peak over -1 dBTP:
   `ffmpeg -i renders/<name>-render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac_at -b:a 192k -ar 48000 -movflags +faststart -shortest renders/<name>.mp4`.
10. **QA the render.** `node .agents/skills/ryan-skills/scripts/qa-ryan.mjs $P --render renders/<final>.mp4`
    (black/white frames, one-frame pops, empty takeovers, loudness, peak), then look at the transition sheets and
    strips in `work/qa/`. Record what was measured, watched and heard in `$P/VERIFY.md`.

**Separate files** (no baked bubble): stack before cutting,
`ffmpeg -i screen.mp4 -itsoffset <cam_offset> -i cam.mp4 -filter_complex "[0:v]scale=1920:1080,setsar=1[s];[1:v]scale=-2:1080,setsar=1[c];[s][c]hstack[v]" -map "[v]" -map 1:a -c:v libx264 -crf 16 -c:a aac work/stack.mp4`,
cut that, split it back (`crop=1920:1080:0:0` → screen, `crop=iw-1920:1080:1920:0` → cam), then run prep-ryan with
`"bubble": false` in `work/prep.json` and set `plan.cam` + `bubble.face` by hand.

## The style

| Element | Spec |
| --- | --- |
| Canvas | 1920x1080, 30 fps; the screen recording full frame (`screen.crop` 16:9 for raw exports) |
| Palette | graphics on #04060B with a gold glow (top) and navy glow (bottom); accent #FCD444 (sample from the product), edge #D9A00F, red #EF3E4F = no, green #2EC46B = done, bubble ring lime #A4CC74 |
| Type | Inter 900 for titles, numbers (tabular) and labels; tracked uppercase gold kickers; captions Inter 600 44 px; `*word*` in titles = gold |
| Facecam bubble | part of the base layer: never pops, shrinks or slides; takeovers cover it, overlays dim the app under it. A kept raw bubble: its own pixels, `ring: false`, `glow: "edge"`, its own size and corner, and its shape changes followed on the exact frame (`states` with `instant`, the bubble sound). A drawn bubble: 290 px circle, lime ring, steady glow |
| Captions | one dark pill 34 px above the bottom; ≤ 6 words / 34 chars; spoken words 100 %, unspoken 40 %; brand names and prompt tokens gold |
| Motion | every entrance a focus pull (blur → sharp, short drift, power3/expo out, 0.4-0.75 s); cards from below rise past their spot and settle back (`riseIn`); never bounce or back.out |
| Takeover in | the app CUTS to the dark takeover under two gold streaks |
| Takeover out | first minute: cut, `drop` into the next takeover, or the light-leak white flash (title, counter); after the first minute: `gold` (the scene softens and grows 4 % as gold streaks cross, the app is back behind them) |
| Overlay | app dims and blurs 6 px over 0.45 s; card focuses in; fades out |
| Pin | pill 118 px, gold disc icon, focuses in from above, gloss sweep; optional curved gold arrow |
| Ending | `endslate`: the last frame dims (bubble stays), a gold line draws from the centre, "Thanks for watching" focuses in with a small kicker, one glint, fade to black. Nothing else (owner rejected the title again, a staircase recap, story endings) |
| Sound | one sampled sound per element ([references/sound-map.md](references/sound-map.md)); the reference's own bubble pop on every rising card (title cards, compare phones, gold phone, chapter cards) and no other sound on them; no zips, no risers except into a white flash; effects -5 dB; no music; -14 LUFS, true peak ceiling -2.5 dBTP, Apple AAC |

Frame-matched details of the first minute (measured on the reference, owner-checked): see the "Frame-matched"
notes in [references/teardown.md](references/teardown.md) and the comments in `build-ryan.mjs` (hook swaps pop down
oversized under a white streak; name letter by letter ~45 ms apart; title cards rise ~0.46 s, overshoot ~52 px,
settle 0.4 s; counter ease-out ~1.3 s with the jagged gold chart; X stamps land at 2.3x in 0.2 s; chapter cards
410x253 over a blurred wall drifting right to left).

## The QA layer (qa-ryan.mjs)

Run after every build and after the render; it exits 1 on any error and writes `work/qa/QA-REPORT.md`.

| Check | Rule (the owner note or defect behind it) |
| --- | --- |
| S1-S6 page | nothing shows before its entrance; unique ids; real tween targets; no flicker; every video has an id; media present; no player borders on clips |
| C1 words | the dry run is clean: every beat and part on its spoken words |
| C2 formats | each graphic format once per video ("two animation be seen is off"); pins may repeat |
| C3 first minute | 6-10 designed beats |
| C4 pacing | a designed takeover/overlay at least every ~2.5 min after the first minute (error over 3.5 min: "why only at the beginning"); no takeovers back to back |
| C5 exits | later takeovers leave on the gold light ("add an out transition"); takeovers under 9 s |
| C6 ending | ends on the end slate, after the last word, with ~5 s to fade; no title or staircase after minute one |
| C7 sound | no zips; risers only into a white flash; bubble pops on rising cards (the reference's own); effects ≤ -4 dB; no music |
| C8 bubble | the plan follows the footage's own shape changes; a kept bubble has no drawn ring |
| C9 numbers | every counter's value is spoken on it (values, not digit strings: "7:50 PM" is not $750) |
| C10 layout | `hyperframes inspect` at every beat: no text spilling out of its box or the frame |
| C11 look | `hyperframes snapshot` of every beat at its filled-in moment (all parts landed) → `work/qa/beats-sheet.png` (never sent to a vision API: `--describe false`) |
| C13 freezes | a clip shorter than its beat freezes on its last frame: listed with how long (warning); fix by a longer or chained clip or a shorter beat |
| K1-K2 | preflight passes; lint 0 errors (the generated-caption file-size warning is expected) |
| R0-R6 render | duration; no black or stray white frames; no one-frame pops; no empty takeover; true peak < -1 dBTP, -14 ±1 LUFS; transition sheets + 2 fps strips to look at |

Measurements are not a substitute for looking: read the beat sheet and the transition sheets, and say in VERIFY.md
what was measured and what was watched or heard.

## Do not

- Do not reuse the reference's footage, faces, UGC clips or logos. Its three bubble pops are the one exception the
  owner asked for: they live only in the gitignored `raw-media/ryan-ref/` and each project's `assets/sfx/`.
- Do not put graphics on music beats or invent numbers; every graphic is said.
- Do not move the bubble or captions; do not zoom the app; do not redraw a ring around the footage's own bubble.
- Do not repeat a graphic format, end on anything but the end slate, or add music unless the owner supplies it.
- No sound on progress-bar fills; no zips or risers on cards.
- Do not stack takeovers over ~9 s or fill the walkthrough with them: it is still a tutorial.
- Do not hand-edit `index.html`; change the plan and rebuild.
- Never glob media into an ffmpeg `-i` (extra names become OUTPUTS and are overwritten); name one file.

## Files

- [scripts/build-ryan.mjs](scripts/build-ryan.mjs): plan → `index.html` (one paused timeline), effects stem, mix,
  `work/cues.json`; phrase-anchored times; `--dry` said-vs-shown report and warnings.
- [scripts/prep-ryan.mjs](scripts/prep-ryan.mjs): cut → screen/voice/cam, bubble box + shape changes, caption fixes,
  the plan's media fields, `work/prep-check.png`.
- [scripts/qa-ryan.mjs](scripts/qa-ryan.mjs): the check layer (build and render).
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sound palette and stem renderer; `--palette <dir>` to audition.
- [scripts/lift-ref-bubbles.py](scripts/lift-ref-bubbles.py): lifts the reference's three card pops into
  `raw-media/ryan-ref/` (private, gitignored); the builder copies them into each project.
- [assets/ryan-kit.css](assets/ryan-kit.css): bubble, captions, tiers, cards, phones, chips, pills, hub, checks,
  prompt bar, vault, stairs, end slate.
- [references/classic-recipe.md](references/classic-recipe.md): Classic's 22 beats, what triggered each, and the
  recipe for a new video.
- [references/plan-format.md](references/plan-format.md): every field and beat type.
- [references/sound-map.md](references/sound-map.md): the sound for each element, levels, mix rules.
- [references/teardown.md](references/teardown.md): the measured and watched breakdown of the reference.
- [templates/ryan-plan.example.json](templates/ryan-plan.example.json): a 46 s demo plan (the first-minute types).
