# Selection: from a service recording to an approved review cut

The approved reel came from a 1 h 52 min Sunday service. Its 13 clips (61.5 s) were chosen from the
sermon, shown as a cut-only review reel, and approved before any design. This is that stage.

## 1. Transcribe the service

```sh
node $CE/transcribe-service.mjs video-projects/<slug>            # the whole recording, in the background
node $CE/transcribe-service.mjs video-projects/<slug> --from 1380 --to 5400   # or just the sermon, once found
```

- **Engine:** whisper.cpp large-v3, run locally. Read `docs/TOOLS-AND-API-KEYS.md` and honour the user's
  provider choice. ElevenLabs Scribe (`npm run transcribe`) works too: write its words as
  `assets/footage/service.words.json`.
- **Language:** `--lang tl` for Taglish. Never use auto: on Taglish it translated into English.
- **Loops:** worship lyrics make Whisper repeat a line until the end of the chunk. On this service, "washed in
  the water" buried 3 minutes of the host's announcements. The script finds the repeats and decodes that stretch
  again with no context (`-mc 0`). A chorus that is really sung may still repeat; it is never a clip.
- **Outputs:**
  - `service.words.json` holds source-time words.
  - `review/transcript-readable.txt` holds timestamped lines.
  - `service16k.wav` is used by the snapping step.
  - Chunks are cached in `review/whisper/`.
- **Time:** about 10x real time on Apple silicon, so a 2 h service takes 10-15 minutes. Run it in the
  background.

## 2. Find the sermon and read it

- The sermon is usually the longest stretch of one voice after the worship and the announcements.
  It ran from 23:00 to 82:00 on the approved reel.
  - `read-transcript.mjs <project> --find "<sermon title>"` finds where it is announced.
  - `--from 23:00 --to 82:00` prints the sermon.
- **Read the whole sermon before choosing anything.** The best lines arrive late. The approved
  reel's points came from 70-72 minutes, its payoff from 78 minutes, and its close from 80 minutes.
- Note every line that stands alone: a question, a thesis, a numbered point, a reversal, a line that
  names the title. Note its seconds.

## 3. Choose the arc (45-75 s)

| Role | What it does | On the approved reel |
| --- | --- | --- |
| `hook` | A question the viewer wants answered, after the shortest possible set-up | "Sikat talaga si Apostle Paul." then "Pero, sino yung unang nag-share ng gospel sa kanya?" |
| `context` | Starts the answer without finishing it | "So there was an ordinary disciple that was used by God to win an extraordinary man." "And that is Ananias." |
| `tension` | One stand-alone thesis: the stakes. It becomes the first statement | "Ananias knew Saul's past, God knew Saul's future." |
| `point-1`..`point-3` | The speaker's own aligned points, each named and then felt | "Submission over hesitation." / "Sige, Lord, hesitant ako, pero susunod ako." |
| `payoff` | Closes the stakes | "From a persecutor, he became a preacher." |
| `close` | Answers the hook, ideally with the title. It becomes the closing statement | "Kung feeling mo, you are just an ordinary person. To God, you are beyond ordinary." |

- **It must compound.** Context, build, payoff. Each point should cost more than the last. Here that
  was obeying despite fear, then going close to the persecutor, then calling the enemy family. Never
  open on the punchline.
- **Three aligned points, if the speaker gave them.** Use his own parallel wording ("X over Y"). A
  point is two clips: it is named, then felt in a line that shows it.
- **The close answers the hook.** Here, the opening's "ordinary" returns as "beyond ordinary".
- **Choose for the body too.** Prefer the take where the arms move. The camera follows a gesture well;
  a still lectern reads flat.
- **Order:** the speaker's order inside the reel, unless a later line clearly serves as context.
  Never rearrange words inside a sentence.

## 4. Keep the meaning, and the language

- **Whole sentences.** Each clip is one complete sentence or phrase. The review lists any clip that does not
  end on a sentence end; check it.
- **Meaning:** a cut must not change what the speaker meant. Joining two lines from 30 minutes apart
  is fine when he meant them together, never to make him say something new.
- **Language:** keep the speaker's Taglish. Do not translate the clips or the captions.
- **Spelling and scripture:** fix the transcript's spelling of names (Ananayas to Ananias) in the
  captions, not the clip. Check every scripture reference against the passage; never guess.

## 5. Write `review/selection.json`

Start from [../templates/selection.example.json](../templates/selection.example.json). For each keep:
- `id`, `role`, and a one-line `why`;
- `say`, the words copied from the transcript, and `near`, the second its line starts.

Rough times (`roughStart`, `roughEnd`) work too. Also set:

- `title`, `sourceNote`, and `arc` (one line per role) for the review notes;
- `mask` for a burned-in lower-third, and `palette.ink` (see [footage.md](footage.md));
- `alternates`: the strong lines left out, and which clip each could replace. The user often swaps
  one.
- **Pauses that land.** `tail` keeps silence after a line, but never runs into the next voice:
  - about 1.2 s after the hook question;
  - about 0.4-0.7 s after the point that turns, after the grace line, and after the payoff;
  - 0.45 s after the close.
- **Framing hints**, passed on to the plan:
  - `scale`, `follow: false`, and `x`, for a speaker who walks across a short shot;
  - `split: [{ "at": "<word>", "x": 0.57, "scale": 1.85 }]` for a walk inside one keep: a reframe
    cut 0.17 s before that word, in the pause. The build's `lag` warning, a speaker far from centre,
    shows where one is needed.
- **A soft first sound** (an unvoiced F or S under the threshold): the strip shows no onset. Set
  `fixStart` in the quiet gap before it.

## 6. Build the review cut and wait

```sh
node $CE/review-cut.mjs video-projects/<slug>
```

1. **Snap.** Every edge is snapped to measured silence: the nearest real speech onset or offset in
   the audio envelope, with a 0.12 s lead and a 0.22 s tail. Whisper's word times are never used for
   cuts.
2. **Clips.** Cut with handles, the bar painted out, and every word aligned.
3. **Film.** The church layout with plain captions, and no statements, glimpses, music or effects.
4. **Outputs:**
   - `renders/<slug>-review.mp4` (a new `-vN` each round);
   - `CUT-REVIEW.md`, with the arc, the clip list in reel and source time with the words heard, and
     the alternates.
5. **Check before sending:**
   - read the snap strips (every edge in `·` silence);
   - watch the review at full speed and listen to every join;
   - run `asr-check.py` on any clip whose first or last word sounds clipped.
6. **Send** the review file and CUT-REVIEW.md, and **wait for approval.** Swaps and trims happen
   here, before any design. A changed keep is cut and aligned again on the next run, and the others
   are reused.

After approval, start the edit's `ce-plan.json` from `ce-plan.review.json`'s shots and continue with the
workflow's framing step.
