# The Classic recipe

Classic (`video-projects/ryan-full-edit/renders/Classic.mp4`, 7:45, owner-approved) is the reference result of this
skill. Its plan is `video-projects/ryan-full-edit/ryan-plan.json` (private, local); `build-ryan.mjs` rebuilds its
page, effects stem and mix byte for byte from that plan, and `qa-ryan.mjs` passes it with 0 errors. To make a new
video in the same style, map the new transcript onto the same sequence of roles.

## Classic, beat by beat

| Time | Length | Tier | Type | Fired by (what he says) | On screen |
| --- | --- | --- | --- | --- | --- |
| 0:00 | 1.6 s | takeover | hook | cold open | 4 result clips swap, popping down under a white streak |
| 0:01.6 | 1.7 s | takeover | title | his name ("Ryan") | RYAN letter by letter, 4 result cards rise into a fan, white-flash exit |
| 0:05.8 | 5.1 s | takeover | counter | the proof number ("Today... almost $500 in commission") | $0 → $500, gold chart, label, pill, white-flash exit |
| 0:10.9 | 7.9 s | overlay | progress | his status ("I'm a silver... $30 away from gold") | Silver → Gold bar, chips, unlock |
| 0:19.9 | 3.5 s | takeover | compare | what he does NOT do ("I don't do any slideshows, organic posting") | two phones rise, red X stamps on "slideshows" and "posting" |
| 0:23.4 | 3.2 s | takeover | phones | the body of work ("it is all AI content, 8 to 15 second videos") | gold phone + side cards, badge, length slider on "8 to 15" |
| 0:27.4 | 20 s | overlay | timeline | his backstory ("a little bit about me") | career tiles on each role word, company on its name |
| 0:48.7 | 5.1 s | takeover | chapters | the agenda ("I'm gonna break down...") | title over the drifting blurred wall, 3 numbered cards |
| 1:14.3 | 8.6 s | pin | callout | the product named ("an application called Vidorra") | brand pill + curved gold arrow to the logo |
| 1:23.2 | 9.0 s | takeover | hub | a feature list ("they have everything... all in one") | features fly in, wire to the brand hub, merge, "All in one"; gold exit |
| 1:42.9 | 6.4 s | pin | section | a numbered part ("number one, motion control") | 01 section pill |
| 1:58.8 | 10.1 s | pin | callout | advice ("I would suggest to make a character") | pill |
| 2:20.2 | 6.9 s | pin | callout | an example plays ("So cute...") | pill naming the example |
| 3:08.9 | 12 s | overlay | checks | a result he points at ("the shadow on point... the store sign...") | the clip framed in gold, details ticked on his words, stamp on his verdict |
| 3:32.2 | 8.2 s | pin | section | a step ("choose a clip") | Step 1 pill |
| 4:35.3 | 11.2 s | pin | callout | a speed claim ("now it says sent") | "Sent in ~2 seconds" |
| 5:02.3 | 8.9 s | overlay | prompt | he reads the prompt ("in the directions: replace the person in @clip1 with @character") | the prompt bar types word by word, tokens as gold chips, notes under it |
| 6:31.4 | 4.2 s | pin | callout | a promise ("all of your characters are saved") | pill |
| 6:35.7 | 8.7 s | takeover | vault | the saved collection ("basically roster... characters, scenes, products, images... use lifetime") | tiles drop into a gold vault, lock; gold exit |
| 7:16.0 | 5.7 s | overlay | tip | advice in pairs ("jacket for jacket, hoodie for hoodie...") | you film → AI makes, rows checked |
| 7:25.9 | 4.9 s | pin | callout | a timing ("it usually takes 1 min to 1:20") | pill |
| 7:39.7 | 5.5 s | pin | endslate | after the last line | dim, gold line, "Thanks for watching", glint, fade to black |

Shape of it: 8 beats in the first 49 s; after that a designed takeover or overlay at 1:23, 3:09, 5:02, 6:36, 7:16
(gaps 113 / 113 / 94 / 40 s) with pins between; 6 callouts and 2 section pills repeat (pins may), every other format
appears once; 9 bubble pops (title cards, compare phones, gold phone, chapter cards); no music.

## The recipe for a new video

1. **First minute, in this order, each on its words:** `hook` (0 s: 3-4 portrait results, ~0.4 s each) → `title` (the
   name; result cards in the fan) → `counter` (the proof number he says) → `progress` (a level, goal or status) →
   `compare` (what he does NOT do) → `phones` (the body of work, with the badge) → `timeline` (the backstory, one tile per
   role) → `chapters` (the agenda, 3 cards). Skip a role the transcript does not have; never invent one. 6-10 beats.
2. **The product:** a `callout` with `arrowTo` the logo or URL the moment he names it.
3. **Each highlight after the first minute:** one designed takeover or overlay, a format not used yet, about every
   1.5-2 min:

   | He... | Format |
   | --- | --- |
   | lists features / says "everything in one place" | `hub` (3 features + merge pill), `"exit": "gold"` |
   | points at details in a result ("look at the shadow...") | `checks` (the clip + ticks + stamp on his verdict) |
   | reads a prompt or a formula out | `prompt` (words on their words, tokens as chips) |
   | names a saved collection / library / roster | `vault` (2x2 tiles + lock), `"exit": "gold"` |
   | gives advice in pairs ("X for X") | `tip` |
   | sends something and it arrives | `flow` |
   | turns a cost into money ("88 credits made $200") | `payoff` |
   | shows a progression of levels | `progress` (if unused in the first minute) |

   Never two takeovers back to back; takeovers under 9 s; the app and his face carry the rest.
4. **Between highlights:** `section` pills on numbered parts or steps ("number one", "step 1"), `callout` pills on
   claims, timings and tips ("it takes about a minute", "your characters are saved"). Pins may repeat.
   A clip plays once and then FREEZES on its last frame (the renderer holds it): the result clips are ~6 s, so a longer
   overlay (Classic's 12 s `checks`) shows a still for its last seconds. Prefer a clip as long as the beat, chain two
   clips, or keep the beat shorter; `qa-ryan.mjs` C13 lists every freeze.
5. **The end:** `endslate` anchored after the last complete sentence (`"<last words>.>+0.3"`), kicker = the video's
   topic, title "Thanks for watching". prep-ryan's 5.6 s hold gives it room.
6. **Captions:** keywords = the brand names and prompt tokens (prep-ryan adds them from `spell` / `merge`); fixes for
   times Whisper splits (`"7.50": "7:50"`, `"p.m.": "PM"`).

Everything else (bubble pops, no zips, -5 dB effects, -2.5 dBTP, the reference pops, gold glow, focus pulls) is the
builder's default: do not set it in the plan unless the owner asks for something different.
