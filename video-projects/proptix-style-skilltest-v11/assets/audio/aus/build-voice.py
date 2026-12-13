import json, wave, numpy as np, sys
SP=sys.argv[1]
W=json.load(open(f'{SP}/aus/aligned.json')); W=W['words'] if isinstance(W,dict) else W
w=wave.open(f'{SP}/aus-raw.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).copy(); w.close()
# Keep word times in spoken order: the aligner can place a digit token ("90") after its neighbours.
# A misplaced word gets the span between its neighbours, so the audio is never replayed or reordered.
fixed=[]
for i,wd in enumerate(W):
    p=W[i-1] if i else None; n=W[i+1] if i+1<len(W) else None
    bad=(p and wd['start']<p['end']-0.01) or (n and wd['start']>n['start'])
    if bad and p and n and n['start']>p['end']:
        wd['start'],wd['end']=p['end'],n['start']; wd.pop('nucleus',None); fixed.append(wd['text'])
print('reordered words fixed:', fixed)
for i in range(1,len(W)): assert W[i]['start']>=W[i-1]['end']-0.011, (W[i-1]['text'],W[i]['text'])
for i,wd in enumerate(W):
    if wd.get('start') is None or wd.get('end') is None: print('unaligned', i, wd)
# v4 quick-check offsets relative to the gap after "specialist."
v4=json.load(open('/Users/cob/HyperFrames/video-projects/proptix-style-skilltest-v6/assets/transcript-v4.json'))['words']
ks=[i for i,wd in enumerate(v4) if wd['text'].startswith('specialist')][0]
g4=v4[ks]['end']; L4=v4[ks+1]['start']-g4
qc_rel=[(66.1-g4)/L4,(66.56-g4)/L4,(67.23-g4)/L4]
print('v4 quick-check gap %.2f s, card/cursor/tick at %.2f/%.2f/%.2f of it'%(L4,*qc_rel))
iqs=[i for i,wd in enumerate(W) if wd['text'].startswith('specialist')][0]
istr=[i for i,wd in enumerate(W) if wd['text'].startswith('strategy')][0]
pieces=[]; newW=[]; t_out=0.0
def add_audio(a,b):
    global t_out
    seg=x[int(round(a*sr)):int(round(b*sr))]; pieces.append(seg); t_out+=len(seg)/sr
def add_sil(d):
    global t_out
    n=int(round(d*sr)); pieces.append(np.zeros(n,np.int16)); t_out+=n/sr
add_sil(0.6)
report=[]
for i,wd in enumerate(W):
    s,e=wd['start'],wd['end']
    off=t_out-s
    newW.append({'text':wd['text'],'start':round(s+off,3),'end':round(e+off,3),**({'nucleus':round(wd['nucleus']+off,3)} if 'nucleus' in wd else {})})
    if i==len(W)-1: add_audio(s,e+0.6); break
    nxt=W[i+1]['start']; g=max(0.0,nxt-e)
    if i==istr: L=max(g, 5.25-(t_out+(e-s)))     # "We'll look at" lands just after the 5 s still
    elif i==iqs: L=2.2                             # quick check: room to read the question
    elif g>=2.5: L=1.4                             # scene gap = chapter break
    else: L=g                                      # natural pause inside a part
    if L!=g: report.append((wd['text'],round(s,2),round(g,2),round(L,2)))
    keep=min(g,L)
    add_audio(s,e+keep/2); add_sil(L-keep); add_audio(nxt-keep/2,nxt)
    # note: add_audio(s, e+keep/2) includes the word itself
    t_out_check=None
y=np.concatenate(pieces)
o=wave.open('assets/audio/voice-aus.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump({'words':newW},open('assets/transcript-aus.json','w'),indent=1)
print('gaps changed:'); [print('  after %-12s at %6.2f: %.2f -> %.2f s'%r) for r in report]
print('voice %.2f s (raw speech span %.2f s)'%(len(y)/sr, W[-1]['end']-W[0]['start']))
g=newW[iqs]['end']; Lq=newW[iqs+1]['start']-g
qc=[round(g+r*Lq,2) for r in qc_rel]; print('quick check times', qc)
print('first word %.2f, "strategy." ends %.2f, next word %.2f'%(newW[0]['start'],newW[istr]['end'],newW[istr+1]['start']))
json.dump(qc,open(f'{SP}/qc.json','w'))
