// Turn stacked-HUD OCR into kill, death, Flameshot and banner events.
// Usage: node events.mjs hud-ocr.jsonl > events.json
import fs from 'node:fs';

const FPS = 5;
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(JSON.parse)
  .sort((a, b) => a.f.localeCompare(b.f));
const N = rows.length;
const tOf = (i) => +(i / FPS).toFixed(2);

// Per-frame raw reads.
const kills = new Array(N).fill(null);
const deaths = new Array(N).fill(null);
const fsCd = new Array(N).fill(null);
const banner = new Array(N).fill('');
rows.forEach((r, i) => {
  const kda = r.t.filter((x) => x[3] < 90);
  for (const [s, , x] of kda) {
    const m = s.match(/(\d+)/);
    if (!m) continue;
    // A token can start with the sword glyph read as "x"; locate the digit by its offset.
    const digitX = x + (s.indexOf(m[1]) / Math.max(1, s.length)) * 40;
    if (digitX < 115) kills[i] = +m[1];
    else if (digitX < 200) deaths[i] = +m[1];
  }
  const fsr = r.t.filter((x) => x[3] >= 90 && x[3] < 260).map((x) => x[0]).join(' ');
  const fm = fsr.match(/^\s*(\d{1,3})\s*$/);
  if (fm && +fm[1] <= 60) fsCd[i] = +fm[1];
  banner[i] = r.t.filter((x) => x[3] >= 260).map((x) => x[0]).join(' ').toUpperCase();
});

// Smooth a monotonic counter: rolling median, then only accept rises that hold.
function counterEvents(arr, label) {
  const ev = [];
  let cur = null;
  for (let i = 0; i < N; i++) {
    const win = arr.slice(i, i + 5).filter((v) => v != null);
    if (win.length < 3) continue;
    const sorted = [...win].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)];
    if (cur == null) { cur = med; continue; }
    if (med > cur && med - cur <= 3) {
      // Find the first frame in the window that shows the new value.
      let j = i;
      while (j < i + 5 && arr[j] !== med) j++;
      ev.push({ type: label, t: tOf(j), value: med, from: cur });
      cur = med;
    }
  }
  return ev;
}

// Flameshot cast: the cooldown number appears after the button was ready (no number).
const casts = [];
for (let i = 2; i < N; i++) {
  if (fsCd[i] != null && fsCd[i] >= 40 && fsCd[i - 1] == null && fsCd[i - 2] == null) {
    const next = fsCd.slice(i, i + 10).filter((v) => v != null);
    if (next.length >= 6) casts.push({ type: 'flameshot', t: tOf(i), cd: fsCd[i] });
  }
}

const KEYS = ['HAS SLAIN', 'DOUBLE KILL', 'TRIPLE KILL', 'MANIAC', 'SAVAGE', 'SHUT DOWN',
  'KILLING SPREE', 'MONSTER KILL', 'GODLIKE', 'LEGENDARY', 'UNSTOPPABLE', 'MEGA KILL',
  'WIPED OUT', 'FIRST BLOOD', 'HAS DESTROYED'];
const banners = [];
for (let i = 0; i < N; i++) {
  const k = KEYS.find((key) => banner[i].includes(key));
  if (!k) continue;
  const last = banners[banners.length - 1];
  if (last && last.text === k && tOf(i) - last.end < 1.0) { last.end = tOf(i); continue; }
  banners.push({ type: 'banner', text: k, t: tOf(i), end: tOf(i) });
}

const out = {
  frames: N,
  kills: counterEvents(kills, 'kill'),
  deaths: counterEvents(deaths, 'death'),
  casts,
  banners,
};
console.log(JSON.stringify(out, null, 1));
