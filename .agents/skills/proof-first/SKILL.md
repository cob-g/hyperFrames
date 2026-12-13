---
name: proof-first
description: "proof-first: a walkthrough edit built on the structure of GaryVee's best-performing YouTube videos (studied as a creative benchmark, never copied) and dressed in our own combined Ryan style (navy/gold, 'the glass and the room' transitions, the presenter's own bubble, the reference bubble pops, no music). The edit opens on the proof in the first frame and the first words (the number or result he says, re-sequenced from his own lines; no greeting, date or name card), then runs on a numbered spine of full-screen point cards, puts one gold highlight on the key word of each caption phrase, pushes in on the face at jump cuts (never the app), tightens repetition but not speech, and ends short. Includes the re-sequencing prep, a QA layer with the benchmark rules, and packaging rules (title, thumbnail, description) plus what to tell a client who wants to copy the benchmark. Use for 'proof-first', 'the Gary format', 'GaryVee style but ours', 'make it hook harder / start with the result', or a v3-style edit of a Ryan walkthrough. Separate from combined (which stays as approved)."
---

# proof-first

The `combined` style (Classic + depth, "the glass and the room") with the structure that makes the benchmark's
videos work. The benchmark is GaryVee's channel (4.9M subscribers): studied for technique only, see
[references/benchmark.md](references/benchmark.md). Nothing of his (footage, words, thumbnails, branding, tone)
goes into an edit; the look stays ours. The worked example is `video-projects/ryan-combined-v3` (Ryan's walkthrough,
8:01 -> 6:26).

## The rules (each from the benchmark study)

| Rule | In the edit | Checked by |
| --- | --- | --- |
| The first second is the reason to stay | re-sequence: his strongest true claim first ("Today, I have done almost $500 in commission on a brand new account..."), the proof scene (odometer, results) in frame 1; greeting, date and name go | P1, P2 |
| Nobody knows the name yet | no name title in the hook; his name as a pill on the glass when he says it | P7 |
| Every claim gets a receipt | a proof picture on each claim: counters, the app itself, result clips, and (best) his own dashboards and view counts | P6 (gaps), eyes |
| A numbered spine | 3-5 full-screen `point` cards ("Step 2 / The prompt"), 1.5-3 s each, in the room: the pane swings away under the gold light, the title flips in, the pane swings home | P3 |
| The picture keeps changing | a designed beat at least every ~45 s after the first minute (target 10-20 s), face punch-ins at jump cuts | P6 |
| Readable on mute | `captions.highlight`: one gold box per phrase on its key word, lit as it is spoken | P4 |
| Tight, not rushed | 5-10 min; cut repetition (second retellings, UI reading, filler stretches), never the pauses inside a line | P5 |
| End short | the last strong line + a ~2-3 s end card | P8 |
| One idea outside the video | title = the result/thesis in his words; thumbnail = his face + 2-4 words + one visual idea ([references/packaging.md](references/packaging.md)) | eyes |

Everything else (motion grammar, sounds, bubble, QA page/render checks) is `combined`'s; read
[../combined/SKILL.md](../combined/SKILL.md) for the transitions and their reasons.

## Workflow

`P=video-projects/<slug>`, commands from the repo root.

1. **Source.** A cleaned cut with its voice (a Classic/depth project's `screen.mp4` + `voice.wav` muxed:
   `ffmpeg -i screen.mp4 -i voice.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le $P/work/source.mov`) and its
   word transcript (`$P/work/transcript-source.json`). From a raw export: transcribe, force-align, cut-silences and
   cut-mistakes first (ryan-skills steps 2-3). Never glob media into an ffmpeg `-i`.
2. **Pick and order the lines** in `$P/work/cut.json` ([templates/cut.example.json](templates/cut.example.json)):
   the proof line(s) first, then his name, then the rest in his order; drop repetition, not speech.
