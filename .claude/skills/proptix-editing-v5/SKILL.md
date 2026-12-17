---
name: proptix-editing-v5
description: Clone the client-approved "v5" Proptix lesson edit (Operator Launch Lesson 02, proptix-lesson02-essential-tutorial-aus-v5.mp4) onto new content in HyperFrames, 1920x1080 at 30 fps. The v5 look - a silent 5 s client cover still (no captions, no motion) that dissolves on the first chapter's phrase into a navy opener whose topic cards with glowing cyan icon rings land on their words; then a professional tutorial for a 30+ audience on a light page - proptix.ai logo lockup top left on every page, thin progress line, "Step n of N" pill, Outfit headlines with step badges, flat bordered cards, selected-row focus, "Key takeaway" boxes, simple motion and airy spacing, the client palette (#001D43 / #003877 / #008AFA / #00B0F3); the original navy caption pill (#1A334D); a lesson-summary outro with an "Up next" card and a logo end card; no music, quiet UI sound effects; an Australian HeyGen voiceover (Sage) paced with natural pauses and 1.4 s chapter breaks, every element and caption synced to the words. Use when the user asks for "the v5 style", "same as v5", "like the last Proptix lesson", the next Proptix / Operator Launch lesson in the approved style, or this exact editing applied to another script or voiceover.
---

# Proptix editing: v5

This skill reproduces the v5 edit exactly. Its builder is a separate copy of the standard Proptix builder with
every v5 setting built in, so a plan only needs the new lesson's content. Changes to the other Proptix skills
never reach this one. Proof: the Lesson 02 content alone, built with this skill, reproduces v5's `index.html`, cues
and audio byte for byte, and `px5-voice.py` rebuilds v5's voice byte for byte from the raw take.

- What v5 looks and sounds like, every value and the client feedback behind it:
  [references/v5-spec.md](references/v5-spec.md). Read it before planning.
- The worked example (the v5 lesson itself): [templates/px-plan.v5.example.json](templates/px-plan.v5.example.json).
  Reference project: `video-projects/proptix-style-skilltest-v11` (plan, voice, cover, VERIFY.md).
- Every plan field and beat: [references/plan-format.md](references/plan-format.md). Underlying design and
  motion: [references/design-system.md](references/design-system.md),
  [references/motion-grammar.md](references/motion-grammar.md), [references/sound.md](references/sound.md)
  (these describe the standard look; where they disagree with v5-spec.md, v5-spec.md wins).

Read the [hyperframes](../hyperframes/SKILL.md) contract before touching generated HTML. Change the plan and
rebuild instead of editing `index.html`.

## What the user supplies

1. **The script**, one text file per scene (`script/c01.txt` ...). Scene 1 should end on a line that names the
   lesson's topics ("We'll look at your goal, your budget, and your target market."): the opener shows them.
2. **The voiceover**: the HeyGen Australian voice (Sage), usually as a screen recording of the HeyGen preview
   (`.mov`). Retakes of single scenes come the same way.
