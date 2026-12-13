Handoff: Proptix "7-Day Deal Cycle" work with the proptix-editing-v5 skill

Workspace: /Users/cob/HyperFrames (HyperFrames student kit; read CLAUDE.md first).
This session covers ONLY the proptix-editing-v5 lessons (7-Day Deal Cycle, Operator Launchpad).
Another session is working on `technology-tut-editing-style-v2` (the Sage avatar tutorials in
video-projects/I - Investigation..., R - Real Estate..., T- Target...). Do not touch that skill or those projects.

The skill
- `.claude/skills/proptix-editing-v5/` (SKILL.md, references/v5-spec.md, templates/px-plan.v5.example.json).
  Load it before any work.
- The look: a silent 5 s cover still, navy opener cards with cyan icon rings, light tutorial pages (proptix.ai
  logo, progress line, "Step n of N" pill), a navy caption pill, Sage's Australian HeyGen voice, no music, quiet UI sounds.
- Scripts in scripts/:
  - px5-scenes.py: checks the voice scene by scene for dropouts and missing paragraphs.
  - px5-voice.py: pacing (`--land "<first words of ch1>=5.25"`, `--pause "...=1.4"`).
  - px5-cover.mjs: draws the cover still.
  - build-proptix-v5.mjs: the builder.
  - px-audit.mjs, px5-qa-layout.mjs (text-spill check), px5-qa-captions.py, px5-qa-report.py, px5-check-script.py.

The series
- `video-projects/7-Day Deal Cycle/`; its README.md has the status table, the "Making the next day" steps
  and the labels.
- Days 01-07 are all delivered. Every render is in `deliverables/`. Never overwrite one; use a new version number.
- Day 01 "Define Your Property Buy Box": `day-01-property-buy-box/`, delivered as
  `deliverables/7-day-deal-cycle-day-01-v1.mp4` (11:29, also in its renders/).
  - Day 01 was built on 19 Nov with the older proptix-editing-style builder. That is why the index.html header
    names build-proptix.mjs. That skill was removed on 21 Nov, so any rebuild now uses the v5 builder
    (build-proptix-v5.mjs). Check the result against v1 after a rebuild.
  - Cover: `cover/cover.json` -> `cover-day01-v2.png` = `assets/images/cover-still.png` (the opening still).
  - End cover: `cover/end-cover.json` / `end-cover-day01-v1.png` were made with the same px5-cover.mjs. They are
    NOT in the v1 video and NOT part of the skill.
    - Owner's rule: end covers are the owner's call. Do not add an end-cover step to the skill, and do not put
      one in a lesson unless asked.
- The Operator Launchpad series (`video-projects/OPERATOR-LAUNCHPAD/`) uses the same skill. Its README tracks it.

Owner rules (from memory: proptix-editing-v5-skill, operator-launchpad-series, qa-text-spill)
- After every render, run px5-qa-layout. Look at every card's bottom edge in snapshots. Text spilling out of a
  card was missed on Days 03/04/07 before. Never report PASS with an open spill.
- Check that Sage's recording covers every script paragraph. Tell the owner at once if a HeyGen retake is needed.
- Ask before trashing or deleting anything in ~/Movies or ~/Downloads.
- Write plainly to the owner: say what changed and where the file is.

First step: ask the owner what they want to do with Day 01 (or which lesson to work on next).
