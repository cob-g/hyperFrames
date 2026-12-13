---
name: technology-tut-editing-style
description: Edit a SaaS / software screen recording plus a separate voiceover into a professional product tutorial in HyperFrames, 1920x1080. The real recording sits inside a framed card on a light Proptix-style page; titles, a navy step badge ("Step 2 of 6 · Target"), a step rail, note pills and 2-line script captions all live OUTSIDE the app. The cursor, loading states and recorder pages are removed by building cursor-free still plates (temporal median) from the real frames, and a virtual camera pushes into each element as the narrator names it, with a thin outline ring on the exact word and a click pulse plus the real page change for every recorded click. Opens on the viewer's question, ends on a 3-line recap and the next lesson, UI sound effects and an arranged bed, -16 LUFS, delivered at 10 Mbps. Use for "technology tutorial", "tech tut editing style", "SaaS tutorial", product walkthroughs, app tours, feature demos, onboarding or how-to videos made from a screen recording (Loom, OBS, QuickTime) and a script or voiceover, "edit my screen record into a tutorial", or "like the STRIDE tabs video".
---

# Technology tutorial editing style

Turn a screen recording and its voiceover into a calm, exact tutorial: the viewer always sees the thing
the voice names, outlined on the word, inside a clean frame, with nothing covering the app. Built and
approved on the Proptix "six STRIDE tabs" lesson (`video-projects/Technology-tutorial`, 1:50); the
complete plan of that lesson is [templates/tut-plan.example.json](templates/tut-plan.example.json).

The owner's rules are the contract: read [references/tutorial-rules.md](references/tutorial-rules.md)
before planning. Each rule is listed with the mechanism that satisfies it. A rule the source cannot
satisfy is reported, never faked.

Load [hyperframes](../hyperframes/SKILL.md) for the composition contract. The synthesized UI sound
palette and bed live in this skill's own `scripts/px-sfx.mjs` and `scripts/px-bed.mjs`. Never hand-edit `index.html`; change the plan and rebuild.

## Workflow

1. **Project.** `npm run new-video -- <slug>` (or use the folder the user gave). Keep the raw recording
   and voice untouched; copy the voice to `assets/audio/vo.wav`.
