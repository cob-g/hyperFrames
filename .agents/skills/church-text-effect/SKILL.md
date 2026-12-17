---
name: church-text-effect
description: Caption a talking clip (sermon clip, church media, testimony, devotional, podcast, talk) with box-flash editorial captions in HyperFrames. Every word enters as a two-frame white box the exact size of the word, then the word. Phrases build in place as small still stacks, a clean sans for the sentence and an italic serif for the words the speaker leans on. A phrase leaves in one flash of all its boxes, and a keyword can survive, fly in large, and invert into an accent card. Use when asked for the "church text effect", "box flash" or "white box" captions, "every word starts as a white box", sermon or worship-clip captions, elegant serif-italic word-by-word captions, or captions "like this reel" for any speaking footage, vertical or landscape. It also adds this caption layer to an existing edit.
---

# Church text effect

Box-flash editorial captions for speaking footage, built from a measured teardown of a 51 s
Premiere tutorial reel (Artzen Media; original effect credited to a16z and livelifeinflow). It
gets its name from where the look is used most: sermon clips and church media, where an
italic serif reads as reverent and the restraint suits the message. It works on any talking clip.

Read [references/reference-teardown.md](references/reference-teardown.md) for why it works:
the type and the footage never move, and all the energy comes from 66 ms flashes at speaking rate.
Read [references/type-and-layout.md](references/type-and-layout.md) and
[references/timing.md](references/timing.md) before planning. Every plan field is in
[references/plan-format.md](references/plan-format.md).

The builder compiles a phrase plan and a word-level transcript into frame-exact state changes.
The runtime ([assets/church-text.js](assets/church-text.js)) turns them into one paused GSAP
timeline. Everything runs locally, and no service is called.

## Workflow

1. **Project and footage.** `npm run new-video -- <slug>`. Put the clip in `assets/` (a symlink
   to the raw file is fine). Reuse a transcript if one exists; otherwise follow
   `docs/TOOLS-AND-API-KEYS.md` and the user's provider choice. For a raw recording, run
   `cut-silences` and then `cut-mistakes` first, and use the final video with its retimed
   transcript. Never mix raw timestamps with edited footage.
2. **Probe the framing.**

   ```sh
   node .agents/skills/church-text-effect/scripts/build-church-text.mjs video-projects/<slug> \
     --probe --video assets/clean.mp4 [--size 1080x1920]
   ```

   Open `church-text/probe.png`. It shows three frames with the anchor zones drawn on: yellow is
   headroom, cyan is chest, magenta is lower. Pick the zone that stays off the face and hair in
   all three frames and sits on mid or dark space. Tight framings usually mean `lower` or `chest`.
3. **Align the words.** Each box pops on its word's time, so the word times must sit on the speech.
   Whisper-style times often run early inside continuous speech. On a sermon clip, 81 of 96 words
   were early (median 240 ms, worst 1.7 s), and the captions felt rushed. Align the transcript to
   the audio once and use the result everywhere:

   ```sh
   ~/.cache/hyperframes/align-venv/bin/python -I .agents/skills/church-text-effect/scripts/align-words.py \
     video-projects/<slug>/assets/clean.mp4 video-projects/<slug>/assets/transcript.json \
     --out video-projects/<slug>/assets/transcript.aligned.json
   ```

   It uses CTC forced alignment with the MMS aligner, which handles any Latin-script language,
   Tagalog and Taglish included. Its starts land within about 20 ms of the audible onset. Add any
   word the transcript missed first: the aligner places only the words it is given.
4. **Draft the plan.**

   ```sh
   node .agents/skills/church-text-effect/scripts/build-church-text.mjs video-projects/<slug> \
     --draft --video assets/clean.mp4 --transcript assets/transcript.aligned.json --anchor lower
   ```

   This writes `church-text.plan.json`, with phrases cut at sentence ends, pauses, and commas,
   balanced line breaks, and one emphasis candidate per phrase. It is a draft only.
