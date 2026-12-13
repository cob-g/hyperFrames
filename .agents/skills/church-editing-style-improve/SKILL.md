---
name: church-editing-style-improve
description: Edit a sermon or talk recording into a finished vertical reel in the improved "church editing style" in HyperFrames, the recipe of the approved Beyond Ordinary reel. A virtual camera follows the speaker in the bright top half of a 9:16 frame, and a floor in the room's own dark colour rises from below. Box-flash captions (church-text-effect) are aligned to the voice word by word, two lines at most, with gold italic emphasis. The thesis and the closing line are type stacks built in the same box flash, the last word settling into a gold card. A question collapses to its key word, a key word flies up close, and two or three white-minimal paper glimpses show a picturable word. Numbered and scripture tags, an italic wordmark, a designed music bed that never drops out, decaying sub hits, modern whooshes, and a motion-blurred final. Use for sermons, church, ministry and devotional clips, keynotes, teaching and testimony reels, a "sermon reel", "church edit", "north.cal style", or when the user hands over a whole service recording (it transcribes the service, chooses the clips, and shows a review cut for approval first) or a review cut and asks for the edit; 30-90 s, 9:16.
---

# Church editing style, improved

This is the [church editing style](references/reference-breakdown.md) as it was built, reviewed, and
approved on the Beyond Ordinary sermon reel (64 s, nine review rounds). Every change the user asked
for along the way is now a default here, so the next reel comes out like the approved one without
anyone having to ask again. The worked example, with its timeline and each round of feedback, is in
[references/beyond-ordinary.md](references/beyond-ordinary.md).

The base style is unchanged:
- a magazine-spread layout that never moves;
- a floor in the room's own dark colour;
- a camera that follows the body in straight eight-frame moves;
- long takes and kept pauses;
- three colours: ink, cream, and gold, where gold means "this one";
- two escalations, and an ending that takes away.

What the improved recipe adds by default:

