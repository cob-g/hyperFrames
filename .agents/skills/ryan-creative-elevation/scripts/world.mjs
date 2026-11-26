// Creative Elevation - "The Gold Line": one persistent world; the camera is the edit.
// Spatial grammar (hold it for the whole runtime): left -> right is time (past -> now -> the goal); up is growth;
// below the waterline is the hidden work. Gold = the presenter's growth / the thing that works. The travelling
// subject is the gold head (where the presenter is now). Nothing is redrawn; one element is lit at a time.
//
// plan.world = { hook, proof, goal, method, career, promise, iceberg, enter, exit, windows? } - every act is
// optional (enter needs promise; exit needs enter). Every time is a spoken phrase ("phrase", "phrase#2",
// "phrase>", "phrase+0.2") or seconds. Geometry is fixed in world px; acts that are left out leave their region
// empty and the camera never goes there. See references/plan-format.md.
export function buildWorld(A) {
  const { plan, probe, tm, add, set, cue, focusIn, media, esc, icon, W, H, ACC, warn } = A;
  const WP = plan.world;
  const T = (v, what) => { if (v == null) return null; const r = tm(v, 0, `world ${what}`); if (r == null) throw new Error(`world: ${what} anchor not found: ${v}`); return r; };
  const CTX = 0.42, MUTED = { 'g-name': 0.24 };
  let h = '', svg = '';

  // ------------------------------------------------------------------ camera: windows = [centre x, centre y, width]
  const win = (cx, cy, w) => ({ s: +(W / w).toFixed(5), x: +(W / 2 - cx * (W / w)).toFixed(2), y: +(H / 2 - cy * (W / w)).toFixed(2) });
  const WO = WP.windows ?? {};
  const W_ = (name, def) => win(...(WO[name] ?? def));
  let cam = null, camEnd = 0, camWhat = '';
  const camTo = (t, w, dur, ease = 'power2.inOut', what = '', snd = 'whoosh') => {
    if (!cam || dur === 0) { set('#world', t, { x: w.x, y: w.y, scale: w.s }); cam = w; return; }
    if (t < camEnd - 0.01) warn(`camera move "${what}" at ${t.toFixed(2)} s starts before "${camWhat}" ends (${camEnd.toFixed(2)} s): two moves overlap - move an anchor or drop a beat`);
    camEnd = t + dur; camWhat = what;
    add('#world', t, dur, { x: cam.x, y: cam.y, scale: cam.s }, { x: w.x, y: w.y, scale: w.s }, ease);
    if (snd) cue(t + dur * 0.45, snd, { what: `camera ${what}`, gain: -5 });
    A.dry(t, `camera -> ${what} (${+dur.toFixed(2)}s)`);
    cam = w;
  };
  // ------------------------------------------------------------------ spotlight (one opacity authority per group)
  const G = new Map();
  const draw = (id, t) => { G.set(id, { on: true, op: 1, end: t }); set(`#${id}`, t, { opacity: 1 }); };
  const lit = (t, active, dur = 0.45) => {
    for (const [id, g] of G) {
      if (!g.on) continue;
      const tgt = active.includes(id) ? 1 : Math.min(CTX, MUTED[id] ?? 1);
      if (Math.abs(g.op - tgt) < 0.01) continue;
      const t0 = Math.max(t, g.end);
      add(`#${id}`, t0, dur, { opacity: g.op }, { opacity: tgt }, 'power1.inOut');
      g.op = tgt; g.end = t0 + dur;
    }
  };
  const retire = (t, id, dur = 0.35) => { const g = G.get(id); if (!g) return; const t0 = Math.max(t, g.end); add(`#${id}`, t0, dur, { opacity: g.op }, { opacity: 0 }, 'power1.in'); g.on = false; g.end = t0 + dur; };

  // ------------------------------------------------------------------ helpers (world px)
  const grp = (id, inner, z = 2) => `<div id="${id}" class="wg" style="z-index:${z}">${inner}</div>`;
  const at = (x, y, inner) => `<div style="position:absolute;left:${x}px;top:${y}px;">${inner}</div>`;
  const ctr = (x, y, inner) => `<div class="ctr" style="left:${x}px;top:${y}px">${inner}</div>`;
  const rgt = (x, y, inner) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:translateX(-100%)">${inner}</div>`;
  const path = (id, d, cls, len = true) => `<path id="${id}" d="${d}" class="${cls}"${len ? ' pathLength="1"' : ''}/>`;
  // Lines are revealed by a clip rectangle that grows left to right (attr width), not by stroke-dashoffset: on
  // this 11000 px world SVG the dash draw-on rendered as nothing until ~50 % of the draw, then the whole line at
  // once, so the travelling dot ran ahead of an invisible line. A clip edge can also follow a dot exactly.
  const DEFS = [], CL = {};
  const clipped = (key, paths, [x0, y0, x1, y1]) => {
    CL[key] = { x0: x0 - 4, w: x1 - x0 + 8 };
    DEFS.push(`<clipPath id="cl-${key}" clipPathUnits="userSpaceOnUse"><rect id="cr-${key}" x="${x0 - 4}" y="${y0 - 60}" width="0" height="${y1 - y0 + 120}"/></clipPath>`);
    return paths.map(([id, d, cls]) => `<path id="${id}" d="${d}" class="${cls}" clip-path="url(#cl-${key})" style="stroke-dasharray:none;stroke-dashoffset:0"/>`).join('');
  };
  const reveal = (key, t, dur, ease = 'power2.inOut') => add(`#cr-${key}`, t, dur, { attr: { width: 0 } }, { attr: { width: CL[key].w } }, ease);
  const revealAlong = (key, pts, t0, t1) => {   // the clip edge follows a dot travelling at constant speed along pts
    const L = pts.slice(1).map((p, k) => segLen(pts[k], p)), tot = L.reduce((a, b) => a + b, 0);
    let t = t0, w0 = pts[0][0] - CL[key].x0;
    pts.slice(1).forEach((p, k) => { const d = (t1 - t0) * L[k] / tot, w1 = (k === pts.length - 2 ? CL[key].w : p[0] - CL[key].x0); add(`#cr-${key}`, t, d, { attr: { width: w0 } }, { attr: { width: w1 } }, 'none'); t += d; w0 = w1; });
  };
  const bb = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
  const poly = pts => pts.map((p, k) => `${k ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const segLen = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const travel = (sel, pts, t0, t1, off = [0, 0]) => {   // constant speed along points
    const L = pts.slice(1).map((p, k) => segLen(pts[k], p)), tot = L.reduce((a, b) => a + b, 0);
    let t = t0;
    pts.slice(1).forEach((p, k) => { const d = (t1 - t0) * L[k] / tot; add(sel, t, d, { x: pts[k][0] + off[0], y: pts[k][1] + off[1] }, { x: p[0] + off[0], y: p[1] + off[1] }, 'none'); t += d; });
  };
  const fmt = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const goldWords = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="gold">$1</span>');

  // ------------------------------------------------------------------ geometry (world px)
  const O = [0, 0];
  const CH = [[0, 0], [150, -14], [300, 2], [450, -48], [600, -40], [750, -104], [900, -146], [1050, -132], [1200, -250], [1350, -330], [1500, -560]];
  const TD = [1500, -560], GOLD = [3100, -560], HS = [2960, -560];
  const WL = -40, SY = 60, SW = 520, SH = 360, SCR = { x: 36, y: 28, w: 448, h: 252 }, PCX = 4480;
  const stations = WP.promise?.stations ?? [];
  const SX = stations.map((_, k) => PCX - (stations.length * SW + (stations.length - 1) * 60) / 2 + k * (SW + 60));
  const CAR = WP.career?.segments ?? [], YR = WP.career?.unit ?? 200;
  const C0 = [-(CAR.reduce((a, s) => a + s.years, 0) * YR), 0];
  let x = C0[0]; const SEG = CAR.map((s, k) => { const x0 = x; x += s.years * YR; return { ...s, id: `sg${k}`, x0, x1: k === CAR.length - 1 ? 0 : x }; });

  const W_HOOK = W_('hook', [560, -200, 1920]), W_CHART = W_('chart', [750, -330, 2300]), W_GOAL = W_('goal', [2300, -560, 2200]), W_METHOD = W_('method', [2250, -300, 2300]);
  const W_WORLD = W_('world', [Math.round((C0[0] + TD[0]) / 200) * 100, -260, Math.ceil((TD[0] - C0[0] + 590) / 100) * 100]);
  const W_PROMISE = W_('promise', [PCX, 240, 2400]), W_TIP = W_('tip', [4500, -260, 1600]), W_DEEP = W_('deep', [PCX, 200, 2500]), W_DRIFT = W_('drift', [4300, 210, 2150]);
  const W_S1 = SX.length ? win(SX[0] + SCR.x + SCR.w / 2, SY + SCR.y + SCR.h / 2, SCR.w) : null;

  // ------------------------------------------------------------------ the line (one SVG in world coords)
  if (WP.career) svg += `<g id="g-ghost" class="wg">${path('p-ghost', poly([C0, O]), 'w-ghost', false)}</g>`;
  svg += `<g id="g-chart" class="wg">${clipped('chart', [['p-chart-gl', poly(CH), 'w-glow'], ['p-chart', poly(CH), 'w-line']], bb(CH))}</g>`;
  if (WP.goal) svg += `<g id="g-track" class="wg">${path('p-track-gh', poly([TD, GOLD]), 'w-ghost', false)}${clipped('track', [['p-track-gl', poly([TD, HS]), 'w-glow'], ['p-track', poly([TD, HS]), 'w-line']], bb([TD, HS]))}</g>`;
  SEG.forEach(s => {
    svg += `<g id="g-${s.id}" class="wg">${clipped(s.id, [[`p-${s.id}`, `M${s.x0} 0 L${s.x1} 0`, s.gold ? 'w-line w-thick' : 'w-past']], [s.x0, 0, s.x1, 0])}`
      + `<path d="M${s.x0} 18 L${s.x0} 34 L${s.x1} 34 L${s.x1} 18" class="w-brk"/></g>`;
  });
  if (WP.iceberg) {
    svg += `<g id="g-water" class="wg">${clipped('water', [['p-water', `M3300 ${WL} L5760 ${WL}`, 'w-water']], [3300, WL, 5760, WL])}</g>`;
    svg += `<g id="g-tip" class="wg">${clipped('tip', [['p-tip', `M4240 ${WL} L4390 -230 L4470 -300 L4560 -250 L4760 ${WL} Z`, 'w-tip']], [4240, -300, 4760, WL])}</g>`;
    svg += `<g id="g-mass" class="wg">${clipped('mass', [['p-mass', `M3460 ${WL} L3420 280 L3560 520 L4480 600 L5420 520 L5560 280 L5520 ${WL} Z`, 'w-mass']], [3420, WL, 5560, 600])}</g>`;
  }

  // ------------------------------------------------------------------ HOOK: the head, the name, the date
  const HK = WP.hook ?? {};
  const tHey = HK.dotAt ?? 0.05;
  h += grp('hd', `<div class="w-head"><i class="w-pulse" id="hp1"></i><i class="w-pulse" id="hp2"></i><i class="w-halo"></i><i class="w-dot"></i></div>`, 6);
  set('#hp1', 0, { opacity: 0 }); set('#hp2', 0, { opacity: 0 });   // the pulse rings exist only while they pulse
  [[tHey + 0.2, 'hp1'], [tHey + 0.7, 'hp2']].forEach(([t, id]) => add(`#${id}`, t, 1.3, { scale: 1, opacity: 0.9 }, { scale: 4.2, opacity: 0 }, 'power2.out'));
  set('#hd', 0, { x: O[0], y: O[1] });
  draw('hd', tHey);
  add('#hd .w-head', tHey, 0.6, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }, 'power3.out');
  cue(tHey + 0.05, 'pop', { i: 2, what: 'the head appears' });
  if (HK.name) {
    const tName = T(HK.nameAt, 'hook.nameAt'), name = String(HK.name);
    h += grp('g-name', at(0, -600, `<div class="w-kick" id="nm-k">${esc(HK.kicker ?? '')}</div><div class="w-name">${[...name].map((c, k) => c === ' ' ? ' ' : `<span id="nm${k}" style="display:inline-block">${esc(c)}</span>`).join('')}</div>`));
    draw('g-name', tName - 0.3);
    [...name].forEach((c, k) => { if (c !== ' ') focusIn(`#nm${k}`, tName - 0.12 + k * 0.05, { y: 0, x: -12, s: 1.05, blur: 16, dur: 0.4, ease: 'power2.out' }); });
    focusIn('#nm-k', tName + 0.35, { y: 10, s: 1, blur: 8, dur: 0.4 });
    cue(tName - 0.1, 'zip', { what: 'name' });
    if (name.length > 7) warn(`world.hook.name "${name}" is long for the 200 px name; keep it to one short word`);
  }
  if (HK.date) {
    const tDate = T(HK.date.at, 'hook.date.at');
    h += grp('g-date', rgt(-30, -78, `<span class="w-chip w-dark" id="dt">${esc(HK.date.text)}${HK.date.more ? `<b id="dt2">${esc(HK.date.more)}</b>` : ''}</span>`));
    draw('g-date', tDate);
    focusIn('#dt', tDate, { y: 0, x: 16, s: 0.96, blur: 8, dur: 0.38 });
    cue(tDate + 0.02, 'tick', { i: 4, what: 'date' });
    if (HK.date.more) { const tm2 = T(HK.date.moreAt, 'hook.date.moreAt'); add('#dt2', tDate, 0.01, { opacity: 0 }, { opacity: 0 }, 'none'); add('#dt2', tm2, 0.3, { opacity: 0 }, { opacity: 1 }, 'power1.out'); cue(tm2, 'tick', { i: 6, what: 'date, more' }); }
  }
  camTo(0, W_HOOK, 0);

  // ------------------------------------------------------------------ PROOF: the head climbs the growth curve with the number on its tip
  const PR = WP.proof;
  if (PR) {
    const tToday = T(PR.at, 'proof.at'), tCount = T(PR.countAt, 'proof.countAt'), tLand = tCount + (PR.countDur ?? 1.8);
    const pre = PR.prefix ?? '', suf = PR.suffix ?? '', dec = PR.decimals ?? 0;
    camTo(tToday - 0.05, W_CHART, 1.1, 'power2.inOut', 'chart');
    if (HK.date) retire(tToday + 0.3, 'g-date');
    draw('g-chart', tCount);
    revealAlong('chart', CH, tCount, tLand);   // the line's end stays under the head the whole climb
    travel('#hd', CH, tCount, tLand);
    h += grp('g-val', `<div id="val" class="w-val"><div class="w-num"><span class="nv">${esc(pre + fmt(PR.from ?? 0, dec) + suf)}</span></div><div class="w-sub" id="val-l">${esc(PR.label?.text ?? '')}</div></div>`, 5);
    draw('g-val', tCount - 0.2);
    focusIn('#val .w-num', tCount - 0.2, { y: 10, s: 0.96, blur: 10, dur: 0.35 });
    travel('#val', CH, tCount, tLand, [0, -60]);
    set('#val', 0, { x: CH[0][0], y: CH[0][1] - 60 });
    const steps = Math.round((tLand - tCount) * 30), from = PR.from ?? 0;
    for (let k = 0; k <= steps; k++) { const p = k / steps, v = from + (PR.to - from) * Math.pow(p, 1.6); set('#val .nv', tCount + p * (tLand - tCount), { innerText: pre + fmt(k === steps ? PR.to : (dec ? v : Math.round(v)), dec) + suf }); }
    for (let k = 0; k < 10; k++) cue(tCount + (tLand - tCount) * Math.pow(k / 10, 0.62), 'tick', { i: k, what: 'count' });
    cue(tLand, 'chime', { what: 'number lands' });
    add('#val .w-num', tLand, 0.45, { scale: 1.06 }, { scale: 1 }, 'power2.out');
    set('#val-l', 0, { opacity: 0 });
    if (PR.label) focusIn('#val-l', T(PR.label.at, 'proof.label.at'), { y: 8, s: 1, blur: 8, dur: 0.38 });
    lit(tCount, ['g-chart', 'hd', 'g-val']);
    if (PR.origin) {
      const tNew = T(PR.origin.at, 'proof.origin.at');
      h += grp('g-day1', at(12, 26, `<div class="w-lbl">${esc(PR.origin.label ?? 'DAY 1')}</div>`) + (PR.origin.chip ? at(12, 66, `<span class="w-chip" id="d1c">${icon('sparkle')}${esc(PR.origin.chip)}</span>`) : ''));
      draw('g-day1', tNew - 0.1);
      focusIn('#g-day1 .w-lbl', tNew - 0.1, { y: 8, s: 1, blur: 8, dur: 0.35 }); if (PR.origin.chip) focusIn('#d1c', tNew, { y: 10, s: 0.96, blur: 8, dur: 0.38 });
      cue(tNew, 'pop', { i: 5, what: 'origin' });
      lit(tNew, ['g-day1', 'g-val']);
    }
  }

  // ------------------------------------------------------------------ GOAL: from -> the track -> just short of the goal (open loop)
  const GL = WP.goal;
  if (GL) {
    camTo(T(GL.at, 'goal.at') - 0.05, W_GOAL, 1.2, 'power2.inOut', 'goal');
    const tFrom = T(GL.from.at, 'goal.from.at');
    h += grp('g-silver', at(TD[0] - 56, TD[1] - 56, `<div class="w-coin w-silver" id="cs">${esc(GL.from.letter ?? '')}</div>`) + at(TD[0] + 72, TD[1] + 48, `<div class="w-lbl" id="cs-l">${esc(GL.from.label ?? '')}</div>${GL.chip ? `<span class="w-chip w-dark" id="cs-w" style="margin-top:12px">${icon(GL.chip.icon ?? 'clock')}${esc(GL.chip.text)}</span>` : ''}`), 4);
    draw('g-silver', tFrom - 0.1);
    focusIn('#cs', tFrom - 0.1, { y: 0, s: 0.6, blur: 8, dur: 0.45, ease: 'power3.out' }); focusIn('#cs-l', tFrom + 0.1, { y: 8, s: 1, blur: 8, dur: 0.38 });
    cue(tFrom, 'pop', { i: 3, what: 'from' });
    if (GL.chip) { const tc = T(GL.chip.at, 'goal.chip.at'); set('#cs-w', 0, { opacity: 0 }); focusIn('#cs-w', tc, { y: 10, s: 0.96, blur: 8, dur: 0.38 }); cue(tc, 'tick', { i: 5, what: 'goal chip' }); }
    lit(tFrom, ['g-silver']);
    const tPlant = T(GL.plantAt ?? GL.from.at, 'goal.plantAt');   // the goal is planted as soon as it is named
    h += grp('g-gold', at(GOLD[0] - 56, GOLD[1] - 56, `<div class="w-coin w-goldghost" id="cg"><b id="cg-f"></b><span>${esc(GL.to.letter ?? '')}</span></div>`) + ctr(GOLD[0], GOLD[1] + 76, `<div class="w-lbl w-goldtxt">${esc(GL.to.label ?? '')}</div>`), 4);
    draw('g-track', tPlant); draw('g-gold', tPlant);
    add('#p-track-gh', tPlant, 0.6, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    focusIn('#g-gold > div', tPlant + 0.25, { y: 0, s: 0.9, blur: 8, dur: 0.45 }); cue(tPlant + 0.3, 'pop', { i: 7, what: 'goal, ahead' });
    lit(tPlant + 0.25, ['g-silver', 'g-gold']);
    const tAway = T(GL.reachAt, 'goal.reachAt');
    reveal('track', tAway, 1.0, 'power2.inOut');   // same duration and ease as the head's run below
    add('#hd', tAway, 1.0, { x: TD[0], y: TD[1] }, { x: HS[0], y: HS[1] }, 'power2.inOut');
    h += grp('g-gap', `<svg class="w-svg2" style="left:${HS[0]}px;top:${HS[1] - 120}px;width:${GOLD[0] - HS[0]}px;height:60px" viewBox="0 0 ${GOLD[0] - HS[0]} 60"><path d="M2 58 L2 44 L${GOLD[0] - HS[0] - 2} 44 L${GOLD[0] - HS[0] - 2} 58" class="w-brk" style="stroke:${ACC}"/></svg>` + ctr((HS[0] + GOLD[0]) / 2, HS[1] - 168, `<span class="w-chip w-goldc" id="gap-c">${esc(GL.gap ?? '')}</span>`), 5);
    draw('g-gap', tAway + 0.45);
    focusIn('#gap-c', tAway + 0.45, { y: 10, s: 0.94, blur: 8, dur: 0.4 }); cue(tAway + 0.5, 'pop', { i: 8, what: 'gap' });
    lit(tAway, ['hd', 'g-track']);
    lit(tAway + 1.0, ['g-gap', 'hd']);
    if (GL.goalAt) {
      const tGold = T(GL.goalAt, 'goal.goalAt');
      add('#cg-f', tGold, 0.35, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.15 }, 'power2.out');
      add('#cg-f', tGold + 0.4, 0.8, { opacity: 1, scale: 1.15 }, { opacity: 0, scale: 1 }, 'power2.inOut');
      cue(tGold, 'chime', { what: 'goal (still ahead)', gain: -3 });
      lit(tGold, ['g-gold', 'g-gap']);
    }
  }

  // ------------------------------------------------------------------ METHOD: the work that feeds the track; what he doesn't do drops out
  const MT = WP.method;
  if (MT) {
    const tAI = T(MT.at, 'method.at');
    camTo(tAI - 0.05, W_METHOD, 1.0, 'power2.inOut', 'method');
    const CARDS = (MT.cards ?? []).slice(0, 5);
    let cardsH = '';
    CARDS.forEach((m, k) => {
      const cx = 1700 + k * 250;
      cardsH += `<div id="ac${k}" class="w-card" style="left:${cx}px;top:-440px"><div class="w-cardin">${media(m, { t: tAI - 0.2, dur: 999, style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover' })}</div><b class="w-cardgold" id="acg${k}"></b></div>`;
      cardsH += `<div class="w-tickln" id="acl${k}" style="left:${cx + 95}px;top:-555px;height:115px"></div>`;
    });
    const midX = 1700 + (CARDS.length - 1) * 125 + 95;
    h += grp('g-ai', cardsH + (MT.chip ? ctr(midX, -40, `<span class="w-chip w-goldc" id="ai-c">${icon(MT.chip.icon ?? 'sparkle')}${esc(MT.chip.text)}</span>`) : ''), 3);
    draw('g-ai', tAI);
    CARDS.forEach((_, k) => {
      A.riseIn(`#ac${k}`, tAI + 0.05 + k * 0.09, { from: 260, over: 18, rise: 0.4, settle: 0.32, ease: 'power2.out' });
      add(`#acl${k}`, tAI + 0.3 + k * 0.09, 0.3, { scaleY: 0 }, { scaleY: 1 }, 'power2.out');
      cue(tAI + 0.1 + k * 0.09, 'pop', { i: 2 + k, what: `card ${k + 1}` });
    });
    if (MT.chip) set('#ai-c', 0, { opacity: 0 });
    lit(tAI, ['g-ai']);
    const NOT = (MT.not ?? []).slice(0, 2);
    if (NOT.length) {
      const tN = NOT.map((n, k) => T(n.at, `method.not[${k}].at`));
      h += grp('g-not', NOT.map((n, k) => at(1250 + k * 200, -160, `<div class="w-ghostcard" id="nc${k}">${icon(n.icon ?? 'x')}<div>${esc(n.text)}</div></div>`)).join('')
        + `<div class="w-strike" id="nstk" style="left:1232px;top:-14px;width:${NOT.length * 200 + 6}px"></div>`, 3);
      draw('g-not', tN[0]);
      NOT.forEach((_, k) => { focusIn(`#nc${k}`, tN[k], { y: 20, s: 0.96, blur: 8, dur: 0.4 }); cue(tN[k] + 0.05, 'pop', { i: 1 + k, what: `not ${k + 1}` }); });
      lit(tN[0], ['g-not']);
      const tStrike = T(MT.strikeAt, 'method.strikeAt');
      add('#nstk', tStrike, 0.35, { scaleX: 0 }, { scaleX: 1 }, 'power2.inOut'); cue(tStrike, 'deny', { what: 'not these', gain: -4 });
      add('#g-not > div:not(.w-strike)', tStrike + 0.45, 0.55, { y: 0 }, { y: 120 }, 'power2.in');
      retire(tStrike + 0.5, 'g-not', 0.5);
    }
    if (MT.allAt) { const tAll = T(MT.allAt, 'method.allAt'); lit(tAll, ['g-ai']); CARDS.forEach((_, k) => add(`#acg${k}`, tAll + 0.2 + k * 0.06, 0.4, { opacity: 0 }, { opacity: 1 }, 'power2.out')); }
    if (MT.chip) { const tc = T(MT.chip.at, 'method.chip.at'); focusIn('#ai-c', tc, { y: 10, s: 0.94, blur: 8, dur: 0.4 }); cue(tc, 'pop', { i: 7, what: 'method chip' }); }
    if (MT.ruler) {
      const tLen = T(MT.ruler.at, 'method.ruler.at');
      h += grp('g-ruler', `<div class="w-ruler" style="left:${midX - 175}px;top:-60px;width:350px" id="rul"><i></i><b style="left:0">${esc(MT.ruler.from)}</b><b style="right:0">${esc(MT.ruler.to)}</b></div>`, 4);
      draw('g-ruler', tLen - 0.1);
      add('#rul i', tLen - 0.1, 0.45, { scaleX: 0 }, { scaleX: 1 }, 'power2.out'); focusIn('#rul b', tLen, { y: 6, s: 1, blur: 6, dur: 0.35 });
      cue(tLen, 'tick', { i: 7, what: 'ruler' });
      if (MT.chip) set('#ai-c', tLen - 0.15, { opacity: 0 });
      lit(tLen, ['g-ruler', 'g-ai']);
    }
  }

  // ------------------------------------------------------------------ CAREER: rewind into the past; the story drawn to scale, ending at the origin
  const CR = WP.career;
  let tPayoff = null;
  if (CR && SEG.length) {
    const tNewCh = T(CR.at, 'career.at');
    camTo(tNewCh - 0.05, W_WORLD, 1.5, 'power2.inOut', 'world (rewind)');
    draw('g-ghost', tNewCh + 0.6); add('#p-ghost', tNewCh + 0.6, 0.6, { opacity: 0 }, { opacity: 1 }, 'power1.out');
    lit(tNewCh + 0.6, ['g-ghost']);
    if (CR.kicker) { const tk = T(CR.kickerAt ?? CR.at, 'career.kickerAt'); h += grp('g-about', at(C0[0], -330, `<div class="w-kick" id="ab-k">${esc(CR.kicker)}</div>`), 3); draw('g-about', tk); focusIn('#ab-k', tk, { y: 10, s: 1, blur: 8, dur: 0.4 }); }
    h += grp('cd', `<div class="w-head w-cdot"><i class="w-halo"></i><i class="w-dot"></i></div>`, 6);
    set('#cd', 0, { x: C0[0], y: 0 });
    SEG.forEach((s, k) => {
      const a = T(s.from, `career.segments[${k}].from`), b = T(s.to, `career.segments[${k}].to`), mid = (s.x0 + s.x1) / 2;
      const tLbl = T(s.labelAt ?? s.from, `career.segments[${k}].labelAt`), tYrs = s.yrsAt != null ? T(s.yrsAt, `career.segments[${k}].yrsAt`) : null;
      if (k === 0) { camTo(T(s.camAt ?? s.from, 'career.segments[0].camAt') - (s.camAt ? 0 : 0.75), win(s.camX ?? mid, -120, 2200), 1.0, 'power2.inOut', s.label); draw('cd', a - 0.1); add('#cd .w-head', a - 0.1, 0.4, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1 }, 'power3.out'); }
      else if (s.camAt) camTo(T(s.camAt, `career.segments[${k}].camAt`), win(s.camX ?? mid, -120, 2200), s.camDur ?? 1.0, 'power2.inOut', s.label);
      draw(`g-${s.id}`, a); reveal(s.id, a, b - a, 'none');   // same timing as the career dot
      add(`#g-${s.id} .w-brk`, 0, 0.01, { opacity: 0 }, { opacity: 0 }, 'none');
      if (tYrs != null) add(`#g-${s.id} .w-brk`, tYrs - 0.1, 0.35, { opacity: 0 }, { opacity: 1 }, 'power1.out');
      add('#cd', a, b - a, { x: s.x0, y: 0 }, { x: s.x1, y: 0 }, 'none');
      const short = s.x1 - s.x0 < 320;
      // a short (recent) segment's label sits right-aligned over it; when it would hit the previous segment's
      // label, it lifts above the row on a longer leader
      const lw = txt => String(txt).length * 26 + 10, prev = SEG[k - 1];
      const lift = short && prev && (s.x1 - 24 - lw(s.label)) < ((prev.x1 - prev.x0 < 320 ? prev.x1 - 24 : (prev.x0 + prev.x1) / 2 + lw(prev.label) / 2) + 24);
      const ly = lift ? -300 : -220;
      const lbl = short
        ? rgt(s.x1 - 24, ly, `<div class="w-lbl2${s.gold ? ' w-goldtxt' : ''}" id="l-${s.id}">${esc(s.label)}</div>`) + `<div class="w-lead" style="left:${mid}px;top:${ly + 70}px;height:${-ly - 90}px"></div>`
        : ctr(mid, -205, `<div class="w-lbl2${s.gold ? ' w-goldtxt' : ''}" id="l-${s.id}">${esc(s.label)}</div>`) + (s.sub ? ctr(mid, -128, `<div class="w-sub" id="s-${s.id}">${esc(s.sub)}</div>`) : '');
      const yrs = s.yrs ? (short ? rgt(s.x1 - 16, 52, `<div class="w-yrs${s.gold ? ' w-goldtxt' : ''}" id="y-${s.id}">${esc(s.yrs)}</div>`) : ctr(mid, 52, `<div class="w-yrs${s.gold ? ' w-goldtxt' : ''}" id="y-${s.id}">${esc(s.yrs)}</div>`)) : '';
      h += grp(`t-${s.id}`, lbl + yrs, 3);
      draw(`t-${s.id}`, Math.min(a, tLbl) - 0.15);
      if (s.yrs) set(`#y-${s.id}`, 0, { opacity: 0 });
      focusIn(`#l-${s.id}`, tLbl - 0.15, { y: 10, s: 1, blur: 10, dur: 0.42 });
      if (s.sub && !short) focusIn(`#s-${s.id}`, a, { y: 8, s: 1, blur: 8, dur: 0.38 });
      if (s.yrs && tYrs != null) { focusIn(`#y-${s.id}`, tYrs - 0.1, { y: 8, s: 0.96, blur: 8, dur: 0.38 }); cue(tYrs, 'tick', { i: 6, what: s.yrs }); }
      cue(tLbl - 0.1, 'pop', { i: s.gold ? 9 : 4, what: s.label });
      lit(Math.min(a, tLbl) - 0.15, [`g-${s.id}`, `t-${s.id}`, 'cd']);
      if (s.chip) {
        const tc = T(s.chip.at, `career.segments[${k}].chip.at`);
        h += grp(`ch-${s.id}`, ctr(mid, -330, `<span class="w-chip w-dark" id="chc-${s.id}">${icon(s.chip.icon ?? 'star')}${esc(s.chip.text)}</span>`), 3);
        draw(`ch-${s.id}`, tc - 0.1); focusIn(`#chc-${s.id}`, tc - 0.1, { y: 10, s: 0.96, blur: 8, dur: 0.38 }); cue(tc, 'tick', { i: 8, what: s.chip.text });
        lit(tc - 0.1, [`g-${s.id}`, `t-${s.id}`, 'cd', `ch-${s.id}`]);
      }
      if (s.gold) { add('#cd .w-dot', a, 0.4, { backgroundColor: '#e9ebf0' }, { backgroundColor: ACC }, 'power1.out'); add('#cd .w-halo', a, 0.4, { borderColor: 'rgba(233,235,240,0.5)' }, { borderColor: ACC }, 'power1.out'); }
      if (k === SEG.length - 1) retire(b + 0.3, 'cd', 0.3);   // the career dot arrives at the origin and becomes the chart's start
    });
    if (CR.payoffAt) {   // pull back to the whole world: the long build, then the spike
      tPayoff = T(CR.payoffAt, 'career.payoffAt');
      camTo(tPayoff - 0.5, W_WORLD, 1.2, 'power2.inOut', 'world (payoff)');
      const last = SEG[SEG.length - 1];
      lit(tPayoff, [`g-${last.id}`, `t-${last.id}`, 'g-chart', 'g-val', 'hd']);
    }
    if (SEG.length > 5) warn('world.career has more than 5 segments: labels will crowd; merge the early ones');
  }

  // ------------------------------------------------------------------ PROMISE: the stations, ghosted (open loop)
  const PM = WP.promise;
  let scrInfo = null;
  if (PM && SX.length) {
    const tVideo = T(PM.at, 'promise.at'), tLandP = tVideo + 1.4;
    camTo(tVideo, W_PROMISE, 1.4, 'power2.inOut', 'promise');
    const sc = plan.screen; scrInfo = probe(sc.src);
    const crop = sc.crop ?? [0, 0, scrInfo.w, scrInfo.h], k0 = SCR.w / crop[2];
    stations.forEach((s, k) => {
      const scr = k === 0
        ? `<div class="w-scr" id="sc0" style="left:${SCR.x}px;top:${SCR.y}px;width:${SCR.w}px;height:${SCR.h}px">${media(sc.src, { t: tVideo - 0.3, dur: 999, ms: tVideo - 0.3 + (sc.mediaStart ?? 0), id: 'scv0', style: `position:absolute;left:${(-crop[0] * k0).toFixed(2)}px;top:${(-crop[1] * k0).toFixed(2)}px;width:${(scrInfo.w * k0).toFixed(2)}px;height:${(scrInfo.h * k0).toFixed(2)}px` })}</div><i class="w-veil" id="sv0" style="left:${SCR.x}px;top:${SCR.y}px;width:${SCR.w}px;height:${SCR.h}px"></i>`
        : `<div class="w-scr w-scrghost" style="left:${SCR.x}px;top:${SCR.y}px;width:${SCR.w}px;height:${SCR.h}px">${icon(s.icon ?? 'sparkle')}</div>`;
      h += grp(`st${k}`, `<div class="w-st" id="sti${k}" style="left:${SX[k]}px;top:${SY}px;width:${SW}px;height:${SH}px"><b class="w-ston" id="ston${k}"></b>${scr}<div class="w-stn">${esc(s.n ?? String(k + 1).padStart(2, '0'))}</div><div class="w-stl" id="stl${k}">${esc(s.label)}</div></div>`, 4);
    });
    if (PM.title) h += grp('g-title', ctr(PCX, 452, `<div class="w-kick" style="font-size:22px" id="tt-k">${esc(PM.kicker ?? '')}</div>`) + ctr(PCX, 486, `<div class="w-title" id="tt">${goldWords(PM.title)}</div>`), 4);
    stations.forEach((_, k) => { draw(`st${k}`, tLandP - 0.5 + k * 0.08); A.riseIn(`#sti${k}`, tLandP - 0.5 + k * 0.08, { from: 220, over: 26, rise: 0.36, settle: 0.34, ease: 'power2.out' }); });
    cue(tLandP - 0.4, 'whoosh', { what: 'stations', gain: -6 });
    if (PM.title) { draw('g-title', tLandP - 0.2); focusIn('#tt-k', tLandP - 0.2, { y: 8, s: 1, blur: 8, dur: 0.38 }); focusIn('#tt', tLandP - 0.1, { y: 12, s: 1.02, blur: 14, dur: 0.5 }); lit(tLandP - 0.1, ['g-title']); }
    stations.forEach((s, k) => {
      set(`#stl${k}`, 0, { opacity: 0.35 });
      if (s.at == null) return;
      const t = T(s.at, `promise.stations[${k}].at`);
      add(`#stl${k}`, t - 0.05, 0.35, { opacity: 0.35 }, { opacity: 1 }, 'power1.out');
      add(`#sti${k}`, t - 0.05, 0.4, { scale: 1.035 }, { scale: 1 }, 'power2.out');
      cue(t, 'pop', { i: 4 + k * 2, what: `station ${k + 1}` });
      lit(t - 0.05, [`st${k}`]);
    });
    if (stations.length > 4) warn('world.promise has more than 4 stations: they will run off the promise window');
  }

  // ------------------------------------------------------------------ ICEBERG: the tip everyone sees, then the dive to the stations
  const IB = WP.iceberg;
  if (IB) {
    if (!PM) warn('world.iceberg needs world.promise (the stations are the hidden mass)');
    const tMore = T(IB.at, 'iceberg.at');
    camTo(tMore - 0.05, W_TIP, 1.1, 'power2.inOut', 'the tip');
    draw('g-water', tMore + 0.2); reveal('water', tMore + 0.2, 0.9, 'power2.inOut'); cue(tMore + 0.3, 'draw', { what: 'waterline' });
    draw('g-tip', tMore + 0.8); reveal('tip', tMore + 0.8, 0.8, 'power2.inOut');
    const TIP = (IB.tip ?? []).slice(0, 2);
    h += grp('g-tipc', TIP.map((c, k) => (k === 0 ? rgt(4250, -200, `<span class="w-chip w-dark w-big" id="tc0">${icon(c.icon ?? 'phone')}${esc(c.text)}</span>`) : at(4750, -200, `<span class="w-chip w-dark w-big" id="tc1">${icon(c.icon ?? 'film')}${esc(c.text)}</span>`))).join('')
      + (IB.note ? ctr(4470, -410, `<div class="w-lbl w-ok" id="tc2">${esc(IB.note.text)}</div>`) : ''), 5);
    const tTip = TIP.map((c, k) => T(c.at, `iceberg.tip[${k}].at`));
    if (TIP.length) {
      draw('g-tipc', tTip[0]);
      TIP.forEach((_, k) => { if (k) set(`#tc${k}`, 0, { opacity: 0 }); focusIn(`#tc${k}`, tTip[k], { y: 0, x: k ? -20 : 20, s: 0.96, blur: 8, dur: 0.4 }); cue(tTip[k] + 0.05, 'pop', { i: 3 + k * 2, what: `tip ${k + 1}` }); });
    }
    if (IB.note) { const tn = T(IB.note.at, 'iceberg.note.at'); set('#tc2', 0, { opacity: 0 }); focusIn('#tc2', tn, { y: 8, s: 1, blur: 8, dur: 0.38 }); cue(tn + 0.05, 'check', { i: 4, what: 'note', gain: -4 }); }
    lit(tMore + 0.8, ['g-tip', 'g-water']);
    if (TIP.length) lit(tTip[0], ['g-tip', 'g-tipc']);
    const tDive = T(IB.diveAt, 'iceberg.diveAt'), tMass = T(IB.massAt ?? IB.diveAt, 'iceberg.massAt');
    camTo(tDive - 0.05, W_DEEP, 1.7, 'power2.inOut', 'the dive');
    draw('g-mass', tMass); reveal('mass', tMass, 1.3, 'power2.inOut'); cue(tMass + 0.1, 'land', { what: 'the hidden mass' });
    lit(tMass, ['g-mass', ...stations.map((_, k) => `st${k}`), 'g-title']);
    if (IB.driftAt) camTo(T(IB.driftAt, 'iceberg.driftAt'), W_DRIFT, 3.0, 'sine.inOut', 'drift', null);
  }

  // ------------------------------------------------------------------ ENTER: station 01 lights; the camera goes through its screen into the app
  const EN = WP.enter;
  let SWAP_IN = null, SWAP_OUT = null;
  if (EN && W_S1) {
    const tLight = T(EN.lightAt, 'enter.lightAt'), tPush = T(EN.pushAt, 'enter.pushAt'), tLandApp = T(EN.landAt, 'enter.landAt');
    if (tLandApp - tPush < 1.2) warn(`world.enter: the push into the app is only ${(tLandApp - tPush).toFixed(2)} s; give it 1.5-2.5 s`);
    add('#ston0', tLight, 0.45, { opacity: 0 }, { opacity: 1 }, 'power2.out'); cue(tLight, 'chime', { what: 'station 01 lights', gain: -4 });
    add('#sv0', tLight, 0.5, { opacity: 0.62 }, { opacity: 0 }, 'power1.out');
    lit(tLight, ['st0']);
    camTo(tPush, W_S1, tLandApp - tPush, 'power2.inOut', 'into station 01', 'whoosh');
    add('#sc0', tLandApp - 0.6, 0.6, { borderRadius: 12 }, { borderRadius: 0 }, 'power1.in');
    SWAP_IN = +tLandApp.toFixed(3);
    set('#cam', SWAP_IN + 0.02, { opacity: 0 });   // the station screen fills the frame exactly: swap to the real recording
    const EX = WP.exit;
    if (EX) {
      SWAP_OUT = +T(EX.at, 'exit.at').toFixed(3);
      set('#cam', SWAP_OUT, { opacity: 1 });
      add('#sc0', SWAP_OUT + 0.1, 0.8, { borderRadius: 0 }, { borderRadius: 12 }, 'power1.out');
      if (EX.home !== true) {   // intro-only edits: pull back to the dive / promise window and relight the title (full edits end on an endslate instead; the story 'home' ending is opt-in)
        camTo(SWAP_OUT + 0.02, WP.iceberg ? W_DEEP : W_PROMISE, 2.3, 'power2.inOut', 'back to the world');
        lit(SWAP_OUT + 0.4, ['st0']);
        if (EX.titleAt) { const tw = Math.max(T(EX.titleAt, 'exit.titleAt') - 0.05, SWAP_OUT + 2.4); lit(tw, ['g-title', 'st0', ...(WP.iceberg ? ['g-mass'] : [])]); cue(tw + 0.05, 'chime', { what: 'title again', gain: -3 }); }
      } else {
        // The story's ending (default). 1) Out of the app to the stations, framed clean: the iceberg said its piece
        // and retires, so nothing from an earlier act crowds the last shots. 2) Station 01 is ticked gold (this video
        // covered it); 02 and 03 stay ghosted. 3) The camera goes home to the gold head, still parked $X short of
        // the ghost coin: it pulses like the opening and the coin glints once ahead - the story closes on the image it
        // opened on, and the goal stays open. The plan's fadeOut takes it to black.
        ['g-tipc', 'g-tip', 'g-water', 'g-mass'].forEach(id => retire(SWAP_OUT, id));
        camTo(SWAP_OUT + 0.02, W_PROMISE, 2.0, 'power2.inOut', 'back to the stations');
        lit(SWAP_OUT + 0.4, ['st0', 'g-title']);
        const tDone = EX.doneAt != null ? T(EX.doneAt, 'exit.doneAt') : SWAP_OUT + 1.5;
        h += grp('g-done', ctr(SX[0] + SW - 4, SY - 44, `<div class="w-done" id="dn0">${icon('check')}</div>`), 7);
        draw('g-done', tDone);
        focusIn('#dn0', tDone, { y: -16, s: 1.25, blur: 10, dur: 0.45, ease: 'power3.out' });
        cue(tDone + 0.05, 'check', { what: 'station 01 done', gain: -2 });
        lit(tDone, ['st0', 'g-done', 'g-title']);
        if (WP.goal) {
          const tHome = Math.max(camEnd + 0.15, tDone + 0.9);
          camTo(tHome, W_GOAL, 1.8, 'power2.inOut', 'home: where he is now');
          ['g-done', 'g-title', 'st0'].forEach(id => retire(tHome + 0.9, id));
          lit(tHome + 0.5, ['hd', 'g-gold', 'g-gap', 'g-track']);
          const tp = tHome + 1.6;
          [[tp, 'hp1'], [tp + 0.5, 'hp2']].forEach(([t, id]) => add(`#${id}`, t, 1.3, { scale: 1, opacity: 0.9 }, { scale: 4.2, opacity: 0 }, 'power2.out'));
          cue(tp, 'pop', { i: 2, what: 'the head pulses (as in the opening)', gain: -3 });
          add('#cg-f', tp + 0.3, 0.35, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.15 }, 'power2.out');
          add('#cg-f', tp + 0.7, 0.8, { opacity: 1, scale: 1.15 }, { opacity: 0, scale: 1 }, 'power2.inOut');
          cue(tp + 0.3, 'chime', { what: 'the goal, still ahead', gain: -5 });
          A.dry(tp, 'ending: the head pulses, the goal glints ahead');
        }
      }
    }
  }

  const html = `<div id="cam"><div id="cbg"></div><div id="world">
<div class="w-ground"></div>
<svg class="w-svg" style="left:-${4400 + Math.max(0, -C0[0] - 3800)}px;top:-1700px;width:${11000 + Math.max(0, -C0[0] - 3800)}px;height:3400px" viewBox="-${4400 + Math.max(0, -C0[0] - 3800)} -1700 ${11000 + Math.max(0, -C0[0] - 3800)} 3400"><defs>${DEFS.join('')}</defs>${svg}</svg>
${h}
</div></div>`;
  return { html, SWAP_IN, SWAP_OUT };
}
