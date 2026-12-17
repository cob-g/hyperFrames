# Local HyperFrames audio library

The linked [SFX/music launch](https://github.com/heygen-com/hyperframes-launches/tree/main/sfx-music-launch)
is a showcase composition, not an installable sound pack. Its source is silent;
sound was intended to be mixed afterward. This integration enables the underlying
audio workflow in this workspace.

## Ready now

For creative cue placement, narration ducking, mastering and delivery, use the
[sound-design skill](../.claude/skills/sound-design/SKILL.md). Invoke it with
`$sound-design` in Codex or `/sound-design` in Claude Code, or ask naturally for
music/SFX finishing. It uses this library while adapting the soundtrack to each edit.

- 19 bundled HyperFrames sound effects, usable offline without an account.
- An explicit search/download path for HeyGen music and SFX.
- Local asset copies, measured durations, source records and paste-ready audio clips.
- Existing HyperFrames 0.7.109, Kokoro setup and finished edits are preserved.

The wrapper does not generate music, install models, upload footage, modify a
composition automatically or switch TTS providers. Local SFX always stay local,
even if a HeyGen account is signed in.

## One-time online music sign-in

HeyGen CLI is installed at its standard user-local location. The wrapper finds it
even if that folder is not on the shell PATH. Run from the workspace root:

```sh
npm run audio:login
npm run audio:status
```

This opens HeyGen's browser OAuth sign-in. No INI entry or pasted API key is
needed for OAuth. Account entitlements and service limits apply. An existing
`HEYGEN_API_KEY` environment variable takes precedence over OAuth in the vendor
CLI; API-key billing differs. See [official authentication documentation](https://developers.heygen.com/cli).
No online catalogue search or download was verified before sign-in.

## Add a local effect to a project

```sh
npm run audio:list
npm run audio:sfx -- --name whoosh-short --project video-projects/my-video --at 3.5 --volume 0.2
```

The project must already exist. The command copies the effect into `assets/sfx`,
keeps the upstream credits and writes `assets/audio-library/manifest.json`.
It prints an `<audio>` element with measured duration. Paste it into the
composition on an unused audio track; the printed track 91 is only a suggestion.
Use separate track indices for overlapping cues. Adjust level and trim/fades in
the actual edit, then render and review. The command refuses to replace a different
existing effect with the same filename.

## Search and download music

After sign-in:

```sh
npm run audio:search -- --query "minimal cinematic electronic technology underscore"
npm run audio:music -- --query "minimal cinematic electronic technology underscore" --project video-projects/my-video --pick 1 --volume 0.12
```

Search prints five ranked candidates. Download repeats the search and selects the
requested rank from that fresh response; confirm the returned title/ID if rankings
change. The asset is frozen locally under `assets/audio-library`, with its catalog
ID and query recorded. Temporary signed URLs and credentials are not written into
the project. Search is retrieval, not music generation. Selected tracks remain
subject to their catalog terms; do not assume the showcase's source-code license
licenses every catalogue asset.

For online sound effects, pass `--type sound_effects` to either search or download.
The `audio:music` download command accepts both types; `audio:sfx` is strictly the
offline bundled library.

## Sources and restoration

- Official audio helper subset: `vendor/hyperframes-media/`, pinned to commit
  `a94466256ee0d59ac33b0866b74320b8460fb93c`, Apache-2.0 code license retained.
- Local audio: `raw-media/hyperframes-audio/sfx/`. These 19 MP3s have upstream
  Pixabay credits. Audio stays ignored by Git; do not redistribute it as a
  standalone sound pack.
- `npm run audio:setup` restores missing audio from the pinned upstream source
  and verifies SHA-256 hashes; modified local assets are preserved with an error.
- Provenance and hashes: `vendor/hyperframes-media/PROVENANCE.json`.
- Existing voice workflow: [TTS setup](TTS-SETUP.md).

Verification details are in [Audio integration verification](AUDIO-VERIFICATION.md).
