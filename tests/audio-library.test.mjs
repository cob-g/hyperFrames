import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const helper = resolve('scripts/audio/library.mjs');
const installed = existsSync('raw-media/hyperframes-audio/sfx/whoosh-short.mp3');
function run(args) {
  return spawnSync(process.execPath, [helper, ...args], {
    encoding: 'utf8', env: { ...process.env, HEYGEN_API_KEY: 'not-a-real-key' },
  });
}
test('offline SFX works regardless of online credentials and protects an existing asset', { skip: !installed }, () => {
  const project = mkdtempSync(join(tmpdir(), 'hf-audio-'));
  try {
    const args = ['sfx', '--name', 'whoosh-short', '--project', project, '--at', '2.5'];
    const first = run(args);
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /<audio id="audio-[a-f0-9]+"/);
    const manifest = JSON.parse(readFileSync(join(project, 'assets/audio-library/manifest.json')));
    assert.equal(manifest[0].start, 2.5);
    assert.ok(manifest[0].duration > 0);
    const file = join(project, manifest[0].file);
    writeFileSync(file, 'existing user asset');
    const second = run(args);
    assert.equal(second.status, 1);
    assert.match(second.stderr, /different SFX/);
    assert.equal(readFileSync(file, 'utf8'), 'existing user asset');
  } finally { rmSync(project, { recursive: true, force: true }); }
});
test('invalid timing is rejected before creating assets', () => {
  const project = mkdtempSync(join(tmpdir(), 'hf-audio-'));
  try {
    const r = run(['sfx', '--name', 'whoosh-short', '--project', project, '--at', '-2']);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Invalid --at/);
    assert.equal(existsSync(join(project, 'assets')), false);
  } finally { rmSync(project, { recursive: true, force: true }); }
});
