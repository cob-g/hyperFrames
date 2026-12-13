# Task: photo-real open-home A-frame sign (parallel helper)

Project: /Users/cob/HyperFrames/video-projects/inside-proptix (HyperFrames, 1920x1080). Part of a parallel team replacing the cartoon houses in the first-minute draft with photo-real Kie.ai images. Read task-photo.md in this folder for the full context, look rules (Australian homes, golden hour or listing daylight, photographic, no people, no readable house numbers, no garbled text, no US-style houses) and the Kie.ai rules (KIE_API_KEY in /Users/cob/HyperFrames/.env: never print it; docs https://docs.kie.ai/; check balance first; log model, prompt, request id, credits to your own log file). Another worker (the main one) owns compositions/s1-open.html and banksia-front.jpg / street-wide.jpg / banksia-angle.jpg. Do NOT edit s1-open.html, index.html, DESIGN.md or the script. If Kie or network is blocked, ask the coordinator; never switch to stock images.

Make ONLY: assets/photo/open-home-sign.png, a photo-real blank Australian real-estate A-frame sign (white or
navy face, metal frame, standing on grass, seen from slightly above eye level from across a street, golden-hour
side light from the right), cut out to a clean transparent PNG at least 900 px tall, plus
assets/photo/open-home-sign-shadow.png (a soft contact shadow you can place under it) if the cut-out loses it.
The face must be BLANK: the text "OPEN HOME / SAT 10:00" is added later as HTML. Generate on a plain light
background so the cut-out is clean; macOS Apple Vision cut-out tools are in
/Users/cob/HyperFrames/.agents/skills/hype-mask-edit/ (or use any local method). Budget: at most 3
generations. Originals to work/photo-raw/, log to work/photo-gen-sign.md. Check the edges (no halo, no
background bits). Report worker_done with the paths, the sign face's corner points in the PNG (so text can be
laid on it), model and credits.
