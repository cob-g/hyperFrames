from pathlib import Path
import numpy as np,soundfile as sf,json
source=Path('../edusphere-adaptive-tutor/assets/final-mix.wav')
a,sr=sf.read(source);fx=np.zeros_like(a);rng=np.random.default_rng(731)
for start,dur,gain,pan in [(2.94,.42,.014,-.2),(3.56,.75,.012,.2)]:
 t=np.arange(round(dur*sr))/sr
 noise=rng.normal(size=len(t));freq=np.fft.rfftfreq(len(t),1/sr);mask=(freq/300)**2/(1+(freq/300)**2)/(1+(freq/3600)**4);wave=np.fft.irfft(np.fft.rfft(noise)*mask,n=len(t))
 wave=wave/max(abs(wave))*np.sin(np.pi*t/dur)**2
 i=round(start*sr);fx[i:i+len(t),0]+=wave*gain*np.sqrt((1-pan)/2);fx[i:i+len(t),1]+=wave*gain*np.sqrt((1+pan)/2)
sf.write('assets/opening/transition-sfx.wav',fx[:round(6.625*sr)],sr,subtype='PCM_24')
sf.write('assets/final-mix.wav',a+fx,sr,subtype='PCM_24')
b,_=sf.read('assets/final-mix.wav');diff=float(abs(a[round(6.625*sr):]-b[round(6.625*sr):]).max())
Path('assets/opening/audio-preservation.json').write_text(json.dumps({'added':'Two original filtered-noise air sweeps, 2.94 and 3.56 seconds','sampleRate':sr,'seed':731,'afterOpeningMaximumDifference':diff,'peakDbFS':float(20*np.log10(abs(b).max()))},indent=2))
print('Unchanged after opening:',diff,'peak',20*np.log10(abs(b).max()))
