from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw
import io, json, math, subprocess, sys

src = sys.argv[1]
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
plan = json.loads(Path('editorial/edit-plan-refined-v4.json').read_text())

def snap(item):
    t, width = item
    data = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', f'{max(t,0):.6f}', '-i', src,
        '-frames:v', '1', '-vf', f'scale={width}:-1', '-f', 'image2pipe',
        '-vcodec', 'mjpeg', '-'
    ])
    return Image.open(io.BytesIO(data)).convert('RGB')

def grid(name, entries, cols=4, width=320):
    with ThreadPoolExecutor(max_workers=4) as executor:
        images = list(executor.map(snap, [(t,width) for _,t in entries]))
    height = round(width*9/16)
    cell = height+26
    sheet = Image.new('RGB', (width*cols,cell*math.ceil(len(entries)/cols)), '#191714')
    draw = ImageDraw.Draw(sheet)
    for i, ((label,_), frame) in enumerate(zip(entries, images)):
        x, y = (i%cols)*width, (i//cols)*cell
        sheet.paste(frame, (x,y))
        draw.text((x+4,y+height+4), label, fill='white')
    sheet.save(out/name, quality=92)

for part in range(2):
    grid(f'one-second-{part+1}.jpg', [(f'{i+.5:.1f}s',i+.5) for i in range(part*21,(part+1)*21)])
cuts = plan['shots'][1:]
for part in range(math.ceil(len(cuts)/6)):
    entries=[]
    for shot in cuts[part*6:(part+1)*6]:
        start, land = shot['start'], shot['land']
        for label, t in [('before',start-.034),('start',start+.034),('mid',(start+land)/2),('land',land+.034)]:
            entries.append((f"{shot['id']} {label} {t:.2f}s",t))
    grid(f'transitions-{part+1}.jpg', entries)
grid('officer-drop-frames.jpg', [(f'frame {n} / {n/30:.3f}s',n/30) for n in range(834,847)], cols=4)
grid('freeze-frames.jpg', [(f'frame {n} / {n/30:.3f}s',n/30) for n in range(1046,1060)], cols=4)
for label,t in [('opening',1.5),('intro',5.7),('candid',14.2),('officer',22),('speech-end',27.9),('drop',28.1),('montage',31.5),('freeze',35),('closing',40.8)]:
    snap((t,1280)).save(out/('hero-'+label+'.jpg'),quality=95)
print('Saved second-by-second, transition, frame-level handoff, freeze and hero review images to',out)
