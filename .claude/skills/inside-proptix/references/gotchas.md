# Gotchas (each one happened)

- **Empty navy at a scene join.** v1 cut from the title to 0.3 s of empty navy at 45.0 s because Scene 02 drew its
  thread from 45.10. Fix: the outgoing scene clears its text and settles the line to the exact path the next
  scene starts with; the incoming scene starts with that line already drawn. Always check -0.3/-0.05/0/+0.05/+0.3 s
  around each scene start (`ip-qa.mjs` joins.png).
- **Brand name in TTS.** Gemini said "PropTech"/"PropTik"; phonetic spellings ("Prop-ticks") did not help. A
  stronger style hint and several takes did (l5f, l5i). Check every take with two whisper models; also listen for
  dropped words (l2b dropped "a") and mishearings (l1a "cabs").
- **Sage is not the host.** The host is a different blonde avatar. Sage is the in-app AI (brunette in the
  dashboard concept); the old tutorial "Sage" avatar was blonde, which confuses people. Flag, never merge them.
- **Real data on screen.** Existing recordings show "ChatGPT started debugging this browser", "Audrey Rey", real
  addresses (e.g. Buderim) and "n/a". The Circle shows real members, faces, Enterprise Circle badges and a
  "$150,000 private loan" post. Use cursor-free plates, a demo account, consent or blur.
- **Missing API keys.** `KIE_API_KEY` and `OPENAI_API_KEY` were empty in `.env`; the Codex image tool needs no key.
  When a worker reports a missing key, tell every image worker to hold, ask the owner, then send the decision to
  each dispatch.
- **Caption density warnings.** Lint warns `timeline_track_too_dense` on caption tracks 20/21 and a size advisory
  on big scenes. They are advisory; errors are not.
- **Codex fast mode is global.** `service_tier = "priority"` affects every Codex session on the machine. Back it
  up, tell the owner, offer to restore it when the run ends.
- **Same-track audio.** All voice lines share track 10, so they must not overlap; `ip-timing.py` warns.
- **Do not reuse the storyboard's teal**, Roboto, generic blue, glow orbs, lens flares, exclamation marks.
