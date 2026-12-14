---
name: proof-first
description: "proof-first: Ryan's long walkthroughs from raw footage to the owner-approved edit (Ryan batch 1, video 02 v4), built on the structure of GaryVee's best-performing YouTube videos (studied as a creative benchmark, never copied) and dressed in our own combined Ryan style (navy/gold, 'the glass and the room' transitions, the presenter's own bubble, the reference bubble pops, no music). From the raw recording it transcribes and force-aligns locally, makes frame-accurate silence and mistake cuts, and cuts to length by dropping repetition, never speech. The edit opens on his strongest claim from its first word, the picture changing on every part of it and his face on the punchline; runs on a numbered spine of full-screen point cards; shows everything he types big in a prompt bar, word by word as he types it; puts a callout on every name and feature and a counter on his own numbers; puts one gold highlight on the key word of each caption phrase; pushes in on the face at jump cuts (never the app); and closes with his face in the centre (AI-upscaled) on his blurred app and his closing words animated beside comment, coupon, date, subscribe and topic props, ending on his last line with no end card. Preview clips go to the owner before the full 10 Mbps render; every join is checked by ear (Whisper). Includes the prep, a QA layer with the benchmark and owner rules, and packaging rules (title, thumbnail, description) plus what to tell a client who wants to copy the benchmark. Use for 'proof-first', 'the Gary format', 'GaryVee style but ours', 'edit it like 02 / the v4 video', 'make it hook harder / start with the result', or a long Ryan walkthrough from raw footage. Separate from combined (which stays as approved)."
---

# proof-first

The `combined` style (Classic + depth, "the glass and the room") with the structure that makes the benchmark's
videos work. The benchmark is GaryVee's channel (4.9M subscribers): studied for technique only, see
[references/benchmark.md](references/benchmark.md). Nothing of his (footage, words, thumbnails, branding, tone)
goes into an edit; the look stays ours.

**The target is the owner-approved edit:** `video-projects/first-batch-ryan/02-long-creating-ai-characters`, v4
(`renders/creating-ai-characters-v4.mp4`, 13:07 raw -> 7:50, approved 2026-12-14). New raw footage should come out like
it: same opening, spine, typing bars, callouts, close, sound and render settings. Its cut and plan are the templates
(`templates/`), and "The approved edit, beat by beat" below maps it. The first demo (`video-projects/ryan-combined-v3`,
8:01 -> 6:26, an end card) is archived in `templates/archive/`.

## The rules (each from the benchmark study)

| Rule | In the edit | Checked by |
| --- | --- | --- |
| The first second is the reason to stay | re-sequence: his strongest true claim first, from its first word ("I did all of this in probably about two minutes at most, using mostly an assistant AI, and I barely had to do any work."), the punchline whole; a `coldopen` in frame 1 whose picture changes on every part of the claim, his face on the punchline; greeting, date and name go | P1, P2 |
| Nobody knows the name yet | no name title in the hook; his name as a pill on the glass when he says it | P7 |
| Every claim gets a receipt | a proof picture on each claim: counters, the app itself, result clips, and (best) his own dashboards and view counts | P6 (gaps), eyes |
| A numbered spine | 3-5 full-screen `point` cards ("Step 2 / The prompt"), 1.5-3 s each, in the room: the pane swings away under the gold light, the title flips in, the pane swings home | P3 |
| The picture keeps changing | a designed beat at least every ~45 s after the first minute (target 10-20 s), face punch-ins at jump cuts | P6 |
| Readable on mute | `captions.highlight`: one gold box per phrase on its key word, lit as it is spoken | P4 |
| Everything he types is shown big | every time he types into the app (a prompt, a description, feedback, a caption, a search), a `prompt` beat rebuilds the box large over the softened app: words appear as he says or types them, the key nouns as gold chips, settings as notes underneath (owner: "everything he types should be edited like this, so it is quicker to understand") | P9, eyes |
| Tight, not rushed | 5-10 min; cut repetition (second retellings, UI reading, filler stretches), never the pauses inside a line | P5 |
| End on him | the `outro`: his face in the centre on his blurred app, his closing words animated with one picture per line, the HD face; it ends on his last line and fades (0.9 s), no end card | P8, P10 |
| Every join is clean | frame-accurate cuts, `clamp`, lines whole; Whisper on every join of every render (`check-joins.py`) | eyes, ears |
| The owner sees it first | preview clips of the new or changed parts (`glimpses.sh`), then ask; the full render only after he says yes | — |
| One idea outside the video | title = the result/thesis in his words; thumbnail = his face + 2-4 words + one visual idea ([references/packaging.md](references/packaging.md)) | eyes |

