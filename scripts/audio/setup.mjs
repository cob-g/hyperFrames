#!/usr/bin/env node
// Restore the pinned upstream SFX bundle without credentials or generation.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const provenance = JSON.parse(readFileSync(join(root, 'vendor/hyperframes-media/PROVENANCE.json'), 'utf8'));
const hash = b => createHash('sha256').update(b).digest('hex');
let restored = 0;
for (const file of provenance.files.filter(f => f.path.startsWith('raw-media/'))) {
  const target = join(root, file.path);
  if (existsSync(target)) {
    if (hash(readFileSync(target)) !== file.sha256) throw new Error(`Local file differs; preserving it: ${file.path}`);
    continue;
  }
  const url = `https://raw.githubusercontent.com/heygen-com/hyperframes/${provenance.commit}/${file.source}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`Download failed: ${response.status} for ${file.source}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (hash(bytes) !== file.sha256) throw new Error(`Checksum mismatch: ${file.source}`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
  restored++;
}
console.log(`Audio bundle verified; ${restored} files restored. Run npm run audio:list.`);
