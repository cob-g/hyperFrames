# Audio integration verification

Verified 19 September 2026.

- Downloaded 19 official bundled MP3 effects plus manifest/credits from the pinned HyperFrames commit. SHA-256 inventory retained in `vendor/hyperframes-media/PROVENANCE.json`; restore command verifies all bundle files.
- All 19 MP3 files fully decode without errors.
- Installed HeyGen CLI v0.8.1 using its official installer, including release checksum validation. Confirmed the audio search command and response schema are supported.
- Local sound selection/copy, actual duration measurement, source/credits record and composition snippet work without HeyGen authentication. Tests exercise offline selection even with a non-working API-key environment variable, reject invalid timing before mutation and protect existing user audio.
- Workspace tests: 13 passed. The two audio-specific tests were rerun after adding the clip-ID regression assertion; both pass.
- Distribution check: zero errors, canonical/mirrored skills synchronized.
- Real HyperFrames smoke render: 2 seconds, H.264/AAC, 19 September 2026. Lint: zero errors/warnings. Decoded audio peak -16.1 dBFS; audio is present and not clipped. Local evidence lives in ignored `video-projects/audio-library-smoke/`, final file `renders/audio-library-verified.mp4`.
- An initial smoke test exposed missing audio element IDs in generated snippets. Fixed the wrapper to emit a deterministic ID and rerendered successfully; the test now checks for that ID.

## Pending external setup

The HeyGen catalog is not authenticated. Its missing-auth path returns a clear sign-in instruction; no online music or SFX retrieval is claimed as tested. Run `npm run audio:login` once to sign in through the browser, then `npm run audio:status` and a catalog search. No API key or INI file is needed for browser OAuth. No music generation, paid generation request, footage upload or change to a finished EduSphere edit was performed.