3. **The cover still**: the client's designed thumbnail (16:9), or generate one in the same design with
   `scripts/px5-cover.mjs` (the user asked for this from Lesson 01 on):
   `node $V5/px5-cover.mjs cover/cover.json cover/cover-v1.png` (the logo defaults to the skill's
   `assets/brand/proptix-mark.png`; `--logo` overrides it). **Every cover is dynamic, built from the lesson:**
   - **The left side is fixed; only the right side is dynamic** (user feedback 2026-11-23: "bakit nawala ung
     branding ... right side visuals lang ang magiging dynamic, ung sa left side okay na yun"). Every series
     (Launchpad, 7-Day Deal Cycle, Deal Path, new ones) uses the default `launchpad` layout with
     `"illustration": "corners"`. The left side keeps the **proptix.ai logo lockup** (mark + wordmark), the series
     line, the "LESSON 0N" / "DAY 0N" pill, the two-line title, the description and the four-feature strip.
     Example: [templates/cover.example.json](templates/cover.example.json); compare with the client's
     [assets/cover/reference-cover-launchpad.png](assets/cover/reference-cover-launchpad.png).
     `layout: "dealpath"` copies the left side of the client's own Deal Path platform covers: a letter-spaced
     PROPTIX text wordmark **without the logo**, a phase-name pill, a benefit title and no feature strip. Its
     example is [templates/cover.dealpath.example.json](templates/cover.dealpath.example.json). **Use it only when
     the user asks for it by name**; the Deal Path re-cover with it (v3 covers) was rejected for losing the branding.
   - **The client's newer illustration** (`"illustration": "corners"`): four rings around the panel, no top ring.
     Always set it on new covers. It changes only the right side and keeps the text and the feature strip.
   - **The whole right side changes with the content, not only the panel** (client feedback 2026-11-23: "make the
     layout dynamic, not same same"). The client's FIND, ASSESS, CONTROL and EXIT covers each differ in:
     panel `shape` (portrait | square | wide | tall), a cyan panel heading (`title`, e.g. "FINAL OUTCOME" with
     `underline`, or ["LOI / PURCHASE", "AGREEMENT"]), a `hero` object breaking the panel edge (`{shape: shield |
     badge | circle, icon, at: br | bl | tr | tl}`, the CONTROL shield), the ring arrangement (`rings`: corners |
     stagger | sides | arc), the `connector` (elbow | dot | circuit, a bus with a branch to each row; `branches`
     sets the row heights as panel fractions), and `ringStyle` (solid | outline). Each scene preset carries its
     own composition (find = portrait + stagger + circuit + solid; assess = square + corners + dot + solid;
     control = heading + shield + sides + dot + outline; exit = "FINAL OUTCOME" + growth chart + sides + outline;
     fund and deliver = wide panels). Override any part with `"composition": {...}`. A custom `scene` must set a
     composition (the script warns otherwise), and **no two covers in a series share the same composition**.
     Rings are placed from the panel's edges, so they follow any shape and stay in frame.
     Examples: Launchpad Lesson 01 v5 (portrait, heading "OPERATOR", stagger, circuit, send hero) and COMPLETE v5
     (square, "LAUNCHPAD COMPLETE", sides, dot, outline, badge hero):
     `video-projects/OPERATOR-LAUNCHPAD/{step-1-welcome-to-operator,launchpad-complete}/cover/cover-v5.json`.
   - **The central panel is the lesson** (`scene`), never one generic checklist with only the label changed (client
     feedback 2026-11-23: our Deal Path covers all had the same panel). Presets: `find` (search bar + listings
     with buildings and checks), `assess` (house photo, bar chart, calculator, checklist), `control` (signed
     contract, key, shield), `fund` (donut, coin stacks, bars), `deliver` (Gantt timeline, house, checklist),
     `exit` (house with SOLD tag, rising trend). For any other topic, compose blocks in 0-1 panel units:
     `"scene": [["search", 0, 0, 1, .17], ["icon:key", .6, .5, .4, .3], ...]` (blocks: app (a small platform window), docbody (a document page with a signature), growth (rising bars under a sweeping arrow), search, listing, house,
     house-sold, lines, calc, bars, checklist, rows, doc, gantt, donut, coins, trend, `icon:<name>`).
   - **The rings are the lesson's topics** (`rings`). Each scene sets topic icons by default (assess: houses,
     calculator, chart, risk); override with the lesson's own subjects. Order: dealpath = top-left, top-right,
     bottom-left, bottom-right; launchpad = top, top-left, top-right, bottom-left, bottom-right. Cover-only
     icons: houses, calculator, risk, building, bank, key, contract, coins, tag, gantt, clipboard, moneybag,
     summit, doccheck, badge. The script warns on a
     missing scene, an unknown icon, a long description, or "LESSON" in a Deal Path pill.
   - **Check the lesson number against the client's platform** before writing any "Lesson N" (pill, file names,
     intro line). In the Deal Path, the platform lists FIND as "Lesson 2 of 8" and ASSESS as "Lesson 3 of 8",
     while our covers said LESSON 01 / 02. The user kept "LESSON 0N" on the Deal Path covers; ask before
     renumbering.
   - Look at the render next to the client's cover; a title that would run under the left rings is shrunk to fit
     (`titleSize` sets the start size).
4. Brand: the proptix.ai mark (in this skill: `assets/brand/proptix-mark.png`), the
   series and lesson label ("Operator Launch · Lesson 03").

