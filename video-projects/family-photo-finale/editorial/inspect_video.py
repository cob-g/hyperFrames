from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image,ImageDraw
import io,json,math,subprocess,sys

src=sys.argv[1];out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
plan=json.loads(Path('editorial/photo-plan.json').read_text())
def snap(item):
 t,w=item
 b=subprocess.check_output(['ffmpeg','-v','error','-ss',f'{max(0,t):.6f}','-i',src,'-frames:v','1','-vf',f'scale={w}:-1','-f','image2pipe','-vcodec','mjpeg','-'])
 return Image.open(io.BytesIO(b)).convert('RGB')
def grid(name,entries,cols=4,w=320):
 with ThreadPoolExecutor(max_workers=4) as ex:images=list(ex.map(snap,[(t,w) for _,t in entries]))
 h=round(w*9/16);sheet=Image.new('RGB',(w*cols,(h+25)*math.ceil(len(entries)/cols)),'#191714');draw=ImageDraw.Draw(sheet)
 for i,((label,_),im) in enumerate(zip(entries,images)):
  x=i%cols*w;y=i//cols*(h+25);sheet.paste(im,(x,y));draw.text((x+4,y+h+4),label,fill='white')
 sheet.save(out/name,quality=92)

grid('opening-and-transition.jpg',[(f'{t:.3f}s',t) for t in [0.5,5.7,14.2,21.5,24.75,27.6,27.9667,28.0333,31.5,34.9,34.9667,35,35.0333,35.1,35.3,35.8]])
grid('handoff-frames.jpg',[(f'frame {n} / {n/30:.3f}s',n/30) for n in range(1045,1057)])
photos=plan['photos']
entries=[]
for p in photos:
 t=(p['land']+p['end'])/2
 entries.append((f"{p['id']} / {t:.2f}s",t))
 snap((t,1280)).save(out/(p['id']+'.jpg'),quality=95)
grid('all-seven-photos.jpg',entries)
entries=[]
for p in photos[1:]:
 for lab,t in [('before',p['start']-.034),('start',p['start']+.034),('mid',(p['start']+p['land'])/2),('land',p['land']+.034)]:
  entries.append((f"{p['id']} {lab} {t:.2f}",t))
grid('transitions.jpg',entries)
snap((44.2,1280)).save(out/'closing.jpg',quality=95)
print('Saved seven photo heroes, transitions and the frame-level 35-second handoff.')
