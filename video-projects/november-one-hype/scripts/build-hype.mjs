import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const P=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const map=JSON.parse(fs.readFileSync(path.join(P,'assets/hits.json'),'utf8'));
const F=24, frame=t=>Math.round(t*F)/F;
const states=[{id:'story',at:0,on:'free',shot:'base-story',move:'natural opening'}], events=[], sounds=[];
function accent(id,target,{free=false,kind='tick'}={}){
 const pool=map.hits.filter(h=>kind==='hit'?h.kind==='hit':['hit','tick'].includes(h.kind));
 const hit=pool.reduce((best,h)=>Math.abs(h.t-target)<Math.abs(best.t-target)?h:best,pool[0]);
 const at=free?frame(target):(Math.round(hit.t*F)-1)/F;
 states.push({id,at,on:free?'free':kind,shot:'base-story',move:id});return at;
}
function event(id,type,target,duration,options={}){
 const at=accent(id,target,options);const e={id,type,at,duration:frame(duration),...options};events.push(e);return e;
}
function sound(e,name,gain=.055,offset=0,rate=1,pan=0){sounds.push({id:e.id+'-'+sounds.length,name,at:frame(e.at+offset),gain,rate,pan,purpose:e.id});}
const caller=event('caller-lift','caller',16.45,1.5,{kind:'hit',asset:'caller',plate:16.5});sound(caller,'pop',.05);
event('caller-punch','punch',7.5,.5,{amount:1.09,origin:'850px 420px'});
event('laugh-focus','punch',18.05,.45,{kind:'hit',amount:1.12,origin:'1050px 500px'});
const slash=event('laugh-slash','window',20.85,.65,{kind:'hit',shape:'slashes',plate:18.5,look:'sepia(.2) saturate(1.3)'});sound(slash,'whoosh-short',.055);
event('banter-close','punch',26.05,.55,{amount:1.1,origin:'880px 550px'});
const slats=event('family-slats','window',31.49,.95,{kind:'hit',shape:'slats',plate:32});sound(slats,'click-soft',.04);sound(slats,'click-soft',.04,.167,1.2,.2);
event('family-reaction','punch',34.8,.4,{kind:'hit',amount:1.1,origin:'1250px 610px'});
const iris=event('bingo-detail','window',37,.75,{shape:'iris',plate:37});sound(iris,'pop',.04);
const arrival=event('officer-arrival','punch',40.25,.65,{free:true,amount:1.08,origin:'670px 400px'});
const meme=event('officer-triptych','officer',43,2.333333,{free:true,plate:43});sound(meme,'pop',.055);sound(meme,'pop',.05,.333333,1.15,-.4);sound(meme,'pop',.05,.666667,1.3,.4);
event('officer-return','punch',45.333333,.416667,{free:true,amount:1.08,origin:'850px 450px'});
event('officer-response','punch',49.3,.416667,{free:true,amount:1.07,origin:'710px 500px'});
const echoes=event('officer-callback','callback',53.05,1.25,{free:true});sound(echoes,'pop',.035);sound(echoes,'pop',.035,.25,1.15,-.3);sound(echoes,'pop',.035,.5,1.3,.3);
const chorus=event('chorus-popout','chorus',54.334,1.416667,{kind:'hit',plate:55.5,asset:'caller'});sound(chorus,'impact-bass-1',.075);sound(chorus,'whoosh-short',.055,-.166667);
event('laugh-hit','punch',56.43,.375,{kind:'hit',amount:1.09,origin:'980px 650px'});
const reaction=event('laugh-triptych','reaction',58.16,1.416667,{kind:'hit',plate:58});sound(reaction,'click-soft',.05);sound(reaction,'click-soft',.045,.333333,1.15);sound(reaction,'pop',.045,.666667);
event('happy-punch','punch',61.31,.416667,{kind:'hit',amount:1.09,origin:'970px 670px'});
const torn=event('cards-tear','window',65.5,.708333,{kind:'hit',shape:'torn',plate:68});sound(torn,'whoosh-short',.055);
event('girl-reaction','punch',67.59,.416667,{kind:'hit',amount:1.08,origin:'1400px 610px'});
const girl=event('family-cross','window',69.32,.75,{kind:'hit',shape:'cross',plate:70});sound(girl,'pop',.05);
const callerBack=event('caller-callback','small-caller',71.08,.833333,{kind:'hit',asset:'caller'});sound(callerBack,'pop',.04);
event('cheer-punch','punch',74.22,.416667,{kind:'hit',amount:1.1,origin:'900px 650px'});
const strips=event('family-strips','window',76.66,.708333,{kind:'hit',shape:'strips',plate:75});sound(strips,'whoosh-short',.045);
event('last-laugh','punch',79.45,.416667,{kind:'hit',amount:1.08,origin:'1000px 550px'});
const photo=event('selfie-keepsake','photo',82.25,2.791667,{free:true,plate:83});sound(photo,'click-soft',.04);

