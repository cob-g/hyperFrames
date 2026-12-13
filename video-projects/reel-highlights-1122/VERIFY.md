# Verification Report — `reel-highlights-1122`

**Title:** On Assignment: Command Responsibility (HPCI `north.cal` Christmas 2026 Edition)  
**Source:** `/Users/cob/Desktop/2026-11-22 09-32-40.mp4` (HPCI North Caloocan Sunday Service — *Mission Possible Part 12: Mission and Command Responsibility*, Matthew 28:18–20)  
**Deliverable:** `renders/reel-highlights-1122-final.mp4`  
**Specs:** `1080×1920`, `30 fps`, `72.20 s` (`2,166 frames`), H.264 (`8,691 kbps`) + AAC (`48 kHz`, `194 kbps`), `77 MB` (`+faststart`)  
**Finish:** Motion-blurred footage (`120 fps` high render averaged 4:1 to `30 fps` via `tmix`) with crisp `12 fps` white-minimal paper glimpses spliced in frame-exact (`frames 300–382`, `1097–1180`, `1288–1387`), paired with:
- **New `north.cal` Christmas 2026 Logo** (`assets/brand/northcal-xmas-logo.png`, cleanly lifted from the user's Christmas 2026 crimson-velvet artwork with its 3D faceted gold star & golden fairy-light sparkles).
- **Dynamic Rising Velvet-Crimson & Champagne-Gold Liquid Glass Floor** (`compositions/lg-floor.html`, `track: 15`, `#210d11` deep velvet crimson-ink + glowing gold Fresnel rim, 12 deterministic GSAP glides + 3 frame-exact glimpse hides).
- **"Glimpse of Christmas" Golden Bokeh & Starlight Layer** (`compositions/xmas-glow.html`, `track: 18`, 5 soft corner fairy-light bokeh orbs, 12 drifting golden motes inside the crimson glass, 3 gentle 4-point star glints, and a tracked `★ CHRISTMAS 2026` badge on the closing statement — hiding cleanly on all 3 paper glimpses and fading cleanly to black).
- **User-supplied background music** (`assets/audio/bed-user-1211.wav` from `/Users/cob/Movies/2026-12-11 11-31-21.mp4`) + layered cinematic conclusion SFX on `[Kanya.]` + 2-second fade-out into silence.

*(Earlier renders archived under `renders/archive/`.)*

---

## 1. Automated Gate Results (`verify.mjs` on `renders/reel-highlights-1122-final.mp4`)

| Gate | Status | Key Measurements |
| --- | --- | --- |
| `hyperframes lint` | **PASS** | `0 errors, 0 warnings` (7 files incl. `lg-floor.html` & `xmas-glow.html`) |
| Kit preflight | **PASS** | All preflight checks passed |
| Church audit | **PASS** (`0 FAIL, 1 WARN`) | `1080×1920`, `30 fps`, `2166/2166` frames; floor ink `#210d11` on `104/104` sampled frames; bright room `167/255`; caption ground `29/255`; new Christmas logo on `92/92` sampled frames; `9/9` cuts change picture; `0` flashes; `10` shots (avg `7.22 s`); `2` zoom moves up to `1.12×`; camera moving on `54%` of frames; `6` tags on cue; hero share `16%` (ref `14%`); `h2` dim `84%` (ref `76–88%`); final frame `0/255` |
| Audio & mix | **PASS** | Loudness `-14.4 LUFS` (target `-14`); true peak `-1.3 dBFS` (target `≤ -1`); bed in pauses `-38.75` to `-35.52 dB` (no dead air); bed under voice `21.26 dB`; `2/2` sub hits heard on cue; `24/24` designed sounds on cue, ending with layered conclusion SFX on `[Kanya.]` (reversed `whoosh-cinematic` swell + `whoosh-deep-impact-1143` resonant boom + decaying `impact-bass-1` sub) + 2-second smooth fade-out down to `-62.7 dB` |
| Caption audit (`ct-audit --voice`) | **PASS** (`0 FAIL`) | `115/116` word boxes verified on cue (`99%`); `0/116` boxes pop during silence; **0 late onsets** (`>2 frames`), median box-minus-voice onset `-0.2 frames` across `22` post-silence onsets; `20` near-black frames at end (`71.53 s` fade + `0.6 s` endHold, expected) |
| Glimpse motion audit | **PASS** | `submission`: `11.8/s` early, `12.1/s` overall, `0.00 s` longest hold; `sundalo`: `12.7/s` early, `12.3/s` overall, `0.00 s` longest hold; `mundo`: `11.8/s` early, `12.1/s` overall, `0.00 s` longest hold; surrounding footage `25.0–27.1` unique/s |

### Notes on Expected Warnings
- **`h1 dim` (`105%`, 1 WARN):** Statement 1 (`k04`, `12.77 s`) immediately follows paper Glimpse 1 (`submission`, `10.00–12.77 s`), whose warm paper tone is slightly darker than the bright sanctuary wall. Relative to `k04` after restore (`153 -> 196`), `h1` dims to `78%` (inside the `76–88%` reference range).

---

## 2. Unprompted Speech-Recognition Check (Audio Mix)

Verified via unprompted `mlx-community/whisper-large-v3-mlx` on the identical mixed audio track (`mix.wav` unchanged): every spoken line across all 10 shots (`0.00–70.36 s`) transcribed clearly over the user's background music and SFX:
- `0.00–6.04 s`: *"You are on assignment. At pag may assignment tayo, ano po ang ginagawa?"*
- `6.90–12.06 s`: *"Yung mission po natin, hindi po natin pwedeng i-cram. Kasi hindi nga natin alam kailan yung submission."*
- `12.94–18.64 s`: *"At wala pong mission kung walang authority na magbibigay sa atin ng mission natin."*
- `19.14–26.42 s`: *"Alam mo kung ano yung dapat mong gawin, pero hindi mo ginagawa, that is sin of omission."*
- `27.18–39.12 s`: *"The church is an army under command. Tayo po ay isang batalyon ng mga sundalo ng ating Panginoon."*
- `40.32–52.60 s`: *"At hanggat merong bansa, lugar, sulok sa mundo na hindi pa naaabot ng salita ng Panginoon, hindi pa tapos ang mission nating lahat."*
- `53.38–60.74 s`: *"Christ never fails command responsibility. He is the faithful shepherd."*
- `61.46–66.58 s`: *"Tapat Siya noon, tapat Siya ngayon, at tapat Siya magpakailanman."*
- `67.20–70.36 s`: *"Pero gawin natin ang lahat ng bagay para maging tapat sa Kanya."*

---

## 3. Visual Inspection & What Was / Was Not Directly Experienced

- **Visually inspected rendered PNG frames directly from the encoded final MP4:** Verified the new `north.cal` Christmas logo (3D gold star + sparkles) cleanly keyed with zero crimson halo over both the velvet crimson Liquid Glass floor (`final-xmas-1line.png`, `final-xmas-closer.png`) and warm paper glimpse (`final-xmas-glimpse.png`), plus subtle golden fairy-light bokeh, star glints, and closing `★ CHRISTMAS 2026` badge beneath `PERO GAWIN NATIN ANG LAHAT NG BAGAY / PARA MAGING TAPAT SA / [Kanya.]`.
- **Verified programmatically:** Full `verify.mjs` pipeline, unprompted MLX ASR on the mix, final 4-second audio envelope trace, `ffprobe` stream & bitrate check, and framing probes (`head 0.25–0.29`, `lag 0.03–0.11`).
- **Not directly experienced by the agent:** Real-time playback on a screen and listening through speakers. **Please watch `renders/reel-highlights-1122-final.mp4` once at full speed with sound** before posting.

---

## 4. Asset Credits & Provenance

### Brand Artwork
- **HPCI `north.cal` Christmas 2026 logo** (`assets/brand/northcal-xmas-logo.png`) — lifted from user-supplied artwork.

### Music Bed
- **User-supplied track** extracted from `/Users/cob/Movies/2026-12-11 11-31-21.mp4` (`assets/audio/bed-user-1211.wav`, `95.34 s`, aligned at `from: 15.70 s` with `2.0 s` end fade-out)

### Sound Effects
- **Mixkit Sound Effects Free License:** `whoosh-deep-impact-1143.mp3` (Cinematic whoosh deep impact), `air-zoom-vacuum-2608.mp3` (Air zoom vacuum), `swoosh-3115.mp3` (Fast transitions swoosh), `air-sweep-2637.mp3` (Air sweep), `pop-3005.mp3` (Explainer video light pop), `bass-hit-2299.mp3` (Bass hit)
- **Pixabay Content License (HyperFrames bundled SFX):** `impact-bass-1.mp3`, `riser.mp3`, `whoosh-cinematic.mp3`

### White-Minimal Paper Glimpse Objects (Wikimedia Commons)
- **Antique Pocket Watch (`watch.png`):** *Josias Jolly — Enameled Watch with Flowers (Walters 58148)*, attributed to Henri Toutin — **Public Domain** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Josias_Jolly_-_Enameled_Watch_with_Flowers_-_Walters_58148.jpg))
- **Ancient Bronze Helmet (`helmet.png`):** *Ancient Greece Bronze Corinthian Helmet (28474034462)* by Gary Todd — **CC0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ancient_Greece_Bronze_Corinthian_Helmet_(28474034462).jpg))
- **Terrestrial Globe (`globe.png`):** *Terrestrial Globe (MET 240594)* by James Wilson — **CC0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Terrestrial_Globe_MET_240594.jpg))
- **Leather-Bound Book prop (`book.png`):** *Leather-bound book with the gilt royal arms, Cathedral of the Holy Trinity, Quebec City* by Wilfredo Rodríguez — **CC0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Leather-bound_book_with_the_gilt_royal_arms,_Cathedral_of_the_Holy_Trinity,_Quebec_City.jpg))