Everything else (motion grammar, sounds, bubble, QA page/render checks) is `combined`'s; read
[../combined/SKILL.md](../combined/SKILL.md) for the transitions and their reasons.

## The approved edit, beat by beat (02 v4)

Times are 02 v4's; the plan is `templates/proof-plan.example.json`. On new footage, keep the order and the kinds of
beat; anchor every one to his own words.

| Time | Beat | What it does |
| --- | --- | --- |
| 0:00-0:09 | `coldopen` | his claim from its first word: a wall of his own results + result cards ("I did *all of this*"), a timer to 2:00 on "two minutes", the AI panel on "mostly AI", his face big on "I barely had to do *any work*" with a "My work" meter; white-flash exit |
| 0:10 | `callout` | the tool he uses, when he names it |
| 0:15-0:39 | `story` | his backstory as a track, one stage per turn (seller → affiliate → AI content → the tool) |
| 0:44-1:08 | `stack` | the beginner mistake, struck, then the fix ("one anchor avatar") |
| 1:11-1:45 | `callout` ×3 | every place and name he shows (Library → Characters, Martin, Cassie) |
| 1:47 / 3:39 / 4:45 / 6:54 | `point` | Step 1-4, 2-3 s each, the pane swings away and home |
| 2:22 / 4:51 / 6:10 | `prompt` | everything he types, word by word as he types it, chips on the key nouns, notes for the settings |
| 2:05-3:59 | `callout` | each feature as he uses it (Enhance, the full sheet, what 1 credit gets you, one subscription) |
| 4:23 | `counter` | his own numbers ($30 · only 11 creators · 123K all time) |
| 5:04 | `checklist` | what the assistant did, ticked as he says it |
| 5:18-7:11 | `callout` | the buttons he presses and the tips (Hit generate, Try again with feedback, Regenerate, the first 2 seconds, Caption) |
| 7:23 | `recap` | the four steps, the last lighting on his line |
| 7:26-7:50 | `outro` | his face in the centre; his closing words and their props; ends on "...every single day." |

Sound: voice first at -14 LUFS (true peak under -2 dBFS), one modern sound per element, the reference bubble pop on
rising cards, no music, no zips or risers. Captions: the word pill with `captions.highlight`; hidden under takeovers and
the outro.

## Workflow (raw footage -> the approved edit)

`P=video-projects/<slug>`, commands from the repo root; `PY=~/.cache/hyperframes/align-venv/bin/python`. The raw stays
untouched in `$P/assets/media/raw.mp4`; every stage and every version writes a new file (`-v2`, `-v3` ...).

1. **Transcribe + align** (batch 1: local, free, nothing uploaded):
   `$PY -I .agents/skills/proof-first/scripts/transcribe-local.py $P/assets/media/raw.mp4 $P/work/transcript-whisper.json`,
   then `$PY -I .agents/skills/church-text-effect/scripts/align-words.py $P/assets/media/raw.mp4 $P/work/transcript-whisper.json --out $P/work/transcript-aligned.json`.
   Use ElevenLabs Scribe instead when the owner picks it (`docs/TOOLS-AND-API-KEYS.md`).
2. **Cut silences, then mistakes** (both frame-accurate since the 2026-12-14 fix):
   `cp $P/work/transcript-aligned.json $P/work/source.json`;
   `node .agents/skills/cut-silences/scripts/cut-silences.mjs $P/work/source.json --video $P/assets/media/raw.mp4 --out-dir $P/work --apply --output $P/work/raw.silenced.mp4`;
   `node .agents/skills/cut-mistakes/scripts/find-cut-candidates.mjs $P/work/source.silence-transcript.json --out-dir $P/work`.
   Review every candidate in context: emphasis and intentional repeats stay. Write the approved cuts to
   `$P/work/approved-cuts.json` (`{"cuts": []}` when none), then
   `node .agents/skills/cut-mistakes/scripts/apply-cuts.mjs $P/work/source.silence-transcript.json --cuts $P/work/approved-cuts.json --video $P/work/raw.silenced.mp4 --output $P/work/raw.clean.mp4 --out-dir $P/work --apply`.
   Check `raw.clean.mp4`'s length against the EDL (equal within a frame) and listen to its last line.
3. **Pick and order the lines** in `$P/work/cut.json` (start from [templates/cut.example.json](templates/cut.example.json):
   `src` `work/raw.clean.mp4`, `transcript` `work/source.mistakes-transcript.json`, `"clamp": 0.03`). The cold open is
   his strongest true claim, from its first word to its punchline whole; then his order. Cut to the target length
   (8 min for Ryan) by dropping repetition, UI housekeeping, settings walkthroughs and the sign-off, never words
   inside a line. Record every drop and why in `$P/work/CUT-REVIEW.md`.
