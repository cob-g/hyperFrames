import fs from 'node:fs';import {spawn,spawnSync} from 'node:child_process';
const file=process.argv[2],label=process.argv[3]||'export';
const run=(args,encoding='utf8')=>spawnSync('ffmpeg',args,{encoding,maxBuffer:1<<28});
const probe=JSON.parse(spawnSync('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}).stdout);
const video=probe.streams.find(s=>s.codec_type==='video'),audio=probe.streams.find(s=>s.codec_type==='audio');
const report={file,width:video.width,height:video.height,fps:video.r_frame_rate,frames:Number(video.nb_read_frames),duration:Number(probe.format.duration),audio:{codec:audio.codec_name,channels:audio.channels,sampleRate:audio.sample_rate},failures:[]};
if(report.width!==1920||report.height!==1080||report.fps!=='24/1'||report.frames!==2160||Math.abs(report.duration-90)>.05)report.failures.push('format or duration');
const picture=await new Promise((resolve,reject)=>{const p=spawn('ffmpeg',['-v','error','-i',file,'-vf','scale=160:90,format=gray','-f','rawvideo','-']);const chunks=[];let err='';p.stdout.on('data',b=>chunks.push(b));p.stderr.on('data',s=>err+=s);p.on('exit',code=>code?reject(new Error(err)):resolve(Buffer.concat(chunks)));});
const black=[];let longest=0,streak=0;const size=160*90;
for(let i=0;i<picture.length/size;i++){let sum=0,delta=0;for(let j=0;j<size;j++){sum+=picture[i*size+j];if(i)delta+=Math.abs(picture[i*size+j]-picture[(i-1)*size+j]);}if(i<2136&&sum/size<10)black.push(i);if(i&&delta/size<.4)streak++;else streak=0;longest=Math.max(longest,streak);}
report.blackFramesBeforeFinalFade=black;report.longestNearFrozenFrames=longest;if(black.length)report.failures.push('unexpected black frames');
const eb=run(['-hide_banner','-nostats','-i',file,'-af','ebur128=peak=true','-f','null','-']).stderr;
const val=re=>Number((eb.match(re)||[]).at(-1)?.match(/-?[\d.]+/)[0]);
report.integratedLUFS=val(/I:\s+-?[\d.]+ LUFS/g);report.truePeakDbTP=val(/Peak:\s+-?[\d.]+ dBFS/g);
if(report.truePeakDbTP>-1)report.failures.push('true peak');
const pcm=f=>{const b=run(['-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],null).stdout;return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const envelope=x=>{const e=[];for(let i=0;i+8<=x.length;i+=8){let a=0;for(let j=0;j<8;j++)a+=Math.abs(x[i+j]);e.push(a);}return e;};
const a=envelope(pcm(file)),m=envelope(pcm('assets/audio/hype-master.wav'));let best=-Infinity,lag=0;
for(let L=-120;L<=120;L++){let s=0;for(let i=200;i<Math.min(a.length,m.length)-200;i++)s+=a[i]*(m[i+L]||0);if(s>best){best=s;lag=L;}}
report.audioMasterOffsetMs=lag;if(Math.abs(lag)>1000/24)report.failures.push('audio offset');
const decode=run(['-v','error','-i',file,'-f','null','-']);report.decodeError=decode.stderr;report.decodeExitCode=decode.status;if(decode.status||decode.stderr.trim())report.failures.push('decode integrity');
fs.writeFileSync('review/audit-'+label+'.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));process.exitCode=report.failures.length?1:0;
