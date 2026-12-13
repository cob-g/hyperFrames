# Task: build compositions/s2-start.html (Scene 02 opening, absolute 45.0-64.0 s; id "s2-start", SLOT 19)
Local time = absolute - 45.0 (so absolute 45.6 = local 0.6). You may add assets only under assets/s2/.

Beats (absolute seconds; word times from work/timing.json lines l4 and l5):
1. 45.0-45.6 Thread sweeps in from the left across navy (the previous scene ends on navy with a taut horizontal
   thread and a title; start on clean navy with the thread entering).
2. 45.3-52.2 CHAPTER CARD + "Not with a listing. With you." (l4).
   Chapter card: small kicker "01" (cyan, Inter 600) and headline "Where do I start?" (Outfit 700 ~96 px); the thread
   underlines it as it lands (~45.4). Then a ghost listing card (house thumbnail drawn in CSS/SVG, "$720,000", "3 bed")
   floats in around "listing."@49.68 and is gently crossed/dimmed by the thread; "With you."@50.62 lands big in cyan.
3. 52.2-64.0 THE SITUATION TAB (l5). Transition: the thread draws a browser frame (rounded, light surface, subtle
   shadow) that opens onto the REAL Proptix screen: assets/plates/situation.png (3840x2652 cursor-free still of the
   real app's Situation step: STRIDE nav, a 5-step progress bar Personality > Situation > Location > Strategy >
   Coaching Pact, and "Your Current Situation:" rows). Show it crisp (scale the 3840-wide plate to fit the frame).
   Selective zooms and highlight rings (rounded rect, #008AFA 4 px + white 2 px outer + soft cyan glow, as Proptix
   lessons do) land on the spoken words:
   - "Proptix"@52.60: brief beat on the STRIDE nav (S of Situation highlighted).
   - "achieve"@55.90 -> Primary Goal row ("Growth Mindset")
   - "budget"@56.82 -> Capital Access row ("Moderate")
   - "time"@58.60 -> Time Availability row ("Low")
   - "risk"@60.38 -> Confidence Level row ("Medium")
   Measure the plate yourself to place rings on the real rows (open the PNG; rows are in the upper-left half).
   Camera: gentle zoom toward the rows (max 1.5x, sine.inOut), return toward the whole page by ~62.0.
   A small round host placeholder bubble (top-right corner, ~150 px, silhouette + cyan ring, chip-free) sits over the
   app from ~53.0 with a soft voice glow on phrase starts (52.60, 55.42, 56.70, 58.24, 59.60).
   Hold calmly to 64.0 (this is the end of the draft).

Snapshot hero times (absolute): 45.5, 47.5, 50.9, 53.2, 56.2, 57.0, 58.8, 60.6, 63.5.
Intended SFX: list times for chapter tick, listing pop, ring hits, frame open whoosh.
## Shared context (read first)
Project: /Users/cob/HyperFrames/video-projects/inside-proptix (a HyperFrames project; run CLI commands from that folder).
This is the FIRST MINUTE of a 10-minute Australian MARKETING film for Proptix (property-investing platform). It must be
creative and genuinely engaging (premium brand film, not a tutorial), but restrained and honest.
Read before writing anything:
1. DESIGN.md (colours, type, the cyan "thread", tags, layout bands, motion rules) - follow it exactly.
2. SCRIPT-STORYBOARD.md - Scenes 01 and 02 (picture / voice / on-screen columns).
3. work/timing.json - absolute start/end seconds for EVERY spoken word. Sync visual hits to these word times.
4. HyperFrames rules: /Users/cob/HyperFrames/.agents/skills/hyperframes/SKILL.md (and its references/transitions.md,
   references/motion-principles.md), plus /Users/cob/HyperFrames/.agents/skills/gsap/SKILL.md. Also MOTION_PHILOSOPHY.md law 11.
5. index.html (root) already exists: it embeds Outfit/Inter fonts, loads assets/gsap.min.js, places the voice audio,
   and mounts your sub-composition. DO NOT edit index.html, DESIGN.md, the script, or the other scene's file.

Sub-composition format (mandatory): file wrapped in <template id="<id>-template"> containing one
<div data-composition-id="<id>" data-width="1920" data-height="1080"> with scoped <style> and a <script> that builds ONE
synchronous paused GSAP timeline registered as window.__timelines["<id>"], ending with tl.to({}, {duration: SLOT}, 0).
Use the root's GSAP (do not add a CDN script). Asset paths from a sub-composition are relative to the project root
(e.g. "assets/brand/proptix-mark.png") - check one in a snapshot to confirm it loads.
Timed child elements need class="clip" + data-start/data-duration/data-track-index (local seconds), or just animate
untimed elements with the timeline (preferred for this build). Deterministic only.

Captions: the root draws captions in the bottom band (y > 880) - keep it free. Top-left 380x70 is the DRAFT chip.
No sound work: the coordinator adds music and SFX. List your intended SFX hit times in your report instead.

Verification you must run and report:
- `npx hyperframes lint` from the project folder: zero errors (warnings: fix or justify).
- `npx hyperframes snapshot` (see --help) at the hero times listed below; look at every PNG yourself and fix overflow,
  clipped text, overlaps, empty/black frames, unreadable labels. Save PNGs under snapshots/<id>/.
- Report: file path, the list of beats with their absolute times, snapshot paths, lint output summary, intended SFX
  times, and anything you could not do. A lint error you could not fix = the Task failed.