5. **Edit the plan.** This is the creative work:
   - Rewrite line breaks with `/` into small inverted pyramids.
   - Move `*emphasis*` onto the word the speaker leans on.
   - Choose one `hero` for every 15-20 s, on the big idea, and delete the phrases spoken under it.
   - Add `ref` to scripture.
   - Use `stairs` for a short closing line and `exit: "color"` for the last phrase only.
   - Give the speaker's pauses room. For a slow preacher, raise `style.maxHold`.

   See [templates/church-text.plan.example.json](templates/church-text.plan.example.json).
6. **Build.**

   ```sh
   node .agents/skills/church-text-effect/scripts/build-church-text.mjs video-projects/<slug>
   ```

   The build writes `index.html`, `church-text/` (runtime, styles, fonts, `cues.json`), and a
   `DESIGN.md`. It prints the phrase table, every warning, and a `snapshot --at` command for the
   frames worth checking. Resolve every warning, or note why it is deliberate, then rebuild.
7. **Verify** with the gates below, then render the final:
   `npx hyperframes render --quality high --output renders/<slug>-final.mp4`.

**Adding the captions to an existing edit.** Build with `--subcomp`. The builder writes
`compositions/church-text.html` and prints the `<div data-composition-src=...>` line to add to
the root `index.html`, which must already load GSAP. `video` is optional in this mode; set
`canvas` and `duration` to match the root. Run `validate-beat-sync` only on the edit's other
beats, because this layer spans the whole edit and has no single anchor phrase. The audit
covers this layer's timing.

**With the church editing style** (`.agents/skills/church-editing-style-improve`), this layer replaces its
gold-word captions:
1. Align each clip's transcript with `align-words.py` first: the film's words come from them.
2. Set `"captions": false` and
   `"layers": [{ "id": "church-text", "src": "compositions/church-text.html" }]` in `ce-plan.json`,
   then build it once. That build writes `ce/words.json`, the film's word times after its checks
   against the voice.
3. Point this plan's `transcript` at `ce/words.json` and build with `--subcomp`.
4. Build the film again.

To match its look:
- Use cream for `ink`, `box` and `card`, the gold for `emInk`, and the floor ink for `accent`.
- Set `sansFont` and `serifFont` to its Archivo and Fraunces in `ce/fonts/`.
- Use `{x: 0.5, y: 0.735, valign: "middle"}` as the anchor, on the floor and above the tags.
- Normal captions take two lines at most. Its two statements can be set in this layer too (`stack` lines, a `[card]` word) so they keep the box flash. Then give the church heroes only their dim, hit and rule (empty `lines`, or just the `rule`).
- End every caption before its shot's cut (`out` two frames before the cut), so no flash lands on, or carries over, the next shot.

## The style grammar

These rules come from the measured reference. Break one only when the brief says so.

1. **The box is the only entrance.** Each word shows as a white box its own size for two frames
   (at 30 fps), then becomes the word. Boxes lead the spoken word by one frame. There are no
   slides, scale-pops, or fades on words.
2. **Lay out first, reveal in place.** A phrase is fully laid out before its first box, so
   nothing reflows or moves as it builds.
3. **Two faces, one voice.** The sentence is set in Inter 500. The one or two words the speaker
   leans on are set in Newsreader Italic, about 1.28x larger, and flash twice: box, box, word,
   box, word.
4. **The exit rhymes with the entrance.** All of a phrase's boxes flash for two frames, then
   clear. Only one caption group is on screen at a time.
5. **One keyword can survive.** The hero shows through the last flash frame and flies 5 frames
   with blur to about 2.6x. It drifts slowly and can invert to a white card with accent text on
   a later beat (`invertAt`). Use at most one hero every 15-20 s.
6. **Type lives in negative space.** Never put type on the face. Put it in the headroom only
   when real headroom exists; otherwise use the chest on dark clothing, or lower-middle. Keep
   one anchor for a run of phrases. White type needs background luma under about 120.
7. **One accent, for payoffs only.** The hero card and the final colour exit use the accent; no
   ordinary word does.
8. **Stillness between bursts.** Finished blocks hold still, so let a pause breathe. A phrase
   holds until the next one, or for up to 2.5 s after its last word.

