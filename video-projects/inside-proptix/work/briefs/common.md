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
