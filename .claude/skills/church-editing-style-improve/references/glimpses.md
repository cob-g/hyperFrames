# Glimpses: white-minimal paper scenes

Two or three short visits to the [white-minimal](../../../../.agents/skills/white-minimal-reel/SKILL.md)
look, built by that skill through `ce-plan.json` `glimpses` with `full: true`. The voice and the music
run on. The picture cuts to a warm paper still life:
- one desaturated object with a long soft shadow;
- the spoken words set around it (Anton gold hero, small Archivo, script);
- blurred edge props;
- a 140%-to-110% blur settle;
- a 12 fps stop-motion finish.

Then a hard cut back to the speaker.

## Where

- **Which words:** ones a viewer can picture, inside a line that is not itself the point.
- **Count:** two or three per minute, 2-3.2 s each, ending on the next cut where possible.
- **Spacing:** spread them out (the reel had them at 15, 34 and 43 s).
- **Never on:** the hook, a statement, the grace or conviction line, the payoff, or the ending.

| On the reel | Spoken | Object | Why |
| --- | --- | --- | --- |
| 14.8-18.0 s | "to win an **extraordinary** man." | a quill | Paul, the letter-writer; it echoes the "ordinary disciple" caption before it |
| 33.5-35.8 s | "pero **susunod** ako." (I will follow) | ancient leather sandals, a drawn path | following |
| 42.4-44.4 s | "hindi sa **malayuan**." (not from afar) | an antique binocular telescope | watching from afar; then cut back to the face for "Malapitan", up close |

## Objects

`fetch-object.mjs "<thing>" --list` searches Wikimedia Commons for public-domain and CC0 photos.
Download one with `--pick N --out assets/objects/<name> --cutout`, then inspect the cutout on paper.

- **Keep one instance:** re-cut with `swift .../cutout.swift <source> <out.png> --instance 1,2` and
  trim with `fetch-object.mjs --trim`. The quill photo held an ink bottle with a tricolour ribbon,
  which was removed.
- **Reject:**
  - objects the photo's edge crops (the Navy binoculars);
  - objects with something in a reflection (a warship in the lenses);
  - night photos with dark fringes (the candle);
  - line art.
- **Prefer** old, opaque, evenly lit things that suit scripture: sandals, scrolls, a quill, an old book.
- **Props:** an old book makes a good blurred edge prop. Reusing the first scene's object as a later
  prop ties the scenes together.

## Layout rules learned the hard way

- **Hero word:** `width` at most 860. The camera's creep (110% plus about 4-8%) pushed 980-wide words
  off both edges at the end of their scenes.
- **Overlaps:** keep the object off the hero word. The quill first hid "…NARY" of EXTRAORDINARY.
  Put the word above and the object below, or move the word in front.
- **Paths:** route a drawn path (`stroke`) behind the object and away from the words and the tag line.
- **Mark and tags:** keep dark objects out from behind the wordmark and the tags (bottom 15%). Over
  paper they turn to ink and vanish on a dark object.
- **Script words:** `classes: ["ink", "solid"]`, the deep ink of the small words. Faint gold and faint
  grey script were unreadable on the paper.
- **Long scenes:** a scene of 3 s or more needs `camera: { "from": 1.4, "to": 1.1, "blur": 30, "duration": 1.0, "creep": 0.08 }`,
  or the motion audit finds a held frame near the end.

## The film around them

- **Tokens:** tint the paper to the film with `glimpseTokens`. Lighten the paper toward the room's
  white, run the gold gradient into the floor ink, and use `font-text` `"CE Archivo"`.
- **Captions:** take the caption phrase for each scene's line out of the caption plan. The scene sets
  those words. `sync-captions.mjs` ends the caption before each scene two frames early.
- **Sound:** `glimpseSfx` plays an air sweep on the cut in, a swoosh on the cut back, a pop on small
  words, and a short bass hit on the hero word.
  - Drop a numbered tag's own swoosh when it falls on a scene's cut back.
- **Finish:** `render-final.mjs` splices the scenes from a plain 30 fps render into the motion-blurred
  footage. Averaging would blend their 12 fps steps.
- **Motion audit:** `verify.mjs` runs it from `ce/glimpse-scenes.json`, which the build writes.