4. **Prep** `node .agents/skills/proof-first/scripts/prep-proof.mjs $P`: re-sequences (lines whole, 0.18 s tails,
   12 ms fades), splits screen / voice / the bubble, follows the bubble's shape, fixes captions, writes
   `proof-plan.json`'s media fields + the jump-cut list. **Look at `work/prep-check.png`.**
5. **HD face** `$PY -I .agents/skills/proof-first/scripts/upscale-face.py $P` (about 4-8 min): writes
   `assets/media/cam-hd.mp4` and `cam.hd`, for the face circles in the cold open and the outro.
6. **Plan** `proof-plan.json` from [templates/proof-plan.example.json](templates/proof-plan.example.json), in the
   order of "The approved edit, beat by beat": the cold open, the tool callout, his story, the point cards, a `prompt`
   on every typing moment, a callout on every name/feature/button, a counter on his numbers, the recap, the outro.
   Anchor every time to his words; keep `music: false` and no `end` on the outro.
7. **Dry run** `node .agents/skills/proof-first/scripts/build-proof.mjs $P --dry`; fix every warning (a word said
   twice, a prompt or outro line too wide, a beat past its anchor).
8. **Build + QA** `build-proof.mjs $P`, then `node .agents/skills/proof-first/scripts/qa-proof.mjs $P`: 0 errors;
   read every P warning (P1-P8 the benchmark, P9 typing, P10 the close).
   S10 measures the real page in headless Chrome every 0.5 s (`scripts/qa-layout.mjs`, a few minutes): a chip, row or
   text outside its card, clipped or off frame is an error; two texts overlapping is a warning to look at. Fix every one before the preview clips (03's
   "Before Vidorra" chips stuck out of their card in v1 and v2 and the owner caught it after delivery).
9. **Preview clips for the owner, before any full render:**
   `bash .agents/skills/proof-first/scripts/glimpses.sh $P $P/renders/<name>-glimpses.mp4 <a>:<b>:<beat,idx> ...`
   (a window per new or changed part: the cold open, one typing bar, the outro ...; same quality as the delivery).
   Look at it (`scripts/frame-sheet.sh`), send it, and ask whether to render. Change what he asks, send it again.
10. **Render** (after his yes), from the project dir:
    `npx hyperframes render . -o renders/<name>-render.mp4 --quality high --video-bitrate 10M`; remux the mix with
    Apple AAC (`ffmpeg -i renders/<name>-render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac_at
    -b:a 192k -ar 48000 -movflags +faststart -shortest renders/<name>.mp4`);
    `qa-proof.mjs $P --render renders/<name>.mp4`; `$PY -I .agents/skills/proof-first/scripts/check-joins.py
    renders/<name>.mp4 work/cutmap.json assets/transcript.json` (listen to every CHECK); frame sheets of the cold open,
    the point cards, a prompt bar and the last 25 s; write `VERIFY.md` (what changed, every check, the frames looked at).
11. **Package** with [references/packaging.md](references/packaging.md); cut 5-8 Shorts from it with `ryan-reels`.
12. **Measure** after posting (YouTube Studio): impressions CTR (title/thumbnail) and the share still watching at 30 s
    (the opening). Change one thing per video.

## The `point` beat and caption highlight

```json
{ "type": "point", "t": "So film on your phone-0.1", "until": "it automatically gets sent-0.05",
  "kicker": "Step 2", "title": "The *prompt*", "sub": "Film it on your phone, then one sentence" }
"captions": { "highlight": true, "emphasis": ["optional", "words", "to", "prefer"] }
```

The title's `*word*` is gold, `|` breaks the line. The highlight picks one word per phrase: `emphasis` words, then
keywords and numbers, then the longest meaningful word (5+ letters, not filler); phrases of one word get none.

## Typing: the `prompt` beat, every time

Owner feedback (Ryan batch 1, 02 v4): "I like this when he's typing into the prompt: everything he types should use
this editing style, so it's quicker to understand." So wherever the screen shows him typing, use a `prompt` beat.
To find those moments, look for an input with a caret and text appearing in it, and for lines like "I'm going to say…",
"let's type…", "I could say…" or "copy this". The app's prompt is rebuilt large in a white bar with a gold edge.
The bar swings down while the app softens behind it. Each word appears the moment he says it. The key nouns flip in
as gold chips. Under the bar, `notes` show the settings or results, such as "Scene = her bedroom" or
"Rewrite = a new caption".

