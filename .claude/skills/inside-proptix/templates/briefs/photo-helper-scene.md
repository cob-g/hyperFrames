# Task: Scene 02 listing card with the real house photo (parallel helper)

Project: <PROJECT> (HyperFrames, 1920x1080). Part of a parallel team replacing the cartoon houses in the first-minute draft with photo-real Codex image-tool images. Read photo-main.md (copied next to this brief) for the full context, look rules (Australian homes, golden hour or listing daylight, photographic, no people, no readable house numbers, no garbled text, no US-style houses) and the image rule: OpenAI image generation through your own built-in Codex image tool (feature image_generation, ChatGPT login; no API key). Never Kie.ai, Gemini or stock images. If the tool is unavailable, ask the coordinator; never switch providers; log prompt, output id and file to your own log file. Another worker (the main one) owns compositions/s1-open.html and banksia-front.jpg / street-wide.jpg / banksia-angle.jpg. Do NOT edit s1-open.html, index.html, DESIGN.md or the script. 

You own ONLY compositions/s2-start.html (back it up first to work/archive/s2-start.v2.html). The ghost listing
card that appears at 49.68 s ($720,000, 3 bed, "Illustrative figures", crossed by the cyan thread) uses a drawn
house: change it to show the photo assets/photo/banksia-front.jpg (object-fit cover, a good crop on the house,
rounded corners matching the card), keeping the card's size, timing, motion and the thread exactly as they are.
That file is being generated right now by the main worker: build and lint the change first (a missing image is
fine while you build), then wait until assets/photo/banksia-front.jpg exists (check every 30 s, up to 25 min) and
snapshot. Do not generate images yourself. Verify from the project folder: npx hyperframes lint (zero errors) and
npx hyperframes snapshot --at 49.9,50.9,52.4 -o snapshots/photo-s2; look at the frames (crop, sharpness, card
still readable, thread still crossing it). Report worker_done with the change, lint and snapshot paths.
