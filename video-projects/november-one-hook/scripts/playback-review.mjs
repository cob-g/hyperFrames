import {chromium} from 'playwright';
import fs from 'node:fs';
const url='http://127.0.0.1:4578/';
const range=await fetch(url+'renders/november-one-hook-final.mp4',{headers:{Range:'bytes=0-1023'}});
const report={range:{status:range.status,contentRange:range.headers.get('content-range'),bytes:(await range.arrayBuffer()).byteLength},checks:[],errors:[]};
const browser=await chromium.launch({headless:true,args:['--disable-pointer-lock']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 await page.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('disabled for review'));};});
 page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto(url+'preview.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
 report.metadata=await page.locator('video').evaluate(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight}));
 for(const at of [.6,4.2,7.25,45.75,56.583,83]){
  await page.locator('video').evaluate((v,t)=>{v.muted=true;v.currentTime=t;},at);
  await page.waitForFunction(t=>{const v=document.querySelector('video');return !v.seeking&&Math.abs(v.currentTime-t)<.05&&v.readyState>=2;},at);
  await page.locator('video').evaluate(v=>v.play());
  await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.3,at);
  await page.locator('video').evaluate(v=>v.pause());
  report.checks.push(await page.locator('video').evaluate(v=>({time:v.currentTime,frames:v.getVideoPlaybackQuality().totalVideoFrames,error:v.error?.message||null})));
  await page.screenshot({path:'review/playback-'+at+'.png'});
 }
 if(report.range.status!==206||report.range.bytes!==1024||report.metadata.duration!==90||report.checks.some(c=>c.error)||report.errors.length)throw new Error('Playback validation failed');
}finally{
 await browser.close();
 fs.writeFileSync('review/playback.json',JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify(report,null,2));
