# Cut review: 02 "Creating AI characters" (13:07 raw → 8:05)

Not pre-approved: these are my editing calls, written down so you can overrule any of them.
Restore anything by adding its line back to `work/cut.json` (segments are his own lines, in play order), then
re-run `prep-proof.mjs`, `build-proof.mjs` and the render (commands in `../README.md`).

## Pipeline before the 8-minute cut

| Stage | Result |
| --- | --- |
| Transcript | local MLX Whisper large-v3-turbo + forced alignment (2147/2167 words aligned) |
| Silence cut (gap 0.55 s) | 13:07 → 11:24 (103.3 s of pauses removed) |
| Mistake review | 2 candidates, both **rejected**: "really really nice" is emphasis; the 70 s "retake" range was a false match. No cuts applied |
| 8-minute cut | 11:24 → 8:02 of speech + 3 s end card = 8:05 |

## Order (proof-first rule: the claim comes first)

The video opens on his own line from the very end: **"I did all of this in probably about two minutes at most,
using mostly an assistant AI, and I barely had to do any work."** (clean 650.3 s). It plays over the finished AI hoodie
video he made. Everything after it stays in his original order.

There's no name card: he never says his name in this video.

## What was dropped and why

| Clean time | Length | What he says | Why it's out |
| --- | --- | --- | --- |
| 43.7 | 1.3 s | "let me give you a rundown." | filler before the real start |
| 58.2 | 6.2 s | "Do I create one character understanding what a good AI GC page may look like." | half-formed question; the next line makes the point clearly |
| 122.8 | 8.0 s | "Let's name her M. ... reference images ... ignore that for now. Down here in the bottom." | UI housekeeping |
| 161.1 | 1.4 s | "So let's go through it together." | filler |
| 169.7 | 15.3 s | re-typing the prompt ("let's do blonde curly blonde hair, natural smile, shot on iPhone 17 ... all right so all right so") | a second version of the prompt he just read; he keeps the first |
| 192.3 | 13.6 s | navigating back to the library ("Cassie, whoops, make your own. Okay, there we go.") | navigation, no information |
| 228.4 | 31.7 s | going back to the enhance prompt and reading part of it again | **repetition**: the "what does one credit get you" part covers it right after |
| 271.8 | 15.8 s | "we used Nano Banana 3 here ... I was using chat ... 9 by 16 ..." | repeats the model he already named on the character sheet |
| 309.8 | 7.7 s | "And we have that in the enhanced feature ... came out really really nice" | third mention of the enhance feature |
| 360.6 | 5.6 s | "let's take a look a little bit further. North Face is always good. What's this one?" | browsing; the hoodie he picks is kept |
| 428.5 | 12.0 s | the assistant's script read aloud ("This washed hoodie, obsessed ...") + "let's see what happens here" | the same words play from the finished video a minute later |
| 442.4 | 50.2 s | model, length and caption settings (Gemini / Seedance / Omni, 10 s, 720p, captions on ...) | settings walkthrough with no decision explained; the longest drag in the raw |
| 555.3 | 26.0 s | "its page ... resolution ... I could add captions ... hit transcribe ... middle, smaller" | a features list he doesn't finish; the posting section covers the page |
| 604.0 | 3.2 s | "All right. I'm going to save the video. All right," | filler |
| 658.8 | 2.0 s | "hope you guys liked the workflow." | sign-off: the video ends on the CTA |

Kept on purpose: the Martin/Alyssa/Cassie roster, the "1.7K for the week" line (in his voice and captions only: no
counter, because nothing on screen shows the number), the whole posting section, and the 30% code + subscribe CTA.

## Transcript fixes shown in captions

- Vidora / Vadora / Fedora / Vidura → **Vidorra**; "Vidorra .io" → **Vidorra.io**; Caladata → **Kalodata**;
  Hicksfield → **Higgsfield**; "chat GPT" → **ChatGPT**; "cloud" (the AI) → **Claude**.
- **Check this one:** at clean 91 s Whisper heard "men's skincare or **Haas** if I'm doing any sort of athletic wear".
  It's shown as "**also**" ("or also if I'm doing..."), which reads naturally. If he named a brand (HOKA?), change
  `"Haas": "also"` in `work/cut.json` → `spell`.

## Picture

- Crop `[0, 66, 1680, 945]`: the whole browser window plus a strip of wallpaper. It cuts off his burned-in captions
  (raw y ≥ 1008) and his baked bubble (raw x ≥ 1694). The bubble comes back as a clean circle crop of his facecam
  (`[1695, 855, 202]`, 1 px inside the lime ring).
- The cold-open phone plays his finished AI video (from the result page, 6.3 s slowed to 0.8×, cursor painted out).
  The side phones are the character sheet, the Cassie photo, and three of his own AI videos from the gallery.

## v2 (opening rework, 2026-12-14): 8:05 → 7:52

Owner: "the beginning kinda looks not engaging". Two more cuts, both in the first minute (the old v1 files are in `work/v1/`):

| Cut | Words | Why |
| --- | --- | --- |
| End of the software line | "...and it has been extremely helpful for me to, number one, understand how to create good AI content." (7.5 s) | filler between the tool and the story; the line now ends on "over the past six months" |
| Middle of the story | "I did traditional UGC marketing affiliate with brand deals and retainers" (5 s) | detail inside a 28 s backstory; the Affiliate card keeps it as "UGC · brand deals" |

Kept on purpose: "I didn't want to have to wait for samples... film myself": the two pain points are the turn in his story
and they get the two red ✗ rows. Result: the first real step ("where do you even begin") starts at 0:39 instead of 0:52.
Join check: "affiliate" ends exactly where the cut "I did" begins, so that segment has `tail: 0.06` (the default 0.18 let
a stray "I" in).
