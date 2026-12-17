import fs from "node:fs";
const rd=(f)=>{const b=fs.readFileSync(f);let o=12;while(b.toString("ascii",o,o+4)!=="data"){o+=8+b.readUInt32LE(o+4);}const n=b.readUInt32LE(o+4)/4;return new Float32Array(b.buffer.slice(b.byteOffset+o+8,b.byteOffset+o+8+n*4));};
const r=rd(process.argv[2]), m=rd(process.argv[3]);
let best=-1e9,bl=0; const N=Math.min(r.length,m.length)-2000;
for(let lag=-960;lag<=960;lag+=1){let s=0;for(let i=48000;i<N-48000;i+=7){const j=i+lag; s+=r[j]*m[i];} if(s>best){best=s;bl=lag;}}
let e=0,p=0;for(let i=48000;i<N-48000;i++){const d=r[i+bl]-m[i];e+=d*d;p+=m[i]*m[i];}
console.log(`best lag ${bl} samples (${(bl/48).toFixed(2)} ms); residual ${(10*Math.log10(e/p)).toFixed(1)} dB rel. signal; render samples ${r.length}, master ${m.length}`);
// transient check around cuts: peak abs diff of consecutive samples in +-20 ms vs median elsewhere
for (const t of [5.0,10.0]){let mx=0;for(let i=Math.round((t-0.02)*48000);i<Math.round((t+0.02)*48000);i++)mx=Math.max(mx,Math.abs(r[i]-r[i-1]));let g=[];for(let k=0;k<200;k++){const c=48000+k*3000;let q=0;for(let i=c;i<c+1920;i++)q=Math.max(q,Math.abs(r[i]-r[i-1]));g.push(q);}g.sort((a,b)=>a-b);console.log(`cut ${t}s: max sample step ${mx.toFixed(4)} vs typical 40ms-window max ${g[100].toFixed(4)} (p90 ${g[180].toFixed(4)})`);}
