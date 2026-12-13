// Shop / build-panel intervals from the HUD OCR (hud-ocr.jsonl at 5 fps), padded 0.1 s,
// ready to paste into edit.json "skip_src". MLBB's dark-panel pixel detector misfires on
// dark river water; reading the panel's words does not.
// usage: node shop_intervals.mjs hud-ocr.jsonl [--fps 5] > shop-intervals.json
import fs from 'node:fs';

const fps = process.argv.includes('--fps') ? +process.argv[process.argv.indexOf('--fps') + 1] : 5;
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse).sort((a, b) => a.f.localeCompare(b.f));
const re = /Purchase|Recommend|Builds|Build Path|Equipment|Simple Mode|Jungling|Roaming/i;
const iv = [];
let s = null;
rows.forEach((r, i) => {
  const hit = re.test(r.t.map((x) => x[0]).join(' ')), t = i / fps;
  if (hit && s === null) s = t;
  if (!hit && s !== null) { iv.push([+(s - 0.1).toFixed(2), +(t + 0.1).toFixed(2)]); s = null; }
});
console.log(JSON.stringify(iv));
console.error(`${iv.length} shop intervals`);
