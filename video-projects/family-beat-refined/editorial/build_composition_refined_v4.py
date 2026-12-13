from pathlib import Path
import json,html
plan=json.loads(Path('editorial/edit-plan-refined-v4.json').read_text());shots=plan['shots'];markup=[]
for i,s in enumerate(shots):
 dur=round(s['end']-s['start'],6);path=html.escape(s['source'],quote=True)
 attr=f'id="media-{i}" src="{path}" data-start="{s["start"]}" data-duration="{dur}" data-track-index="{10+i}"'
 if s['kind']=='video':el=f'<video {attr} data-media-start="{s["mediaStart"]}" data-hm-free muted playsinline preload="auto"></video>'
 else:el=f'<img class="clip" {attr} alt="">'
 markup.append(f'<div class="shot" id="shot-{i}" style="z-index:{10+i}">{el}</div>')
for i,(fr,idx) in enumerate(zip([484,486,488,490,492,494,495,496],[0,5,2,7,4,1,6,3])):
 x=(idx%4)*320;y=(idx//4)*360;start=round(fr/30,6);dur=round(497/30-start,6)
 markup.append(f'<div id="tile-{i}" class="memory-tile clip" data-start="{start}" data-duration="{dur}" data-track-index="{70+i}" style="left:{x}px;top:{y}px;background-position:-{x}px -{y}px"></div>')
words=json.loads(Path('editorial/reference-words.json').read_text())['words'];groups=[(0,4,0,1.90),(4,10,2.0,3.9),(10,15,4.32,6.30),(15,22,6.52,8.8),(22,27,8.96,11.5)]
phrases=[];tweens=[]
for gi,(a,b,start,end) in enumerate(groups):
 spans=[]
 for wi in range(a,b):
  w=words[wi];text=html.escape(w['text']);accent=' accent' if gi in (2,4) and w['text'].lower().strip('.,?') in ('favorite','people') else ''
  spans.append(f'<span id="word-{wi}" class="intro-word{accent}">{text}</span>')
  t=max(start,float(w['start']));t=.06 if wi==0 else t
  tweens.append(f'tl.to("#word-{wi}",{{opacity:1,y:0,duration:.15,ease:"power2.out"}},{t});')
 phrases.append(f'<div id="phrase-{gi}" class="intro-phrase clip" data-start="{start}" data-duration="{round(end-start,3)}" data-track-index="{40+gi}"><div class="phrase-words">'+''.join(spans)+'</div></div>')
jsplan=json.dumps([{'start':s['start'],'land':s['land'],'end':s['end'],'transition':s['transition'],'kind':s['kind']} for s in shots])
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1280,height=720"><title>Family Memories — refined beat edit</title><script src="assets/gsap.min.js"></script>
<style>
@font-face{font-family:Archivo;src:url('assets/Archivo-Latin-VF.ttf') format('truetype');font-weight:100 900}
*{box-sizing:border-box}html,body{width:1280px;height:720px;margin:0;overflow:hidden;background:#241c1a}
#family-film{position:relative;overflow:hidden;width:1280px;height:720px;background:#241c1a;color:#f3e9d7}
.shot{position:absolute;inset:-1px;overflow:hidden;transform-origin:50% 50%;will-change:transform,opacity,clip-path}
.shot video,.shot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:sepia(.07) saturate(.91) contrast(1.02) brightness(1.04)}
.intro-shade{position:absolute;inset:0;z-index:40;pointer-events:none;background:linear-gradient(to bottom,rgba(24,17,14,.22),rgba(24,17,14,.06) 38%,rgba(24,17,14,.76) 100%)}
.intro-shade:after{content:"";position:absolute;inset:29px;border:1px solid rgba(243,233,215,.27)}
.intro-label{position:absolute;z-index:44;left:62px;top:49px;color:#f3e9d7;font:700 16px Archivo,sans-serif;letter-spacing:.27em;text-transform:uppercase;text-shadow:0 2px 12px #1c110c}
.intro-label:after{content:"";display:block;width:54px;height:2px;background:#e5ad73;margin:14px 0 0}
.intro-phrase{position:absolute;z-index:45;inset:0;display:flex;justify-content:center;align-items:flex-end;padding:0 90px 82px;color:#fff9ed;pointer-events:none}
.phrase-words{display:flex;justify-content:center;align-content:center;flex-wrap:wrap;column-gap:.27em;row-gap:.02em;max-width:1090px;text-align:center;font:italic 56px/1.15 Georgia,serif;letter-spacing:-1.1px;text-shadow:0 3px 16px rgba(0,0,0,.95),0 1px 4px rgba(0,0,0,.9)}
.intro-word{opacity:0;transform:translateY(8px);display:inline-block}.intro-word.accent{color:#ffd3ad}
.memory-tile{position:absolute;width:320px;height:360px;z-index:50;background-image:url('assets/prepared/selfie.jpg');background-size:1280px 720px;filter:sepia(.07) saturate(.91) contrast(1.02) brightness(1.04)}
.brief-freeze{position:absolute;inset:0;z-index:55;width:100%;height:100%;object-fit:cover;filter:sepia(.07) saturate(.91) contrast(1.02) brightness(1.04)}
.photo-frame{position:absolute;inset:23px;z-index:56;border:2px solid rgba(243,233,215,.72);pointer-events:none;box-shadow:0 0 0 1px rgba(32,20,18,.12)}
.film-vignette{position:absolute;inset:0;z-index:60;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 43%,rgba(33,22,19,.23) 100%)}
.grain{position:absolute;inset:-12px;z-index:61;pointer-events:none;background-image:url('assets/prepared/grain.png');opacity:.21}
.warm-flash{position:absolute;inset:0;z-index:63;pointer-events:none;opacity:0;mix-blend-mode:screen;background:radial-gradient(ellipse at 8% 12%,rgba(255,199,131,.78),rgba(212,112,63,.22) 30%,transparent 68%)}
.outro-layer{position:absolute;inset:0;z-index:65;pointer-events:none;text-shadow:0 2px 20px rgba(22,12,9,.85)}
.outro-copy{position:absolute;left:58px;top:54px;max-width:720px}.eyebrow{display:block;font:600 15px Archivo,sans-serif;letter-spacing:.25em;text-transform:uppercase;color:#f3e9d7}
.headline{margin:10px 0 0;font:italic 60px/1.02 Georgia,serif;letter-spacing:-1.8px;color:#fff5e8}.tiny-rule{display:block;width:74px;height:2px;background:#e5ad73;margin-top:18px;box-shadow:0 1px 5px #38231e}
</style></head><body><div id="family-film" data-composition-id="family-film" data-start="0" data-duration="42" data-width="1280" data-height="720">
'''+"\n".join(markup)+'''
<div id="intro-shade" class="intro-shade clip" data-start="0" data-duration="11.6" data-track-index="1"></div>
<div id="intro-label" class="intro-label clip" data-start="0" data-duration="11.6" data-track-index="2">a family memory</div>
'''+"\n".join(phrases)+'''
<img id="brief-freeze" class="brief-freeze clip" src="assets/prepared/brief-freeze-v4.jpg" data-start="34.933333" data-duration="0.2" data-track-index="80" alt="">
<div id="frame-one" class="photo-frame clip" data-start="30.133333" data-duration="1.1" data-track-index="81"></div>
<div id="frame-two" class="photo-frame clip" data-start="34.1" data-duration="1.35" data-track-index="82"></div>
<div id="vignette" class="film-vignette clip" data-start="0" data-duration="42" data-track-index="83"></div>
<div id="grain" class="grain clip" data-start="0" data-duration="42" data-track-index="84"></div>
<div id="flash-photo" class="warm-flash clip" data-start="16.38" data-duration="0.42" data-track-index="85"></div>
<div id="flash-drop" class="warm-flash clip" data-start="28" data-duration="0.3" data-track-index="86"></div>
<div id="outro-title" class="outro-layer clip" data-start="40.16" data-duration="1.84" data-track-index="87"><div class="outro-copy"><span class="eyebrow">all of us, right here</span><div class="headline">the days we keep.</div><span class="tiny-rule"></span></div></div>
<audio id="finished-mix" src="assets/audio/family-mix-refined-v4.wav" data-start="0" data-duration="42" data-track-index="88" data-volume="1"></audio>
</div><script>
const shots='''+jsplan+''';const tl=gsap.timeline({paused:true});
'''+"\n".join(tweens)+'''
tl.from('#intro-label',{opacity:0,y:8,duration:.5,ease:'sine.out'},.18);
shots.forEach((s,i)=>{
 const target='#shot-'+i;const dur=s.end-s.start;const d=Math.max(1/30,s.land-s.start);
 if(i===0) tl.fromTo(target,{scale:1.8,transformOrigin:'90% 25%'},{scale:1,transformOrigin:'90% 25%',duration:dur,ease:'sine.inOut',immediateRender:false},s.start);
 else tl.fromTo(target,{scale:1.012},{scale:s.kind==='photo'?1.024:1.002,duration:dur,ease:'none',immediateRender:false},s.start);
 if(['first','tile','drop'].includes(s.transition)){tl.fromTo(target,{opacity:1},{opacity:1,duration:1/30,ease:'none',immediateRender:false},s.start);return;}
 let a={opacity:0};let b={opacity:1,duration:d,ease:'sine.out',immediateRender:false};
 if(s.transition==='wipe'){a={opacity:1,clipPath:'inset(0 100% 0 0)'};b={opacity:1,clipPath:'inset(0 0% 0 0)',duration:d,ease:'power2.inOut',immediateRender:false};}
 if(s.transition==='split'){a={opacity:1,clipPath:'inset(0 50% 0 50%)'};b={opacity:1,clipPath:'inset(0 0% 0 0%)',duration:d,ease:'power3.out',immediateRender:false};}
 if(s.transition==='iris'){a={opacity:1,clipPath:'circle(1% at 50% 50%)'};b={opacity:1,clipPath:'circle(75% at 50% 50%)',duration:d,ease:'power2.out',immediateRender:false};}
 if(s.transition==='diagonal'){a={opacity:1,clipPath:'polygon(0 0, 0 0, 0 100%, 0 100%)'};b={opacity:1,clipPath:'polygon(0 0, 100% 0, 100% 100%, 0 100%)',duration:d,ease:'power2.inOut',immediateRender:false};}
 if(s.transition==='push'){a={opacity:0,xPercent:2};b={opacity:1,xPercent:0,duration:d,ease:'power2.out',immediateRender:false};}
 tl.fromTo(target,a,b,s.start);
});
tl.from('#frame-one',{opacity:0,scale:.98,duration:.18,ease:'power2.out'},30.133333);
tl.from('#frame-two',{opacity:0,scale:.98,duration:.18,ease:'power2.out'},34.1);
tl.fromTo('#flash-photo',{opacity:0},{opacity:.32,duration:.12,ease:'sine.out',repeat:1,yoyo:true,immediateRender:false},16.41);
tl.fromTo('#flash-drop',{opacity:0},{opacity:.24,duration:.09,ease:'sine.out',repeat:1,yoyo:true,immediateRender:false},28);
tl.from('#outro-title .eyebrow',{opacity:0,y:8,duration:.4,ease:'power2.out'},40.16);
tl.from('#outro-title .headline',{opacity:0,y:14,duration:.55,ease:'power3.out'},40.28);
tl.from('#outro-title .tiny-rule',{scaleX:0,transformOrigin:'left',duration:.55,ease:'power2.out'},40.4);
tl.to('#grain',{x:8,y:-5,duration:42,ease:'none'},0);
window.__timelines=window.__timelines||{};window.__timelines['family-film']=tl;
</script></body></html>'''
Path('index.html').write_text(page)
print('Built the 42 s refined Beat Edit with moving intro, immediate officer drop and short masked montage.')
