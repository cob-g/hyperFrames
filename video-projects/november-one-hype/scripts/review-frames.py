import json,pathlib,subprocess,sys
P=pathlib.Path(__file__).resolve().parents[1];video=sys.argv[1];out=P/'review'/sys.argv[2];out.mkdir(exist_ok=True)
raw=(P/'hype-plan.js').read_text();plan=json.loads(raw[raw.index('{'):raw.rfind('}')+1]);frames=set()
for e in plan['events']:
 a=round(e['at']*24);b=round((e['at']+e['duration'])*24);frames.update(range(max(0,a-3),min(2160,b+4)))
ranges=[]
for f in sorted(frames):
 if ranges and f==ranges[-1][1]+1:ranges[-1][1]=f
 else:ranges.append([f,f])
select='+'.join(f'between(n\\,{a}\\,{b})' for a,b in ranges)
subprocess.run(['ffmpeg','-v','error','-y','-i',video,'-vf',f'select={select},scale=160:90,tile=10x10','-fps_mode','passthrough','-q:v','2',str(out/'modified-%02d.jpg')],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',video,'-vf','fps=1,scale=160:90,tile=10x9','-frames:v','1','-q:v','2',str(out/'whole-story.jpg')],check=True)
(out/'manifest.json').write_text(json.dumps({'reviewedFrames':sorted(frames),'ranges':ranges,'framesPerPage':100,'totalModifiedFrames':len(frames)},indent=2)+'\n')
print('Frames for inspection',len(frames),'ranges',len(ranges))
