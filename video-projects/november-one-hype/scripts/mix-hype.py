from pathlib import Path
import json, subprocess
import numpy as np
from scipy.signal import resample_poly
P=Path(__file__).resolve().parents[1];SR=48000
def read(f):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ac','2','-ar',str(SR),'-f','f32le','-']),dtype='<f4').reshape(-1,2).copy()
def save(f,x):
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',str(f)],input=x.astype('<f4').tobytes(),check=True)
base=read(P/'assets/audio/base-mix.wav');N=90*SR;base=base[:N];sfx=np.zeros_like(base);cache={};cues=json.loads((P/'assets/audio/cues.json').read_text())
for c in cues:
 f=P/'assets/sfx'/f"{c['name']}.mp3"
 if c['name'] not in cache:cache[c['name']]=read(f)
 x=cache[c['name']].copy();peak=np.max(np.abs(x));onset=np.flatnonzero(np.max(np.abs(x),axis=1)>peak*.12)[0]
 # Trim silence to align each sound's attack with its visual contact.
 x=x[max(0,onset-120):]
 if c['rate']!=1:x=resample_poly(x,100,round(c['rate']*100),axis=0)
 x=x[:int((.65 if c['name']=='impact-bass-1' else .48)*SR)]
 x*=c['gain']/max(1e-8,np.max(np.abs(x)))
 fade=min(len(x)//2,round(.07*SR));x[-fade:]*=np.linspace(1,0,fade)[:,None]
 x[:120]*=np.linspace(0,1,120)[:,None]
 x[:,0]*=1-max(0,c['pan'])*.65;x[:,1]*=1-max(0,-c['pan'])*.65
 a=round(c['at']*SR);b=min(N,a+len(x));sfx[a:b]+=x[:b-a]
 c.update(file=str(f.relative_to(P)),trimmedLeadSeconds=max(0,onset-120)/SR,actualDuration=len(x)/SR,peakTargetDbFS=round(20*np.log10(c['gain']),2))
save(P/'assets/audio/sfx-stem.wav',sfx);save(P/'assets/audio/hype-premix.wav',base+sfx)
first=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(P/'assets/audio/hype-premix.wav'),'-af','loudnorm=I=-14:TP=-3.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
j=json.JSONDecoder().raw_decode(first[first.rfind('{'):])[0];flt='loudnorm=I=-14:TP=-3.5:LRA=11:linear=true:print_format=json:'+':'.join(f'{a}={j[b]}' for a,b in [('measured_I','input_i'),('measured_TP','input_tp'),('measured_LRA','input_lra'),('measured_thresh','input_thresh'),('offset','target_offset')])
r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-y','-i',str(P/'assets/audio/hype-premix.wav'),'-af',flt,'-ar',str(SR),'-c:a','pcm_s24le',str(P/'assets/audio/hype-master.wav')],capture_output=True,text=True,check=True)
(P/'review/mastering.log').write_text(first+'\n'+r.stderr)
(P/'assets/audio/cues.json').write_text(json.dumps(cues,indent=2)+'\n')
print(json.dumps({'duration':len(base)/SR,'cues':len(cues),'input':j,'voiceAndMusicTimingUnchanged':True},indent=2))
