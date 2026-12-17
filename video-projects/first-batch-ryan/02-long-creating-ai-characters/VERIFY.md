# VERIFY: 02 "Creating AI characters" (proof-first, 16:9)

Deliverable: `renders/creating-ai-characters.mp4`: 1920×1080, 8:05 (485.18 s), H.264 + Apple AAC 192k, faststart.
Skill: `proof-first` (combined look + the benchmark structure). Raw: 13:07. Every cut decision: `work/CUT-REVIEW.md`.

## Structure

| Time | Beat |
| --- | --- |
| 0:00 | **Proof first:** "I did all of this in probably about two minutes..." over his finished AI hoodie video in a gold phone, with his other AI videos + the character sheet beside it, and the badge "About 2 minutes · mostly AI" landing on "two minutes"; white-flash exit |
| 0:10 | Vidorra.io callout ("My tool for the past 6 months") |
| 0:23 | His story as a timeline: Seller (1.5 yrs) → Affiliate → AI content → Vidorra (10x easier) |
| 0:57 | "A whole bunch of characters" struck → "One anchor avatar" |
| 1:24-1:58 | Library → Characters, Martin, Cassie callouts |
| 2:00 / 3:52 / 4:58 / 7:07 | **Step 1** Make your character · **Step 2** Find a product · **Step 3** Ask the assistant · **Step 4** Post directly |
| 4:36 | $123K all-time GMV odometer (his numbers: "$30 ... only 11 creators ... 123K all time") |
| 5:04 | His assistant request typed on his words, with Cassie / sweatshirt chips and a "Scene = her bedroom" note |
| 5:17 | Checklist of what the assistant did (characters, product, script, prompt) |
| 5:41 | The finished video plays in the app (the receipt) |
| 7:36 | Recap of the four steps (Post lights gold on "Pretty seamless") |
| 7:40-8:02 | 30% code + subscribe callouts, then "Thanks for watching" (2.8 s) |

## Checks

| Check | Result |
| --- | --- |
| `build-proof.mjs --dry` | no warnings; every beat resolves on his words |
| `qa-proof.mjs` (build) | 0 errors; 1 warning: lint "file has 409 lines", the same as the approved worked example |
| Benchmark rules | P1 opens on the proof line · P2 frame 1 is the phones scene · P3 4 point cards, each ≤ 3 s · P4 key-word highlight · P5 8.1 min · P6 longest gap without a beat after 1:00 = 31 s · P7 no name card · P8 end card 2.8 s |
| `qa-proof.mjs --render` | R0 duration matches · R1 no black frames · R2 no stray white frames (1 planned flash) · R3 no one-frame pops · R4 every takeover has content · R5 **−14.1 LUFS, true peak −2.4 dBFS** |
| Eyes | 11 transition sheets + strips in `work/qa/`, plus frames at 0.5 / 3 / 6 / 8 / 11.5 / 30 / 35 / 70 / 78.5 / 80 / 95 / 121.5 / 160 / 186 / 245 / 282.8 / 316.8 / 330.5 / 345 / 392 / 410 / 428 / 443 / 458.8 / 465 / 476 / 484.5 s |

## Fixed during review

1. **The assistant prompt ran off the right edge.** His full sentence (88 characters) doesn't fit the one-line bar.
   The bar now types "an 8-second video of Cassie wearing this sweatshirt" on his words, and "Scene = her bedroom"
   lands under it on "bedroom".
2. **Footage outside the crop slid into view under overlays.** When the app recedes for the timeline, stack or
   prompt, the pane scales to 0.9, and the source's burned-in caption plus a sliver of the baked lime ring showed below
   the card. Fixed in the skill (`proof-first/assets/proof.css`: `#scr { overflow: hidden }`), rebuilt, re-rendered,
   re-checked at 30 / 70 / 78.5 / 316.8 s: clean card edges.

## Known, accepted

- The timeline title sits over the blurred dashboard's "Good afternoon, Ryan"; the blurred "Ryan" shows faintly
  beside "Seller to AI creator". It reads as part of the line; left as is.
- Thumbnails and titles: `../packaging/PACKAGING.md`.
- Measured, not heard: a person should listen to the joins and the end once on headphones before upload.

---

# v2: new opening (current deliverable)

Deliverable: `renders/creating-ai-characters-v2.mp4`: 1920×1080, 7:52 (472.20 s), H.264 + Apple AAC 192k. v1 above stays
in `renders/creating-ai-characters.mp4`.

| Time | v2 opening |
| --- | --- |
| 0:00 | "I DID **ALL OF THIS**" word by word; his finished AI video in a gold phone; his AI-image wall bursts in on "all" and four of his results fly in on "all / of / this" |
| 0:01 | stopwatch rolls 0:00 → **2:00**, landing on "two minutes"; "at most" chip |
| 0:05 | his real assistant panel swings in, his AI videos beside it; "MOSTLY **AI**" + "AI assistant" chip |
| 0:07 | his face, big (gold ring), "I barely had to do **ANY WORK**", a work meter that barely moves; white flash into the app on "First things first" |
| 0:11 | Vidorra.io callout |
| 0:15-0:39 | story track: Seller (1.5 years) → Affiliate → Tired of (✗ waiting for samples, ✗ filming myself) → AI content (Higgsfield, Claude) → Vidorra **10× easier** |

| Check | Result |
| --- | --- |
| `qa-proof.mjs` (build) | 0 errors; 2 warnings: S6 cold open 9.6 s (accepted: "All right, so let's get into it" plays over his face, the flash lands on "First things first") and S9 lint file size (as in v1) |
| Benchmark rules | P1 opens on the proof line · P2 frame 1 is the cold open · P3 4 point cards · P5 7.9 min · P6 31 s · P7 · P8 all ok |
| `qa-proof.mjs --render` | R0 472.20 s · R1 no black · R2 1 planned flash · R3 no pops · R4 every takeover has content · R5 **−14.1 LUFS, TP −2.4 dBFS** |
| Eyes | a 41 s preview rendered twice first, with fixes in between (hidden stopwatch digits, a dim chip, black frame 1, cut-off previous story cards, "10X" casing, a stray capital); then the final at 0.03 / 0.6 / 1.2 / 3.9 / 4.8 / 6.9 / 8.4 / 9.7 / 12.5 / 17 / 24 / 27 / 30.5 / 35 / 38 / 40 / 50 / 108.6 / 270 / 305 / 445 / 471 s |

Caption fix by hand: `assets/transcript.json` word "affiliate" → "affiliate." at the 0:24 join (re-running prep undoes it).
Measured, not heard: listen to the 0:24 join ("...became an affiliate. And then I kind of got tired...") once.
