import subprocess
ff=['ffmpeg','-hide_banner','-loglevel','error','-y'];ref='assets/audio/reference-intro.wav';hook='assets/audio/hook-loop-v3.wav'
subprocess.run(ff+['-i',ref,'-i',ref,'-i',hook,'-filter_complex',
 '[0:a]atrim=duration=11.6,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=11.45:d=0.15[intro];'
 '[1:a]atrim=start=11.6:duration=4.5,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.1,afade=t=in:st=0:d=0.12,afade=t=out:st=4.30:d=0.20,adelay=16000|16000,asetpts=N/SR/TB[pre];'
 '[2:a]atrim=duration=14,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.15,afade=t=in:st=0:d=0.012,afade=t=out:st=12.5:d=1.5,adelay=28000|28000,asetpts=N/SR/TB[post];'
 '[intro][pre][post]amix=inputs=3:duration=longest:normalize=0,asetpts=N/SR/TB,apad=whole_dur=42,atrim=duration=42[out]',
 '-map','[out]','-c:a','pcm_s24le','assets/audio/music-bed-refined-v4.wav'],check=True)
print('Music bed: original intro 0–11.6, first song 16–20.5, officer break, hook resumes exactly at 28.0.')