```json
{ "type": "prompt", "t": "I could say, move-0.1", "until": "generate again at no cost-0.15",
  "kicker": "Try again with feedback", "icon": "arrow",
  "words": [ { "text": "move", "at": "move" }, { "text": "the", "at": "the camera" },
             { "text": "camera angle", "at": "camera", "chip": true }, { "text": "out", "at": "out" },
             { "text": "show", "at": "something+0.14", "br": true }, { "text": "hoodie", "at": "And it would", "chip": true } ],
  "notes": [ { "token": "Rewrite", "text": " = a new caption", "at": "rewrite the caption", "icon": "sparkle" } ] }
```

- Type what the screen shows. When he types words he doesn't say, anchor each one to the word he is saying at that
  moment, so the words land at typing pace and in order.
- The bar holds about 52 characters per line. `"br": true` starts a second line, and the dry run warns when a line
  overflows.
- Keep it on screen from the moment he starts typing, or says what he will type, until he moves on. A typed line
  replaces any callout at the same moment; don't stack the two.

## The opening: `coldopen` + `story`

Owner feedback (Ryan batch 1): one still proof layout for 8 s, with no words on screen and no face, "looks not engaging".
The engaging version (`video-projects/first-batch-ryan/02-long-creating-ai-characters`, v2) changes the picture on
every part of his claim and puts his face on the punchline:

```json
{ "type": "coldopen", "t": 0, "until": "First things first-0.12", "exit": "flash", "shots": [
  { "kind": "wall", "text": "I did *all of this*", "hero": "assets/media/result.mp4", "wall": "assets/media/open-wall.png",
    "cardsAt": "all of this", "cards": ["…/still-red.png", "…/still-burgundy.png", "…/cassie-photo.png", "…/still-coat.png"] },
  { "kind": "timer", "at": "in probably-0.06", "from": "in probably", "land": "two minutes", "to": "2:00",
    "text": "*2 minutes*", "textAt": "two minutes", "chip": { "text": "at most", "at": "at most" } },
  { "kind": "panel", "at": "using mostly-0.06", "media": "…/open-assistant.png", "side": "…/open-videos.png",
    "text": "mostly|*AI*", "chip": { "text": "AI assistant", "at": "assistant" } },
  { "kind": "face", "at": "and I barely-0.06", "text": "I barely had to do", "text2": "*any work*", "face": [101, 101, 170],
    "meter": { "label": "My work", "at": "work", "fill": 0.05 } } ] }
```

Start on the claim's first word (02 v2 opened on the end of the line before: "...seamless process. I did all of
this", which the owner found short of information) and keep the punchline whole ("I barely had to do any work").
Every kinetic word lands on the moment he says it (digits match spoken numbers). `wall` = a crop of his own app page
full of results (an image or video grid) + his best results as cards; `face` = his facecam in a big circle (`face` crops
inside a baked ring). `story` turns a backstory into a track, one big stage per line (`stages[]`: `at`, `icon`,
`title`, `sub`, `chip`, `items` (red ✗ rows), `chips`, `big`, `gold`). Cut the backstory to its turns first.

## The close: `outro` (his face in the middle, his words animated)

Owner feedback (Ryan batch 1, 02 v3): when he starts closing (the comment / code / subscribe lines), "make Ryan's
avatar position in the middle ... animate what he said, so the focus is on what he's saying". The app swings away, his
bubble leaves it and flies to the centre as a big gold-ringed circle, and his closing words land under it phrase by
phrase, each word on its word. They replace the caption pill. One picture of each line sits beside him: a comment box
whose button lights up, a coupon, a date, a subscribe button that gets pressed (with the bell), and topic chips. It
replaces the `endslate`. Default (owner, v4: "Thanks for watching" is "not needed"): no `end`; set `duration` to his
last word + 0.9 s and `fadeOut: 0.9`, so the edit fades to black on his last line. `end` (optional) adds a thanks
line under his face (P8 reads its time).

```json
{ "type": "outro", "t": "Go ahead and comment-0.1",
  "lines": [ { "at": "Go ahead and comment", "text": "Go ahead and|*comment* for more" },
             { "at": "and I can get you guys", "text": "and I can get you guys|a *30% off* discount code" } ],
  "props": [ { "kind": "comment", "side": "left", "at": "Go ahead and comment", "pressAt": "for more", "until": "a 30" },
             { "kind": "coupon", "side": "right", "at": "a 30>-0.05", "big": "30% OFF", "sub": "Vidorra", "until": "I think it's running" },
             { "kind": "date", "at": "the end of December", "kicker": "Running until", "text": "End of|December" },
             { "kind": "subscribe", "at": "subscribe to the channel", "pressAt": "the channel" },
             { "kind": "chips", "at": "every single day on video", "kicker": "Every single day",
               "items": [ { "text": "Video creation", "icon": "film", "at": "video creation" } ] } ] }
```

