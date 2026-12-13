const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-features=PointerLockOptions,PointerLockUnadjustedMovement']});
 const context=await browser.newContext({viewport:{width:1600,height:900}});await context.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('Pointer lock disabled'));};Element.prototype.setPointerCapture=function(){};if(navigator.mediaDevices)navigator.mediaDevices.getDisplayMedia=()=>Promise.reject(new Error('Capture disabled'));});
 const page=await context.newPage();page.on('pageerror',e=>console.log('ERROR',e.message));await page.goto('http://localhost:3210/',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForTimeout(11000);fs.mkdirSync('editorial/studio-v4',{recursive:true});
 for(const t of [1.5,5.7,14.2,21.5,27.9,28.1,31.5,34.95,40.6]){
  await page.mouse.click(267+22.15*t,581);await page.waitForTimeout(800);await page.screenshot({path:`editorial/studio-v4/${t.toFixed(2)}.png`});console.log('Studio frame',t);
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
