window.buildHypeTimeline = function () {
 const P=window.HYPE_PLAN,H=window.HypeMask,F=P.fps;
 const T=id=>P.states.find(s=>s.id===id).at;
 const tl=gsap.timeline({paused:true});
 const enter=(target,vars,at,dur=5/F,ease='back.out(1.5)')=>tl.from(target,{...vars,duration:dur,ease,immediateRender:true},at);
 for(const e of P.events){
  const at=T(e.id),sel='#'+e.id;
  if(e.type==='punch'){
   tl.set('#camera',{transformOrigin:e.origin},at);
   tl.fromTo('#camera',{scale:e.amount},{scale:1,duration:e.duration,ease:'expo.out',immediateRender:false},at);continue;
  }
  if(e.type==='caller'){
   const win=H.window(document.querySelector(sel+' .mask-window'),{width:1920,height:1080});
   H.slats(tl,win,{times:[at,at+4/F,at+8/F],count:3,top:120,bottom:990,gap:.06,dur:4/F});
   enter(sel+' .caller-real',{scale:.82,y:70,rotation:-6},at,6/F);
   enter(sel+' .coral',{x:0,opacity:0},at,2/F,'power1.out');
   tl.to(sel+' .coral',{x:-130,rotation:-7,duration:6/F,ease:'expo.out'},at+2/F);
   enter(sel+' .teal',{x:0,opacity:0},at+3/F,2/F,'power1.out');
   tl.to(sel+' .teal',{x:130,rotation:6,duration:6/F,ease:'expo.out'},at+5/F);
  }
  if(e.type==='officer-tease'){
   enter(sel+' .officer-teaser',{scale:.7,y:180,rotation:-8},at,6/F,'back.out(1.3)');
   enter(sel+' .coral',{x:0,opacity:0},at+2/F,2/F,'power1.out');
   tl.to(sel+' .coral',{x:-160,rotation:-9,duration:5/F,ease:'expo.out'},at+4/F);
   enter(sel+' .teal',{x:0,opacity:0},at+4/F,2/F,'sine.out');
   tl.to(sel+' .teal',{x:160,rotation:9,duration:5/F,ease:'power3.out'},at+6/F);
  }
  if(e.type==='caption'){
   enter(sel+' .caption-label',{x:-45,opacity:0},at,4/F,'power3.out');
  }
  if(e.type==='body-wipe'){
   tl.fromTo(sel+' .wipe-body',{x:2400,scale:3.5,rotation:17},{x:-2600,scale:3.5,rotation:-8,duration:e.duration,ease:'power2.inOut',immediateRender:false},at);
  }
  if(e.type==='officer'){
   enter(sel+' .meme-title',{scale:1.6,y:-80,opacity:0},at,5/F,'expo.out');
   enter(sel+' .officer-center',{scale:.68,y:200,rotation:-9},at,6/F);
   enter(sel+' .officer-left',{x:415,scale:.6,rotation:12,opacity:0},T('officer-left'),6/F);
   enter(sel+' .officer-right',{x:-415,scale:.6,rotation:-12,opacity:0},T('officer-right'),6/F);
   enter(sel+' .multiply',{scale:0,rotation:-25,opacity:0},at+18/F,5/F,'back.out(2)');
   tl.to(sel+' .officer-center',{rotation:3,duration:4/F,repeat:3,yoyo:true,ease:'sine.inOut'},at+25/F);
  }
  if(e.type==='callback'){
   enter(sel+' .mini-center',{y:600,rotation:-12},at,5/F);
   enter(sel+' .mini-left',{y:600,rotation:10},T('callback-left'),5/F);
   enter(sel+' .mini-right',{y:600,rotation:-10},T('callback-right'),5/F);
  }
  if(e.type==='chorus'){
   const win=H.window(document.querySelector(sel+' .mask-window'),{width:1920,height:1080});
   H.cross(tl,win,{at,cx:980,cy:560,arm:1100,thick:500,tall:1250,dur:5/F});
   enter(sel+' .chorus-caller',{x:-430,rotation:-13,scale:.75},at,6/F);
   enter(sel+' .chorus-echo.coral',{x:-430,opacity:0},at+2/F,3/F,'power1.out');
   tl.to(sel+' .chorus-echo.coral',{x:-100,rotation:-7,duration:5/F,ease:'expo.out'},at+5/F);
   enter(sel+' .chorus-echo.teal',{x:-430,opacity:0},at+4/F,3/F,'sine.out');
   tl.to(sel+' .chorus-echo.teal',{x:110,rotation:7,duration:5/F,ease:'power3.out'},at+7/F);
   enter(sel+' .rays',{scale:.4,opacity:0},at,5/F,'power2.out');
   tl.fromTo('#camera',{scale:1.12},{scale:1,duration:8/F,ease:'expo.out',immediateRender:false},at);
  }
  if(e.type==='window'){
   const win=H.window(document.querySelector(sel+' .mask-window'),{width:1920,height:1080});
   if(e.shape==='slats')H.slats(tl,win,{at,count:4,top:80,bottom:1020,gap:.12,stagger:4/F,dur:4/F});
   if(e.shape==='slashes')H.slashes(tl,win,{at,count:3,thick:270,stagger:2/F,dur:4/F,angle:-24});
   if(e.shape==='iris')H.iris(tl,win,{at,cx:1460,cy:620,to:400,dur:5/F});
   if(e.shape==='torn')H.torn(tl,win,{at,cx:1120,cy:620,radius:490,seed:28,dur:5/F});
   if(e.shape==='cross')H.cross(tl,win,{at,cx:1290,cy:610,arm:500,thick:270,tall:1000,dur:4/F});
   if(e.shape==='strips')H.strips(tl,win,{at,ys:[300,740],height:300,stagger:3/F,dur:4/F});
  }
  if(e.type==='reaction'){
   enter(sel+' .panel-0',{x:-700,rotation:-15,scale:.8},at,5/F,'expo.out');
   enter(sel+' .panel-1',{y:1000,rotation:10,scale:.8},at+4/F,5/F,'back.out(1.2)');
   enter(sel+' .panel-2',{x:700,rotation:18,scale:.8},at+8/F,5/F,'power3.out');
  }
  if(e.type==='small-caller')enter(sel+' .small-caller',{y:650,rotation:-18,scale:.7},at,6/F,'back.out(1.6)');
  if(e.type==='photo'){
   enter(sel+' .photo-card',{scale:.72,rotation:-7,x:-130,y:90},at,10/F,'back.out(1.1)');
   tl.to(sel+' .photo-card',{scale:1.035,rotation:1.5,duration:1.75,ease:'sine.inOut'},at+10/F);
  }
 }
 tl.to('#fade',{opacity:1,duration:1,ease:'power2.in'},89);
 return tl;
};