| Area | Default now |
| --- | --- |
| Captions | [church-text-effect](../church-text-effect/SKILL.md) box flash instead of the gold-word pages: every word enters as a box its own size on the frame it is spoken, then the word. Archivo with Fraunces italic emphasis in gold; cream ink on the floor; centred at 70% of the height; **two lines at most** |
| Word timing | Forced alignment (MMS) of every word to the voice before anything is built. Whisper times read ahead of the speaker (81 of 96 words early on the first reel) |
| Statements | The thesis and the closer are box-flash type stacks (tracked label, black big line with a gold word, italic reading line, or a closing **card word**). The church hero keeps only the dim, the sub hit, and the gold rule |
| Caption moves | The hook's question collapses to its key word, which hangs alone in the silence after the question has finished (`heroAt`). One picturable word flies up close (a hero flight) |
| Glimpses | Two or three [white-minimal-reel](../../../.agents/skills/white-minimal-reel/SKILL.md) paper scenes (2-3 s) on picturable words. Public-domain or CC0 objects, the paper tinted to the film, script words in solid ink |
| Footage | A long recording is cut into clips with handles. A burned-in lower-third is painted out in the floor ink, so the head can be about a quarter of the frame |
| Sound | A music bed (the user's track, or licensed and beatless), mapped and placed on the film's moments. It has a low cut, leans back under the thesis, and closes before the last word. **It never drops out.** Hits are shaped to decay; whooshes are cued to the camera and the caption moves; the closing card lands on a ringing sub |
| Finish | Motion blur on the footage (120 fps averaged to 30), with the glimpses spliced in crisp at their 12 fps steps |
| Checks | One `verify.mjs` run: lint, preflight, the church audit, the caption audit with the voice check, and the glimpse motion audit |

## Workflow

Paths are from the kit root. `CE=.agents/skills/church-editing-style-improve/scripts`.

Steps 1-4 take a whole service recording to an approved review cut, as in
[references/selection.md](references/selection.md). When the user hands over a review cut or
ready clips instead, write `keeps.json` by hand and start at step 3's extraction.

1. **Project.** `npm run new-video -- <slug>`. Link the recording into `assets/footage/` as
   `service.mp4`. Read `docs/TOOLS-AND-API-KEYS.md` and check the user's transcription choice.
2. **Transcribe the service.** `node $CE/transcribe-service.mjs video-projects/<slug>` (run it in the background; about
   10-15 minutes for 2 h).
   - It uses local whisper.cpp large-v3 in `--lang tl` for Taglish (auto mode translates).
   - Repetition loops in the worship are decoded again without context.
   - It writes `service.words.json` and `review/transcript-readable.txt`.
   - ElevenLabs words written to the same file work too.
3. **Choose the clips and show the review cut.** Read the whole sermon
   (`node $CE/read-transcript.mjs <project> --from 23:00 --to 82:00`, or `--find "<words>"`), then
   write `review/selection.json` from [templates/selection.example.json](templates/selection.example.json):
   45-75 s, in the arc of [references/selection.md](references/selection.md).
   - The arc: a hook that is a question; the context; one stand-alone thesis; the speaker's own
     three aligned points (each named, then felt); the payoff; and a close that answers the hook.
   - Each keep gives its words (`say`) and the second they start (`near`). Keep every sentence
     whole, in the speaker's language and meaning.
   - A burned-in lower-third: give `mask` its top rows; the bar is painted in the floor ink.
   - Pauses that land (after the hook question, the turn, the payoff): a longer `tail`.

   Then `node $CE/review-cut.mjs video-projects/<slug>`. Edges are snapped to measured silence and
   clips are cut and aligned. It builds a plain-caption film and writes `renders/<slug>-review.mp4`
   and `CUT-REVIEW.md` (arc, clip list, alternates).
   - Read the snap strips and watch the review.
   - **Send it and wait for approval.** This is the user's habit; swaps happen here.
4. **Fix words.** The review run has already aligned every word
   (`~/.cache/hyperframes/align-venv/bin/python -I $CE/align-clips.py video-projects/<slug>` re-runs it).
   - Run `asr-check.py` on any clip whose first word looks missing. A word the transcript dropped
     (the reel's opening "Ang") goes in `word-fixes.json` `add`.
   - After the first draft, fix any word the voice check flags in `fixes`.
   - See [templates/word-fixes.example.json](templates/word-fixes.example.json).
   - After a `tail` or keep change, run `snap-cuts.mjs`, `extract-shots.mjs`, and `align-clips.py`
     again. Only changed clips are cut again.
5. **Frame.** Write `ce-plan.json` from [templates/ce-plan.example.json](templates/ce-plan.example.json),
   taking the shots from `ce-plan.review.json`. Then `node $CE/build-all.mjs video-projects/<slug> --probe`. Read every `ce/probe/shot-NN.png`.
   - Scale 1.85-2.35 (head about a quarter of the frame), changed at most cuts.
   - A speaker who walks across a short shot: lock it (`follow: false`, `x`).
   - A long walk inside one line: split the shot with a reframe cut in a pause.
   - Details: [references/footage.md](references/footage.md).
6. **Captions.** Write `church-text.plan.json` from
   [templates/church-text.plan.example.json](templates/church-text.plan.example.json) and follow
   [references/captions.md](references/captions.md). Most of the craft is here:
   - line breaks;
   - one or two gold emphasis words;
   - the question collapse and the word flight;
   - the two statement stacks and the closing card.
7. **Glimpses.** Pick two or three picturable words and fetch one object for each:
   `node .agents/skills/white-minimal-reel/scripts/fetch-object.mjs "<thing>" --pick N --out video-projects/<slug>/assets/objects/<name> --cutout [--instance N]`.
   Inspect every cutout, then lay the scenes out by [references/glimpses.md](references/glimpses.md)
   and remove those lines from the caption plan.
8. **Sound.** Follow [references/sound-design.md](references/sound-design.md).
   - **Bed.** Map the user's track (or a licensed beatless bed) with `music-map.py` and place it with
     `bed.from` so its moments land on the film's.
   - **Effects.** Fetch the kit's effects with `fetch-asset.mjs` (the Mixkit IDs are listed there) or
     copy them from `raw-media/hyperframes-audio/sfx/`.
9. **Build.** `node $CE/build-all.mjs video-projects/<slug>`. It runs three passes:
   1. the film, which writes `ce/words.json`;
   2. the caption layer, with every exit moved before its cut or glimpse;
   3. the film again, so the sounds cued to caption moments resolve.

   Read every warning, then run `npx hyperframes lint` from the project.
10. **Review.** `node $CE/render-final.mjs video-projects/<slug> --draft`, then
    `node $CE/verify.mjs video-projects/<slug> renders/<slug>-draft.mp4`.
    - Snapshot the hook, the question collapse, each statement, each glimpse, the word flight, and
      the closing card. Tile every caption exit and glimpse edge at full frame rate.
    - Fix, rebuild, and re-render.
11. **Final.** `node $CE/render-final.mjs video-projects/<slug>` (about 10 minutes; run it in the
    background), then verify the final file and write `VERIFY.md`.
    - When only the mix changed, remux the new `ce/audio/mix.wav` into the last final instead of
      rendering again; it matched with zero offset.
    - When only glimpse scenes changed, splice a new 30 fps render into the last blurred footage.

## The grammar

Rules 1-5 and 7-13 are the base style's, measured from the reference and unchanged. Rules 6 and 14
are rewritten, and 15-18 are new. All of them now hold by default.

1. **One layout, always.**
   - The crown sits at about 5% (lower when the source runs out), the bright room fills the top half,
     and the floor rises from 51%.
   - Captions are centred at 70%.
   - The wordmark and the tags share one line at 88%.
2. **The floor is the room.** The ink is a dark colour from the footage, never black. On the
   reference that was the church's own teal lower-third, darkened (#0E2A30).
3. **Bright over dark.** Keep the top half above about 110/255.
4. **Three colours.** Ink, cream, and gold. Gold is the emphasis word, "God", the numbers, the rule,
   and the closing card. Nothing else is gold.
5. **Type voices.**
   - Archivo for speech and statements, with tracked capitals for labels.
   - Fraunces italic for emphasis and reading lines.
   - An italic wordmark.
   - No plates, pills, strokes, or emoji.
6. **The box is the only entrance.** Every caption word flashes in as a cream box its own size
   (two frames, one frame before its sound), then shows as the word. Emphasis words flash twice and
   sit in gold Fraunces italic. A phrase leaves in one flash of all its boxes. Captions keep the
   speaker's exact words and language.
7. **Cuts are rare.** About one every 4-6 s, on sentence ends, hard cuts only, and the scale
   changes at most cuts.
8. **The camera follows**, in straight lines with a new speed every eight frames. Zoom gestures are
   limited to two on impact words (the first name in the hook, the payoff word): up to 1.12x, set by
   `zoomDur` 0.56 and `lead` 14, each with its whoosh.
9. **Choose for the body.** Take the moments where the arms move.
10. **Keep the silence.** The pauses after the question and after the payoff stay. A caption leaves
    when its line is done.
11. **Two escalations.** The thesis on a cut (the room dims, a mid sub, a gold rule) and the closer
    (a slow dim). They take about 15-18% of the film. Numbered tags count the points, and gold
    scripture tags name the verses.
12. **Type speaks with the voice.** Every word, statements included, enters on its own aligned
    onset. Nothing appears before it is said.
13. **End by taking away.**
    - The closer builds word by word, and the last spoken word settles into a gold card on a
      ringing sub.
    - Nine frames to black, then 0.6 s of black.
    - No end card and no call to action.
14. **Sound carries, never stops.**
    - A bed about 22 dB under the film's level. It never cuts out, leans back under the thesis, and
      closes just before the last word.
    - Sub hits and the card's ring decay.
    - Whooshes stay short and under the voice, cued to moves: the opening impact, zoom gestures,
      the riser into the thesis, numbered tags, caption flights, the reverse swell into the payoff,
      and the glimpses' in, out, pop, and hit.
15. **Two lines at most.** Normal captions take one or two lines. Only the two statements may take
    three. Split a long sentence into two phrases.
16. **Never across a cut.** Every caption ends two frames before its shot's cut or a glimpse's
    edge, so no flash lands on, or carries over, the next picture. No caption sits on a paper scene.
17. **The question finishes before it collapses.** When the hook's question is split over two
    captions, its key word flies out only after the second caption has gone (`heroAt`).
18. **Glimpses are visits.**
    - Two or three per minute, each 2-3 s, on a word a viewer can picture.
    - Never on the hook, a statement, the grace or conviction line, the payoff, or the ending.
    - Their script words are solid ink, never faint gold or grey.

## Preferences kept from the user's reviews

- Box-flash captions. "Rushed" meant early word times, so align every word.
- Two caption lines at most; statements may use three.
- The statements use the same box flash as the captions.
- No music drop-outs.
- The user's own music track is welcome. Map it, and remind them to check the rights before posting.
- A dark room-coloured floor, not a white one. A white floor was tried and the teal kept. Mock up a
  frame before re-skinning a reel.
- Captions a little high (70%), not near the bottom.
- Script words on paper in solid ink.
- Creative hook and ending, without adding gimmicks: the question collapse, the word flight, the
  card.

## Gates before delivery

`node $CE/verify.mjs <project> <render>` runs these, and all must pass:
- `hyperframes lint` 0/0, and the preflight.
- The church audit: 0 FAIL. The tag check now allows for small gold scripture tags.
- The caption audit:
  - every box on its cue frame;
  - `--voice`: no box popping in silence, and the onset median about -1 to 0 frames.
- The motion audit: glimpses at about 12 unique frames a second with no hold over 0.9 s, and the
  footage at full rate.

Then the eyes and ears:
- snapshots of every designed moment, and tiles of every exit and glimpse edge;
- unprompted speech recognition on the mix (every line heard), and listening at full speed;
- `VERIFY.md` written with what was and was not watched and heard.

## Do not

- Do not use Whisper word times for the captions without aligning them.
- Do not let a normal caption reach three lines, cross a cut, or sit on a glimpse.
- Do not cut the music out for drama, or let a hit stop dead (a sustained 808 must decay).
- Do not put type on the face, or let a statement read wrongly while it builds (for example,
  "TO GOD, YOU ARE … ordinary" before BEYOND arrives).
- Do not copy the reference's footage, wordmark, sermon, or sound; borrow the mechanics. Credit
  objects and tracks in VERIFY.md.
- Do not change a speaker's meaning, and do not fix scripture references by guessing. Check them.
- Do not hand-edit `index.html`, `ce/`, `church-text/`, or `compositions/`. Change the plans and
  rebuild.
- Do not publish or upload without the user's go-ahead.

## Files

- **Build:**
  - [scripts/build-all.mjs](scripts/build-all.mjs): the whole build, or `--probe`.
  - [scripts/build-church.mjs](scripts/build-church.mjs): the film, including the designed bed,
    shaped hits, caption-cued sounds, glimpses, and layers.
  - [scripts/sync-captions.mjs](scripts/sync-captions.mjs): the caption layer, kept clear of cuts and
    glimpses.
- **Selection and review cut:**
  - [scripts/transcribe-service.mjs](scripts/transcribe-service.mjs): the whole service, transcribed
    locally, with its loops repaired.
  - [scripts/read-transcript.mjs](scripts/read-transcript.mjs): timestamped lines, by range or search.
  - [scripts/snap-cuts.mjs](scripts/snap-cuts.mjs): keeps snapped to measured silence, giving
    `keeps.json`.
  - [scripts/review-cut.mjs](scripts/review-cut.mjs): snap, extract, align, the plain review film,
    and `CUT-REVIEW.md`.
  - [scripts/asr-check.py](scripts/asr-check.py): unprompted speech recognition, for checks only.
- **Footage and words:**
  - [scripts/extract-shots.mjs](scripts/extract-shots.mjs): clips from a long recording, with a bar
    mask and a spelling map. A changed keep is cut again.
  - [scripts/align-clips.py](scripts/align-clips.py): forced alignment, with word additions and
    fixes.
- **Sound:** [scripts/music-map.py](scripts/music-map.py) (tempo, sections, breaks, and placement)
  and [scripts/fetch-asset.mjs](scripts/fetch-asset.mjs) (downloads with provenance).
- **Render and checks:**
  - [scripts/render-final.mjs](scripts/render-final.mjs): the draft, or the blurred final with
    crisp glimpses.
  - [scripts/verify.mjs](scripts/verify.mjs): every gate.
  - [scripts/church-audit.mjs](scripts/church-audit.mjs): the style's own audit.
- **References:**
  - [references/beyond-ordinary.md](references/beyond-ordinary.md): the worked example and its review
    history.
  - [references/selection.md](references/selection.md): from a service recording to an approved
    review cut.
  - [references/captions.md](references/captions.md), [references/glimpses.md](references/glimpses.md),
    [references/sound-design.md](references/sound-design.md) and
    [references/footage.md](references/footage.md).
  - [references/frame-types.md](references/frame-types.md) and
    [references/plan-format.md](references/plan-format.md).
  - [references/reference-breakdown.md](references/reference-breakdown.md): the original measured
    reference.
- **Templates:** [templates/](templates/) holds the approved reel's plans, in the form this skill
  builds from.
- **Depends on** [church-text-effect](../church-text-effect/SKILL.md) (captions, alignment, and the
  caption audit) and white-minimal-reel (glimpses; installed under `.agents/skills`, and found in
  either folder). The alignment model needs `transformers` in `~/.cache/hyperframes/align-venv`.
