#!/usr/bin/env node
// Back up video-projects to git without the heavy media.
// Picks code and text files, plus any other file up to 5 MB.
// Skips videos, secrets, caches, logs and dependency folders.
// video-projects/ stays in .gitignore, so the picked files are force-added:
// run this again to pick up files created since the last backup.
// Usage: node scripts/backup-video-projects.mjs [--dry-run] [project ...]
import { readdirSync, lstatSync, existsSync } from 'node:fs';
import { resolve, dirname, join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = join(root, 'video-projects');
const MB = 1024 * 1024;
const SMALL_LIMIT = 5 * MB; // non-text files above this stay local
const TEXT_LIMIT = 50 * MB; // GitHub warns above 50 MB
const VIDEO = new Set(['.mp4', '.mov', '.mkv', '.webm', '.m4v', '.avi']);
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.cjs', '.ts', '.jsx', '.tsx', '.json', '.md', '.txt',
  '.srt', '.vtt', '.py', '.sh', '.yml', '.yaml', '.csv', '.tsv', '.svg', '.xml', '.edl', '.toml']);
const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', '.venv-tts', 'venv', '__pycache__', 'tmp', 'cache', '.cache']);
const SKIP_FILE = /^(\.DS_Store|Thumbs\.db|\.env(\..*)?|.*\.(env|pem|key|pyc|log|zip))$/i;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const only = args.filter(a => !a.startsWith('--'));
if (!existsSync(base)) { console.error('No video-projects folder.'); process.exit(1); }
const projects = only.length ? only
  : readdirSync(base, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();

function pick(dir, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) pick(p, out); continue; }
    if (!e.isFile() || SKIP_FILE.test(e.name)) continue;
    const ext = extname(e.name).toLowerCase();
    if (VIDEO.has(ext)) continue;
    const size = lstatSync(p).size;
    if (size > (TEXT.has(ext) ? TEXT_LIMIT : SMALL_LIMIT)) continue;
    out.push({ path: relative(root, p), size });
  }
  return out;
}

let totalFiles = 0, totalBytes = 0;
for (const name of projects) {
  const dir = join(base, name);
  if (!existsSync(dir)) { console.error(`Missing project: ${name}`); process.exitCode = 1; continue; }
  const files = pick(dir, []);
  const bytes = files.reduce((s, f) => s + f.size, 0);
  totalFiles += files.length; totalBytes += bytes;
  console.log(`${(bytes / MB).toFixed(1).padStart(8)} MB ${String(files.length).padStart(6)} files  ${name}`);
  if (dryRun) continue;
  for (let i = 0; i < files.length; i += 200) {
    const batch = files.slice(i, i + 200).map(f => f.path);
    const r = spawnSync('git', ['--literal-pathspecs', 'add', '-f', '--', ...batch], { cwd: root, encoding: 'utf8' });
    if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  }
}
console.log(`${dryRun ? 'Would add' : 'Added'} ${totalFiles} files, ${(totalBytes / MB).toFixed(0)} MB.`);
