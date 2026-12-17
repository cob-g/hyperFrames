# Australian voiceover: Gemini TTS `en-au-tutor-3`

How the narration for Proptix Operator, Lesson 01 "Welcome to Operator" was made: the voice choice, the API call,
every part's script, direction and style prompts, the takes that were kept, the edits made to them, the checks, and
the tool code. Made on 13 Nov 2026; reconstructed on 17 Nov 2026 from the session transcripts (the working scratch
folder no longer exists, so the tool code is reproduced in full at the end).

## 1. The voice

| Setting | Value |
|---|---|
| Provider | Google Gemini API (free tier) |
| Model | `gemini-3.8-flash-tts` |
| Voice | `en-au-tutor-3` (Google's description: female, 33, teacher, "resonant and witty"; Sydney English) |
| Endpoint | `POST https://generativelanguage.googleapis.com/v1beta/interactions` |
| Key | `GEMINI_API_KEY` in `/Users/cob/HyperFrames/.env` (never printed or pasted into chat) |
| Raw output | 24 kHz mono 16-bit WAV, base64 in the response |
| Delivered format | 48 kHz mono 24-bit PCM WAV (`pcm_s24le`), peak below 0 dBFS |
| Delivered to | `~/Desktop/Aussie-VO/`; copies used in the lesson are in `/Users/cob/HyperFrames/proptix/audio/` |

### How the voice was chosen

1. **The brief:** a warm, clear, conversational Australian accent, confident and approachable, natural phrasing,
   restrained slang, 135-150 wpm, with Proptix, STRIDE and Orbit said clearly.
2. **Local options failed:** the kit's Kokoro model has no Australian voice (American and British only), and the
   only local Australian voice, macOS "Karen", sounds robotic. Whisper only transcribes; it cannot make speech.
3. **Gemini has 44 Australian voices.** List them with
   `GET https://generativelanguage.googleapis.com/v1beta/voices?language_code=en-AU&page_size=50`.
   Filtering with `accent=Australian` or `search=Australian` returns nothing. Google's docs say the accent belongs in
   the voice choice, not in the style text.
4. **Audition:** eight voices read this greeting:
   > Hi there, and welcome. Thanks for joining us today. I'll walk you through Proptix, and show you how STRIDE and
   > Orbit work together. No stress, we'll take it step by step. Let's get started.

   | Voice | Google's description | Pace | Names heard clearly |
   |---|---|---|---|
   | `en-au-podcaster-5` | male, 34, "confident and clear" | 148 wpm | 3/3 |
   | **`en-au-tutor-3`** | **female, 33, teacher, "resonant and witty"** | **148 wpm** | 2/3 |
   | `en-au-storyteller-4` | female, 26, "warm and engaging" | 156 | 3/3 |
   | `en-au-tutor-5` | male, 57, "conversational, warm" | 158 | 3/3 |
   | `en-au-podcaster-4` | female, 37, radio host, "confident and clear" | 162 | 2/3 |
   | `en-au-tutor-4` | female, 26, "clear, friendly" | 163 | 2/3 |
   | `en-au-podcaster-2` | male, 39, "clear, friendly" | 168 | 3/3 |
   | `en-au-podcaster-6` | male, 47, "professional yet approachable" | 171 | 3/3 |

   Audition style (all eight): `warm, clear and conversational; confident and approachable, at a relaxed, unhurried pace`.
5. **You picked tutor-3** and asked for it "a little more engaging". Takes A-E followed:
   - "More engaging" alone pushed her to 180-188 wpm (take A, the most upbeat, 188 wpm).
   - Adding "speak slowly" brought her to about 163-164 wpm.
   - Take E added `<short pause>` tags; take D had none.
6. **Approved: take D** (`~/Desktop/Aussie-greeting-tutor3-takeD-145wpm-48k.wav`), plain text, no pause tags, style:
   > warm and engaging, with a genuine smile in the voice; friendly, confident and approachable. Speak slowly and
   > deliberately, around 140 words per minute, letting each phrase land; never rushed.

   It came out at about 164 wpm and was slowed with FFmpeg `atempo=0.884` (pitch unchanged) to 145 wpm.

## 2. The request

One request per take. The script is split into **sections**, each sent as its own `content` item with its own
`speech_metadata.style`, all inside ONE request so the read stays continuous. A single style for a whole directed
part rushed it (Part 01 takes A/B with one "arc" style: 180-186 wpm, and one dropped "We will"); per-section styles hit
156 wpm against a 157 target with matched loudness. Every part from Part 01 on used sections.

```json
{
  "model": "gemini-3.8-flash-tts",
  "input": [{
    "type": "user_input",
    "content": [
      {"type": "text", "text": "Welcome to Operator.",
       "annotations": [{"type": "speech_metadata", "style": "bright, uplifting and welcoming, lifting the energy with a big warm smile"}]},
      {"type": "text", "text": "This is the beginning of ...",
       "annotations": [{"type": "speech_metadata", "style": "bright and welcoming; warm and friendly, with a genuine smile in the voice; ..."}]}
    ]
  }],
  "response_format": {"type": "audio"},
  "generation_config": {"speech_config": [{"voice": "en-au-tutor-3"}]}
}
```

Headers: `x-goog-api-key: <key>`, `Content-Type: application/json`. The audio is the last item in
`steps[type=model_output].content[type=audio].data` (base64 WAV). HTTP 429/500/503 are retried with a growing wait
(15, 30, 45 s ...), because up to three generators shared the free-tier quota.

**Base style** used at the end of almost every section (after the session's first parts):
`warm and friendly with a smile in the voice; confident and approachable; <PACE PHRASE>`

## 3. The workflow for each part

1. Write `script.txt` exactly as sent, one script line per line (the checks count words per line).
2. Write `script-sections.json`: one section per line that has its own direction (an opening lift, each list item
   with "then a distinct beat of pause after it", a stressed line naming the stressed words, a warm or reassuring
   close), and plain lines grouped together.
3. **Ask for a slower pace than the target.** Gemini runs about 10-25 wpm fast, and lists run faster still.
4. Generate **3 takes in one call** (`en-au-tutor-3:take1 en-au-tutor-3:take2 en-au-tutor-3:take3`). Takes silently drop
   whole sentences sometimes (2 of 5 in Part 02), so a single take is never enough.
5. Run `analyze_part.sh`: length, speech wpm from forced-aligned word times, whisper diffs (medium.en and large-v3),
   the pause after each line, and target-word stress versus the line median (peak loudness dB / peak pitch %).
6. Run `linecheck.py` (the accept/reject check): each line cut out with the aligned times and transcribed alone with
   large-v3. Whole-file whisper passes falsely report missing lines. Brand spellings (PropTix, Proptics, PropTex) and
   "90-day" for "ninety-day" count as matches.
7. Pick the clean take nearest the target pace with the clearest beats and stress. Generate more if none is clean.
8. If the pick is more than about 4% off the target pace, stretch it on export with `atempo=<target/measured>`; stay
   at 0.85 or above (0.884 was accepted). Otherwise leave it untouched.
9. Export: `ffmpeg -n -i take.wav [-af atempo=X] -ar 48000 -ac 1 -c:a pcm_s24le ~/Desktop/Aussie-VO/partNN-<slug>-take<N>-48k.wav`
   (`-n` never overwrites). Check the peak is below 0 dBFS.

## 4. Every part

The measured columns come from the lesson's own copies of the delivered files, using its forced-aligned word times
(`work/vo-words.json`): length is the whole file; wpm is words over the time from the first word to the last.

| Part | Delivered file | Target | Length | wpm (target) | Stretch / edit |
|---|---|---|---|---|---|
| Cold open | `cold-open-take3-48k.wav` | ~4 s | 4.16 s | 170 (none set) | none |
| 01 Welcome | `part01-welcome-takeC-48k.wav` | ~39 s | 38.48 s | 157 (157) | none |
| 02 Execution | `part02-execution-take4-48k.wav` | ~42 s | 41.92 s | 151 (148) | none |
| 03 Outcomes | `part03-outcomes-take4-48k.wav` | ~39 s | 39.82 s | 138 (140) | `atempo=0.959` |
| 04 Connected | `part04-connected-take2-48k.wav` | ~35 s | 35.32 s | 156 (150) | none |
| 05 Lessons | `part05-lessons-take5-48k.wav` | ~37 s | 37.40 s | 144 (142) | none |
| 06 Orbit | `part06-orbit-take6-beat-48k.wav` | ~34 s | 35.47 s | 149 (150) | 0.39 s silence inserted |
| 07 Layers | `part07-layers-take3-line5fix-48k.wav` | ~35 s | 36.64 s | 142 (145) | line 5 spliced from take 5 |
| 08 Workspace | `part08-workspace-take7-48k.wav` | ~36 s | 36.65 s | 149 (150) | `atempo=1.046` |
| 09 Rhythm | `part09-rhythm-take3-48k.wav` | ~38 s | 38.76 s | 150 (150) | none |
| 10 Support | `part10-support-take4-beats-48k.wav` | ~38 s | 37.86 s | 143 (142) | 3 beats lengthened |
| 11 First action | `part11-first-action-take7-48k.wav` | ~38 s | 38.41 s | 135 (135) | `atempo=1.053` |
| 12 Wrap-up | `part12-wrapup-take6-finalfix-48k.wav` | ~44 s | 44.38 s | 149 (150) | final sentence spliced |

Alternates also in `~/Desktop/Aussie-VO/`: `cold-open-take1`, `cold-open-take2-caps`, `part06-orbit-take5`,
`part07-layers-take3`, `part09-rhythm-take2`, `part12-wrapup-take6` (unspliced).

---

### Cold open

**Direction:** Punchy and direct, like a friendly challenge. Stress "aren't" and "consume".

> You aren't measured by the amount of content you consume.

Single-style requests (before sections existed):
- take 1: `punchy and direct, like a friendly challenge: warm and confident with a smile in the voice, but with real conviction. Put clear stress on the word 'aren't' and on the final word 'consume'.`
- take 2: the same style, with AREN'T and CONSUME written in capitals. This gave a lighter stress; capitals don't help.
- **take 3 (kept):** `direct and punchy, a playful dare to the listener; confident, warm and a little knowing. Lean firmly on 'aren't', then land the final word 'consume' with weight.`

Take 3 had the strongest "aren't" (much louder, biggest pitch jump). 4.2 s, no stretch.

---

### Part 01: Welcome to Operator

**Direction:** Bright and welcoming, about 157 wpm. Lift on "Welcome to Operator". Reassuring on the last two sentences.

```
Welcome to Operator.
This is the beginning of a more intentional property execution journey.
Whether you're building your first serious pipeline, or working through an existing opportunity, the goal here is the same: to give you clarity on your direction, your next decision, and the support available around you.
This lesson introduces how the Operator experience works, what we expect from you, and how to get ready for your first meaningful action.
You do not have to start from zero, or repeat work you've already completed.
We will work from your existing information, and focus on what matters next.
```

Takes A and B used one "arc" style for the whole part: 180-186 wpm, and one dropped "We will". **Take C (kept)**
introduced sections. Base: `warm and friendly, with a genuine smile in the voice; confident and approachable, natural flowing pace of about 157 words per minute`

| Section | Style |
|---|---|
| Line 1 | `bright, uplifting and welcoming, lifting the energy with a big warm smile` (no base) |
| Lines 2-4 | `bright and welcoming; ` + base |
| Lines 5-6 | `calm, gentle and reassuring, warm and kind, like putting the listener at ease; ` + base |

Result: 156-157 wpm against 157, no stretch.

---

### Part 02: Operator is about execution

**Direction:** Confident, about 148 wpm. Stress "execution" and "not". Give "clarity", "action" and "evidence" a clear beat each. Warm on the final line.

```
The Operator experience is about execution — not watching more content for its own sake.
You'll be using a property strategy, real opportunities, and a practical operating rhythm.
We focus on three things: clarity. Action. And evidence.
Clarity means you know what type of deal you're pursuing, and why.
Action means your next commitment is specific and realistic.
Evidence means you can point to what you've actually investigated or completed, rather than relying on how busy you felt.
Some weeks, the right move is to progress a deal.
Other weeks, it's to identify a risk and decide not to proceed.
Both can represent sound progress.
```

Takes 1-3 used base pace `natural, steady pace of about 148 words per minute`. **Take 4 (kept)** came from the
revised file, where every section asks `natural, steady pace of about 140 words per minute, unhurried`:

| Section | Style (+ base) |
|---|---|
| Line 1 | `confident, with real conviction: lean firmly on 'execution', giving it weight and a lift as the key word, then a firm, clear 'not'; ` |
| Line 2 | `confident and clear; ` |
| Line 3 | `confident and deliberate; give 'clarity', 'action' and 'evidence' each their own clear beat, with a short pause before each one; ` |
| Lines 4-8 | `confident, clear and practical; ` |
| Line 9 | `warm, kind and reassuring, gently landing the point; ` |

Result: 151 wpm against 148, no stretch. Two of the five takes silently dropped a whole sentence. Gemini kept
"execution" low and falling even when told to lean on it; "not" took stress easily.

---

### Part 03: Five outcomes of Launch

**Direction:** Steady and clear, about 140 wpm. Treat the five outcomes as a list with a beat after each. Stress "exist" and "not".

```
By the end of Operator Launch, five things should be clear.
Your current situation and strategy are accurately reflected in Proptix.
You have one meaningful ninety-day objective.
You understand how your weekly operating rhythm works.
You know which support route is right for your current question.
And your first action is recorded, with an owner and a date.
Launch is complete because these outcomes exist — not simply because you've watched the videos.
If your details are already current and your plan is clear, you can move through the process quickly.
```

| Section | Style (+ base) |
|---|---|
| Line 1 | `steady and clear, setting up a list; ` |
| Lines 2-6 (each its own section) | `one item in a list of five outcomes: steady and clear, then a distinct beat of pause after it; ` |
| Line 7 | `steady and clear with conviction; put clear stress on the word 'exist' and on the word 'not'; ` |
| Line 8 | `steady, clear and reassuring; ` |

Pace phrase: `steady, clear, unhurried pace of about 130 words per minute` gave 157-167 wpm for this list. **Take 4
(kept)** came from `slow, calm and deliberate pace of about 115 words per minute, never rushing, giving each phrase
room` (146 wpm), stretched with `atempo=0.959` to 140 wpm, 39.8 s. Whole-file whisper flagged 3 lines as missing that
were in the audio, which is why `linecheck.py` (per-line, large-v3) was written here.

---

### Part 04: One connected environment (generated by helper agent aussie-vo-2)

**Direction:** Explaining, about 150 wpm. Slight emphasis on "together". Empathetic on "the same story over and over".

```
Your learning, property activity, and coaching should work together, rather than live in separate places.
Proptix is your working environment for your strategy, opportunities, analysis, plans, and actions.
The learning resources help you understand the process, and the live support available to your membership helps you make better-informed decisions and resolve blockers.
The important principle is that you shouldn't need to tell the same story over, and over.
Review the information you have, keep it current, and refer back to your real property records when you ask for support.
```

Base pace: `clear, natural explaining pace of about 135 words per minute`

| Section | Style (+ base) |
|---|---|
| Line 1 | `explaining clearly, opening the topic; give slight emphasis to the word 'together'; ` |
| Lines 2-3 | `explaining clearly and naturally; ` |
| Line 4 | `empathetic and understanding, acknowledging how tiring it is to repeat yourself; let the words 'the same story over, and over' carry gentle empathy, with a small natural pause between 'over,' and 'and over'; ` |
| Line 5 | `clear, practical and reassuring; ` |

**Take 2 (kept):** 35.32 s, 156 wpm against 150, no stretch. All three takes passed the per-line word check.

---

### Part 05: Your five Launch lessons

**Direction:** Organised and encouraging, about 142 wpm. Beat after each of the five steps. Firm and slightly playful on "They are not a waiting room."

```
This launch experience has five focused lessons.
First, you are here: understanding the Operator experience.
Next, you'll confirm your strategy and readiness.
Then, you'll establish your ninety-day execution plan.
After that, you'll learn how Orbit supports your weekly work and accountability.
Finally, you'll activate your first actions, and agree what should happen next.
These lessons are a framework for getting aligned.
They are not a waiting room.
If you're already working on an opportunity, you can keep progressing it, and use the relevant support while you complete Launch.
```

| Section | Style (+ base) |
|---|---|
| Line 1 | `organised and encouraging, setting up a list of five; ` |
| Lines 2-6 (each its own section) | `one step in a list of five lessons: organised, clear and encouraging, then a distinct beat of pause after it; ` |
| Line 7 | `organised and encouraging; ` |
| Line 8 | `firm and slightly playful, with a knowing smile; give 'not' a firm stress; ` |
| Line 9 | `encouraging and supportive; ` |

Takes 1-3 asked `slow, calm and deliberate pace of about 118 words per minute ...` and came out at 126 wpm (too slow).
**Take 5 (kept)** came from `steady, clear, unhurried pace of about 133 words per minute` (takes 4-6 ran 142-147):
146 wpm, 37.4 s, untouched. Whisper sometimes hears "Orbit supports" as "Orbitz".

---

### Part 06: Orbit is your operating rhythm (helper agent aussie-vo-3)

**Direction:** Energetic and practical, about 150 wpm. Clear contrast between the two "If you..." options. Stress "next evidence-based step".

```
Orbit is the environment in which the work happens, week after week.
It's where your learning, live sessions, accountability, coaching, and property decisions come together.
You do not need to finish every resource before you can participate.
If you need more opportunities, return to the seven-day deal cycle to strengthen your sourcing and analysis behaviour.
If you have a live property, use the execution resources that match its stage.
Your focus should always be the next evidence-based step — not how many modules you can tick off.
```

| Section | Style (+ base) |
|---|---|
| Lines 1-2 | `energetic and practical, opening the topic with upbeat confidence` |
| Line 3 | `practical and reassuring, lifting any pressure off the listener` |
| Line 4 | `the first of two contrasting options: energetic and practical, leaning on the words 'more opportunities', then a distinct beat of pause after it` |
| Line 5 | `the second, contrasting option: a clear shift in tone, more focused and grounded, leaning on the words 'a live property', then a short pause after it` |
| Line 6 (takes 6-7) | `practical and firm: a tiny pause before 'the next', then lean clearly on 'next' — it's the key word — and carry through 'evidence-based step' with weight; then lighter and quicker on 'not how many modules you can tick off'` |

Each section is `<style>; ` + base. The first takes asked `lively, practical pace of about 128 words per minute,
clear and never rushing`. By takes 6-7 the pace phrase was
`steady, practical pace of about 108 words per minute, never rushing, giving each phrase room`.

| Take | Pace | "next" vs. line median | Beat between the "If you..." lines | Result |
|---|---|---|---|---|
| 5 | 151 wpm | -3.8 dB, pitch -33% | 1.22 s | no lift on "next" (kept as alternate) |
| 6 | 154 wpm | +0.0 dB, pitch +34% | 0.76 s | best stress, beat too short |
| 7 | 157 wpm | -2.4 dB, pitch -29% | 0.88 s | not usable |

**Kept: take 6 with a longer beat.** 0.390 s of digital silence inserted at 22.1994 s (the middle of the gap; the
background there was -76.2 dBFS, below the -70 dBFS cutoff for using silence instead of looped room noise). Beat now
1.14 s. Pauses after each line: 0.48, 0.94, 1.06, 1.14, 0.70 s. 35.47 s, 152 wpm, peak -1.35 dBFS, no clicks.

---

### Part 07: Know your journey layers (helper agent aussie-vo-2)

**Direction:** Patient and clarifying, about 145 wpm. Slight pause after "Operator", "Launch and Orbit" and "STRIDE". Firm on "not competing progress bars".

```
It's helpful to separate three different ideas.
Operator is your membership level, and determines the support available to you.
Launch and Orbit describe where you are in the Enterprise Circle experience.
STRIDE, and your individual property records, describe the investment and deal work you're doing.
These are not competing progress bars.
You can be an Operator in Orbit, with one property under investigation, and another already moving toward delivery.
The aim is to make those realities visible, and give each opportunity the right next action.
```

Base pace: `patient, clear, unhurried pace of about 120 words per minute`

| Section | Style (+ base) |
|---|---|
| Line 1 | `patient and clarifying, setting up three ideas; ` |
| Line 2 | `patient and clarifying, the first of three ideas, with a slight pause right after 'Operator'; ` |
| Line 3 | `patient and clarifying, the second of three ideas, with a slight pause right after 'Launch and Orbit'; ` |
| Line 4 | `patient and clarifying, the third of three ideas, with a slight pause right after 'STRIDE'; say STRIDE as the ordinary word 'stride', not spelled out; ` |
| Line 5 | `firm and clear, putting stress on the word 'not' and on the word 'competing'; ` |
| Line 6 | `patient and clarifying, giving a practical example; ` |
| Line 7 | `clear, warm and reassuring; ` |

Main take: **take 3**. For take 5 the styles changed: line 3 got "a clear pause" instead of "a slight pause"; line 5
became `firm and deliberate, slowing down slightly: a tiny pause before 'not', then give 'not' and 'competing' clear,
separate weight, like correcting a common misconception; `.

**Kept: take 3 with line 5 from take 5** (`line5fix`). The joins are at 20.36 s (just before "These") and 24.13 s (just
after "progress bars."), each a 15 ms crossfade in the silence between lines. Take 5's line was raised +0.5 dB,
matched on voiced parts only. Pauses around line 5 kept at take 3's 0.64 s before and 0.74 s after. Line 5 now: "not"
+0.5 dB and "competing" +1.6 dB above the rest of the line, 0.20 s pause before "not". 36.64 s, 142 wpm, peak -1.1 dBFS.

---

### Part 08: Your Proptix workspace

**Direction:** Calm guided tour, about 150 wpm. Even pacing through the first list. Matter-of-fact and reassuring on the final sentence.

```
Your Proptix workspace is intended to help you see your strategy, your ninety-day outcome, current priorities, active opportunities, and next actions — together.
Your profile and strategy should be captured once, and kept up to date.
Each property should have its own analysis, documents, status, and next milestone.
Your actions should be specific enough that you know what completion looks like.
As workspace features become available, the experience will become more connected.
If a section is not yet available, continue using the current Proptix tools and your agreed support process.
```

| Section | Style (+ base) |
|---|---|
| Line 1 | `a calm guided tour: walk through the list with even, steady pacing, giving each item the same weight and a small, even pause between items, then a brief pause before 'together'; ` |
| Lines 2-4 | `a calm guided tour, clear and practical; ` |
| Line 5 | `calm and positive; ` |
| Line 6 | `matter-of-fact and reassuring, calm and steady, putting the listener at ease; ` |

"Calm guided tour" slowed her a lot: asking 115-125 wpm gave 120-136. **Take 7 (kept)** came from
`natural, flowing pace of about 142 words per minute` (takes 5-7 ran 136-144), exported with `atempo=1.046`: 150 wpm,
36.6 s. Takes 5 and 6 said "Proptax" and "Propitex". The aligner read a soft breath (about -53 dBFS) in a pause as the
next word's start, showing a fake 0.02 s line gap; a silence check and an isolated transcription showed the gap was
fine, so no silence was inserted.

---

### Part 09: The weekly Operator rhythm (helper agent aussie-vo-2)

**Direction:** Reassuring then rhythmic, about 150 wpm. Short, crisp sentences in the middle. A small pause before "two weeks of silence".

```
You don't need to spend all week in meetings to be an active Operator.
Start with your most important action.
Make time for targeted property research, analysis, or project follow-up.
Use the appropriate session when you need a decision, a second view, or specialist input.
Then review the evidence of what you've done, what is blocked, and what comes next.
A sustainable weekly rhythm beats a burst of frantic activity, followed by... two weeks of silence.
The purpose of accountability is to help you make measurable progress — not to create reporting for its own sake.
```

Base pace: `steady, clear pace of about 122 words per minute, never rushing`

| Section | Style (+ base) |
|---|---|
| Line 1 | `reassuring and kind, taking the pressure off; ` |
| Lines 2-5 (each its own section) | `rhythmic, short and crisp: one of four steps in a weekly rhythm, landing cleanly, then a distinct beat of pause after it, the same length after each step; ` |
| Line 6 | `clear and thoughtful, with a small pause after 'followed by', then a slightly wry 'two weeks of silence'; ` |
| Line 7 | `firm on the word 'not', then easing into warm reassurance; ` |

| Take | Pauses after lines 2-5 | Spread | Note |
|---|---|---|---|
| **3 (used in the lesson)** | 0.96, 0.90, 0.74, 0.94 s | 0.22 s | most even; one of three models heard "all week in meetings" as "all weekend meetings" |
| 2 (backup) | 1.22, 1.10, 0.72, 1.06 s | 0.50 s | correct in all three models |
| 1 (discarded) | | | strongest "not", but 143 wpm, 4.7% slow |

Both kept takes: 152 wpm, no stretch; about 0.75 s after "followed by..."; "not" about +3.3 dB with about 0.6 s
before it. The VO session recommended take 2 as the safe pick; the lesson uses take 3 (38.76 s).

---

### Part 10: Ask for the right support (helper agent aussie-vo-3)

**Direction:** Helpful and direct, about 142 wpm. Leave a clear beat after each of the four routes so each can get its own graphic.

```
The fastest way to make support useful is to arrive with a clear question.
A sourcing or feasibility problem may belong in Deal Clinic.
A strategic change may need a strategy review.
Funding, planning, legal, or construction issues may require the relevant qualified specialist.
Platform access or usability issues are technical support questions.
Wherever possible, bring the property record, your current assumptions, the documents you have, and the decision you are trying to make.
Your support team can then focus on the real constraint, instead of reconstructing the background.
```

`route` = `one route in a list of four: helpful and direct, then a clear, distinct beat of pause after it`

| Section | Style (+ base) |
|---|---|
| Line 1 | `helpful and direct, opening with a practical tip` |
| Line 2 | route + `; give slight weight to the product name 'Deal Clinic'` |
| Lines 3-5 | route |
| Line 6 | `helpful and practical, a clear checklist of what to bring` |
| Line 7 | `helpful and reassuring, warm and supportive to finish` |

Each section is `<style>; ` + base. Takes 1-3 asked `steady, clear, unhurried pace of about 132 words per minute`
and ran fast (159 and 154 wpm) with short beats. Takes 4-5 asked about 120 wpm, with "a clear, distinct, full
one-second beat of pause after it" in the route style. Take 2 failed linecheck (empty last line); take 5 said "you're"
for "you are".

**Kept: take 4 with three beats lengthened**: 0.26, 0.28 and 0.24 s of silence after routes 1, 3 and 4 (background
-71.8 to -75.7 dBFS, below the -70 cutoff, so silence was used). Beats: 1.00, 1.06, 1.00, 1.00 s; the longest pause
inside a sentence is 0.42 s. "Deal" +98% and "Clinic" +69% pitch against the line median. 37.86 s, 143 wpm, peak
-1.41 dBFS.

---

### Part 11: Your first practical action

**Direction:** Slowest part, about 135 wpm. Calm and deliberate. "Open Proptix..." ends on a falling tone. Gentle and reassuring on "You do not need to manufacture answers".

```
Your action after this lesson is intentionally simple.
Open Proptix, and review your Situation and Strategy information.
Look at your experience, strategy, goals, broad financial and capital position, target markets, and current opportunities.
Confirm what is accurate. Update what has changed. And mark anything uncertain for discussion.
You do not need to manufacture answers if your borrowing capacity, funding, or deal strategy is still being assessed.
The goal is a truthful starting point, so your next lesson can confirm strategy and readiness on reliable information.
```

"Calm and deliberate" in the section styles overrode the pace phrase: asking 125 gave 108-114 wpm, and asking 150
still gave 123-126. **Take 7 (kept)** came from the third version, with "deliberate" dropped and 160 asked.
Base: `warm and friendly with a smile in the voice; confident and approachable; calm, natural conversational pace of about 160 words per minute`

| Section | Style (+ base) |
|---|---|
| Line 1 | `calm and clear; ` |
| Line 2 | `calm and clear, a simple instruction; finish with a clear downward, final intonation on 'information', settling low like a full stop, not rising or questioning; ` |
| Line 3 | `calm and clear, walking through the list evenly; ` |
| Line 4 | `calm and clear: three short, separate instructions, each landing cleanly with a short beat between them; ` |
| Line 5 | `gentle, kind and reassuring, putting the listener at ease on 'You do not need to manufacture answers'; ` |
| Line 6 | `calm, warm and reassuring, settling to a close; ` |

Takes 7-9 ran 128-139 wpm. Take 7 was exported with `atempo=1.053`: 135 wpm, 38.4 s. The falling tone on "Strategy
information." was measured by pitch quarters over the last two words; a whole-word start/mid/end measure was too
coarse.

---

### Part 12: Before moving to Lesson 2

**Direction:** Warm wrap-up, about 150 wpm. Pause after "Remember". Slow down and land the final sentence with conviction.

```
Before you move forward, make sure you can explain what the Operator experience is for, where your property work is recorded, and where you can ask for help.
Review your Proptix profile, or record the outstanding questions you need to resolve.
You should also identify one near-term action you can own — even if it is simply obtaining a missing estimate, or clarifying your buying capacity.
In Lesson Two, we'll confirm your strategy and readiness, so that the ninety-day plan we build next is realistic.
Remember: you aren't measured by the amount of content you consume.
You are building a repeatable way to make sound property decisions, and move forward.
```

("Lesson Two" is written as a word so it is read that way.)

Takes 4-6 (kept: **take 6**) used:

| Section | Style |
|---|---|
| Lines 1-2 | `a warm wrap-up, clear and encouraging; ` + base at `steady, clear, unhurried pace of about 115 words per minute, never rushing` |
| Lines 3-4 | `a warm wrap-up, practical and encouraging; ` + the same base |
| Line 5 | `warm and knowing: a clear pause right after 'Remember', then a confident callback, leaning on 'aren't' and 'consume'; ` + the same base |
| Line 6 | `slow down clearly for this final sentence: slow, calm and deliberate pace of about 95 words per minute, never rushing, giving each phrase room; land it with warm conviction, settling firmly at the end like a closing statement; warm and friendly, confident` |

Asked at 140 the part ran 173-180 wpm; asked at 115 it ran 156-162. **Gemini would not slow the final sentence inside
a full read** (at best 6% slower), even when its section asked for 95 wpm. The fix was to generate that sentence alone
(takes f1-f4) with:
> the closing line of a course lesson: slow, calm and deliberate, about 110 words per minute, giving each phrase room,
> with a small natural pause at the comma; warm conviction and quiet confidence, settling firmly downward at the end
> like a closing statement; warm and friendly with a smile in the voice

Asked 110, those ran 114-137 wpm. **f4** had a falling end and was spliced into take 6:
- take 6 is kept up to 0.22 s before its line 6; f4 joins with its own 0.22 s lead-in, so take 6's gap length is kept;
- 15 ms equal-power crossfade (cos/sin) at 37.02 s, inside the silence;
- f4 lowered by 0.5 dB to match;
- written at 24 kHz, then exported to 48 kHz like the others.

Result: 44.4 s, 152 wpm overall, final sentence 29% slower than the lines before it, 0.64 s pause after "Remember:",
every line matches the script. Standalone lines sit about 10-15% higher in pitch than the in-context read, so listen
at the join. The unspliced take is kept as `part12-wrapup-take6-48k.wav`.

## 5. What Gemini TTS does (lessons from this voice)

- **It reads faster than asked.** Ask about 15 wpm below the target; lists run faster still. "More engaging" alone
  pushed tutor-3 to 180-188 wpm.
- **Style words can override the pace phrase:** "calm and deliberate" slowed Part 11 to 108-114 wpm whatever pace was
  asked; "calm guided tour" slowed Part 08. Remove the slowing adjective rather than raising the number.
- **It will not slow one sentence inside a full read.** Generate that sentence alone and splice it.
- **It drops whole sentences silently** (2 of 5 takes in Part 02). Always make 3 or more takes and check every line.
- **Stress:** "not" takes stress easily; a single key word like "execution" stays low and falling even when asked to
  lean on it. Capitals in the text don't help.
- **Brand names:** Proptix sometimes comes out "Proptax" or "Propitex"; whisper sometimes hears "Orbit supports" as
  "Orbitz". Ask for STRIDE "as the ordinary word 'stride', not spelled out".
- **Beats:** if a requested pause comes out short, insert silence in the gap afterwards. Use digital silence only when
  the gap's background is below about -70 dBFS; otherwise loop the gap's own room tone.
- **Checking:** measure pace and pauses from forced-aligned word times, not from whisper's `-ml 1` word spans (they
  swallow pauses). Accept or reject a take only with the per-line large-v3 check; whole-file passes report false
  missing lines. whisper-cli can return empty output under parallel load: retry before calling a line missing.
- **The aligner** can read a soft breath in a pause as the next word's start. Check a suspicious gap with
  `silencedetect` and an isolated transcription before inserting anything.
- **Free tier:** three generators sharing the quota hit HTTP 429 often; the generator waits and retries.

## 6. Tools

Paths used: generators run from `/Users/cob/HyperFrames`; whisper models in
`~/.cache/hyperframes/whisper/models/` (`ggml-small.en.bin`, `ggml-medium.en.bin`, `ggml-large-v3.bin`); the forced
aligner is `.claude/skills/church-text-effect/scripts/align-words.py`, run with
`~/.cache/hyperframes/align-venv/bin/python`; numpy/soundfile scripts run with `.venv-tts/bin/python`.

Run a part:
```zsh
cd /Users/cob/HyperFrames
GEMINI_API_KEY=$(grep '^GEMINI_API_KEY=' .env | cut -d= -f2- | tr -d "\"' ") \
  python3 -I bin/gemini_tts.py PARTDIR PARTDIR/script-sections.json en-au-tutor-3:take1 en-au-tutor-3:take2 en-au-tutor-3:take3
bin/analyze_part.sh PARTDIR "not,exist" take1 take2 take3
for n in take1 take2 take3; do python3 -I bin/linecheck.py PARTDIR/script.txt PARTDIR/$n.16k.wav PARTDIR/$n.aligned.json; done
ffmpeg -n -i PARTDIR/take2.wav -af atempo=0.959 -ar 48000 -ac 1 -c:a pcm_s24le ~/Desktop/Aussie-VO/partNN-slug-take2-48k.wav
```
(`bin/` stands for wherever you save the scripts below; the originals lived in a scratch folder that has since been cleared.)

### `gemini_tts.py`: generator

Usage: `gemini_tts.py OUTDIR INPUT VOICE[:label] ...`. INPUT is a `.json` list of `{"text", "style"}` sections (sent as
several content items in one request), or a plain text file read with the `TTS_STYLE` environment variable.

```python
"""Generate speech with Gemini TTS voices. Usage: gemini_tts.py OUTDIR INPUT VOICE[:label] ..."""
import base64, json, os, sys, time, urllib.request, urllib.error
key = os.environ["GEMINI_API_KEY"]
outdir, textfile, voices = sys.argv[1], sys.argv[2], sys.argv[3:]
raw = open(textfile, encoding="utf-8").read().strip()
segments = json.loads(raw) if textfile.endswith(".json") else None
text = raw
STYLE = os.environ.get("TTS_STYLE", "warm, clear and conversational; confident and approachable, at a relaxed, unhurried pace")
MODEL = os.environ.get("TTS_MODEL", "gemini-3.8-flash-tts")
for spec in voices:
    voice, _, label = spec.partition(":")
    body = {"model": MODEL,
            "input": [{"type": "user_input", "content": [{"type": "text", "text": seg["text"],
                       "annotations": [{"type": "speech_metadata", "style": seg["style"]}]} for seg in (segments or [{"text": text, "style": STYLE}])]}],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice}]}}
    for attempt in range(6):
        req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions",
              data=json.dumps(body).encode(), headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        try:
            d = json.load(urllib.request.urlopen(req, timeout=180)); break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if e.code in (429, 500, 503) and attempt < 5:
                print(f"{voice}: HTTP {e.code}, retrying in {15*(attempt+1)}s", flush=True); time.sleep(15*(attempt+1)); continue
            print(f"{voice}: HTTP {e.code} {msg}"); d = None; break
    if not d: continue
    audio = [c for s in d.get("steps", []) if s.get("type") == "model_output" for c in s.get("content", []) if c.get("type") == "audio"]
    if not audio: print(f"{voice}: no audio in response; keys={list(d)}"); continue
    path = os.path.join(outdir, f"{label or voice}.wav")
    open(path, "wb").write(base64.b64decode(audio[-1]["data"]))
    print(f"{voice}: wrote {path}", flush=True)
```

Building a sections file (Part 05 as the example):
```python
import json
L = open("script.txt").read().strip().split("\n")
base = "warm and friendly with a smile in the voice; confident and approachable; steady, clear, unhurried pace of about 133 words per minute"
step = "one step in a list of five lessons: organised, clear and encouraging, then a distinct beat of pause after it; "
segs = [{"text": L[0], "style": "organised and encouraging, setting up a list of five; " + base}]
segs += [{"text": L[i], "style": step + base} for i in range(1, 6)]
segs += [{"text": L[6], "style": "organised and encouraging; " + base},
         {"text": L[7], "style": "firm and slightly playful, with a knowing smile; give 'not' a firm stress; " + base},
         {"text": L[8], "style": "encouraging and supportive; " + base}]
json.dump(segs, open("script-sections.json", "w"), indent=1)
```

### `analyze_part.sh` and `analyze.py`: pace, words, pauses, stress

```zsh
#!/bin/zsh
# analyze_part.sh PARTDIR TARGETS take1 take2 ...   (TARGETS: comma-separated lowercase stress words, or "")
P=$1; T=$2; shift 2; cd /Users/cob/HyperFrames
for n in "$@"; do f=$P/$n.wav; echo "== $n"
 ffmpeg -hide_banner -loglevel error -y -i $f -ar 16000 -ac 1 $P/$n.16k.wav
 tm=$(whisper-cli -m ~/.cache/hyperframes/whisper/models/ggml-medium.en.bin -f $P/$n.16k.wav -nt -np 2>/dev/null | tr -s ' \n' ' ')
 tl=$(whisper-cli -m ~/.cache/hyperframes/whisper/models/ggml-large-v3.bin -f $P/$n.16k.wav -nt -np 2>/dev/null | tr -s ' \n' ' ')
 python3 -I -c "
import json,subprocess,sys
w=open('$P/script.txt').read().replace('—',' ').split(); d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$f']))
json.dump({'words':[{'text':x,'start':i*d/len(w),'end':(i+1)*d/len(w)} for i,x in enumerate(w)]},open('$P/$n.rough.json','w'))"
 ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-text-effect/scripts/align-words.py $f $P/$n.rough.json --out $P/$n.aligned.json >/dev/null 2>&1
 .venv-tts/bin/python -I $(dirname $0)/analyze.py $P/script.txt $f $P/$n.aligned.json "$T" "medium::$tm" "large-v3::$tl"
 echo "  peak $(ffmpeg -hide_banner -i $f -af volumedetect -f null - 2>&1 | grep -oE 'max_volume: [-0-9.]+' | awk '{print $2}') dB"
done
```

```python
"""analyze.py SCRIPT WAV ALIGNED TARGETS(comma) [TRANSCRIPTS...] -> pace, word diffs, line-end beats, stress."""
import sys, json, re, difflib, numpy as np, soundfile as sf
script, wav, aligned, targets, *trans = sys.argv[1:]
targets = [t for t in targets.split(",") if t]
def norm(t):
    t = t.lower().replace("’", "'").replace("90-day", "ninety day").replace("90 day", "ninety day")
    return re.sub(r"[^a-z0-9' ]", " ", t.replace("-", " ")).split()
lines = open(script).read().strip().split("\n"); ref = norm(" ".join(lines))
a, sr = sf.read(wav); W = json.load(open(aligned))["words"]
speech = W[-1]["end"] - W[0]["start"]
print(f"  length {len(a)/sr:.2f}s, speech {speech:.2f}s, {len(ref)*60/speech:.0f} wpm")
for name_txt in trans:
    name, txt = name_txt.split("::", 1); hyp = norm(txt)
    d = [f"{op}: «{' '.join(ref[max(0,i1-3):i2+3])}» heard «{' '.join(hyp[max(0,j1-3):j2+3])}»" for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None, ref, hyp).get_opcodes() if op != "equal"]
    print(f"  words [{name}]:", "matches script" if not d else "; ".join(d))
counts = [len(l.replace("—", " ").split()) for l in lines]; idx = np.cumsum(counts) - 1
print("  pause after each line:", "  ".join(f"L{k+1} {W[i+1]['start']-W[i]['end']:.2f}s" for k, i in enumerate(idx[:-1])))
def peak_db(seg):
    f = int(.05*sr); return 20*np.log10(max([np.sqrt(np.mean(seg[i:i+f]**2)) for i in range(0, max(1, len(seg)-f), int(.01*sr))] or [1e-9]) + 1e-9)
def peak_f0(seg):
    fr=int(.04*sr); out=[]
    for i in range(0, len(seg)-fr, int(.01*sr)):
        x=seg[i:i+fr]*np.hanning(fr)
        if np.sqrt(np.mean(x**2))<0.01: continue
        ac=np.correlate(x,x,"full")[fr-1:]; lo,hi=int(sr/400),int(sr/90); k=lo+np.argmax(ac[lo:hi])
        if ac[k]/ac[0]>0.45: out.append(sr/k)
    return max(out) if out else np.nan
start = 0
for k, c in enumerate(counts):
    LW = W[start:start+c]; start += c
    keys = [re.sub(r"[^a-z']", "", w["text"].lower()) for w in LW]
    hits = [t for t in targets if t in keys]
    if not hits: continue
    for w in LW: seg = a[int(w["start"]*sr):int(w["end"]*sr)]; w["db"], w["f"] = peak_db(seg), peak_f0(seg)
    md = np.median([w["db"] for w in LW]); mf = np.nanmedian([w["f"] for w in LW])
    print(f"  stress (line {k+1}, vs. line median):", "  ".join(f"{t} {LW[keys.index(t)]['db']-md:+.1f}dB/{(LW[keys.index(t)]['f']/mf-1)*100:+.0f}% pitch" for t in hits))
```

### `linecheck.py`: per-line word check (accept/reject)

```python
"""linecheck.py SCRIPT WAV16K ALIGNED -> transcribe each script line in isolation (large-v3) and diff."""
import sys, json, re, subprocess, difflib, os, tempfile
script, wav, aligned = sys.argv[1:4]
lines = open(script).read().strip().split("\n"); W = json.load(open(aligned))["words"]
norm = lambda t: re.sub(r"[^a-z0-9' ]", " ", t.lower().replace("’", "'").replace("90-day", "ninety day").replace("lesson 2", "lesson two").replace("-", " ")).split()
i = 0; bad = 0; tmp = tempfile.mkdtemp()
for k, l in enumerate(lines):
    n = len(l.replace("—", " ").split()); ws = W[i:i+n]; i += n
    a, b = max(0, ws[0]["start"] - 0.25), ws[-1]["end"] + 0.25; clip = f"{tmp}/l{k}.wav"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(a), "-to", str(b), "-i", wav, clip], check=True)
    for attempt in range(3):  # whisper-cli sometimes returns empty output under load: a tool error, not a missing line
        out = subprocess.run(["whisper-cli", "-m", os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-large-v3.bin"), "-f", clip, "-nt", "-np"], capture_output=True, text=True).stdout
        if out.strip(): break
    if not out.strip():
        bad += 1; print(f"  L{k+1}: TOOL ERROR (empty transcript after 3 tries; rerun, this is not a word difference)"); continue
    r, h = norm(l), norm(out)
    d = [f"«{' '.join(r[i1:i2])}»→«{' '.join(h[j1:j2])}»" for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, r, h).get_opcodes() if op != "equal"]
    d = [x for x in d if not re.fullmatch(r"«proptix»→«prop ?t[ie]x|proptics|propdix»", x.lower())]
    bad += bool(d); print(f"  L{k+1}: {'ok' if not d else 'DIFF ' + '; '.join(d)}")
print("  ALL LINES MATCH" if not bad else f"  {bad} line(s) differ")
```

### Falling-tone check (Part 11)

Pitch in four quarters across the last two words ("Strategy information."); the end should sit lower than the start.

```python
import sys, json, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1]); W = json.load(open(sys.argv[2]))["words"]
t = [w["text"] for w in W]; i = t.index("information."); seg = a[int(W[i-2]["start"]*sr):int(W[i]["end"]*sr)]
fr = int(.04*sr); f = []
for j in range(0, len(seg)-fr, int(.01*sr)):
    x = seg[j:j+fr]*np.hanning(fr)
    if np.sqrt(np.mean(x**2)) < 0.01: continue
    ac = np.correlate(x, x, "full")[fr-1:]; lo, hi = int(sr/300), int(sr/90); k = lo+np.argmax(ac[lo:hi])
    if ac[k]/ac[0] > 0.5: f.append(sr/k)
f = np.array(f); q = len(f)//4
print(f"pitch quarters: {np.median(f[:q]):.0f} → {np.median(f[q:2*q]):.0f} → {np.median(f[2*q:3*q]):.0f} → {np.median(f[3*q:]):.0f} Hz "
      f"(last vs. first quarter {(np.median(f[3*q:])/np.median(f[:q])-1)*100:+.0f}%)")
```

### Splicing a separately generated line (Part 12)

```python
import json, numpy as np, soundfile as sf
a, sr = sf.read("take6.wav", dtype="float64"); b, _ = sf.read("final/f4.wav", dtype="float64")
W = json.load(open("take6.aligned.json"))["words"]; V = json.load(open("final/f4.aligned.json"))["words"]
n6 = len(open("script.txt").read().strip().split("\n")[-1].split())
g_start = W[-n6]["start"]                       # where take6's last line begins
lead = 0.22
cut_a, cut_b = g_start - lead, V[0]["start"] - lead   # keep take6's gap, then f4's own 0.22 s lead-in
ia, ib = int(cut_a*sr), int(cut_b*sr)
b = b * 10**(-0.5/20)                           # level match
x = int(0.015*sr); t = np.linspace(0, np.pi/2, x); s = ia - x//2; u = ib - x//2
out = np.concatenate([a[:s], a[s:s+x]*np.cos(t) + b[u:u+x]*np.sin(t), b[u+x:]])   # 15 ms equal-power crossfade
sf.write("take6-finalfix-24k.wav", out, sr, subtype="PCM_16")
```
Then `ffmpeg -n -i take6-finalfix-24k.wav -ar 48000 -ac 1 -c:a pcm_s24le part12-wrapup-take6-finalfix-48k.wav`, and
re-run `analyze_part.sh` and `linecheck.py` on the result.

## 7. Later scripts in the same voice

### Orientation 0.2: The six STRIDE tabs (17 Nov 2026)

Source: `~/Downloads/Proptix_Orientation_Voiceover_Scripts_01-05 (1)/Proptix_0_2_the_six_stride_tabs.txt`
(274 words, 8 paragraphs, 24 sentences). No direction was given, so the target was 145 wpm (take D's pace).

One section per paragraph, each `<style>; ` + base:
- Paragraph 1: `clear and welcoming, orienting the listener; say STRIDE as the ordinary word 'stride', then spell out the letters S, T, R, I, D, E one at a time with a tiny pause between each letter`
- Paragraphs 2-7 (one per tab) start with `one tab in a list of six, explained clearly and practically: say the letter on its own, a short pause, then the tab name, then explain it; a distinct beat of pause after it`, plus: Target `the question 'where should I be looking?' sounds genuinely curious`; Investigation `a little firmer on 'test the numbers'`; Deal Zone `matter-of-fact and honest on the last sentence about functions still being developed`. Execute (paragraph 7): `light and reassuring, putting the listener at ease; a distinct beat of pause after it`.
- Paragraph 8: `the key idea: clear and confident on 'move from left to right', then warm and reassuring to close`

| Takes | Pace asked | Came out | Notes |
|---|---|---|---|
| 1-3 | about 130 wpm | 159, 158, 163 | all words present |
| 4-6 | about 115 wpm, never rushing | 159, 153, 156 | take 5 said "Proptix" like "Prop-tex" (3 models agreed); take 6 had "life" for "live" |

Asking slower barely moved a 2-minute read. **Kept: take 4**, "Proptix" heard correctly, every line present,
exported with `atempo=0.912`: 113.6 s, 145 wpm, peak -1.2 dBFS. The unslowed take is kept too (103.6 s, 159 wpm).
- `~/Desktop/Aussie-VO/proptix-0-2-six-stride-tabs-take4-145wpm-48k.wav`
- `~/Desktop/Aussie-VO/proptix-0-2-six-stride-tabs-take4-natural-159wpm-48k.wav`

"S, T, R, I, D, E" was read as separate letters in every take. Note: the brand-spelling filter in `linecheck.py` does
not match (the regex alternation needs brackets), so PropTex/Proptics still show as DIFF lines; judge them by
isolating the word and asking three models.

### Lesson 01 full narration, one continuous file (17 Nov 2026)

The whole Lesson 01 script as one block (1,115 words, with small punctuation changes from the 12 parts, plus the
sign-off "Great work. See you in Lesson Two.", sent as "Greate Work, See you in lesson 2"). Voiced as 14 chunks: the
12 paragraphs with the same section styles and pace phrases as the delivered parts above (part 08's last two
sentences are now one, so its last section combines "calm and positive" with the reassuring close), part 12 split
so its final sentence is voiced alone, and the sign-off
(`a warm, genuine sign-off with a big smile in the voice: proud of the listener on 'Great work', a short natural pause,
then friendly and upbeat on 'See you in Lesson Two', settling warmly at the end; relaxed, unhurried pace`).
3 takes per chunk (6 for chunk 4), each checked with `check_take.py` (forced alignment, every line transcribed alone
with large-v3 and joined, so line-boundary slips don't count; "Proptix" heard as tix/tics/ticks passes, tex/tech/dex/tax
fails, and doubtful ones go to three models). Sources, section files and scripts are kept in `proptix/vo-lesson01-full/`.

| # | Chunk | Take | Final | Edits |
|---|---|---|---|---|
| 01 | Welcome | 3 | 37.2 s, 162 wpm | none |
| 02 | Execution | 3 | 43.2 s, 146 wpm | none |
| 03 | Outcomes | 1 | 40.5 s, 135 wpm | none |
| 04 | Connected | 4 (asked 118 wpm) | 37.0 s, 145 wpm | none; takes 1-3 ran 161-167 |
| 05 | Lessons | 3 | 38.3 s, 139 wpm | none |
| 06 | Orbit | 1 | 35.5 s, 147 wpm | none ("next" not strongly stressed in any take) |
| 07 | Layers | 2 | 36.3 s, 142 wpm | `atempo=1.057` (best "competing") |
| 08 | Workspace | 3 | 36.6 s, 147 wpm | none |
| 09 | Rhythm | 3 | 39.0 s, 147 wpm | none |
| 10 | Support | 2 | 38.1 s, 141 wpm | route beats 1 and 3 lengthened to 1.0 s with silence |
| 11 | First action | 1 | 38.1 s, 135 wpm | `atempo=0.957`; falls 7% on "reliable information." (take 3 said "Propdex") |
| 12 | Wrap-up | 1 | 38.6 s, 149 wpm | "Remember:" pause 0.34 → 0.61 s, `atempo=0.939` (take 2 said "Prop-tex") |
| 13 | Final line | 1 | 7.0 s, 127 wpm | none; the only take that settles downward |
| 14 | Sign-off | 3 | 2.9 s | none |

Assembly (`assemble.py`): trim each chunk to 0.12 s before / 0.15 s after speech (-45 dBFS), match each chunk to the
median loudness (-18.8 LUFS), join with 1.1 s between paragraphs, 0.75 s before the final line and 1.2 s before the
sign-off, peak -1.0 dBFS. Result: `~/Desktop/Aussie-VO/lesson01-full-vo/proptix-lesson01-full-vo-48k.wav`, 8:02.2,
48 kHz 24-bit mono, -20.9 LUFS integrated; the 14 chunk files and `timings.json` (start of each chunk) sit beside it.
Every final chunk file was re-checked after editing: all words present.

### Lesson 02 "Confirm Your Strategy and Readiness", full narration (17 Nov 2026)

1,462 words, no direction given; target about 145 wpm, with chunks left untouched anywhere from 137 to 155 wpm (Lesson 01's
final file ranged 135-162). Voiced as 12 paragraphs, the closing "Remember: ..." lines alone, and the sign-off
"Great work. I'll see you in Lesson Three." (sent as "GREATE WORK, ILL SEE YOU IN LESSON 3"). "Lesson 2/3" and "90-day"
were written as words for speech. Base pace phrase `steady, clear, unhurried pace of about 122 words per minute`; each
paragraph got a default style plus sentence overrides (list items: "one ... in a list of N: say the label, a short
pause, then the question, genuinely curious; then a distinct beat of pause after it"; "not" sentences firm; reassuring
lines gentle; any section with STRIDE: "say STRIDE as the ordinary word 'stride', not spelled out"). Section files and
scripts are in `proptix/vo-lesson02-full/`.

The same prompt gave 125-173 wpm across paragraphs. The closing lines asked at ~110 wpm came out 155-161; asking ~90 wpm
"said slowly and thoughtfully" gave 130-135. Chunk 08 said "Prop-tex" in all of takes 1-3 at "the current Proptix
tools"; adding `pronounce the brand name Proptix clearly as 'PROP-tiks', rhyming with 'ticks'` to its sections fixed it
in take 4 (all three models). Worth adding that hint to every section with Proptix from the start.

| # | Chunk | Take | Final | Edit |
|---|---|---|---|---|
| 01 | Welcome | 2 | 49.0 s, 155 wpm | `atempo=0.896` (takes 1/3 said "Proptricks"/"Proptex") |
| 02 | Three checks | 2 | 52.0 s, 137 wpm | `atempo=1.06` |
| 03 | Five outcomes | 3 | 43.6 s, 155 wpm | `atempo=0.964` |
| 04 | Two groups | 2 | 48.9 s, 137 wpm | `atempo=1.03` |
| 05 | Five areas | 3 | 54.7 s, 136 wpm | none |
| 06 | Three Cs | 1 | 55.9 s, 146 wpm | none |
| 07 | Pressure test | 2 | 50.7 s, 144 wpm | none |
| 08 | Proptix review | 4 (pronunciation hint) | 52.7 s, 154 wpm | none |
| 09 | Gap types | 2 | 48.0 s, 155 wpm | `atempo=0.971` |
| 10 | Three statuses | 1 | 51.3 s, 146 wpm | none |
| 11 | Practical action | 3 | 54.6 s, 136 wpm | none |
| 12 | Wrap-up | 2 | 31.5 s, 145 wpm | none |
| 13 | Final lines | 4 (asked ~90 wpm) | 15.2 s, 127 wpm | `atempo=0.94`; 0.86 s after "Remember:", falls 15% on "responsibly" |
| 14 | Sign-off | 2 | 3.2 s | none |

Joined with 1.1 s between paragraphs, 0.8 s before the closing lines, 1.2 s before the sign-off; each chunk matched to
-19.4 LUFS. Result: `~/Desktop/Aussie-VO/lesson02-full-vo/proptix-lesson02-full-vo-48k.wav`, 10:25.1, -20.0 LUFS, peak
-1.0 dBFS, with the 14 chunk files and `timings.json`. Every final chunk was re-checked: all words present.
