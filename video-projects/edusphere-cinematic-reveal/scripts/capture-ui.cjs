const {chromium}=require('playwright');const fs=require('fs');
(async()=>{fs.mkdirSync('assets/ui',{recursive:true});const b=await chromium.launch({headless:true,channel:'chrome'});const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:3});await p.addInitScript(()=>{Element.prototype.requestPointerLock=()=>{};Element.prototype.setPointerCapture=()=>{}});await p.goto('https://edusphere-ai.com',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const log=[];
async function shot(name,l){await l.scrollIntoViewIfNeeded();await p.waitForTimeout(1100);await l.screenshot({path:`assets/ui/${name}.png`,animations:'disabled'});log.push({name,source:'https://edusphere-ai.com',text:await l.textContent(),bounds:await l.boundingBox()});console.log(name)}
let h=p.getByText('Good morning, Ms. Reyes.',{exact:true});console.log(await h.evaluate(e=>{let a=[];for(let i=0;e&&i<7;i++,e=e.parentElement)a.push({i,c:e.className,w:e.offsetWidth,h:e.offsetHeight});return a}));
await shot('teaching',h.locator('xpath=../../../../..'));
await shot('ai-teacher',p.getByText('Pythagorean Theorem',{exact:true}).last().locator('xpath=../../../..'));
for(const [i,name] of ['teaching-module','registrar','finance','command-center'].entries())await shot(name,p.locator('#modules article').nth(i));
for(const [i,name] of ['permissions','audit','boundaries','approval'].entries()){let l=p.locator('#security article').nth(i);await shot(name,l);await shot(name+'-ui',l.locator(':scope > div').last())}
for(let i=0;i<4;i++){let btn=p.locator('#platform button').nth(i);await btn.scrollIntoViewIfNeeded();await btn.click();await p.waitForTimeout(1100);await shot('workflow-'+i,p.locator('#platform'));}
fs.writeFileSync('assets/ui/manifest.json',JSON.stringify(log,null,2));await b.close()})();
