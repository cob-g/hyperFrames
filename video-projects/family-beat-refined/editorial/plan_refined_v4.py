from pathlib import Path
import json
T=lambda f:round(f/30,6)
# User's preferred Beat Edit structure, extended only enough to let the officer
# speak and immediately launch a compact, high-energy run of distinct moments.
rows=[
 ('intro-wide',0,96,'video','assets/intro-wide-v4.mp4',0,'first','Wide moving view of the event',('1779',12.55,14.15)),
 ('intro-moving',96,346,'video','assets/intro-moving-v4.mp4',0,'dissolve','Moving toward the family game',('1778',.5,5.9)),
 ('candid-happy',346,497,'video','assets/footage/1779.mp4',14.4,'dissolve','Real happy moment from the preferred edit',None),
 ('selfie-photo',496,536,'photo','assets/prepared/selfie.jpg',None,'tile','Family selfie on the song',None),
 ('first-game',560,624,'video','assets/footage/1780.mp4',39.3,'wipe','Distinct game moment',None),
 ('laughing-reaction',624,624,'video','assets/footage/1780.mp4',33.5,'push','Closer family reaction',None),
]
# Explicit starts and ends below retain the liked edit's first act; numeric
# lands after the officer are measured musical onsets in the new final mix.
shots=[
 {'id':'intro-wide','start':0,'land':0,'end':3.2,'kind':'video','source':'assets/intro-wide-v4.mp4','mediaStart':0,'transition':'first','original':{'source':'1779','start':12.55,'end':14.15}},
 {'id':'intro-moving','start':2.9,'land':3.2,'end':11.533333,'kind':'video','source':'assets/intro-moving-v4.mp4','mediaStart':0,'transition':'dissolve','original':{'source':'1778','start':.5,'end':5.9}},
 {'id':'candid-happy','start':11.5,'land':11.8,'end':T(497),'kind':'video','source':'assets/footage/1779.mp4','mediaStart':14.4,'transition':'dissolve'},
 {'id':'selfie-photo','start':T(496),'land':T(496),'end':T(536),'kind':'photo','source':'assets/prepared/selfie.jpg','transition':'tile'},
 {'id':'first-game','start':T(526),'land':T(536),'end':T(560),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':39.3,'transition':'wipe'},
 {'id':'laughing-reaction','start':T(550),'land':T(560),'end':T(624),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':33.5,'transition':'push'},
 {'id':'officer-speech','start':T(614),'land':T(624),'end':T(840),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':10.9,'transition':'dissolve'},
 {'id':'drop-game','start':T(840),'land':T(840),'end':T(880),'kind':'video','source':'assets/footage/upright-1778-keyed.mp4','mediaStart':6.5,'transition':'drop'},
 {'id':'drop-laugh','start':T(873),'land':T(880),'end':T(904),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':27.0,'transition':'wipe'},
 {'id':'drop-family','start':T(897),'land':T(904),'end':T(944),'kind':'video','source':'assets/footage/1779.mp4','mediaStart':41.0,'transition':'split'},
 {'id':'drop-game-close','start':T(937),'land':T(944),'end':T(968),'kind':'video','source':'assets/footage/upright-1778-keyed.mp4','mediaStart':9.0,'transition':'diagonal'},
 {'id':'drop-smiles','start':T(961),'land':T(968),'end':T(1007),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':55.0,'transition':'wipe'},
 {'id':'drop-table','start':T(1000),'land':T(1007),'end':T(1023),'kind':'video','source':'assets/footage/1779.mp4','mediaStart':47.5,'transition':'iris'},
 {'id':'drop-family-faces','start':T(1016),'land':T(1023),'end':T(1071),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':62.0,'transition':'split'},
 {'id':'drop-hands','start':T(1064),'land':T(1071),'end':T(1095),'kind':'video','source':'assets/footage/upright-1778-keyed.mp4','mediaStart':14.0,'transition':'wipe'},
 {'id':'drop-reach','start':T(1088),'land':T(1095),'end':T(1135),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':44.0,'transition':'diagonal'},
 {'id':'drop-reaction','start':T(1128),'land':T(1135),'end':T(1159),'kind':'video','source':'assets/footage/1779.mp4','mediaStart':31.0,'transition':'push'},
 {'id':'drop-child','start':T(1152),'land':T(1159),'end':T(1199),'kind':'video','source':'assets/footage/1780.mp4','mediaStart':50.0,'transition':'iris'},
 {'id':'group-close','start':T(1192),'land':T(1199),'end':42.0,'kind':'photo','source':'assets/prepared/group-close.jpg','transition':'dissolve'},
]
# Deduplicate by original raw recording and exact source intervals.
intervals=[]
for s in shots:
 if s['kind']!='video':continue
 if s.get('original'): o=s['original'];src=o['source'];a=o['start'];b=o['end']
 else:
  src=Path(s['source']).stem.replace('upright-1778-keyed','1778');a=s['mediaStart'];b=a+s['end']-s['start']
 s['originalRange']={'source':src,'start':round(a,6),'end':round(b,6)};intervals.append((s['id'],src,a,b))
for i,(ida,sa,a,b) in enumerate(intervals):
 for idb,sb,c,d in intervals[i+1:]:
  if sa==sb and max(a,c)<min(b,d)-.001:raise RuntimeError(f'duplicate interval: {ida} and {idb}')
lands=[s for s in shots if s['id'] not in ('intro-wide','intro-moving','candid-happy','officer-speech')]
states=[{'id':s['id'],'at':s['land'],'on':'hit'} for s in lands]
states.append({'id':'short-freeze','at':T(1048),'on':'tick'})
plan={'version':'beat-refined-v4','fps':30,'duration':42,'canvas':[1280,720],
 'story':'Preferred Beat Edit, with a moving establishing view and natural candid audio; music stops for the officer, then restarts immediately at 28 seconds for a short run of beat-synced, unique shots and a single closing group photo.',
 'source_limit':'All three source videos start at the gathering; no true approach or exterior arrival shot is present.',
 'officer':{'source':'assets/footage/1780.mp4','sourceStart':10.9,'sourceEnd':18.433333,'start':T(614),'end':28.0,'speechEndEstimate':18.28,'musicRestart':28.0},
 'shots':shots,'beatStates':states,'freeze':{'source':'assets/footage/1780.mp4','sourceTime':63.066667,'start':T(1048),'duration':T(6)}}
Path('editorial/edit-plan-refined-v4.json').write_text(json.dumps(plan,indent=2)+'\n')
Path('editorial/hit-plan-refined-v4.json').write_text(json.dumps({'fps':30,'duration':42,'states':states},indent=2)+'\n')
print('Plan:',len(shots),'shots,',len(intervals),'non-overlapping moving source intervals,',len(states),'beat anchors; 42 seconds.')
