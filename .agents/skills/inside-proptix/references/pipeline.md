# The parallel build (Orca + Codex workers)

The first minute was built by a coordinator (Claude Code) and Codex workers on `gpt-6.2-sol` started through Orca
orchestration. Scenes are independent sub-compositions, so they build in parallel; the coordinator owns the root
and everything that spans scenes (voice, captions, music, SFX, hand-offs, render, QA).

## Ownership (the rule that keeps parallel work safe)

| Owner | Files |
| --- | --- |
| Coordinator | `index.html` (scene mounts, VOICE, AUDIO-MIX, CAPTIONS), `DESIGN.md`, the script, `work/timing.json`, `work/mix.json`, `work/sfx-cues.json`, renders, `VERIFY.md` |
| Scene worker (one per scene) | exactly one `compositions/<id>.html` and `assets/<scene>/`; snapshots in `snapshots/<id>/` |
| Photo main worker | the hero house chain (banksia-front -> street-wide -> banksia-angle, each referencing the last) and photo edits in the scene it was given |
| Photo helpers | independent images (listing homes, sign) and a one-file scene change that waits for a hero image |

Never let two workers make the same image or edit the same file. When scope changes, message the running worker
first (`orca orchestration send`) and say exactly what it no longer owns.

## Commands

Load the version-matched guide once per session: `orca skills get orchestration`.

```bash
# fast mode for Codex (global; back up first, restore when done)
cp ~/.codex/config.toml ~/.codex/config.toml.bak-before-fast-$(date +%F)
sed -i '' 's/^service_tier = "default"/service_tier = "priority"/' ~/.codex/config.toml

cd video-projects/<slug>/work/briefs
cat s1.md common.md > task-s1.md          # scene brief first, shared rules after
orca orchestration worker-start --spec-file task-s1.md --task-title "<film> S1" \
  --worktree current --agent codex --model gpt-6.2-sol --json          # first worker creates the run
orca orchestration worker-start --spec-file task-s2.md --task-title "<film> S2" \
  --worktree current --agent codex --model gpt-6.2-sol --run <runId> --json
```

Then end the turn: Orca wakes the coordinator on each message. Never poll. On a message:
`orca orchestration check --run <runId>`; answer questions with `orca orchestration reply --id <msg> --body ...`;
steer with `orca orchestration send --to dispatch:<dispatchId> --subject ... --body ...`. A "worker stopped without
reporting" escalation after a hold is normal: send the decision to its dispatch and it resumes.

## Briefs

- `common.md`: read DESIGN.md, the script's scenes, `work/timing.json`, the hyperframes + gsap skills and
  MOTION_PHILOSOPHY law 11; do not touch the root or other scenes; `<template>` sub-composition format; root GSAP
  only; asset paths relative to the project root; caption band free; no audio, but list SFX times; verify with
  lint (0 errors) and snapshots at the hero times; report beats, paths, lint and SFX times. A lint error = failed.
- Scene brief: slot (start, duration, local = absolute - start), every beat with its absolute word time from
  `timing.json`, the snapshot times, where the thread enters and leaves (y and x, so hand-offs match).
- A worker blocked only by a missing sibling scene should report anyway; the coordinator lints the whole project.

## Coordinator checklist per part

1. Lines and temp voice done, `timing.json` written (`ip-timing.py`).
2. Root mounts written; briefs written; workers started (scenes + photos in the same wave).
3. While they build: SFX cue list from the planned beats, `mix.json`, first `ip-audio-captions.mjs` run.
4. On each `worker_done`: open its contact sheet yourself; update SFX cues to the reported beat times.
5. Full lint + preflight, render vN, `ip-qa.mjs`, look at joins (this is where the first draft failed: 0.3 s of
   empty navy at 45.0 s), fix, render vN+1, VERIFY.md.
6. Report to the owner in plain words: what is in it, what was checked, what is still a placeholder, what is
   still open. Offer to restore Codex fast mode (`~/.codex/config.toml.bak-before-fast-*`).
