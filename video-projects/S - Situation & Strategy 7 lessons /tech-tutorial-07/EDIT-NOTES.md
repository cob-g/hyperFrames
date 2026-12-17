# Tutorial 07: The Coaching Pact (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs video-projects/tech-tutorial-07`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 21-29-44.mp4`) | 121.9 s, 1080p60, silent: Coaching Pact page top (0-22 s), scroll to the Commitment & Accountability form; Accountability Style opened (30-40 s), Tough Talk Level opened (45-50 s) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.7_—_Part_5_—_The_Coaching_Pact_—_Enhanced_Narrated_Tutorial.mp4`) | 54.9 s; matches the pasted script |

## Source audit and fixes

- Account name / avatar: filled. Cursor beside the title and beside the reset-word bullet (blank pixels from
  the same row); inside both open selects (each row rebuilt from a clean column of the same select).
- The scroll is about a full screen, so the top and the form are separate plates with a crossfade.
- 120 px of page colour under every plate; the form is framed 120 px higher so the consent line clears the
  captions.
- The form's values (Direct, Tough-love, WOBBLE) are already set; the consent box is unticked and Finish is
  disabled in the recording.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | the Coaching Pact ... how you prefer to receive feedback and accountability | presenter card, chips Feedback / Accountability | OK |
| 9.1 | questions about the accountability style that suits you | the form heading, then the Accountability Style selector opens (recorded) | OK |
| 13.0 | how direct you want the feedback to be | the Tough Talk Level selector opens (recorded) | OK |
| 15.1 | a reset word | Reset Word (WOBBLE) | OK |
| 17.0 | and your explicit consent | "I consent to the Coaching Pact terms" | OK |
| 18.7 | choose what would genuinely help you stay engaged, rather than the answer that sounds toughest | Accountability Style, then "Tough-love ✓" (amber) | OK |
| 25.4 | more context about how to communicate with you | "Coaching Pact — East" (the pact text) | OK |
| 29.8 | something you can revisit | the Coaching Pact step | OK |
| 34.2 | If your preferred tone changes, update the pact | Tough Talk Level, Accountability Style | OK |
| 40.0 | records your feedback preferences and you can change them ... effect on Sage or human coaching is being confirmed | presenter card, three chips | OK |
| 50.3 | so don't assume they create additional coaching access ... | recap with the bubble | OK |

## What I could not do

- "Next: Target" in the recap follows the page's "Finish: Go to Target" button; confirm the next lesson.

## v2 (owner feedback): the ending

At 0:52 the takeaway card shrank to the corner bubble while the recap was already growing the bubble, so an
empty ring showed for a moment. The card now morphs straight into the recap bubble (skill fix: automatic
when the last card ends < 1.6 s before the recap).
