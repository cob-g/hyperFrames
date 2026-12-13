# Scene 02 opening verification

[Composition](../../compositions/s2-start.html) · `s2-start` · 1920 × 1080 · 45.00–64.00 s absolute

## Picture and timing

| Absolute time | Visual beat |
| --- | --- |
| 45.00–45.60 | Clean navy opens. The cyan thread enters at 45.10 and settles as the chapter underline. |
| 45.25–52.20 | Chapter 01 and “Where do I start?” arrive. The illustrative listing pops in on “listing” at 49.68 and is crossed and dimmed from 50.22. “With you.” lands in cyan at 50.62. |
| 52.20–53.24 | The same thread draws the browser frame, revealing the original 3840 × 2652 Situation plate. The STRIDE “S” highlight lands on “Proptix” at 52.60. The host bubble starts appearing at 52.89. |
| 54.18–55.87 | The camera eases in to 1.445×. The browser widens so the row names and values fit in the same frame. |
| 55.90 | “Achieve” highlights Primary Goal / Growth Mindset. |
| 56.82 | “Budget” highlights Capital Access / Moderate. |
| 58.60 | “Time” highlights Time Availability / Low. |
| 60.38 | “Risk” highlights Confidence Level / Medium. |
| 60.99–64.00 | Camera returns to the full page by 62.31, then holds through the draft end. |

Host glow attacks follow phrase starts at **52.60, 55.42, 56.70, 58.24, and 59.60 s**. The first pulse begins under the host entrance and is visible as the silhouette appears.

## Intended SFX

| Absolute time | Cue |
| --- | --- |
| 45.40 | Chapter tick as the underline reaches the title. |
| 49.68 | Soft listing pop. |
| 52.20 | Light whoosh as the thread starts drawing the browser. |
| 52.60, 55.90, 56.82, 58.60, 60.38 | Quiet app-ring hits. |

## Snapshots

| Absolute time | PNG | Verified picture |
| --- | --- | --- |
| 45.5 | [45.5 s](frame-00-at-45.5s.png) | Chapter and cyan thread sweep |
| 47.5 | [47.5 s](frame-01-at-47.5s.png) | Chapter hold with root captions |
| 50.9 | [50.9 s](frame-02-at-50.9s.png) | Cyan answer and dimmed illustrative listing |
| 53.2 | [53.2 s](frame-03-at-53.2s.png) | Real plate, STRIDE S, five-step progress and host |
| 56.2 | [56.2 s](frame-04-at-56.2s.png) | Primary Goal ring |
| 57.0 | [57.0 s](frame-05-at-57s.png) | Capital Access ring |
| 58.8 | [58.8 s](frame-06-at-58.8s.png) | Time Availability ring |
| 60.6 | [60.6 s](frame-07-at-60.6s.png) | Confidence Level ring |
| 63.5 | [63.5 s](frame-08-at-63.5s.png) | Full-page hold with host |

[Contact sheet](contact-sheet.jpg)

The nine 1920 × 1080 PNGs were inspected individually. The app labels and values are readable, all four rings align to the measured source rows, and the browser frame clears the captions. Additional checks at the opening, listing arrival, frame reveal, zoom boundaries and 63.966 s confirmed the expected clean navy start, continuous thread transition and visible final hold.

## Automated checks

- Shared-project `npx hyperframes lint` reported one error for the missing Scene 01 mount and two warnings about the root caption tracks (track 20 has nine clips, track 21 has eight). The coordinator will rerun the shared-project gate after Scene 01 lands.
- Scene 02 lint in a temporary copy of the root with the Scene 01 mount omitted reported **0 errors and 2 warnings**. Both warnings are for the existing root caption tracks, which are divided between tracks 20 and 21. The Scene 02 composition had no lint errors or warnings.
- Isolated preflight and headless validation passed. `hyperframes check` passed with zero runtime, layout and motion issues across 11 selected times and all 31 contrast checks passing.
- The supplemental standalone animation-map script could not load `@hyperframes/producer` from this workspace. The built-in motion check and manual transition snapshots supplied motion verification.
