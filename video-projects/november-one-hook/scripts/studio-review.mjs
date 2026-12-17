import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--disable-pointer-lock']});const report=[];
try{
 for(const t of [1.25,4.6,7.5,46]){
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('disabled for review'));};});
  await page.goto('http://localhost:4577/#project/november-one-hook?v=5&t='+t+'&tab=design&rc=0',{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(7500);
  await page.screenshot({path:'review/studio-'+t+'.png'});
  const f=page.frames().find(x=>x.url().includes('/api/projects/'));
  report.push({requested:t,frames:page.frames().map(x=>x.url()),state:f?await f.evaluate(()=>({timelineTime:window.__timelines?.main?.time(),duration:window.__timelines?.main?.duration(),tweenCount:window.__timelines?.main?.getChildren(true,true,true).length,videos:[...document.querySelectorAll('video')].map(v=>({id:v.id,time:v.currentTime,ready:v.readyState}))})):null});
  await page.close();
 }
}finally{await browser.close();}
fs.writeFileSync('review/studio-state.json',JSON.stringify(report,null,2));console.log(report);
