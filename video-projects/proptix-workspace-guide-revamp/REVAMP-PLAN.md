# Proptix Workspace Guide: revamp plan

Source: `2026-11-25 22-08-20.mp4`, a screen recording of the current guide playing in a player. It runs 9:13; the guide itself runs 8:45 (17 steps, voice starts at 8.6 s). Project: `video-projects/proptix-workspace-guide-revamp/`.

## What the current edit does, and why it loses viewers

| Problem | Where it shows |
| --- | --- |
| Every step uses the same page: a left text column with 3 numbered rows, a laptop mockup on the right and a TIP bar. That page repeats 17 times across 8:45 | the whole video |
| The app, which is what the viewer needs to see, gets about 40 % of the frame inside a laptop, so its labels are too small to read | Steps 03-17 |
| Highlights are soft blue glow boxes, and a blur-zoom sits between nearly every page | every step |
| Captions are plain white text with a shadow. They run over the TIP bars and the step labels | e.g. 4:30, 7:40 |
| Nothing shows how far through the guide you are. "Step 07" appears with no map | the whole video |
| The quick checks and "Your turn" cards sit over 4-10 s of silence with a blurred screen behind them, so they read as dead air | 4:39, 5:40, 7:24 |
| The opening is a static title page, then the Flip90 slide holds for 25 s while the voice lists the three stages | 0:00-0:57 |

## The revamp idea: one map of the Hub

The script already gives a four-part structure: "your first login, the deal learning pathways, the member community and where to get help". The Hub's left menu (My Journey, My Community, My Support, plus Research at the top) is the spine of the edit. Each chapter lights up its area on the real Hub, the camera moves into the real screen for the steps, and then it pulls back to the map, where that area gets a tick. By the end the whole map is lit, which pays off the line "you'll know where to go for your next step".

It brings together both approved styles:
- **proptix-editing-v5**: the cover still, the navy opener with glowing cyan icon rings, the proptix.ai lockup, the progress line, the navy caption pill (#1A334D), quiet UI sounds, the summary checklist, "Up next" and the end card.
- **technology-tut-editing-style-v2**: the real screens large and calm, rings that trace the real button or menu group on the word that names it, a click pulse on every click, and at most one gentle zoom a minute.

```mermaid
flowchart LR
  A["Cover still"] --> B["Hub reveal: 4 areas on the real app"]
  B --> C["Opener: 4 stops"]
  C --> D["Flip90: Source, Renovate, Sell"]
  D --> E["Ch1 Get in: login, profile"]
  E --> F["Ch2 Find your way: menu, Start Here, Research, pathways"]
  F --> G["Ch3 Connect: The Circle, 7-Day Deal Cycle, Member Network"]
  G --> H["Ch4 Get help: Orbit, Deal Clinic, Peer vs Support, Search, Replays"]
  H --> I["Profile check + recap map + Up next"]
```

## New moments that hold attention (the wow list)

1. **3D Hub reveal** (0:03): the real Hub screen flies in on a tilted plane, settles, and its four areas light up on "research, learning, community and support", each paired with a glowing card.
2. **The four-stop opener**: v5 navy cards, each with a thumbnail of its real screen. A path line runs through all four and lands on "your next step".
3. **Flip90 as a story**: the before/after house, a 90-day dial that sweeps on "90-day", and three stage cards that light on "sourcing", "improvements" and "exit".
4. **Hub-map progress chip** in the corner of every tutorial page shows which area you're in. Each chapter ends with that area ticked on the map.
5. **Chapter break cards** (navy, 1.4 s breaks as in v5): "Chapter 2 of 4 · Find your way".
6. **Day-by-day timeline** for the 7-Day Deal Cycle: seven day chips tick on "Day one ... Day seven" while the real lesson list highlights the matching row.
7. **Peer Discussion vs Get Support** as a split screen: two real screens side by side, and the one being spoken about stays lit.
8. **Deal Clinic two-step**: RSVP ✓ + Session form ✓ = "a focused session", with both real screens.
9. **Typed search**: "feasibility" is typed into the real search bar, then the results rise.
10. **Quick checks redone**: a navy quiz card over the live screen with a 3-2-1 countdown ring. The right answer flips green with a soft resolve sound. This fills the silent gaps instead of leaving dead air.
11. **"Your turn" pause cards**: a side card with a pause icon. The screen stays visible and is not blurred.
12. **Closing map**: all four areas ticked, the four first actions check off on the recap line, then "Up next" and the proptix.ai end card.

## Chapter map (same script, same voice)

| Old time | New chapter | Visual treatment |
| --- | --- | --- |
| 0:08-0:31 | Intro | cover still, Hub reveal, four-stop opener |
| 0:31-0:57 | Flip90 | house before/after, 90-day dial, 3 stages |
| 0:57-1:43 | Ch1 Get in | real login and profile screens, rings on the fields, "Your turn" |
| 1:43-3:32 | Ch2 Find your way | Hub map, menu groups, Start Here, Research (real research footage), pathways |
| 3:32-5:13 | Ch3 Connect | The Circle, 7-day timeline, Member Network, quick check |
| 5:13-7:58 | Ch4 Get help | Orbit sessions, Deal Clinic two-step, versus split, typed search, replays |
| 7:58-8:50 | Wrap-up | profile check, recap map, 4 actions, Up next, end card |

## Rules kept from the approved styles

- 1920x1080, 30 fps, Outfit headlines, Inter body, the client palette (#001D43 / #003877 / #008AFA / #00B0F3), no text under 22 px.
- Navy caption pill, one line of at most 42 characters, using the script's words.
- No captions on the cover still. Nothing sits over the caption pill.
- Quiet UI sounds at the v5 gains, no music (the v5 client asked for that), mixed to -16 LUFS.
- Real Hub screens only. The example data stays example data, and no screens or clicks are made up.

## Open questions

1. **Footage**: the only Hub screens I found are inside the old video's laptop mockups (about 1150 px wide). They work in a floating window, but raw full-HD Hub screen recordings would let the tutorial chapters fill the frame the way v2 does. Do you have those? The Research chapter can use the full-HD research recordings that are already in the repo.
2. **Voice**: the sample uses the voice taken from this recording. For the final, the original HeyGen voice file (or a new take) would be cleaner.
3. **Music**: v5 has none. If you want more energy, a soft bed about 19 dB under the voice is possible.

## Delivered sample timing

| Time | Picture |
| --- | --- |
| 0–3 s | Branded cover with the original welcome line |
| 3–14 s | Real Hub screen settles into view. Research, My Journey, My Community and My Support light up in narration order. The focus returns to Start Here. |
| 14–23 s | Four destinations enter on their spoken names. A line connects the four stops on “your next step.” |
| 23–30 s | Flip90 opens on the before-and-after house. The dial fills on “90-day”. The sample ends after “property flip”. |
