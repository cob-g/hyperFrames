import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--disable-pointer-lock']});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('disabled for review'));};});
 await page.goto('http://localhost:4577/#project/november-one-hook?t=46&tab=design&rc=0',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(7500);
 const frame=page.frames().find(f=>f.url().includes('/api/projects/'));
 if(!frame)throw new Error('Studio composition frame did not load');
 const map=await frame.evaluate(()=>{
  const tl=window.__timelines.main;
  return {duration:tl.duration(),paused:tl.paused(),tweens:tl.getChildren(true,true,false).map(t=>({targets:t.targets().map(x=>x.id||x.className?.baseVal||x.className||x.tagName||'proxy'),at:t.startTime(),end:t.endTime(),duration:t.duration(),repeat:t.repeat(),properties:Object.keys(t.vars).filter(k=>!['duration','ease','immediateRender','parent'].includes(k))}))};
 });
 map.runtimeErrors=errors;
 map.failures=[...errors,...map.tweens.filter(t=>t.repeat===-1||t.end>90.0001).map(t=>'Unbounded tween at '+t.at)];
 fs.writeFileSync('review/animation-map.json',JSON.stringify(map,null,2)+'\n');
 console.log(JSON.stringify({duration:map.duration,tweens:map.tweens.length,failures:map.failures},null,2));
 if(map.failures.length)process.exitCode=1;
}finally{await browser.close();}
