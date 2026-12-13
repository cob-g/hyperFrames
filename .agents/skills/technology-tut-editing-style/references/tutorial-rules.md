# Tutorial rules and how the skill meets each one

These are the owner's rules for turning a screen recording into a tutorial. Every edit in this style is
checked against them. The right-hand column is how this skill satisfies the rule; "report" means the
rule can only be met by better source material, so it goes in the delivery report.

## Before editing

| Rule | How |
| --- | --- |
| Watch the whole recording and transcribe the narration with word-level timestamps | `tut-survey.py` contact sheets + scene list; local whisper (or the user's provider), then force-align with `church-text-effect/scripts/align-words.py` |
| Table: what is SAID vs what is ON SCREEN; flag every mismatch | `EDIT-NOTES.md` "Said vs shown" table (template in `templates/EDIT-NOTES.template.md`), written before building |
| Check the source for unfixable problems: baked-in overlays, taskbar/browser chrome, loading/blank screens, low bitrate, steps the voice mentions that were never recorded | `EDIT-NOTES.md` "Source audit" table; `tut-survey.py` warns on low bitrate and prints the crop |

## Do

| Rule | How |
| --- | --- |
| Open with the viewer's question in the first 5 s, not an instruction | `cold` question card for `offset` s (1.6 s) before the voice; the intro headline repeats the question until step 1 |
| One idea per shot; zoom so the thing discussed is >= 40 px tall at 1080p | one `cam` per spoken idea; the builder warns when a ringed element is under 28 px on screen; `maxZoom` 2.2 |
| Highlight each element on the exact word it is named | `ring` events anchored to aligned word times (corrected with `tut-onsets.py`) |
| Show every concept the voice names | rings or notes for every noun; if the screen does not exist, a note outside the app + report |
| Show every click the voice mentions, including how to reach the page | `click` pulse on the real control + `plate` change 0.12 s later (only clicks that are in the recording) |
| Every narrated step gets its own step label, changed when the voice moves on | `step` events: navy letter badge + "Step n of N" + name, and the step rail in the chrome |
| Recording inside a framed canvas; titles, step labels and captions OUTSIDE the app | `#frame` card (default 1340 px wide, y 218); chrome, step row, notes above it, captions below |
| Move the camera only when the voice gives a reason; smooth scrolls, no back-and-forth | every `cam` event carries the phrase that motivates it (`"_"` comment); power2.inOut 0.9 s; plan moves in reading order |
| Burn in captions (2 lines max), fix product names and labels | script-text captions from the aligned transcript, `captions.fixes` / `contextFixes`, `maxChars` 88 = 2 lines |
| Level the voice to -16 LUFS; export 1080p at 8-12 Mbps | mix normalised to -16 LUFS / -1.5 dBTP; `tut-deliver.sh` CBR 10 Mbps |
| End with a 3-line recap and the next lesson, held 3-4 s | `recap` with three `lines` + `next`, `hold` 4.3 s |
| Tell the user plainly what could not be done and what source would fix it | "What I could not do" in `EDIT-NOTES.md` and in the final message |

## Do not

| Rule | How |
| --- | --- |
| Cover any part of the app with overlays; see-through cards | only outline rings (no fill) and the click pulse touch the app; notes, labels and captions live outside the frame |
| Leave taskbar, clock, browser tabs, account names or personal data visible | crop to the app area; `redact` boxes are blurred on every plate; frame shots so the blur stays out of view (`avoid` + `ignoreWide`) |
| Hold a static frame longer than 6-8 s | builder warns on any gap > 5.5 s between picture events |
| Show loading or blank states | plates never taken from loading segments; `avoid` regions warn when a settled camera shows them; blurred fast moves past them |
| Use a wandering mouse cursor as the pointer | cursor removed by the temporal median; rings and click pulses point instead |
| Invent screens, data, labels or clicks not in the recording | plates come only from real frames; patches copy identical pixels from another real frame; missing screens are reported, not drawn |
| Change the meaning of the narration or add claims | notes and recap lines are paraphrases of what the voice says |
| Add new voice lines in a different voice | never; ask for a re-record |
| Cut on the last word; leave dead air in the middle | recap starts after the last word ends (builder warns otherwise); the voice is used whole, its own pauses kept |

## Ready only if it passes all three

- **Mute test**: step label, rail, notes and captions carry every idea with sound off.
- **Pause test**: any paused frame shows what the voice is talking about (the ring or the step).
- **Phone test**: every ringed label is readable on a 6-inch screen. Source UI text at 14-16 px needs
  ~2x zoom; report it when the recording is too soft.
