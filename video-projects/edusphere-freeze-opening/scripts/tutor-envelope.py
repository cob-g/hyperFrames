import soundfile as sf,numpy as np,json
from pathlib import Path
p=json.loads(Path('assets/tutor/phrases.json').read_text())[2]
a,sr=sf.read('assets/narration-48k.wav');rows=[]
for t in np.arange(p['speechStart'],p['speechEnd']+.1,.08):
 x=a[int(t*sr):int((t+.08)*sr)]
 rows.append(dict(time=round(t,4),level=float(min(1,np.sqrt(np.mean(x*x))*9))))
Path('assets/tutor/voice-envelope.json').write_text(json.dumps(rows))