// Child arrivals are explicit plan states, allowing frame-level audit of the gag.
for(const [id,offset] of [['officer-left',.333333],['officer-right',.666667]])states.push({id,at:frame(meme.at+offset),on:'free',shot:'officer',move:'clone pop'});
for(const [id,offset] of [['callback-left',.25],['callback-right',.5]])states.push({id,at:frame(echoes.at+offset),on:'free',shot:'officer',move:'clone callback'});
states.sort((a,b)=>a.at-b.at);
const used=new Set(states.filter(s=>s.on==='hit').map(s=>map.hits.filter(h=>h.kind==='hit').reduce((b,h)=>Math.abs(h.t-s.at)<Math.abs(b.t-s.at)?h:b).t));
const plan={fps:F,duration:90,audio:'assets/audio/hype-master.wav',hits:'assets/hits.json',minStateFrames:2,states,events,
 deliberateHolds:map.hits.filter(h=>h.kind==='hit'&&!used.has(h.t)).map(h=>({at:h.t,reason:'Keep live dialogue, reactions and the final portrait readable between mask bursts.'})),
 formatOverride:'Established 1920x1080 family story; no vertical loop.',sounds};
fs.writeFileSync(path.join(P,'hype-plan.js'),'window.HYPE_PLAN = '+JSON.stringify(plan,null,2)+';\n');
fs.writeFileSync(path.join(P,'assets/audio/cues.json'),JSON.stringify(sounds,null,2)+'\n');
fs.writeFileSync(path.join(P,'shots.json'),JSON.stringify({width:1920,height:1080,fps:F,shots:[{id:'base-story',src:'assets/footage/base-story.mp4',in:0,dur:90,grade:'none'}],cutouts:[{id:'caller',frame:16.5,method:'Apple Vision single foreground instance'},{id:'officer',frame:43,roi:[680,185,420,895],method:'Apple Vision, manual alpha cleanup of unrelated foreground limbs'}]},null,2)+'\n');

