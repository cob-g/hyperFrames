from pathlib import Path
import json,subprocess
ff=['ffmpeg','-hide_banner','-loglevel','error','-y']
def run(args): subprocess.run(args,check=True)
D=42
run(ff+['-i','assets/footage/1779.mp4','-filter_complex',
 '[0:a]atrim=start=14.4:duration=5.066667,asetpts=PTS-STARTPTS,aresample=48000,highpass=f=80,lowpass=f=11000,volume=0.75,afade=t=in:st=0:d=0.12,afade=t=out:st=4.47:d=0.596667,adelay=11500|11500,asetpts=N/SR/TB,apad=whole_dur=42,atrim=duration=42[a]',
 '-map','[a]','-c:a','pcm_s24le','assets/audio/candid-refined-v4.wav'])
# Source starts at 10.9 s. Denoise introduced 25 ms, compensated before blend.
run(ff+['-i','editorial/officer-separated-cleaned.wav','-i','editorial/officer-raw.wav','-filter_complex',
 '[0:a]atrim=start=2.425:duration=7.533333,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.86[a];'
 '[1:a]atrim=start=2.4:duration=7.533333,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,highpass=f=100,lowpass=f=9500,volume=0.14[b];'
 '[a][b]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-18:TP=-2.8:LRA=10,aresample=48000,afade=t=in:st=0:d=0.08,afade=t=out:st=7.473333:d=0.06,adelay=20467|20467,asetpts=N/SR/TB,apad=whole_dur=42,atrim=duration=42[out]',
 '-map','[out]','-c:a','pcm_s24le','assets/audio/officer-refined-v4.wav'])
# A little real source ambience under selected shots, never under the dialogue.
amb=[('assets/footage/1780.mp4',27.0,29.1,.95,.14),('assets/footage/1780.mp4',62.0,33.866667,1.7,.12)]
args=ff[:]
for src,*_ in amb:args+=['-i',src]
parts=[]
for i,(src,media,start,dur,gain) in enumerate(amb):
 ms=round(start*1000);parts.append(f'[{i}:a]atrim=start={media}:duration={dur},asetpts=PTS-STARTPTS,aresample=48000,highpass=f=100,volume={gain},afade=t=in:st=0:d=0.09,afade=t=out:st={dur-.15}:d=0.15,adelay={ms}|{ms},asetpts=N/SR/TB[a{i}]')
parts.append(''.join(f'[a{i}]' for i in range(len(amb)))+f'amix=inputs={len(amb)}:duration=longest:normalize=0,asetpts=N/SR/TB,apad=whole_dur=42,atrim=duration=42[out]')
run(args+['-filter_complex',';'.join(parts),'-map','[out]','-c:a','pcm_s24le','assets/audio/ambience-refined-v4.wav'])
cues=[]
def cue(path,target,trim,dur,peak,gain,purpose,offset=0):
 cues.append({'file':path,'event':round(target,6),'trimStart':trim,'duration':dur,'peakAfterTrim':peak,'start':round(target+offset-peak,6),'gain':gain,'purpose':purpose})
base='assets/sfx/sulitin/'
cue(base+'riser.mp3',496/30,1.9,.64,.59,.11,'anticipate the first music/photo reveal')
# Same reel sound requested previously: four brief alternations support the tile
# build, rather than repeating a long effect or covering the music.
for i,fr in enumerate([484,488,492,496]):
 is_a=i%2==0;peak=.105 if is_a else .095
 cue('assets/sfx/instagram-reference/reel-accent-'+('a' if is_a else 'b')+'.wav',fr/30,0,.18,peak,.22,'selfie tile accent from supplied reel',.02)
cue(base+'shutter.mp3',496/30,.12,.22,.07,.17,'selfie fully reveals')
cue(base+'swoosh-fast.mp3',536/30,.05,.40,.065,.19,'first game reveal')
cue(base+'pop-whoosh.mp3',560/30,0,.18,.02,.17,'laughing reaction')
# The source phrase has finished before 28.0; this impact and the song begin at
# precisely the cut, with no pre-roll over the officer's final words.
cue('assets/sfx/impact-bass-1.mp3',28.04,1.02,.38,.04,.16,'immediate music return after officer')
for frame,name,trim,dur,peak,gain,purpose in [
 (880,'pop-whoosh',0,.18,.02,.16,'laugh lands after drop'),
 (944,'swoosh-fast',.05,.40,.065,.14,'masked close game shot'),
 (968,'pop-whoosh',0,.18,.02,.13,'smile'),
 (1048,'shutter',.12,.22,.07,.16,'brief freeze frame'),
 (1095,'swoosh-fast',.05,.40,.065,.13,'reach across the game'),
 (1159,'pop-whoosh',0,.18,.02,.13,'child reaction'),
 (1199,'shimmer',.08,.75,.025,.10,'closing family photograph')]:
 cue(base+name+'.mp3',frame/30,trim,dur,peak,gain,purpose)
args=ff[:]
for c in cues:args+=['-i',c['file']]
parts=[]
for i,c in enumerate(cues):
 ms=round(c['start']*1000);fade=max(0,c['duration']-.05)
 parts.append(f'[{i}:a]atrim=start={c["trimStart"]}:duration={c["duration"]},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={c["gain"]:.3f},afade=t=in:st=0:d=0.004,afade=t=out:st={fade:.4f}:d=0.05,adelay={ms}|{ms},asetpts=N/SR/TB[s{i}]')
parts.append(''.join(f'[s{i}]' for i in range(len(cues)))+f'amix=inputs={len(cues)}:duration=longest:normalize=0,asetpts=N/SR/TB,apad=whole_dur=42,atrim=duration=42[out]')
run(args+['-filter_complex',';'.join(parts),'-map','[out]','-c:a','pcm_s24le','assets/audio/sfx-refined-v4.wav'])
run(ff+['-i','assets/audio/music-bed-refined-v4.wav','-i','assets/audio/candid-refined-v4.wav','-i','assets/audio/officer-refined-v4.wav','-i','assets/audio/ambience-refined-v4.wav','-i','assets/audio/sfx-refined-v4.wav','-filter_complex',
 '[0:a][1:a][2:a][3:a][4:a]amix=inputs=5:duration=first:normalize=0,alimiter=limit=.85:level=false,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,atrim=duration=42[out]',
 '-map','[out]','-c:a','pcm_s24le','assets/audio/family-mix-refined-v4.wav'])
Path('editorial/sound-cues-refined-v4.json').write_text(json.dumps({'duration':D,'music':{'intro':'0–11.6','firstSong':'16–20.5','pauseForOfficer':'20.5–28.0','restart':'28.0, immediately on the visual cut'},'officer':{'source':'assets/footage/1780.mp4','sourceStart':10.9,'sourceEnd':18.433333,'start':20.466667,'end':28.0,'processing':'local vocal separation; 25 ms denoiser latency compensated; 14% raw ambience blended'},'candid':{'source':'assets/footage/1779.mp4','sourceStart':14.4,'start':11.5,'duration':5.066667},'ambience':amb,'effects':cues},indent=2)+'\n')
print('Built 42 s mix, with natural officer audio ending exactly at the 28 s song return;',len(cues),'effects.')