| Setting | Value |
| --- | --- |
| Sans | Inter 500, 62 px at a 1080 px short side, tracking -0.022em |
| Emphasis | Newsreader Italic 400, 1.28x; hero 2.6x |
| Line pitch | 1.3x the sans size; tight 0.98x |
| Box | word footprint + 0.09em sides, white, bloom 0.55 |
| Box, exit flash | 2 frames at 24-30 fps (`round(fps x 0.067)`) |
| Lead | 1 frame before the spoken onset |
| Hero flight | 5 frames at 30 fps, 10 px blur, `expo.out`; hold drift 1 to 1.035 |
| Accent | `#d95053` (measured coral); swap in the brand's one warm colour |
| Holds | at least 0.27 s after the last word; at most 2.5 s after the last word ends |

## Gates before delivery

Run these from the project folder with `HYPERFRAMES_NO_TELEMETRY=1` set.

1. `node ../../scripts/preflight.mjs .` and `npx hyperframes lint` report 0 errors and
   0 warnings.
2. Snapshot the frames the build printed (`npx hyperframes snapshot --at ... --no-end
   --describe false`). Check each of these:
   - The first box sits exactly where its word lands.
   - No line touches the face or hair.
   - Every block is readable against its background.
   - The hero lands centred and its card is legible.
3. Render a draft and audit it:

   ```sh
   npx hyperframes render --quality draft --output renders/<slug>-draft.mp4
   node ../../.agents/skills/church-text-effect/scripts/ct-audit.mjs . renders/<slug>-draft.mp4 --voice assets/clean.mp4
   ```

   The audit checks every word's box on its cue frame, every exit flash, every kill, the format,
   the audio stream, black frames, and contrast behind each phrase. Any FAIL blocks delivery.
   Read each WARN.

   `--voice` takes the voice alone (no music), in the captions' time. It checks two things against
   that voice:
   - Boxes that pop while the speaker is silent.
   - Boxes at the start of a phrase that are off the voice's onset after a pause.

   It cannot see a word that runs ahead of the voice inside continuous speech. Aligning the words
   (step 3) prevents that.
4. Tile two or three phrases at full frame rate and read the flashes in order:
   `ffmpeg -i renders/<slug>-draft.mp4 -vf "select='between(n\,A\,B)',scale=360:-1,tile=6x5" -fps_mode passthrough review.png`.
5. Watch and listen at full speed:
   - Each word should land with its sound.
   - Nothing should flicker outside a word onset.
   - Blocks should stay long enough to read.
   - Heroes should feel earned.

   Record what was and was not watched and heard in `VERIFY.md`. A passing audit does not prove
   the frame looks good.

## Do not

- Do not copy the reference's footage, words, logo parody, or call to action. Borrow the mechanics.
- Do not add plates, pills, emoji, or a second animation on top of the box flash.
- Do not caption a congregation's response, singing, or laughter as the speaker's words.
- Do not use the accent on ordinary words, or more than one colour exit per clip.
- Do not hand-edit `index.html`, `compositions/church-text.html`, or `church-text/`. Change the
  plan and rebuild.
- Do not publish or upload the result unless the user asks.

## Files

- [scripts/build-church-text.mjs](scripts/build-church-text.mjs) has three modes: `--probe`
  draws the framing sheet, `--draft` writes a plan from a transcript, and a plain run builds.
  `--subcomp` builds the caption layer only.
- [scripts/align-words.py](scripts/align-words.py) re-times a transcript's words by forced alignment, so each box pops on its word.
- [scripts/ct-audit.mjs](scripts/ct-audit.mjs) checks a render against `church-text/cues.json`, and against the voice with `--voice`.
- [assets/church-text.js](assets/church-text.js) and [assets/church-text.css](assets/church-text.css)
  are the runtime and the look, copied into each project.
- [assets/fonts/](assets/fonts/) holds Inter and Newsreader Italic (SIL OFL) with their licences.
- [templates/church-text.plan.example.json](templates/church-text.plan.example.json) is a complete
  sermon-clip plan that uses every feature.
- [references/](references/) holds the teardown, type and layout, timing, and plan format.
