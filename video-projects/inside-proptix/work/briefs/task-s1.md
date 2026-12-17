# Task: build compositions/s1-open.html (Scene 01, absolute 0.0-45.0 s; sub-composition id "s1-open", SLOT 45)
Local time = absolute time (it starts at 0). You may add assets only under assets/s1/ (SVG you write yourself).

Beats (absolute seconds; word times from work/timing.json, line l1/l2/l3):
1. 0.0-4.2 GOLDEN HOUR STREET (no footage exists: build a premium FLAT ILLUSTRATION in SVG/CSS, the storyboard's
   concept frames use this flat style). Australian suburb: weatherboard house with a verandah, a brick-veneer house,
   Colorbond fence, a jacaranda tree (purple), power lines, low golden sun with a radial glow, warm palette from DESIGN.md.
   Slow drone-like push (scale 1.0->1.12 + slight rise). At ~2.0 an open-home A-frame sign slides in on the footpath:
   "OPEN HOME · SAT 10:00" (no agency name). Birds/mower are audio only (coordinator).
2. 4.2-14.4 TWENTY-THREE TABS. The street dims and desaturates behind (filter + navy overlay) and a pile of floating
   windows pops in on the spoken words, slight drift, tilted, layered:
   - "Twenty-three"@4.20/"tabs"@4.72: a browser window whose tab strip is crammed with ~23 tiny tabs (counter "23").
   - "spreadsheet"@5.60 ... "final, final, version seven"@6.70-8.34: spreadsheet window titled
     feaso_FINAL_final_v7.xlsx with a few #REF! cells (red) and numbers.
   - "course"@9.40 "paused"@9.86: a course player "Module 3 of 12" with a PAUSED badge and a stalled progress bar.
   - "brother-in-law"@11.40 "reckons"@12.32: a phone text bubble from "Brother-in-law": "Mate, just buy in the area I
     reckon. Trust me." 
   - plus an inbox window "Inbox (237)" and two sticky notes "Which suburb?" and "Call broker??" filling gaps by 12.0.
   - A TANGLED cyan thread (the signature, see DESIGN.md) weaves between all windows, drawing on progressively 4.4-13.0.
   - At 12.6-14.2 the line "Listings. Spreadsheets. Courses. All disconnected." types/word-reveals as an on-screen
     statement in a quiet panel (left/middle area, NOT the bottom band).
3. 14.4-16.2 THE PULL. Freeze; at 14.6 the thread snaps taut (morph the tangled path to a straight horizontal line,
   expo.out); the windows fall away (gravity drop + blur + fade), the street is gone: clean navy canvas with the taut
   glowing thread. A bright node rides along the thread.
4. 15.0-21.4 "Sound familiar?" (l2). Minimal kinetic type on navy around the thread: "Not short on information."
   (lands with "information."@18.30) then "Short on a way to connect it." (lands with "connect"@20.50, "connect" in
   cyan). Elegant, large Outfit, one idea at a time.
5. 22.0-40.4 HOST REVEAL (l3). The real host avatar video does not exist yet: build an intentional, good-looking
   PLACEHOLDER. Navy set with a soft cyan rim light; a large framed portrait panel (rounded, ~ 820x940, centred-left or
   centred) containing a stylised head-and-shoulders silhouette (gradient, no face), a subtle "voice glow" that pulses on
   phrase starts (22.28, 23.98, 28.02, 30.56, 36.98, 38.32), and a small chip "HOST AVATAR · HeyGen render pending".
   Lower third at ~23.0: "Your host" / "Name to confirm". On the free side, quiet kinetic support:
   - "Enterprise Circle"@25.14: a small chip "Welcome back, Enterprise Circle" fades in, then out by 29.8.
   - "learning"@33.26 "research"@34.00 "analysis"@34.80 "people"@35.56 "action"@36.26: five chips appear one per word,
     each tied together by the thread as it passes through them (foreshadowing the rings).
   - "one property"@37.32: chips gather toward one small house icon.
   Keep the host panel on screen the whole beat (camera drift only).
6. 40.4-45.0 RINGS + TITLE. The thread draws five rings around the Proptix mark (logo centre): Academy, Research,
   Analysis, Community, Execution (labels in Inter 600), rings connected by the thread, mark lands ~41.6; then the
   rings collapse/sweep and the title lands ~43.0: "Property investing. Reimagined." (Outfit 700 ~110 px, "Reimagined."
   in cyan). Hold to 45.0. The next scene (s2-start) opens on the same navy with the thread sweeping in from the left,
   so END with the title + a horizontal taut thread visible.

Snapshot hero times: 1.5, 3.5, 8.6, 12.8, 15.4, 18.8, 21.0, 26.0, 36.6, 41.8, 44.2.
Intended SFX: list times for window pops, the pluck (14.6), whooshes, ring/logo hits.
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