## Workflow

Run from the repo root unless noted; `V5=.claude/skills/proptix-editing-v5/scripts`.

1. **Project.** `npm run new-video -- <slug>`. Copy in `script/`, `assets/images/cover-still.png` (scaled to
   exactly 1920x1080: `ffmpeg -i <image> -vf scale=1920:1080:flags=lanczos cover-still.png`) and
   `assets/brand/proptix-mark.png`.
2. **Voice.** Extract the recording's audio, transcribe, force-align:

   ```sh
   ffmpeg -i <recording.mov> -vn -ac 1 -ar 48000 -c:a pcm_s16le assets/audio/vo-raw.wav
   HYPERFRAMES_NO_TELEMETRY=1 npx hyperframes transcribe assets/audio/vo-raw.wav --dir assets/audio/asr --model small.en --json
   ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-text-effect/scripts/align-words.py \
     assets/audio/vo-raw.wav assets/audio/asr/transcript.json --out assets/audio/aligned.json
   ```

   **Use `scripts/px5-scenes.py` for any HeyGen screen recording** (it does all of the next paragraph and prints a
   DROPOUT warning per scene):
   `~/.cache/hyperframes/align-venv/bin/python -I $V5/px5-scenes.py assets/audio/vo-raw.wav --out-dir assets/audio/scenes --script script/original/c*.txt`
   It writes `assets/audio/aligned.json` for px5-voice.py. `--only N` redoes one scene after a retake is spliced in.
   Some HeyGen exports separate scenes with only ~0.5 s of digital silence (Lesson 04): px5-scenes also splits there
   (`--scene-zero`), marks every word with its scene, and px5-voice.py then puts a 1.4 s break at every scene
   boundary. A split whose previous scene does not end a sentence, or a fragment with no words, is reported as a
   DROPOUT. Check that the scene count equals the paragraph count, and that the last paragraph is really in the
   recording (Lesson 03's recording was missing its summary paragraph).
   **Long recordings (more than ~3 minutes): align scene by scene.** One whole-file pass drifts and pulls
   scene-ending words across the silences between HeyGen scenes. Find the silences (RMS under -45 dB for
   more than 2 s), cut each scene with 0.4 s of padding, transcribe and align each clip on its own, add each
   clip's start time back, and merge. Whisper also invents words ("Thank you.", "1") inside long silences;
   drop them. Check every scene against its paragraph (Step 1 of Operator Launchpad scored 0.98-1.00 per
   scene this way; see `video-projects/OPERATOR-LAUNCHPAD/step-1-welcome-to-operator`).
   Trim anything before the first word or after the last (the recording's own UI sounds) only if the
   transcript shows stray words there. If the aligner leaves the first words at 0 s, set them from the
   audio energy. **Check every scene for dropouts:** digital silence (-180 dB) inside or right
   after a scene's first words means the screen recording lost audio. A word that differs from the script
   there is the ASR guessing at a clipped word (Lesson 01: "training" was a cut-off "learning"). Ask the user
   for a HeyGen retake of that scene; never caption the guess. Check the take against the script first
   (`python3 -I $V5/px5-check-script.py assets/audio/asr/transcript.json script/*.txt`); a cut, repeated or
   clipped line needs a HeyGen retake of that scene. Splice a retake in inside the scene gaps, match its
   level (RMS of the speech), then transcribe and align the composite again.
3. **Pacing.** Rebuild the voice with the v5 rules:

   ```sh
   ~/.cache/hyperframes/align-venv/bin/python -I $V5/px5-voice.py assets/audio/vo-raw.wav assets/audio/aligned.json \
     --out-wav assets/audio/voice.wav --out-json assets/transcript.json \
     --land "<first words of chapter 1's phrase, as transcribed>=5.25" [--pause "<word before a quick check>=2.2"] \
     --report assets/audio/voice-report.json
   ```

   Land time: 5.25 s only if the words before it fill that; otherwise land ~0.8 s after the welcome line ends (about
   3-4 s). The owner hears a padded silence before chapter 1 as a dead pause. The phrase for `--land` must match the transcript (this voice's "We'll" is usually transcribed
   "You'll"). The report prints every changed gap with its new start and end; place quick-check numbers inside
   that gap (v5 used 10 %, 30 % and 58 % of it for card, cursor and answer).
4. **Plan.** Copy the template and replace the content, keeping its structure:
   - `brand` (label and logo), `voice`, `captions.script` and `keywords`, `cover.still`.
   - Chapter 1: a `statement` with `at` and `headlineAt` = the topics phrase, a kicker (the lesson title) and a
     headline, and one `rings` beat: `{ "type": "rings", "area": [0, 30, 1680, 340], "items": [{ "title",
     "desc", "icon", "at" }] }`, 2-4 items, each anchored to its spoken word.
   - Chapter 2: the navy `statement` agenda ("In this lesson, we'll cover..."). Then one `lesson` chapter per
     idea (35-50 s, kicker + headline with one `*accent*`, beats as in the standard style; a `callout` per
     chapter becomes a "Key takeaway" box). Then the `outro` (`checklist` ticking on the recap, `closing`,
     `upNext` on "In Lesson ...") and the `endcard` (`wordmark`, `sub`, `next`, `hold: 6`).
   - Leave out `theme`, `motion`, `layout`, `palette`, `sfx`, `captions.style` and `cover.hold/live/captions`:
     the builder supplies the v5 values. Set one only to deliberately depart from v5. Never add `music`.
   - Anchors are the caption words (the script's words where it was matched to the transcript). An em dash glues
     two words into one token: write it as a comma or colon in the caption copy of the script. Avoid numeric anchors except in the quick check.
5. **Dry run, then build.**

   ```sh
   node $V5/build-proptix-v5.mjs video-projects/<slug> --dry
   node $V5/build-proptix-v5.mjs video-projects/<slug>
   ```

   Fix every anchor error and act on every warning (short pauses, overlapping beats, short holds).
   **Anchor said twice / out of order:** an anchor fires on the FIRST time its phrase is spoken in the chapter.
   The dry run warns when the phrase is said again before the chapter ends, and when the items of one beat
   (chip 0, 1, 2 ...) pop out of their listed order (Operator Deal Path Lesson 02 shipped with the "Indicative"
   chip at 1:33 on "facts from indicative opinions" instead of its own line at 1:50). Read each one against the
   transcript: if the later mention is meant, anchor a longer phrase that starts on the word ("Indicative or
   unverified"); if the first is right, write `"phrase#1"` to mark it checked. Snapshots of a full page cannot
   show an early pop, so this warning is the only check for it.
   If the encoded render's true peak is above -1 dBTP (a bright voice; the AAC encode can add ~1 dB), add
   `"master": { "ceiling": -3 }` to the plan: a lower true-peak target plus a limiter (Lesson 01: -0.3 -> -3.1).
6. **Verify** (gates below), then render:
   `npx hyperframes render . --quality high --fps 30 -o renders/<slug>.mp4` (from the project folder).

## Gates before delivery

From the project folder, with `HYPERFRAMES_NO_TELEMETRY=1`:

1. `node ../../scripts/preflight.mjs .` and `npx hyperframes lint .`: 0 errors (the track-density advisory is
   expected).
2. Snapshots, always with `--describe false`: the still (2 s), mid-dissolve, the opener full, every chapter's
   fullest stage (times in `px/cues.json`), the outro and end card. Check: nothing over the caption pill, no
   clipped text, no logo or kicker showing through the dissolve, the selected row on the spoken item.
3. `node ../../.claude/skills/proptix-editing-v5/scripts/px-audit.mjs . renders/<slug>.mp4`: no FAIL. The
   longest hold is the 5 s still, by design.
4. Tile the opening at 2 fps and read it (`ffmpeg -ss 0 -t 12 -i <render> -vf "fps=2,scale=480:-1,tile=4x6" -frames:v 1 strip.png`):
   still with no captions until the dissolve, opener cards on their words, captions starting with the opener.
   Tile the rest at 1 fps.
5. Transcribe the final render and compare it with the script:
   `npx hyperframes transcribe renders/<slug>.mp4 --dir /tmp/<x> --model small.en --json`, then
   `python3 -I <skill>/scripts/px5-check-script.py /tmp/<x>/transcript.json script/*.txt`. Expect 1.000 apart
   from known mishearings; anything repeated or missing is a voice bug.
6. **Viewer QA (the user asked for this on every render), then a report.**
   - Caption sync, measured on the render's own audio:
     `~/.cache/hyperframes/align-venv/bin/python -I <skill>/scripts/px5-qa-captions.py . renders/<slug>.mp4`
     (late, early, cut off, too brief, blinks, wrong text; timing flags are confirmed on the voice waveform).
   - Motion and layout in the compiled page at every 0.25 s: `node <skill>/scripts/px5-qa-layout.mjs . --step 0.25`
     (text overlapping text, text covered by a card or panel, clipped text, off-frame text, caption-area clashes,
     leftovers from the previous chapter, and "spill": text at rest running past its card's border or through more
     than half its padding). It found Lesson 01's covered layer-row descriptions and, after spill was added, the
     7-Day Deal Cycle opener cards (Days 03, 04, 07) whose wrapped lines ran out of the card. Still read every
     snapshot for text touching a card edge: the check only knows what it measures.
   - `python3 -I <skill>/scripts/px5-qa-report.py . "<lesson name>"` writes `review/QA-REPORT.md`. Fix anything listed,
     re-render, re-run, and give the user the report with the delivery.
7. Write `VERIFY.md` (what was checked, what was not heard). Copy the deliverable to the client folder under a
   new name; never overwrite an earlier delivery.

## Do not

- Do not animate over, caption over, or redesign the client's cover still.
- Do not add music, louder effects, blur, bounces or inserted silent holds.
- Do not change the caption pill colour or position.
- Do not show real client data: drawn app screens keep the amber "Illustration with example data only" label.
- Do not edit the other Proptix skills to change v5, or this one to change them.
- Do not leave short three-up `cards` (title + one line) in a tall area with "1 / 2 / 3" kickers: the user found the
  empty space and the small numbers off (Day 06). Give them about 140 px and `"style": "accent"` (content centred top
  to bottom, a hue bar on the left edge), drop the kickers, and close up the beats below. Focus on accent cards is a
  border ring in the card's own hue, with no blue left bar and no fill (the builder does this; Operator Deal Path L01:
  the blue bar beside a red hue bar "is not complementing").
- Do not pop a `modal` over a live `app` (or any beat). The user wants the background to fade first, then the card to
  pop up on a clear page: give the modal `"clear": true` (no `closeAt`), and if the app is needed again, add a second
  `app` beat with `"clear": true`, `startView` and its remaining steps at the phrase where the talk returns to it
  (Operator Deal Path L01, ch09). A clear also hides the cursor; the next beat that uses it brings it back.

## Files

- [scripts/build-proptix-v5.mjs](scripts/build-proptix-v5.mjs): the builder with v5 defaults and the `rings`
  opener beat. `--dry` prints the chapter table and warnings only.
- [scripts/px5-voice.py](scripts/px5-voice.py): paces the raw voice (lead, chapter breaks, landing, quick-check
  pause, monotonic word order) and writes the voice and its transcript.
- [scripts/px5-check-script.py](scripts/px5-check-script.py): compares a transcript with the script.
- [scripts/px5-cover.mjs](scripts/px5-cover.mjs): renders a lesson cover still in the client's cover design (`launchpad` or `dealpath` layout), with a per-lesson panel scene and topic rings.
- [scripts/px5-qa-captions.py](scripts/px5-qa-captions.py), [scripts/px5-qa-layout.mjs](scripts/px5-qa-layout.mjs),
  [scripts/px5-qa-report.py](scripts/px5-qa-report.py): the viewer QA after every render and its report.
- [scripts/px5-scenes.py](scripts/px5-scenes.py): scene-by-scene transcription and alignment of a long recording,
  invented-word removal, dropout detection and a per-scene script diff.
- [scripts/px-sfx.mjs](scripts/px-sfx.mjs), [scripts/px-bed.mjs](scripts/px-bed.mjs) (unused in v5),
  [scripts/px-audit.mjs](scripts/px-audit.mjs), [assets/px-kit.css](assets/px-kit.css),
  [assets/px-kit.js](assets/px-kit.js): the kit, copied from the standard skill at v5.
