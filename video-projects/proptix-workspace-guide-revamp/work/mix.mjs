// Sample mix: the voice (taken from the recording, old 7.99 s onward) + quiet v5 UI cues, -16 LUFS.
// Run from the project folder: node work/mix.mjs
import { execFileSync } from 'node:child_process';
import { renderStem, wav } from '../../../.claude/skills/proptix-editing-v5/scripts/px-sfx.mjs';

const D = 30;
// v5 per-kind offsets (dB) on top of the px-sfx defaults; glide muted.
const G = { hit: -10, resolve: -8, complete: -8, land: -9, wipe: -4, check: -10, pop: -9, rise: -4, tick: -3, swish: -3, click: -2 };
const cues = [
  { t: 2.95, kind: 'swish', what: 'cover dissolves' },
  { t: 3.35, kind: 'rise', what: 'hub window flies in' },
  { t: 4.40, kind: 'land', what: 'hub window settles' },
  { t: 4.90, kind: 'pop', i: 0, x: 700, what: 'research ring' },
  { t: 5.76, kind: 'pop', i: 1, x: 300, what: 'learning ring' },
  { t: 6.42, kind: 'pop', i: 2, x: 300, what: 'community ring' },
  { t: 7.36, kind: 'pop', i: 3, x: 300, what: 'support ring' },
  { t: 9.62, kind: 'tick', what: 'everything cascade' },
  { t: 11.62, kind: 'pop', i: 4, what: 'important areas return' },
  { t: 13.16, kind: 'click', x: 300, what: 'start here' },
  { t: 13.95, kind: 'whoosh', what: 'push into the opener' },
  { t: 14.70, kind: 'land', i: 0, x: 320, what: 'card 1 first login' },
  { t: 15.80, kind: 'land', i: 1, x: 740, what: 'card 2 pathways' },
  { t: 17.46, kind: 'land', i: 2, x: 1160, what: 'card 3 community' },
  { t: 18.70, kind: 'land', i: 3, x: 1580, what: 'card 4 help' },
  { t: 20.90, kind: 'rise', what: 'path draws' },
  { t: 21.92, kind: 'resolve', what: 'next step' },
  { t: 22.70, kind: 'wipe', what: 'light page wipes up' },
  { t: 23.60, kind: 'hit', what: 'Flip90 title' },
  { t: 26.62, kind: 'rise', what: '90-day dial sweeps' },
  { t: 27.45, kind: 'complete', what: 'dial full' },
  { t: 28.48, kind: 'tick', what: 'stages appear' },
].map(c => ({ ...c, gain: (c.gain ?? 0) + (G[c.kind] ?? 0) }));

const { L, R } = renderStem(cues, D);
wav('assets/audio/sfx.wav', L, R);
execFileSync('ffmpeg', ['-v', 'error', '-y',
  '-i', 'assets/audio/vo-sample-raw.wav', '-i', 'assets/audio/sfx.wav',
  '-filter_complex',
  `[0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad,atrim=0:${D},afade=t=out:st=29.90:d=0.10[v];[1]atrim=0:${D}[s];[v][s]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000`,
  '-c:a', 'pcm_s16le', 'assets/audio/mix.wav']);
console.log('wrote assets/audio/sfx.wav and assets/audio/mix.wav');
