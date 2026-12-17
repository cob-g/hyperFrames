from pathlib import Path
import json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

P=Path(__file__).resolve().parents[1]
SR=48000
plan=json.loads((P/'plan/edit.json').read_text())
old=json.loads((P.parent/'november-one-story/plan/edit.json').read_text())
N=round(plan['duration']*SR)
T=np.arange(N)/SR

def read(f):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ac','2','-ar',str(SR),'-f','f32le','-']),dtype='<f4').reshape(-1,2).copy()

def save(f,x):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le',str(f)],input=x.astype('<f4').tobytes(),check=True)

def mapped(t):
    f=t*24
    segs=[s for s in plan['segments'] if s['section']=='story']
    for s in segs:
        if f<=s['sourceFrame']+s['frames']:
            return (s['atFrame']+max(0,f-s['sourceFrame']))/24
    return 90

natural_source=read(P/'assets/audio/natural.wav')
natural=np.zeros((N,2))
for s in plan['segments']:
    a=round(s['sourceFrame']/24*SR);n=round(s['frames']/24*SR);at=round(s['atFrame']/24*SR)
    x=natural_source[a:a+n].copy()
    # Tiny fades suppress sample discontinuities without changing spoken timing.
    edge=round(.008*SR)
    if at:x[:edge]*=np.linspace(0,1,edge)[:,None]
    x[-edge:]*=np.linspace(1,0,edge)[:,None]
    natural[at:at+len(x)]=x
save(P/'assets/audio/natural-retimed.wav',natural)

chorus=plan['chorus'];start=2.75;beat=.6975
source=55.981-(chorus-start)
# Eleven complete chorus bars leave room for three echoes and the final fade.
end=chorus+11*4*beat
song=read(P/'assets/audio/paper-planes.wav')
music=np.zeros((N,2));length=round((end-start)*SR)
music[round(start*SR):round(start*SR)+length]=song[round(source*SR):round(source*SR)+length]
source_end=source+end-start
for k in range(3):
    at=end+k*beat;n=min(round(beat*SR),N-round(at*SR))
    tap=song[round((source_end-beat)*SR):round((source_end-beat)*SR)+n].copy()
    tap=sosfilt(butter(2,5000/(1.6**k),fs=SR,output='sos'),tap,axis=0)*(.48**(k+1))
    edge=min(480,len(tap)//2)
    tap[:edge]*=np.linspace(0,1,edge)[:,None];tap[-edge:]*=np.linspace(1,0,edge)[:,None]
    tap[:,k%2]*=.7
    a=round(at*SR);music[a:a+len(tap)]+=tap

points=[(0,0),(2.75,0),(3.45,.04),(3.7,.035),(3.75,.012),(5.5,.012),(5.75,.15),(7.25,.13),(7.5,.04),(11.25,.04)]
points.extend((mapped(t),v) for t,v in old['musicEnvelope'] if t>5.25 and t<old['music']['dryStop'])
points.extend([(end,.48),(90,.48)])
points=sorted(dict(points).items())
music*=np.interp(T,[t for t,v in points],[v for t,v in points])[:,None]
op=[(0,0),(2.75,0),(5.75,.3),(7.5,.08),(mapped(15),.35),(mapped(35),.65),(mapped(39.833333),.15),(chorus-1.5,.15),(chorus,1),(90,1)]
low=sosfilt(butter(2,2800,fs=SR,output='sos'),music,axis=0)
opened=np.interp(T,[t for t,v in op],[v for t,v in op])[:,None]
music=low*(1-opened)+music*opened
music[-4800:]*=np.linspace(1,0,4800)[:,None]
save(P/'assets/audio/music-bed.wav',music)
save(P/'assets/audio/base-mix.wav',natural+music)
data={'source':'assets/audio/paper-planes.wav','start':start,'sourceIn':source,'chorus':chorus,'dryStop':end,'chorusBars':11,'echoTaps':3,'echoDelay':beat,'musicEnvelope':points,'filterEnvelope':op,'speechSpeed':1,'continuousSong':True}
(P/'plan/music-map.json').write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps({'duration':N/SR,'hook':7.5,'sourceIn':source,'chorus':chorus,'dryStop':end,'continuousMusic':True}))