let track=10,imageId=0;
fs.mkdirSync(path.join(P,'assets/derived'),{recursive:true});
const image=(src,cls='',style='')=>{
 const unique=`assets/derived/image-${imageId++}.png`,dest=path.join(P,unique);
 const relative=path.relative(path.dirname(dest),path.join(P,src));
 if(fs.existsSync(dest)||fs.lstatSync(dest,{throwIfNoEntry:false}))fs.unlinkSync(dest);
 fs.symlinkSync(relative,dest);
 return `<img src="${unique}" class="${cls}" style="${style}" alt="">`;
};
const plate=t=>image(`assets/frames/t-${t}.png`,'plate');
const person=(asset,cls,style='')=>`<div class="person ${cls}" style="${style}">${image('assets/cutouts/'+asset+'.png')}</div>`;
const htmlEvents=events.filter(e=>e.type!=='punch').map(e=>{
 let content='';
 if(e.type==='caller')content=`<div class="dim plate">${plate(e.plate)}</div><div class="mask-window">${plate(e.plate)}</div>${person('caller','caller-echo coral')}${person('caller','caller-echo teal')}${person('caller','caller-real sticker')}`;
 if(e.type==='officer')content=`<div class="meme-plate">${plate(e.plate)}</div><div class="meme-title">PLOT TWIST</div><div class="multiply">×3</div>${person('officer','officer-left sticker')}${person('officer','officer-right sticker')}${person('officer','officer-center sticker')}`;
 if(e.type==='callback')content=`${person('officer','mini mini-left sticker')}${person('officer','mini mini-right sticker')}${person('officer','mini mini-center sticker')}`;
 if(e.type==='chorus')content=`<div class="mask-window">${plate(e.plate)}</div><svg class="rays" viewBox="0 0 1920 1080" aria-hidden="true">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${960+Math.cos(a)*420},${600+Math.sin(a)*330} L${960+Math.cos(a)*790},${600+Math.sin(a)*610}"/>`;}).join('')}</svg>${person('caller','chorus-caller sticker')}`;
 if(e.type==='window')content=`<div class="mask-window" style="filter:${e.look||'none'}">${plate(e.plate)}</div>`;
 if(e.type==='reaction')content=[0,1,2].map(i=>`<div class="reaction-panel panel-${i}">${plate(e.plate)}</div>`).join('');
 if(e.type==='small-caller')content=person('caller','small-caller sticker');
 if(e.type==='photo')content=`<div class="photo-card">${plate(e.plate)}</div>`;
 return `<div id="${e.id}" class="burst clip type-${e.type}" data-start="${e.at}" data-duration="${e.duration}" data-track-index="${track++}">${content}</div>`;
}).join('\n');
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>November 1 — Family Chaos</title>
<script src="assets/gsap.min.js"></script><script src="assets/hype-mask.js"></script><script src="hype-plan.js"></script>
<style>
@font-face{font-family:Archivo;src:url('assets/archivo.ttf');font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#151815;color:#fff2cf;font-family:Archivo,sans-serif}
#main{position:relative;width:1920px;height:1080px;overflow:hidden}#camera,#zoom,.burst,.plate,.mask-window,.meme-plate{position:absolute;inset:0;width:1920px;height:1080px}
video,.plate{width:1920px;height:1080px;object-fit:cover;display:block}.burst{z-index:10;pointer-events:none;overflow:hidden}.person{position:absolute;transform-origin:50% 75%}.person img{display:block;width:100%;height:100%;object-fit:contain}.sticker{filter:drop-shadow(5px 0 0 #fff2cf) drop-shadow(-5px 0 0 #fff2cf) drop-shadow(0 5px 0 #fff2cf) drop-shadow(0 -5px 0 #fff2cf) drop-shadow(0 16px 18px #15181599)}
.dim{filter:grayscale(1) brightness(.32)}.mask-window{z-index:1}.caller-echo,.caller-real{left:677px;top:191px;width:524px;height:889px;z-index:4}.caller-echo{mask-image:url('assets/cutouts/caller.png');mask-size:100% 100%;mask-repeat:no-repeat;-webkit-mask-image:url('assets/cutouts/caller.png');-webkit-mask-size:100% 100%}.caller-echo img{opacity:0}.coral{background:#f06449;opacity:.9}.teal{background:#4ac6b7;opacity:.9}
.meme-plate{filter:grayscale(1) brightness(.24) blur(2px)}.meme-title{position:absolute;left:110px;top:70px;width:1700px;text-align:center;font-size:174px;font-weight:900;line-height:1;letter-spacing:-7px;z-index:2;text-shadow:8px 8px 0 #151815}.multiply{position:absolute;right:150px;top:370px;font-size:170px;line-height:1;font-weight:900;color:#f06449;z-index:6;text-shadow:7px 7px 0 #151815}
.officer-center{left:750px;top:205px;width:420px;height:895px;z-index:5}.officer-left{left:335px;top:265px;width:378px;height:806px;z-index:4}.officer-right{left:1207px;top:265px;width:378px;height:806px;z-index:4}
.mini{width:260px;height:554px;top:750px}.mini-left{left:210px}.mini-center{left:540px}.mini-right{left:870px}.chorus-caller{width:524px;height:889px;left:92px;top:280px;z-index:5}.rays{position:absolute;inset:0;width:1920px;height:1080px;z-index:3;stroke:#fff2cf;stroke-width:12;fill:none;stroke-linecap:round;opacity:.8}
.reaction-panel{position:absolute;top:90px;width:600px;height:900px;overflow:hidden;border:8px solid #fff2cf;background:#151815;box-shadow:0 20px 45px #151815aa}.reaction-panel .plate{width:1600px;height:900px;max-width:none;left:-490px}.panel-0{left:35px;transform:rotate(-4deg)}.panel-1{left:660px;transform:rotate(2deg)}.panel-2{left:1285px;transform:rotate(-3deg)}.panel-0 .plate{left:-680px}.panel-2 .plate{left:-870px}
.small-caller{left:1370px;top:560px;width:380px;height:644px}.photo-card{position:absolute;left:40px;top:28px;width:1840px;height:1035px;border:18px solid #fff2cf;overflow:hidden;box-shadow:0 20px 55px #151815b0;transform-origin:center}.photo-card .plate{width:100%;height:100%}#fade{position:absolute;inset:0;background:#151815;opacity:0;z-index:100}
</style></head><body><div id="main" data-composition-id="main" data-start="0" data-duration="90" data-width="1920" data-height="1080">
<div id="camera"><div id="zoom"><video id="story-video" src="assets/footage/base-story.mp4" data-start="0" data-duration="90" data-track-index="0" muted playsinline></video></div></div>
${htmlEvents}
<div id="fade" class="clip" data-start="89" data-duration="1" data-track-index="80"></div>
<audio id="master-audio" src="assets/audio/hype-master.wav" data-start="0" data-duration="90" data-track-index="90" data-volume="1"></audio>
</div><script src="assets/timeline.js"></script><script>window.__timelines=window.__timelines||{};window.__timelines['main']=window.buildHypeTimeline();</script></body></html>`;
fs.writeFileSync(path.join(P,'index.html'),html);
console.log(`${states.length} states, ${events.length} effect events, ${sounds.length} sound cues; 90 seconds`);
