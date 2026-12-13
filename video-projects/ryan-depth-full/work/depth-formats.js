// ===== full-length formats in the depth motion language (prompt, vault, end slate; one use each) =====
function titleSpans(id, title) {
  let gold = false, k = 0;
  return String(title ?? '').split('|').map(line => line.trim().split(/\s+/).map(w => {
    const open = w.startsWith('*'), close = w.endsWith('*'); if (open) gold = true;
    const out = `<span id="${id}-w${k++}" style="display:inline-block" class="${gold ? 'gold' : ''}">${esc(w.replace(/\*/g, ''))}</span>`;
    if (close) gold = false; return out;
  }).join(' ')).join('<br>');
}
const titleWords = title => String(title ?? '').replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length;
const swingDown = (sel, t) => { const o = { transformPerspective: 1800, transformOrigin: '50% 0%' };
  add(sel, t, 0.5, { ...o, rotationX: -84, opacity: 0 }, { ...o, rotationX: 7, opacity: 1 }, 'power2.out');
  add(sel, t + 0.5, 0.34, { ...o, rotationX: 7 }, { ...o, rotationX: 0 }, 'sine.inOut'); };
R.prompt = b => {
  // the app's prompt rebuilt large: the bar swings down from its top edge; each word types in on the moment he says
  // it; @tokens flip down as gold chips; notes flip down under the bar on their words
  const words = b.words ?? [], bx = 180, bw = 1560, by = 410, bh = 140;
  let html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:${bx + 6}px;top:${by - 66}px;font-size:30px;display:flex;align-items:center;gap:14px">${icon(b.icon ?? 'sparkle')}${esc(b.kicker ?? 'Directions')}</div>
<div id="${b.id}-bar" class="pBar" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px"><div class="pRow">`;
  let prev = b.t - 0.3;
  words.forEach((w, k) => {
    const at = tm(w.at ?? w.text, prev, `beat ${b.i} word ${k}`) ?? prev + 0.3; prev = at;
    dryRows.push({ t: at, what: `${b.type}#${b.i} types "${w.text}"`, said: said(at) });
    html += `<span id="${b.id}-t${k}" class="${w.chip ? 'pChip' : 'pWord'}" style="opacity:0">${esc(w.text)}</span>`;
    if (w.chip) { flipDown(`#${b.id}-t${k}`, at - 0.04, { dur: 0.38, tp: 500 }); cue(at, 'pop', { i: 5 + k % 4, what: `token ${w.text}` }); }
    else add(`#${b.id}-t${k}`, at - 0.04, 0.16, { opacity: 0, y: 8 }, { opacity: 1, y: 0 }, 'power2.out');
  });
  html += `</div></div><div class="pNotes" style="left:${bx}px;top:${by + bh + 34}px;width:${bw}px">`;
  (b.notes ?? []).forEach((n, k) => {
    const at = pt(b, n.at, b.t + 2 + k, `note ${k}`);
    html += `<span id="${b.id}-n${k}" class="chip dark" style="display:inline-flex;height:56px;font-size:22px">${icon(n.icon ?? 'arrow')}<b class="pNt">${esc(n.token)}</b>${esc(n.text)}</span>`;
    flipDown(`#${b.id}-n${k}`, at, { dur: 0.42, tp: 600 }); cue(at, 'pop', { i: 2 + k, what: `note ${n.text}`, gain: -3 });
  });
  html += '</div>';
  swingDown(`#${b.id}-bar`, b.t + 0.08);
  flipDown(`#${b.id}-k`, b.t + 0.2, { dur: 0.42, origin: '50% 100%', from: 90 });
  cue(b.t + 0.3, 'land', { what: 'prompt bar', gain: -2 });
  enterContainer(b, { sound: null });
  return `<div id="${b.id}" class="ovl">${html}</div>`;
};
R.vault = b => {
  // a kept collection: split-flap title on the left; a gold-framed vault on the right; each tile flips down into its
  // slot on its word; a gold lock flips up onto the frame's top edge on the lock word
  const items = (b.items ?? []).slice(0, 4), fx = 960, fy = 236, fw = 800, fh = 620, tw = 340, th = 250, g = 40;
  let html = `<div class="glow" style="left:820px;top:140px;width:1080px;height:820px"></div>
<div id="${b.id}-k" class="kick" style="position:absolute;left:150px;top:350px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:150px;top:404px;font-weight:900;font-size:124px;line-height:1.02;text-transform:uppercase;white-space:nowrap">${titleSpans(b.id, b.title)}</div>
<div id="${b.id}-fr" class="vFrame" style="left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px"></div>`;
  flipDown(`#${b.id}-k`, b.t + 0.1, { dur: 0.42, origin: '50% 100%', from: 90 });
  for (let k = 0; k < titleWords(b.title); k++) flipDown(`#${b.id}-w${k}`, b.t + 0.2 + k * 0.1, { dur: 0.55, tp: 800 });
  swingDown(`#${b.id}-fr`, b.t + 0.25);
  items.forEach((it, k) => {
    const at = pt(b, it.at, b.t + 0.8 + k * 0.6, `tile ${k}`), x = fx + g + (k % 2) * (tw + g), y = fy + g + Math.floor(k / 2) * (th + g);
    html += `<div id="${b.id}-v${k}" class="vTile" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px"><div class="n">${String(k + 1).padStart(2, '0')}</div><div class="disc">${icon(it.icon ?? 'sparkle')}</div><div class="vl">${esc(it.label)}</div></div>`;
    flipDown(`#${b.id}-v${k}`, at - 0.06, { dur: 0.5, tp: 900 });
    cue(at, BUB ? 'bubble' : 'pop', { i: BUB ? k : 2 + k * 2, x, what: `vault ${it.label}` });
  });
  if (b.lock) {
    const lt = pt(b, b.lock.at, b.until - 1.2, 'lock');
    html += `<div class="ctr" style="left:${fx + fw / 2}px;top:${fy - 36}px"><span id="${b.id}-lk" class="chip goldc" style="display:inline-flex;height:72px;font-size:30px;padding:0 34px">${icon('lock')}${esc(b.lock.text)}</span></div>`;
    flipDown(`#${b.id}-lk`, lt, { dur: 0.45, origin: '50% 100%', from: 90, tp: 600 });
    add(`#${b.id}-fr`, lt + 0.38, 0.5, { boxShadow: '0 0 0px rgba(252,212,68,0)' }, { boxShadow: '0 0 60px rgba(252,212,68,0.45)' }, 'power2.out');
    cue(lt + 0.3, 'land', { what: 'vault locks' });
  }
  enterContainer(b);
  return `<div id="${b.id}" class="tko">${html}</div>`;
};
R.endslate = b => {
  // the ending (owner: simple, not story): the app tilts back and darkens (the depth overlay move), a thin gold line
  // draws out, the line of text flips down with its kicker, one glint passes, fadeOut takes it to black
  const yl = 560;
  const html = `<div id="${b.id}-k" class="kick" style="position:absolute;left:0;right:0;top:${yl - 148}px;text-align:center;font-size:28px">${esc(b.kicker ?? '')}</div>
<div style="position:absolute;left:0;right:0;top:${yl - 108}px;text-align:center"><span id="${b.id}-tt" class="esTitle">${esc(b.title ?? 'Thanks for watching')}<i id="${b.id}-gl" class="esGlint"></i></span></div>
<div id="${b.id}-ln" class="esLine" style="left:${960 - 260}px;top:${yl}px;width:520px"></div>`;
  add(`#${b.id}-ln`, b.t + 0.35, 0.6, { scaleX: 0.001 }, { scaleX: 1 }, 'power3.inOut');
  flipDown(`#${b.id}-tt`, b.t + 0.5, { dur: 0.6, tp: 1000 });
  if (b.kicker) flipDown(`#${b.id}-k`, b.t + 0.75, { dur: 0.45, origin: '50% 100%', from: 90 });
  set(`#${b.id}-gl`, 0, { opacity: 0 });
  add(`#${b.id}-gl`, b.t + 1.5, 1.0, { x: -160, opacity: 0.85 }, { x: 1500, opacity: 0.85 }, 'power2.inOut');
  set(`#${b.id}-gl`, b.t + 2.55, { opacity: 0 });
  cue(b.t + 0.6, 'chime', { what: 'end slate', gain: -3 });
  b.until = D;
  set(`#${b.id}`, b.t, { opacity: 1 });
  const o = { transformPerspective: 1800, transformOrigin: '50% 40%' };
  add('#scr', b.t, 0.6, { ...o, scale: 1, rotationX: 0, filter: 'brightness(1) blur(0px)' }, { ...o, scale: 0.9, rotationX: 9, filter: 'brightness(0.42) blur(3px)' }, 'power3.inOut');
  return `<div id="${b.id}" class="ovl" style="z-index:9">${html}</div>`;
};
