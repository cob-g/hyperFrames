"""Compare what is heard in a render (or voice) with the narration script.

Usage:
  npx hyperframes transcribe <render.mp4 or voice.wav> --dir <tmpdir> --model small.en --json
  python3 -I px5-check-script.py <tmpdir>/transcript.json script/c01.txt script/c02.txt ...

Prints the match ratio and every place where the words differ (repeated, missing or extra words). After any
voice rebuild or splice, the final render should read 1.000 or show only known ASR mishearings (this Australian
HeyGen voice's "We'll" is often heard as "You'll").
"""
import difflib, json, re, sys

NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7',
       'eight': '8', 'nine': '9', 'ten': '10', 'eleven': '11', 'twelve': '12', 'twenty': '20', 'thirty': '30',
       'forty': '40', 'fifty': '50', 'sixty': '60', 'seventy': '70', 'eighty': '80', 'ninety': '90', 'hundred': '100'}
def words(text):
    out = []
    for t in re.split(r'[\s\-–—/]+', text.lower().replace('’', "'")):
        t = re.sub(r"[^a-z0-9']", '', t).strip("'")
        if t: out.append(NUM.get(t, t))
    return out

if len(sys.argv) < 3: sys.exit(__doc__)
tr = json.load(open(sys.argv[1])); tr = tr['words'] if isinstance(tr, dict) else tr
heard = words(' '.join(str(w.get('text', w.get('word', ''))) for w in tr))
script = words(' '.join(open(f).read() for f in sys.argv[2:]))
sm = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
print(f'script words {len(script)}, heard words {len(heard)}, ratio {sm.ratio():.3f}')
for op, a1, a2, b1, b2 in sm.get_opcodes():
    if op != 'equal':
        ctx = ' '.join(script[max(0, a1 - 4):a1])
        print(f'  {op:8} after "...{ctx}" | script: {" ".join(script[a1:a2]) or "-"} | heard: {" ".join(heard[b1:b2]) or "-"}')
