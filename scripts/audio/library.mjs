#!/usr/bin/env node
// Local-first audio assets. Catalog commands only search/download; never generate.
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, renameSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolveSfx } from '../../vendor/hyperframes-media/audio/scripts/lib/sfx.mjs';
import { downloadTo } from '../../vendor/hyperframes-media/audio/scripts/lib/heygen.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const library = join(root, 'raw-media/hyperframes-audio/sfx');
const args = process.argv.slice(2);
const command = args.shift() || 'help';
function flag(name, fallback) {
  const i = args.indexOf('--' + name);
  if (i < 0) return fallback;
  if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`--${name} needs a value`);
  return args[i + 1];
}
function heygen() {
  const local = join(homedir(), '.local/bin/heygen');
  return existsSync(local) ? local : 'heygen';
}
function runHeygen(argv) {
  const r = spawnSync(heygen(), argv, { encoding: 'utf8', timeout: 45000 });
  if (r.error?.code === 'ENOENT') throw new Error('Install HeyGen using https://developers.heygen.com/cli');
  if (r.status !== 0) {
    let detail;
    try { detail = JSON.parse(r.stdout || r.stderr)?.error; } catch {}
    if (detail?.code === 'auth_error') throw new Error('HeyGen sign-in required. Run: npm run audio:login');
    throw new Error(`HeyGen catalog request failed (${detail?.code || 'CLI error'}). Check: npm run audio:status`);
  }
  return JSON.parse(r.stdout);
}
function probe(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', file], { encoding: 'utf8' });
  const duration = r.status === 0 ? Number(JSON.parse(r.stdout).format?.duration) : NaN;
  if (!(duration > 0)) throw new Error(`Not a readable audio file: ${file}`);
  return duration;
}
function numeric(name, fallback, max = Infinity) {
  const n = Number(flag(name, fallback));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new Error(`Invalid --${name}`);
  return n;
}
function record(project, entry) {
  const folder = join(project, 'assets/audio-library');
  mkdirSync(folder, { recursive: true });
  const dest = join(folder, 'manifest.json');
  const records = existsSync(dest) ? JSON.parse(readFileSync(dest, 'utf8')) : [];
  if (!Array.isArray(records)) throw new Error('Existing audio-library manifest is not an array');
  const index = records.findIndex(e => e.file === entry.file && e.start === entry.start);
  if (index >= 0) records[index] = entry; else records.push(entry);
  writeFileSync(dest, JSON.stringify(records, null, 2) + '\n');
  console.log(JSON.stringify(entry, null, 2));
  const clipId = 'audio-' + createHash('sha256').update(entry.file + ':' + entry.start).digest('hex').slice(0, 12);
  console.log(`\nReady for a separate audio track (choose an unused track index):\n<audio id="${clipId}" src="${entry.file}" data-start="${entry.start}" data-duration="${entry.duration}" data-track-index="91" data-volume="${entry.volume}"></audio>`);
}
async function main() {
  if (command === 'login') {
    const r = spawnSync(heygen(), ['auth', 'login', '--oauth'], { stdio: 'inherit' });
    process.exitCode = r.status ?? 1;
    return;
  }
  if (command === 'status') {
    const manifest = JSON.parse(readFileSync(join(library, 'manifest.json'), 'utf8'));
    const available = Object.values(manifest).filter(e => existsSync(join(library, e.file))).length;
    console.log(`Local SFX: ${available}/${Object.keys(manifest).length} available; no account required.`);
    try { runHeygen(['auth', 'status']); console.log('HeyGen catalog: authenticated.'); }
    catch (e) { console.log(`HeyGen catalog: ${e.message}`); }
    return;
  }
  if (command === 'list') {
    const manifest = JSON.parse(readFileSync(join(library, 'manifest.json'), 'utf8'));
    for (const [name, e] of Object.entries(manifest)) console.log(`${name.padEnd(20)} ${String(e.duration).padStart(5)}s  ${e.description}`);
    return;
  }
  if (!['sfx', 'music', 'search'].includes(command)) {
    if (command !== 'help') throw new Error(`Unknown command: ${command}`);
    console.log('Audio library: list | status | login | sfx --name whoosh-short --project <dir> [--at 3.5] [--volume .2] | search --query "ambient tech" [--type music|sound_effects] | music --query "ambient tech" --project <dir> [--pick 1]');
    return;
  }
  const start = numeric('at', 0);
  const volume = numeric('volume', command === 'sfx' ? .25 : .12, 1);
  const projectArg = flag('project');
  if (command !== 'search' && !projectArg) throw new Error('--project is required; existing edits are never changed automatically');
  const project = projectArg && resolve(projectArg);
  if (project && !existsSync(project)) throw new Error('Project directory does not exist');
  if (command === 'sfx') {
    const name = flag('name');
    const manifest = JSON.parse(readFileSync(join(library, 'manifest.json'), 'utf8'));
    if (!name || !manifest[name]) throw new Error('Choose an exact SFX name from: npm run audio:list');
    const existing = join(project, 'assets/sfx', manifest[name].file);
    if (existsSync(existing) && !readFileSync(existing).equals(readFileSync(join(library, manifest[name].file)))) throw new Error('A different SFX already uses that filename; choose a separate project to preserve it');
    const result = await resolveSfx({ cues: [{ id: name, name }], heygenOK: false, headers: {}, hyperframesDir: project, sfxLibDir: library });
    if (!result.sfx.length) throw new Error(result.anomalies.join('; '));
    const cue = result.sfx[0];
    copyFileSync(join(library, 'CREDITS.md'), join(project, 'assets/sfx/HYPERFRAMES-CREDITS.md'));
    record(project, { kind: 'sfx', name, source: 'HyperFrames bundled SFX', file: cue.file, start, volume, duration: probe(join(project, cue.file)), license: 'Pixabay Content License; see assets/sfx/HYPERFRAMES-CREDITS.md' });
    return;
  }
  const query = flag('query');
  if (!query?.trim()) throw new Error('--query is required');
  const type = flag('type', 'music');
  if (!['music', 'sound_effects'].includes(type)) throw new Error('--type must be music or sound_effects');
  const argv = ['audio', 'sounds', 'list', '--query', query, '--type', type, '--limit', '5'];
  if (type === 'sound_effects') argv.push('--min-score', '.4');
  const payload = runHeygen(argv);
  const tracks = Array.isArray(payload.data) ? payload.data : [];
  if (!tracks.length) throw new Error('No catalog matches; try a more specific description');
  if (command === 'search') {
    console.log(JSON.stringify(tracks.map(({ id, name, description, duration, score }, i) => ({ pick: i + 1, id, name, description, duration, score })), null, 2));
    return;
  }
  const pick = numeric('pick', 1, tracks.length);
  if (!Number.isInteger(pick) || pick < 1) throw new Error('--pick must be a result number starting at 1');
  const track = tracks[pick - 1];
  if (!track.audio_url) throw new Error('Catalog result has no download URL');
  const key = createHash('sha256').update(String(track.id || query)).digest('hex').slice(0, 16);
  const file = `assets/audio-library/${type}-${key}.mp3`;
  const target = join(project, file);
  if (!existsSync(target)) {
    const temp = target + '.part';
    await downloadTo(track.audio_url, temp);
    probe(temp);
    renameSync(temp, target);
  }
  record(project, { kind: type, name: track.name, catalogId: track.id, query, source: 'HeyGen audio catalog', file, start, volume, duration: probe(target), license: 'Subject to HeyGen catalog terms for the selected asset' });
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
