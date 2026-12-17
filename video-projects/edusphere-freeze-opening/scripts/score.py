import numpy as np,soundfile as sf,json
from pathlib import Path
sr=48000
p=json.loads(Path('assets/phrases.json').read_text());d=np.ceil(json.loads(Path('assets/transcript.json').read_text())['audio_duration_secs']*30)/30;n=round(d*sr);t=np.arange(n)/sr
music=np.zeros((n,2));sfx=np.zeros((n,2));rng=np.random.default_rng(418)
def place(dst,a,start,gain=1,pan=0):
 s=round(start*sr);a=a[:len(dst)-s];dst[s:s+len(a),0]+=a*gain*np.sqrt((1-pan)/2);dst[s:s+len(a),1]+=a*gain*np.sqrt((1+pan)/2)
def tone(freq,dur):
 x=np.arange(round(dur*sr))/sr
 env=np.minimum(x/1.4,1)*np.minimum((dur-x)/2,1)
 return env*(np.sin(2*np.pi*freq*x)+.22*np.sin(2*np.pi*(freq*2+.3)*x)+.1*np.sin(2*np.pi*freq*3*x))
# Original restrained harmonic score: Dm9 / Bbmaj7 / Fmaj9 / Csus / resolved F6.
chords=[[50,57,60,64,69],[46,53,57,60,65],[41,53,57,60,67],[48,55,60,62,67],[41,53,57,62,69]]
shift=json.loads(Path('assets/tutor/insertion.json').read_text())['duration']
starts=[0,13,27,39+shift,53+shift]
for i,a in enumerate(starts):
 dur=(starts[i+1]-a if i<4 else d-a)+2;dur=min(d-a,dur)
 for k,m in enumerate(chords[i]):place(music,tone(440*2**((m-69)/12),dur),a,.013 if k==0 else .009,(k-2)*.27)
# restrained arpeggio enters after reveal, rhythm grows then releases
for a in np.arange(9,d-6,.75):
 idx=max(i for i,s in enumerate(starts) if s<=a);m=chords[idx][int(a/.75)%5]+24;x=np.arange(round(.95*sr))/sr
 note=np.sin(2*np.pi*440*2**((m-69)/12)*x)*np.exp(-x*6)*np.minimum(x/.012,1)
 place(music,note,a,.010 if a<27 else .015,np.sin(a)*.4)
for a in np.arange(16,d-8,1.5):
 x=np.arange(round(.35*sr))/sr;hit=np.sin(2*np.pi*(48*x+36*.05*(1-np.exp(-x/.05))))*np.exp(-x*15)
 place(music,hit,a,.019)
# meaningful, sparse interface sound cues
cues=[]
for i in [1,2,5,7,9,10,11,12,15,17,18]:
 a=p[i]['speechStart']-.08;x=np.arange(round(.65*sr))/sr
 if i in [1,2,15,17,18]:
  sig=np.sin(2*np.pi*(57*x+20*.05*(1-np.exp(-x/.05))))*np.exp(-x*8)*np.minimum(x/.015,1)
  sig+=.15*np.sin(2*np.pi*880*x)*np.exp(-x*12);gain=.07
 else:
  sig=np.sin(2*np.pi*1050*x)*np.exp(-x*60)*np.minimum(x/.002,1);gain=.023
 place(sfx,sig,a,gain);cues.append({'time':a,'kind':'soft impact' if i in [1,2,15,17,18] else 'interface confirmation','phrase':p[i]['text']})
# voice normalization and measured envelope ducking
voice,rate=sf.read('assets/narration-48k.wav');voice=np.pad(voice,(0,n-len(voice)))
voice*=.72/max(abs(voice));blocks=np.pad(abs(voice),(0,(-len(voice))%480)).reshape(-1,480).mean(axis=1);env=np.interp(t,np.arange(len(blocks))*.01,np.convolve(blocks,np.ones(15)/15,mode='same'));duck=1-.65*np.clip(env/.025,0,1)
# intentional quiet before the two major one statements
for i in [1,17]:
 center=p[i]['speechStart'];dip=1-.7*np.exp(-((t-center)/.28)**2);duck*=dip
fade=np.minimum(t/2.2,1)*np.minimum((d-t)/2.1,1);music*=duck[:,None]*fade[:,None];sfx*=np.minimum((d-t)/1,1)[:,None]
mix=voice[:,None]+music+sfx
sf.write('assets/music-original.wav',music,sr,subtype='PCM_24');sf.write('assets/sound-design.wav',sfx,sr,subtype='PCM_24');sf.write('assets/mix-premaster.wav',mix,sr,subtype='PCM_24');Path('assets/sound-cues.json').write_text(json.dumps(cues,indent=2))
print('peak',np.max(abs(mix)),'voice/music RMS ratio',20*np.log10(np.sqrt(np.mean(voice**2))/np.sqrt(np.mean(music**2))))
