import subprocess,numpy as np,sys
mix=sys.argv[1] if len(sys.argv)>1 else 'assets/audio/family-mix-refined-v4.wav'
def get(p,start,dur):
 b=subprocess.check_output(['ffmpeg','-v','error','-ss',str(start),'-t',str(dur),'-i',p,'-map','0:a:0','-ac','1','-ar','16000','-f','f32le','-']);return np.frombuffer(b,dtype='<f4').astype(np.float64)
def corr(a,b,maxlag=800):
 n=min(len(a),len(b));a=a[:n];b=b[:n];a-=a.mean();b-=b.mean();size=1<<(2*n-1).bit_length();c=np.fft.irfft(np.fft.rfft(b,size)*np.conj(np.fft.rfft(a,size)),size);ixs=np.r_[np.arange(maxlag+1),np.arange(size-maxlag,size)];ix=ixs[np.argmax(c[ixs])];lag=ix if ix<=maxlag else ix-size;return lag/16,float(c[ix]/np.sqrt(np.sum(a*a)*np.sum(b*b)))
checks=[('reference intro','assets/audio/reference-intro.wav',.4,.4,9.5),('candid sound','assets/footage/1779.mp4',14.9,12,3),('officer source','assets/footage/1780.mp4',11.5,21.066667,5),('officer dialogue stem','assets/audio/officer-refined-v4.wav',21.1,21.1,5),('song after officer','assets/audio/hook-loop-v3.wav',1,29,2)]
for name,src,a,b,d in checks:
 lag,c=corr(get(src,a,d),get(mix,b,d));print(name,'lag_ms=',round(lag,2),'correlation=',round(c,3))
