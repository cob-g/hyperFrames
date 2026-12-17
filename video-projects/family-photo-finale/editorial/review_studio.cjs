const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-features=PointerLockOptions,PointerLockUnadjustedMovement']});
 const context=await browser.newContext({viewport:{width:1600,height:900}});
 await context.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('Pointer lock disabled'));};Element.prototype.setPointerCapture=function(){};if(navigator.mediaDevices)navigator.mediaDevices.getDisplayMedia=()=>Promise.reject(new Error('Capture disabled'));});
 const page=await context.newPage();page.on('pageerror',e=>console.log('ERROR',e.message));
 await page.goto('http://localhost:3212/',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForTimeout(10000);
 fs.mkdirSync('editorial/studio',{recursive:true});
 for(const t of [21.5,27.9,28.1,34.9,35.1,36.8,38.1,39.2,40.3,41.7,43.2,44.4]){
  await page.mouse.click(82+25.25*t,581);await page.waitForTimeout(650);
  await page.screenshot({path:`editorial/studio/${t.toFixed(2)}.png`});console.log('Studio frame',t);
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
