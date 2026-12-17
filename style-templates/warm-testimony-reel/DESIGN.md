# Warm Testimony Reel — Design Spec

## Style prompt

A warm documentary/editorial treatment for personal testimony and teaching. The
human performance stays primary. Deep olive, warm ivory, and muted gold create a
quiet church identity; bold geometric captions carry speech while one italic
serif line carries reflection. Movement follows meaning: a decisive hook push,
slow reframes through the story, one earned pulse at the payoff, and a unified
fade to black after the final word.

## Format and safe area

- Native format: 1080×1920, 30 fps.
- Keep key type within x=90..930 and y=220..1600.
- Keep the text-only identity inside the lower-left safe area.
- Use a muted video layer plus sibling mixed audio in finished projects.

## Palette and typography

- Deep olive `#17231C`; dark edge `#070C09`.
- Warm ivory `#F6F1E5`; muted gold `#E6C47D`; sage `#A8B5A9`.
- Archivo 800/900 for exact speech and impact words.
- Fraunces italic for reflective resolution.
- An elegant Didot-style italic may be used for a supplied text-only identity.

## Motion grammar

- First 3 seconds: visible question or contradiction on frame zero, then a
  restrained 1.08–1.18 camera push tied to one clear sound contact.
- Body: phrase captions on verified word onsets; emphasize only the active word.
- Story turns: matched camera reframes or a 5-frame focus transition.
- Payoff: one gold pulse, one short glow, and a scale landing. Avoid repeated
  bouncing, generic whooshes, or a graphic on every noun.
- Ending: cumulative exact sentence; make the central promise larger than the
  obstacle. Fade the whole composed frame with `sine.inOut`, ending on at least
  two completely black frames.

## Sound direction

Use a clean, sparse piano or ambient bed beneath dominant speech. Score the hook
as anticipation/contact/release and reserve the strongest confirmation for the
payoff. Duck the bed around words; keep cues within two frames of visual contact.
The template intentionally includes no licensed music.

## What not to do

- Do not add career-status labels, church-credit strips, or a separate CTA when
  the final sentence already supplies the takeaway.
- Do not embed a screenshot when the identity should be live text.
- Do not let hook motion crop the face or delay the first spoken word.
- Do not end on a random live frame; finish the thought, then release to black.
