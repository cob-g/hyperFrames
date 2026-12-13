# VERIFY: proptix-style-skilltest-v11 (Essential tutorial, Australian VO, silent still + Goal/Budget/Market screen)

Base: v10 (same voice, words, navy caption pill, client cover image). v10 untouched.

## User request and changes

- 0-5 s: the client still holds untouched, no captions, no animation (voice plays). Plan `cover.captions: false`,
  no `marks`/`card` -> "plain still".
- At "We'll look at" (5.25 s) the still dissolves (4.8-5.2 s) into a new first chapter, navy: kicker "Confirm your
  strategy", headline "Your strategy, in three parts", three cards (cyan ring icons, Outfit 54 px titles) on "your goal"
  5.55 s, "your budget" 6.29 s, "your target market" 7.09 s. Clears 8.35 s into "What we'll cover" as before.
- Captions start with "We'll look at your goal," (the first two phrases are not shown).

## Builder (opt-in)

Plain live still (`still` + `live` + no card/marks): dissolve 0.45 s before the first chapter's phrase, kicker waits
for it; `cover.captions: false`; `{{icon:name}}` in html beats; brand lockup waits for a still's dissolve. Documented in
plan-format.md, synced. v2, v9 and v10 rebuild byte-identical (index.html, sfx-cues.json).

## Checks

- Build 0 warnings; preflight passed; lint 0 errors (2 advisories).
- Snapshots `snapshots/v11*`: fixed the kicker showing through the dissolve and the thin card design.
- Render `renders/proptix-style-skilltest-v11.mp4`: px-audit no FAIL, 141.5 s, no black frames, longest hold 5.03 s
  (the still), -15.9 LUFS, -1.4 dBTP. Opening strip 0-12 s at 2 fps read (`review/strip-open.png`).
- Client copy: `../proptix-lesson02-client/proptix-lesson02-essential-tutorial-aus-v5.mp4` (cmp identical).

## Not done

- Not listened to. "Operator Launchpad" (image) vs "Operator Launch" (chrome) still unanswered.
