from pathlib import Path
from html.parser import HTMLParser
import re,base64,json,sys
import numpy as np,soundfile as sf
src=Path('assets/tutor/source-keynote.html').read_text()
Path('assets/tutor').mkdir(exist_ok=True)
Path('assets/tutor/source-keynote.html').write_text(src)
class Extract(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='img' and a.get('alt')=='EduSphere AI tutor avatar':
   Path('assets/tutor/avatar.jpg').write_bytes(base64.b64decode(a['src'].split(',')[1]))
Extract().feed(src)
# Preserve the approved audio and all original phrase IDs for existing scene logic.
P=json.loads(Path('assets/phrases-approved.json').read_text());T=json.loads(Path('assets/transcript-approved.json').read_text())
Path('assets/phrases-approved.json').write_text(json.dumps(P,indent=2))
Path('assets/transcript-approved.json').write_text(json.dumps(T,indent=2))
sys.path.insert(0,str(Path('../../scripts/tts').resolve()))
from generate_voiceover import KPipeline,write_original,write_48k
pipeline=KPipeline(lang_code='a',repo_id='hexgrad/Kokoro-82M')
lines=[
 ('narrator','Meet the Adaptive AI Tutor.','af_bella'),
 ('student','What is the hypotenuse?','am_adam'),
 ('tutor',"The longest side, opposite the right angle. Let's try it together.",'af_bella'),
 ('narrator',"Natural voice conversation. Adaptive hints and explanations, grounded in the teacher's materials.",'af_bella'),
 ('narrator','In English, Filipino, or Taglish.','af_bella')]
start=P[8]['start'];offset=start;chunks=[];new=[];words=[]
for i,(role,line,voice) in enumerate(lines):
 s=offset;local=[]
 for r in pipeline(line,voice=voice,speed=1.03):
  a=r.audio.detach().cpu().numpy().astype(np.float32)
  for tok in r.tokens or []:
   if tok.start_ts is not None and tok.end_ts is not None:
    local.append(dict(text=tok.text,start=round(offset+tok.start_ts,4),end=round(offset+tok.end_ts,4)))
  chunks.append(a);offset+=len(a)/24000
 new.append(dict(id='tutor-'+str(i),role=role,voice=voice,text=line,start=s,end=offset,speechStart=local[0]['start'],speechEnd=local[-1]['end']))
 words+=local
 gap=[.3,.35,.35,.2,.4][i];chunks.append(np.zeros(round(gap*24000),np.float32));offset+=gap
 print(role,line,round(s,3),round(offset,3),flush=True)
insert=np.concatenate(chunks);delta=len(insert)/24000
original,sr=sf.read('../edusphere-cinematic-reveal/assets/narration-original-24k.wav',dtype='float32');cut=round(start*sr)
full=np.concatenate([original[:cut],insert,original[cut:]])
write_original(Path('assets/narration-original-24k.wav'),full);write_48k(Path('assets/narration-original-24k.wav'),Path('assets/narration-48k.wav'))
for p in P[8:]:
 for k in ['start','end','speechStart','speechEnd']:p[k]=round(p[k]+delta,4)
for w in T['words']:
 if w['start']>=start:
  for k in ['start','end']:w[k]=round(w[k]+delta,4)
 for k in ['sourceStart','sourceEnd']:w.pop(k,None)
T['words']=sorted(T['words']+words,key=lambda w:w['start']);T['audio_duration_secs']=len(full)/24000
T['text']=' '.join(p['text'] for p in P[:8]+new+P[8:])
Path('assets/narration-script.txt').write_text('\n'.join(p['text'] for p in P[:8]+new+P[8:]))
Path('assets/phrases.json').write_text(json.dumps(P,indent=2))
Path('assets/tutor/phrases.json').write_text(json.dumps(new,indent=2))
Path('assets/tutor/insertion.json').write_text(json.dumps(dict(start=start,duration=delta,end=offset),indent=2))
Path('assets/transcript.json').write_text(json.dumps(T,indent=2))
print('INSERTED',delta,'TOTAL',len(full)/24000)
