from pathlib import Path
import json

fps=30
T=lambda f:round(f/fps,6)
length=45.3
# Alternate the similar group poses with other pictures, while keeping all
# seven images that were supplied and ending on the existing favorite portrait.
entries=[
 (1,1050,'first'),
 (3,1099,'wipe'),
 (2,1138,'split'),
 (6,1162,'diagonal'),
 (4,1201,'wipe'),
 (5,1240,'split'),
 (7,1288,'dissolve'),
]
states=[]
for i,(number,frame,transition) in enumerate(entries):
    start=frame if i==0 else frame-6
    end=entries[i+1][1] if i+1<len(entries) else round(length*fps)
    states.append({'id':f'photo-{number}','source':f'assets/photos/group-{number}.jpg',
                   'start':T(start),'land':T(frame),'end':T(end),'transition':transition,'on':'hit'})

Path('editorial/photo-plan.json').write_text(json.dumps({'fps':fps,'duration':length,
 'approvedEdit':'assets/approved-vocal-edit.mp4','approvedEditEnd':35.0,
 'music':'assets/audio/approved-mix.wav','photos':states},indent=2)+'\n')
Path('editorial/hit-plan.json').write_text(json.dumps({'fps':fps,'duration':length,
 'states':[{'id':s['id'],'at':s['land'],'on':'hit'} for s in states]},indent=2)+'\n')

panels=[]
for i,s in enumerate(states):
    duration=round(s['end']-s['start'],6)
    panels.append(f'''<div id="shot-{i}" class="photo-layer" style="z-index:{10+i}">
 <div id="backdrop-{i}" class="photo-backdrop clip" data-start="{s['start']}" data-duration="{duration}" data-track-index="{10+2*i}" style="background-image:url('{s['source']}')"></div>
 <div class="photo-border"><img id="{s['id']}" class="clip" src="{s['source']}" data-start="{s['start']}" data-duration="{duration}" data-track-index="{11+2*i}" alt=""></div>
</div>''')
plan=json.dumps(states,separators=(',',':'))
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1280,height=720"><title>Family Memories — photo finale</title><script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:Archivo;src:url('assets/Archivo-Latin-VF.ttf') format('truetype');font-weight:100 900}
*{box-sizing:border-box}html,body{width:1280px;height:720px;margin:0;overflow:hidden;background:#241c1a}
#family-film{position:relative;overflow:hidden;width:1280px;height:720px;background:#241c1a;color:#f3e9d7}
.approved-picture{position:absolute;inset:0;width:1280px;height:720px;object-fit:cover}
.photo-layer{position:absolute;inset:0;overflow:hidden;will-change:clip-path,opacity}
.photo-backdrop{position:absolute;inset:-32px;background-size:cover;background-position:center;filter:blur(26px) brightness(.36) sepia(.1) saturate(.85)}
.photo-border{position:absolute;left:184px;top:18px;width:912px;height:684px;transform-origin:50% 50%;will-change:transform}
.photo-border img{width:100%;height:100%;object-fit:contain;display:block;border:3px solid rgba(243,233,215,.87);box-shadow:0 10px 35px rgba(18,12,9,.4);filter:sepia(.07) saturate(.91) contrast(1.02) brightness(1.04)}
.outro-layer{position:absolute;inset:0;z-index:65;pointer-events:none;text-shadow:0 2px 20px rgba(22,12,9,.85)}
.outro-copy{position:absolute;left:58px;top:54px;max-width:720px}.eyebrow{display:block;font:600 15px Archivo,sans-serif;letter-spacing:.25em;text-transform:uppercase;color:#f3e9d7}
.headline{margin:10px 0 0;font:italic 60px/1.02 Georgia,serif;letter-spacing:-1.8px;color:#fff5e8}.tiny-rule{display:block;width:74px;height:2px;background:#e5ad73;margin-top:18px;box-shadow:0 1px 5px #38231e}
</style></head><body><div id="family-film" data-composition-id="family-film" data-start="0" data-duration="45.3" data-width="1280" data-height="720">
<video id="approved-picture" class="approved-picture" src="assets/approved-vocal-edit.mp4" data-start="0" data-duration="35" data-track-index="0" data-hm-free muted playsinline preload="auto"></video>
'''+"\n".join(panels)+'''
<div id="outro-title" class="outro-layer clip" data-start="43.65" data-duration="1.65" data-track-index="80"><div class="outro-copy"><span class="eyebrow">all of us, right here</span><div class="headline">the days we keep.</div><span class="tiny-rule"></span></div></div>
<audio id="approved-audio" src="assets/audio/approved-mix.wav" data-start="0" data-duration="45.3" data-track-index="81" data-volume="1"></audio>
</div><script>
const photos='''+plan+''';const tl=gsap.timeline({paused:true});
photos.forEach((p,i)=>{
 const target='#shot-'+i;const dur=p.end-p.start;const trans=Math.max(1/30,p.land-p.start);
 tl.fromTo(target+' .photo-border',{scale:1.0},{scale:1.02,duration:dur,ease:'none',immediateRender:false},p.start);
 if(p.transition==='first'){tl.fromTo(target,{opacity:1},{opacity:1,duration:1/30,immediateRender:false},p.start);return;}
 let from={opacity:0},to={opacity:1,duration:trans,ease:'sine.out',immediateRender:false};
 if(p.transition==='wipe'){from={clipPath:'inset(0 100% 0 0)',opacity:1};to={clipPath:'inset(0 0% 0 0)',opacity:1,duration:trans,ease:'power2.inOut',immediateRender:false};}
 if(p.transition==='split'){from={clipPath:'inset(0 50% 0 50%)',opacity:1};to={clipPath:'inset(0 0% 0 0%)',opacity:1,duration:trans,ease:'power3.out',immediateRender:false};}
 if(p.transition==='diagonal'){from={clipPath:'polygon(0 0,0 0,0 100%,0 100%)',opacity:1};to={clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',opacity:1,duration:trans,ease:'power2.inOut',immediateRender:false};}
 tl.fromTo(target,from,to,p.start);
});
tl.from('#outro-title .eyebrow',{opacity:0,y:8,duration:.4,ease:'power2.out'},43.65);
tl.from('#outro-title .headline',{opacity:0,y:14,duration:.55,ease:'power3.out'},43.77);
tl.from('#outro-title .tiny-rule',{scaleX:0,transformOrigin:'left',duration:.55,ease:'power2.out'},43.89);
window.__timelines=window.__timelines||{};window.__timelines['family-film']=tl;
</script></body></html>'''
Path('index.html').write_text(page)
print('Built 35.0–45.3 second finale using all seven family photos.')
