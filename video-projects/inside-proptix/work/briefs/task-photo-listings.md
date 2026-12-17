# Task: three listing photos (parallel helper)

Project: /Users/cob/HyperFrames/video-projects/inside-proptix (HyperFrames, 1920x1080). Part of a parallel team replacing the cartoon houses in the first-minute draft with photo-real Kie.ai images. Read task-photo.md in this folder for the full context, look rules (Australian homes, golden hour or listing daylight, photographic, no people, no readable house numbers, no garbled text, no US-style houses) and the Kie.ai rules (KIE_API_KEY in /Users/cob/HyperFrames/.env: never print it; docs https://docs.kie.ai/; check balance first; log model, prompt, request id, credits to your own log file). Another worker (the main one) owns compositions/s1-open.html and banksia-front.jpg / street-wide.jpg / banksia-angle.jpg. Do NOT edit s1-open.html, index.html, DESIGN.md or the script. If Kie or network is blocked, ask the coordinator; never switch to stock images.

Make ONLY: assets/photo/listing-1.jpg (brick veneer), listing-2.jpg (renovated weatherboard), listing-3.jpg
(Queenslander-style on stumps with a verandah), Australian real-estate listing photo style: bright clear
daytime, front facade, tidy garden, 3:2 or 16:9, at least 1600 px wide. Three clearly different houses, none
of them the dated hero weatherboard. Run the three generations in parallel. Budget: at most 5 generations.
Originals to work/photo-raw/, log to work/photo-gen-listings.md. Look at each result yourself and reject bad
ones. Report worker_done with the file paths, model, credits and a one-line verdict per photo.
