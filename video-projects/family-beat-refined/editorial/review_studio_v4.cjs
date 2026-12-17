const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-features=PointerLockOptions,PointerLockUnadjustedMovement']});
 const context=await browser.newContext({viewport:{width:1600,height:900}});
 await context.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.reject(new Error('Pointer lock disabled'));};Element.prototype.setPointerCapture=function(){};if(navigator.mediaDevices)navigator.mediaDevices.getDisplayMedia=()=>Promise.reject(new Error('Capture disabled'));});
 const page=await context.newPage();page.on('pageerror',e=>console.log('ERROR',e.message));await page.goto('http://localhost:3210/',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForTimeout(12000);
 fs.mkdirSync('editorial/studio-v4',{recursive:true});await page.screenshot({path:'editorial/studio-v4/start.png'});console.log('Studio opening captured');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