2. **Survey the recording** (the rules' "before you edit"):
   `python3 .agents/skills/technology-tut-editing-style/scripts/tut-survey.py <recording> work/survey`.
   Read every contact sheet, then strips around each page change (see
   [references/plate-pipeline.md](references/plate-pipeline.md)). List recorder pages, letterbox,
   cursor, account names, loading and empty states, bitrate, and which clicks really happen.
3. **Transcribe and align.** Read `docs/TOOLS-AND-API-KEYS.md` and honour the user's provider; local
   whisper avoids an upload (`npx hyperframes transcribe assets/audio/vo.wav -d work/transcript -m medium.en -l en`).
   Force-align into `assets/transcript.json` with
   `~/.cache/hyperframes/align-venv/bin/python -I .agents/skills/church-text-effect/scripts/align-words.py`.
   Then measure the onsets the aligner gets wrong (spelled letters, "S is", words starting with a vowel
   or hiss): `python3 scripts/tut-onsets.py assets/audio/vo.wav <t1> <t2> ...`, and
   `--env <start> <end>` to place rings on spelled-out letters.
4. **Said vs shown.** Before building, fill `EDIT-NOTES.md` from
   [templates/EDIT-NOTES.template.md](templates/EDIT-NOTES.template.md): the source audit and a
   row per spoken idea with what the recording has, what the edit will show, and OK / Partial /
   Mismatch. Every Mismatch goes into "What I could not do" with the source that would fix it.
5. **Plates.** Write `work/plates.json` (segments without loading or state changes; patches where the
   cursor sat still; redact boxes for names) and run `python3 scripts/tut-plates.py <project>`. Check
   `work/plates/clean_*.png` for cursor smudges.
6. **Rects.** Measure every element the voice names into `work/rects.json`, run
   `python3 scripts/tut-rects.py <project>` and check each `rects_<plate>.png` by eye.
7. **Plan.** Copy the example plan to `<project>/tut-plan.json` and rewrite it
   ([references/plan-format.md](references/plan-format.md)):
   - `cold.question`: the viewer's question the lesson answers (not an instruction);
   - one `step` per narrated step, placed on the measured onset, with its tab ring;
   - for each sentence: what should the viewer see? A `cam` on it (a reason in `"_"`), a `ring` on the
     first word that names it, a `click` + `plate` for a recorded click, a `note` when the screen
     cannot show the idea ("Test the numbers, not the listing", "Coming later");
   - `recap`: three lines paraphrased from the narration + the next lesson (ask if unknown).
8. **Dry run**: `node .agents/skills/technology-tut-editing-style/scripts/build-tut.mjs <project> --dry`.
   Fix every warning you can (rings outside the view, small elements, avoided regions on screen, holds
   over 5.5 s, 3-line captions); write the ones you accept into EDIT-NOTES.
9. **Build** (same command without `--dry`), then the gates below.
10. **Deliver**: `bash .agents/skills/technology-tut-editing-style/scripts/tut-deliver.sh <project> <slug>`
    (CRF 10 master, then a 10 Mbps CBR final with the mix as AAC 256 kbps, plus loudness, peak and
    black-frame checks).

## The style

| Element | Spec |
| --- | --- |
| Canvas | 1920x1080, 30 fps, page #F4F8FE with a soft white top glow |
| Chrome | y 44: blue bar + brand + "· series" (Inter 700 24); right: step rail, 50 px chips (idle white, done tint, lit #1D6DE8) |
| Step row | y 108: 76 px navy (#04213D) badge with the step letter, kicker "STEP n OF N" (Inter 700 20, tracking .16em, #1556C4), title Poppins 700 50 |
| Notes | pill right of the step row, outside the app: blue (fact / question), amber (caution, coming later), rose (not), green (done) |
| App frame | white card x 290, y 218, 1340 x 687 (plate aspect), radius 18, soft shadow; the recording never touches the canvas edge |
| Camera | plate-space push and pan, power2.inOut 0.9 s, scale between the wide shot (0.70) and 2.2; motion blur only to pass something that must not show |
| Rings | 3 px outline, 7 px outside the element, radius 10, 5 px halo; in 0.26 s with a 1.08 scale settle, out 0.25 s; no fills, no dimming |
| Click | 54 px ring pulse 0.35 to 1.7 scale over 0.5 s on the control, the plate dissolves (0.28 s) 0.12 s later |
| Captions | script text, 2 lines max (88 chars), Inter 600 38 in a #1A334D pill under the frame, product terms in #7ED8FF |
| Cold open | kicker + Poppins 84 question, centred, `offset` 1.6 s before the voice; the question stays as the intro headline |
| Recap | inside the frame: three green-check lines (Poppins 600 40) popping 0.42 s apart, a navy "Up next" button, held 4.3 s |
| Sound | px-sfx palette (pop per ring, click, glide on moves, swish per step, checks and resolve on the recap) ~14 dB under the voice; px-bed at -15 dB ducked under speech; master -16 LUFS / -1.5 dBTP |

## Gates before delivery

Run from the project with `HYPERFRAMES_NO_TELEMETRY=1`.

1. `node ../../scripts/preflight.mjs .`, `npx hyperframes lint`, `npx hyperframes validate`: 0 errors.
2. Snapshots at every step change, every ring and every click (`work/cues.json` has the times):
   `npx hyperframes snapshot --at <t,...> --no-end --describe false`. Check that the ring sits on the
   named thing, nothing covers the app but rings, no redaction blur or loading text sits in a settled
   view, no clipped text, and captions stay 2 lines.
3. Draft render, a 1 fps strip of the whole video, and voice-sync spot checks with
   `tut-onsets.py <render> <voice times> --offset <offset>`.
4. Run the mute, pause and phone tests ([references/tutorial-rules.md](references/tutorial-rules.md)).
   Record evidence and what was not heard in `VERIFY.md`.
5. Final via `tut-deliver.sh`. Tell the user plainly what the recording could not show and what
   re-record fixes it.

## Do not

- Do not play the raw recording (cursor, loading, recorder timing). Plates only, built from real frames.
- Do not draw screens, data, labels or clicks that are not in the recording; do not show a click that
  did not happen. Report the gap instead.
- Do not put text, cards or tints on the app; only outline rings and the click pulse.
- Do not add voice lines or change the narration's meaning; ask for a re-record.
- Do not show account names, emails, browser tabs or OS chrome.

## Files

- [scripts/build-tut.mjs](scripts/build-tut.mjs): plan to `index.html`, mix and `work/cues.json`; `--dry` prints shots, captions and warnings.
- [scripts/tut-survey.py](scripts/tut-survey.py): format, bitrate, crop, page changes, contact sheets.
- [scripts/tut-plates.py](scripts/tut-plates.py): median plates, patches, redaction, 2x upscale.
- [scripts/tut-rects.py](scripts/tut-rects.py): draws rects on plates for checking.
- [scripts/tut-onsets.py](scripts/tut-onsets.py): real voice onsets and envelopes (alignment fixes, sync checks).
- [scripts/tut-deliver.sh](scripts/tut-deliver.sh): CRF 10 master, 10 Mbps CBR final, loudness and black checks.
- [assets/tut-kit.css](assets/tut-kit.css): layout and tokens, inlined by the builder.
- [templates/](templates/): the STRIDE lesson's plan, plates and rects, and the EDIT-NOTES template.
  The example plan builds with four known warnings that were accepted in the approved video: two
  phrase rings and the step-bar ring touch the frame edge, and the Target description shot shows the
  top edge of the scoring-status box. Aim for zero in new lessons.
- [references/](references/): the rules contract, the plan format and the plate pipeline.
