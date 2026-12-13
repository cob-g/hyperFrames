from pathlib import Path
import sys,json
import numpy as np
sys.path.insert(0,str(Path('../../scripts/tts').resolve()))
from generate_voiceover import KPipeline,write_original,write_48k
p=KPipeline(lang_code='a',repo_id='hexgrad/Kokoro-82M')
lines=Path('assets/narration-script.txt').read_text().strip().splitlines()
chunks=[np.zeros(7200,dtype=np.float32)];offset=.3; words=[];phrases=[]
for i,line in enumerate(lines):
 start=offset
 # Brand pronunciation is explicitly separated, without changing displayed copy.
 spoken=line.replace('EduSphere','Edu Sphere')
 local=[]
 for r in p(spoken,voice='af_bella',speed=1.03):
  a=r.audio.detach().cpu().numpy().astype(np.float32)
  for t in r.tokens or []:
   if t.start_ts is not None and t.end_ts is not None:
    local.append({'text':t.text,'start':round(offset+t.start_ts,4),'end':round(offset+t.end_ts,4)})
  chunks.append(a);offset+=len(a)/24000
 words.extend(local)
 phrases.append({'id':i,'text':line,'start':round(start,4),'end':round(offset,4),'speechStart':local[0]['start'],'speechEnd':local[-1]['end']})
 gap={0:.55,1:.25,12:.45,14:.4,16:.4,17:.3,19:2}.get(i,.14)
 chunks.append(np.zeros(round(gap*24000),dtype=np.float32));offset+=gap
 print(i,round(start,2),round(offset,2),line,flush=True)
a=np.concatenate(chunks);write_original(Path('assets/narration-original-24k.wav'),a);write_48k(Path('assets/narration-original-24k.wav'),Path('assets/narration-48k.wav'))
Path('assets/transcript.json').write_text(json.dumps({'text':' '.join(lines),'audio_duration_secs':len(a)/24000,'timingSource':'Kokoro model duration alignment on synthesized waveform, including assembly offsets','words':words},indent=2))
Path('assets/phrases.json').write_text(json.dumps(phrases,indent=2))
