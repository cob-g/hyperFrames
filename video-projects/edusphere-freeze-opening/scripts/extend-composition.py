from pathlib import Path
p=Path('scripts/build-film.cjs');s=p.read_text()
s=s.replace("const e=s=>", "const U=JSON.parse(fs.readFileSync('assets/tutor/phrases.json'));const I=JSON.parse(fs.readFileSync('assets/tutor/insertion.json'));\nconst e=s=>")
s=s.replace("P[7].start,P[8].start,'light split'", "P[7].start,I.start,'light split'")
insert=r'''
// The supplied keynote's avatar and guided lesson, staged as an illustrative conversation.
scene('adaptive-tutor',I.start,I.end,'dark tutor',`<div class="tutor-heading"><div class="eyebrow">EDUSPHERE AI · PERSONALIZED LEARNING</div><h1>Adaptive AI Tutor.</h1></div><div class="tutor-stage"><div class="avatar-card"><div class="tutor-card-head"><span>EduSphere Tutor</span><span>ILLUSTRATIVE CONVERSATION</span></div><div class="avatar-window"><img src="assets/tutor/avatar.jpg" alt="Tutor avatar from supplied EduSphere keynote"><div class="voice-activity">${Array.from({length:15},(_,i)=>`<i id="voicebar${i}"></i>`).join('')}</div></div><div class="lesson-context">Grade 8 Mathematics <span>Pythagorean Theorem</span></div></div><div class="conversation"><div class="student-turn"><small>STUDENT</small><p>What is the hypotenuse?</p></div><div class="tutor-turn"><small>EDUSPHERE TUTOR</small><p>The longest side, opposite the right angle.</p></div><div class="geometry"><svg viewBox="0 0 420 230" aria-label="Right triangle illustrating the hypotenuse"><path class="triangle-base" d="M60 25V195H360"/><path class="triangle-hyp" d="M60 25L360 195"/><path class="right-angle" d="M60 170H85V195"/><text x="182" y="85">Hypotenuse</text></svg><span>Let’s try it together.</span></div></div></div><div class="tutor-capabilities"><span id="cap-voice">Natural voice conversation</span><span id="cap-adapt">Adaptive hints & explanations</span><span id="cap-context">Teacher materials as context</span></div><div class="tutor-languages">English <b>·</b> Filipino <b>·</b> Taglish</div>`);
enter('#adaptive-tutor','.tutor-heading',I.start+.12,.7);
enter('#adaptive-tutor','.avatar-card',I.start+.3,.8);
enter('#adaptive-tutor','.student-turn',U[1].speechStart-.05,.5);
enter('#adaptive-tutor','.tutor-turn',U[2].speechStart-.05,.6);
enter('#adaptive-tutor','.geometry',U[2].speechStart+.8,.6);
anim.push(`tl.from('#adaptive-tutor .triangle-hyp',{strokeDashoffset:400,duration:1.2,ease:'power2.out'},${U[2].speechStart+.85});`);
for(let [i,k]of ['cap-voice','cap-adapt','cap-context'].entries())enter('#adaptive-tutor','#'+k,U[3].speechStart+[0,1.35,3.9][i],.5);
enter('#adaptive-tutor','.tutor-languages',U[4].speechStart,.6);
anim.push(`tl.to('#adaptive-tutor .avatar-window img',{scale:1.045,duration:${I.duration},ease:'sine.inOut'},${I.start});`);
const envelope=JSON.parse(fs.readFileSync('assets/tutor/voice-envelope.json'));
for(let j=0;j<15;j++)for(let i=0;i<envelope.length;i++){const v=envelope[i];anim.push(`tl.to('#voicebar${j}',{scaleY:${(0.12+v.level*(.4+.6*Math.sin((j+1)*1.7+i*.6)**2)).toFixed(3)},duration:.08,ease:'none'},${v.time});`)}
'''
s=s.replace("scene('journey',",insert+"\nscene('journey',",1)
s=s.replace('for(const p of P){','for(const p of [...P,...U].sort((a,b)=>a.start-b.start)){')
p.write_text(s)
p=Path('scripts/score.py');s=p.read_text();s=s.replace('d=66.9666666667','d=np.ceil(json.loads(Path(\'assets/transcript.json\').read_text())[\'audio_duration_secs\']*30)/30');s=s.replace('starts=[0,13,27,39,53]','starts=[0,13,27,59.9,73.9]');s=s.replace('np.arange(9,61,.75)','np.arange(9,d-6,.75)').replace('np.arange(16,59,1.5)','np.arange(16,d-8,1.5)');p.write_text(s)