Background: `"bg": "app"` (the default since v4) keeps his app in place. A blurred still of the same frame fades
in under a dark scrim, and his face sits in a clean gold ring with a deep shadow. The owner rejected v3's navy room
with a gold glow as a "gradient yellow background". `"bg": "room"` still gives that look.
His facecam is only about 200 px in the recording, so in a 400-440 px circle it looks soft. Run
`scripts/upscale-face.py <project>` once (local Real-ESRGAN compact model, 4×, about 4 minutes for an 8-minute video).
It writes `assets/media/cam-hd.mp4` and sets `plan.cam.hd`. The face circles in `coldopen` and `outro` use that file;
the corner bubble doesn't need it.
Lines are his exact words, in order, at most 2 lines of about 30 characters each (the dry run warns when a line is too
wide). The outro is exempt from the 9 s takeover rule because it is his face. Without `end`, his face fades and the app
returns with the bubble at `until`. Worked example: `video-projects/first-batch-ryan/02-long-creating-ai-characters`
(v4), with the full `lines`/`props` list in its proof-plan.json (= `templates/proof-plan.example.json`).

## Cut boundaries: set `clamp`, and cut from frame-accurate sources (why joins were clipped)

`work/cut.json` `"clamp": 0.03` keeps every pad and tail 30 ms off the neighbouring word (in a narrower gap it cuts in
the middle). Before the 2026-12-14 fix, `cut-silences` and `cut-mistakes` cut off the video's frame grid, so the
concat filter padded audio and the retimed transcript drifted early (0.87 s by the end of a 13-minute raw). That clipped
every line end and opened 02 v2 on "...seamless process." A source cut before that fix needs a corrected transcript:
add the per-cut padding to the times, or force-align the words to the cleaned file
(`church-text-effect/scripts/align-words.py`), and cut from `raw.silenced.mp4` (`raw.clean.mp4` lost the last 0.87 s).

## Do not

- Do not copy the benchmark's footage, clips, catchphrases, tone or thumbnail look; credit it as a benchmark only.
- Do not invent a claim, number or line: re-order his words, never write new ones for the cold open or the cards.
- Do not trim the pauses inside a line again (the cut already did; a second trim clips word endings).
- Do not zoom the app; punch-ins are on the face only.
- Do not let a point card hold the app hidden for more than ~3 s while he talks through it.
- Do not render the full video before the owner has seen preview clips of what changed and said yes.
- Do not add music, a "Thanks for watching" card or the gold-glow room unless the owner asks.
- Do not show his typing as a small callout: every typing moment is a `prompt` bar.
- Do not send preview clips or a render with an S10 layout error: nothing may stick out of its card.

## Files

- [scripts/prep-proof.mjs](scripts/prep-proof.mjs): re-sequenced cut -> media, bubble, captions, plan fields.
- [scripts/build-proof.mjs](scripts/build-proof.mjs): the combined builder + `point`, `coldopen`, `story`, `outro` + `captions.highlight`.
- [scripts/qa-proof.mjs](scripts/qa-proof.mjs): combined's checks + the benchmark rules P1-P8 + the owner's P9 (typing) and P10 (the close), and S10 the layout on screen.
- [scripts/qa-layout.mjs](scripts/qa-layout.mjs): the S10 layout check on its own (`--from`/`--to` for one window); writes `work/qa/layout.json`.
- [scripts/transcribe-local.py](scripts/transcribe-local.py): local MLX Whisper transcription of the raw (step 1).
- [scripts/upscale-face.py](scripts/upscale-face.py): 4× local upscale of the facecam for the big face circles.
- [scripts/glimpses.sh](scripts/glimpses.sh) + [scripts/preview-window.py](scripts/preview-window.py): preview clips of chosen windows for the owner.
- [scripts/check-joins.py](scripts/check-joins.py): Whisper on every join of a render. [scripts/frame-sheet.sh](scripts/frame-sheet.sh): frames at given times, tiled.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs), [assets/proof.css](assets/proof.css).
- [references/benchmark.md](references/benchmark.md): what was measured on the benchmark and the transferable rules.
- [references/packaging.md](references/packaging.md): titles, thumbnails, description, and the client conversation.
- [templates/cut.example.json](templates/cut.example.json), [templates/proof-plan.example.json](templates/proof-plan.example.json): the approved 02 v4. `templates/archive/`: the first demo (ryan-combined-v3).