3. **Prep** `node .agents/skills/proof-first/scripts/prep-proof.mjs $P`: re-sequences (lines whole, 0.18 s tails,
   12 ms fades), splits screen / voice / the bubble, follows the bubble's shape, fixes captions, writes
   `proof-plan.json`'s media fields + the jump-cut list. **Look at `work/prep-check.png`.**
4. **Plan** `proof-plan.json` ([templates/proof-plan.example.json](templates/proof-plan.example.json); the combined /
   depth beat format + `point` and `captions.highlight`): the proof scene at 0, the name pill, the point cards, a proof
   insert or pill on every claim, the end card. Anchor every time to his words.
5. **Dry run** `node .agents/skills/proof-first/scripts/build-proof.mjs $P --dry`; fix every warning.
6. **Build + QA** `build-proof.mjs $P`, then `node .agents/skills/proof-first/scripts/qa-proof.mjs $P`: 0 errors;
   read every P warning (each is a benchmark rule).
7. **Render** from the project dir: `npx hyperframes render . -o renders/<name>-render.mp4 --quality standard`;
   remux the mix with Apple AAC (`ffmpeg -i renders/<name>-render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy
   -c:a aac_at -b:a 192k -ar 48000 -movflags +faststart renders/<name>.mp4`); `qa-proof.mjs $P --render renders/<name>.mp4`;
   look at the point-card and pane transition sheets in `work/qa/`.
8. **Package** with [references/packaging.md](references/packaging.md); cut 5-8 Shorts from it with `ryan-reels`.
9. **Measure** after posting (YouTube Studio): impressions CTR (title/thumbnail) and the share still watching at 30 s
   (the opening). Change one thing per video.

## The `point` beat and caption highlight

```json
{ "type": "point", "t": "So film on your phone-0.1", "until": "it automatically gets sent-0.05",
  "kicker": "Step 2", "title": "The *prompt*", "sub": "Film it on your phone, then one sentence" }
"captions": { "highlight": true, "emphasis": ["optional", "words", "to", "prefer"] }
```

The title's `*word*` is gold, `|` breaks the line. The highlight picks one word per phrase: `emphasis` words, then
keywords and numbers, then the longest meaningful word (5+ letters, not filler); phrases of one word get none.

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

Every kinetic word lands on the moment he says it (digits match spoken numbers). `wall` = a crop of his own app page
full of results (an image or video grid) + his best results as cards; `face` = his facecam in a big circle (`face` crops
inside a baked ring). `story` turns a backstory into a track, one big stage per line (`stages[]`: `at`, `icon`,
`title`, `sub`, `chip`, `items` (red ✗ rows), `chips`, `big`, `gold`). Cut the backstory to its turns first.

## Do not

- Do not copy the benchmark's footage, clips, catchphrases, tone or thumbnail look; credit it as a benchmark only.
- Do not invent a claim, number or line: re-order his words, never write new ones for the cold open or the cards.
- Do not trim the pauses inside a line again (the cut already did; a second trim clips word endings).
- Do not zoom the app; punch-ins are on the face only.
- Do not let a point card hold the app hidden for more than ~3 s while he talks through it.

## Files

- [scripts/prep-proof.mjs](scripts/prep-proof.mjs): re-sequenced cut -> media, bubble, captions, plan fields.
- [scripts/build-proof.mjs](scripts/build-proof.mjs): the combined builder + `point` + `captions.highlight`.
- [scripts/qa-proof.mjs](scripts/qa-proof.mjs): combined's checks + the benchmark rules P1-P8.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs), [assets/proof.css](assets/proof.css).
- [references/benchmark.md](references/benchmark.md): what was measured on the benchmark and the transferable rules.
- [references/packaging.md](references/packaging.md): titles, thumbnails, description, and the client conversation.
- [templates/cut.example.json](templates/cut.example.json), [templates/proof-plan.example.json](templates/proof-plan.example.json): Ryan v3.
