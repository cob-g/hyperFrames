"""Temp scratch voice with Gemini TTS (Australian voices, e.g. en-au-tutor-3). The final film uses the client's
Australian Mockingbird voice; this is only for drafts.

  python3 ip-tts.py OUTDIR INPUT.txt VOICE[:label] [VOICE[:label] ...]
  e.g. python3 ip-tts.py work/vo work/vo/l1.txt en-au-tutor-3:l1a en-au-tutor-3:l1b   # two takes to choose from

INPUT may be .json [{"text", "style"}] segments. TTS_STYLE / TTS_MODEL env override the style and model.
GEMINI_API_KEY comes from the environment or the kit's .env (never printed).
"""
import base64, json, os, sys, time, urllib.request, urllib.error
from pathlib import Path
key = os.environ.get("GEMINI_API_KEY", "")
if not key:
    env = Path(__file__).resolve().parents[4] / ".env"
    for ln in env.read_text().splitlines() if env.exists() else []:
        if ln.startswith("GEMINI_API_KEY="):
            key = ln.split("=", 1)[1].strip().strip('"').strip("'")
if not key:
    sys.exit("GEMINI_API_KEY is not set (environment or .env)")
if len(sys.argv) < 4:
    sys.exit(__doc__)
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
