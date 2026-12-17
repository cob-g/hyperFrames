(function () {
  const P = window.HYPE_PLAN, H = window.HypeMask;
  const F = 1 / 30;
  const T = (id, frames = 0) => {
    const s = P.states.find(x => x.id === id);
    if (!s) throw new Error('No state ' + id);
    return Math.round((s.at + frames * F) * 1000) / 1000;
  };
  const $ = id => document.getElementById(id);
  const band = $('band'), cam = $('cam'), zoom = $('zoom'), pop = $('pop'), full = $('full');
  const W = 1080, Hh = 608;
  // cam takes punches and shakes; zoom takes stepped zooms and the invert strobe; band takes tilts.
  const win = (id, outline) => H.window($('L-' + id), { width: W, height: Hh, outline: outline && { parent: zoom, color: outline.color, width: outline.width || 2, z: outline.z } });
  const tl = gsap.timeline({ paused: true });
  const tap = (id, from = 1.03, dur = 0.18) => H.punch(tl, cam, T(id), { from, dur });

  // A. Ignition: a slow glide around the seated rider; every layer until the drop shares this pan.
  tl.fromTo('.pan-hero', { scale: 1.05, x: 0 }, { scale: 1.16, x: -30, duration: T('drop'), ease: 'sine.inOut' }, 0);
  H.flash(tl, $('flash'), T('impact'), { peak: 0.6, dur: 0.15 });
  H.punch(tl, cam, T('impact'), { from: 1.06, dur: 0.4 });
  H.strips(tl, win('glint'), { at: T('glint'), ys: [178], height: 56 });
  H.strips(tl, win('glint2'), { at: T('glint-2'), ys: [500], height: 30 });

  // B. Colour slats: one bar per tick, each the same shot in another look.
  const slatStates = ['slat-1', 'slat-2', 'slat-3', 'slat-4', 'slat-5', 'slat-6'];
  const top = 30, pitch = (578 - top) / 6, bar = pitch * 0.74;
  slatStates.forEach((sid, i) => {
    const w = win('s' + (i + 1), { color: '#d83a2e', z: 36 });
    const inset = 22 + (i * 37) % 48, bw = W - inset * 2, fromLeft = i % 2 === 0;
    const r = w.rect({ x: fromLeft ? inset : inset + bw, y: top + i * pitch, width: 0, height: bar });
    tl.to(r, { attr: fromLeft ? { width: bw } : { x: inset, width: bw }, duration: 0.2, ease: 'expo.out' }, T(sid));
    tap(sid, 1.025, 0.15);
    w.end(tl, T('glitch'));
  });

  // C. Break-up: the slats shatter into thermal and mosaic blocks that jump every 16th; one negative strobe.
  const jumps = [T('glitch'), T('glitch', 3), T('strobe'), T('strobe', 3)];
  H.blocks(tl, win('gl-a'), { times: jumps, count: 7, seed: 21, minW: 90, maxW: 320, minH: 30, maxH: 110 });
  H.blocks(tl, win('gl-b'), { times: jumps, count: 4, seed: 34, region: [240, 30, 600, 500], minW: 80, maxW: 240, minH: 50, maxH: 160 });
  tap('glitch', 1.04, 0.2);

  // D. Inhale: the push carries his visor from y 180 to the band's centre while even bars close to
  // a 128 px slit on it. The 34 px the push opens at the top stays under the top bar.
  [['#bar-t', 150, 185, 240], ['#bar-b', 150, 185, 240]].forEach(([el, mid, jolt, end]) => {
    tl.fromTo(el, { height: 0 }, { height: mid, duration: T('jolt') - T('inhale'), ease: 'power1.in', immediateRender: false }, T('inhale'));
    tl.set(el, { height: jolt }, T('jolt'));
    tl.to(el, { height: end, duration: T('drop') - T('jolt') - F, ease: 'none' }, T('jolt'));
    tl.to(el, { height: 0, duration: 0.12, ease: 'expo.out' }, T('drop'));
  });
  tl.fromTo(zoom, { scale: 1, y: 0, transformOrigin: '450px 180px' }, { scale: 1.5, y: 124, duration: T('drop') - T('inhale'), ease: 'sine.inOut', immediateRender: false }, T('inhale'));
  tl.set(zoom, { scale: 1, y: 0, transformOrigin: '540px 304px' }, T('drop'));
  H.shake(tl, cam, T('jolt'), { amp: 6, dur: 0.1, seed: 4 });

  // E. Drop: the bars open on him riding off in slow motion, unbroken under the accents; then his helmet.
  H.flash(tl, $('flash'), T('drop'), { peak: 0.7, dur: 0.14 });
  H.punch(tl, cam, T('drop'), { from: 1.1, dur: 0.4 });
  H.shake(tl, cam, T('drop'), { amp: 12, dur: 0.18, seed: 5 });
  tl.fromTo('.pan-ride', { scale: 1.04, x: 10 }, { scale: 1.1, x: -25, duration: T('helmet') - T('drop'), ease: 'none' }, T('drop'));
  H.strips(tl, win('rs-th'), { at: T('eyes'), ys: [140, 530], height: 76, stagger: 0.033 });
  tap('eyes');
  tl.fromTo('#L-echo-c', { x: 0 }, { x: -90, duration: 0.14, ease: 'expo.out', immediateRender: false }, T('echo', 1));
  tl.fromTo('#L-echo-p', { x: 0 }, { x: -180, duration: 0.14, ease: 'expo.out', immediateRender: false }, T('echo', 2));
  H.punch(tl, cam, T('echo'), { from: 1.07 });
  tap('ride-rgb', 1.04, 0.12);
  tl.fromTo('.pan-helm', { scale: 1 }, { scale: 1.07, duration: T('void') - T('helmet'), ease: 'none' }, T('helmet'));
  H.punch(tl, cam, T('helmet'), { from: 1.06 });
  H.shake(tl, cam, T('hd-rgb'), { amp: 10, dur: 0.1, seed: 6 });
  H.punch(tl, cam, T('thermal'), { from: 1.08, dur: 0.3 });
  tl.set(zoom, { transformOrigin: '660px 150px' }, T('dive-1')); // dive: zoom steps into the visor
  [['dive-1', 1.25], ['dive-2', 1.55], ['dive-3', 1.9]].forEach(([id, s]) => tl.set(zoom, { scale: s }, T(id)));
  tl.set(zoom, { scale: 1, transformOrigin: '540px 304px' }, T('void'));

  // F. Freeze: in the true silence his helmet holds still, drained of colour (CSS); dots light the visor.
  tl.fromTo('#L-freeze', { scale: 1 }, { scale: 1.05, duration: T('slam') - T('void'), ease: 'none' }, T('void'));
  [['#dot-c', 'dot-1'], ['#dot-p', 'dot-2']].forEach(([el, id]) => tl.fromTo(el, { scale: 0 }, { scale: 1, duration: 0.1, ease: 'back.out(3)', immediateRender: false }, T(id)));

  // G. Slam: the letterbox breaks to the full 9:16 frame, then splits into three stacked bands.
  H.flash(tl, $('flash-full'), T('slam'), { peak: 0.85, dur: 0.18 });
  H.punch(tl, full, T('slam'), { from: 1.14, dur: 0.4 });
  H.shake(tl, full, T('slam'), { amp: 24, dur: 0.26, seed: 9 });
  tl.fromTo('#stack-t', { scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: 'expo.out', immediateRender: false }, T('stack'));
  tl.fromTo('#stack-b', { scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: 'expo.out', immediateRender: false }, T('stack', 1));
  H.punch(tl, cam, T('stack'), { from: 1.06 });
  tap('stack-2');
  tl.fromTo(['#stack-t', '#stack-b'], { scaleY: 1 }, { scaleY: 0, duration: 0.1, ease: 'power3.in', immediateRender: false }, T('collapse'));
  const cross = win('cross', { color: '#e8f4ff', z: 92 });
  H.cross(tl, cross, { at: T('collapse'), cx: 540, cy: 250, arm: 360, thick: 165, tall: 560, dur: 0.14 });
  cross.end(tl, T('visor'));
  H.shake(tl, cam, T('collapse'), { amp: 10, dur: 0.14, seed: 10 });
  tl.fromTo('#L-wipe', { x: 1500 }, { x: -1700, duration: 0.333, ease: 'none', immediateRender: false }, T('wipe'));

  // H. Phrase two.
  H.punch(tl, cam, T('visor'), { from: 1.07 });
  // The visor drifts, so the micro-mask follows two positions measured from visor.mp4, then spills.
  const micro = win('vth').rect({ x: 330, y: 120, width: 0, height: 370, rx: 150 });
  tl.set(micro, { attr: { width: 520 } }, T('micro'));
  tl.to(micro, { attr: { x: 336, y: 140, width: 524, height: 390 }, duration: 0.1, ease: 'none' }, T('micro'));
  tl.to(micro, { attr: { x: 0, y: 0, width: W, height: Hh, rx: 0 }, duration: 0.1, ease: 'expo.out' }, T('spill'));
  tap('spill', 1.04, 0.2);
  H.punch(tl, cam, T('body'), { from: 1.06 });
  tap('body-2');
  tap('body-3');
  tl.fromTo(band, { rotation: 0 }, { rotation: 5, duration: 0.12, ease: 'expo.out', immediateRender: false }, T('stoppie'));
  tl.to(band, { rotation: -5, duration: 0.1, ease: 'expo.out' }, T('tilt'));
  tl.to(band, { rotation: 0, duration: 0.1, ease: 'expo.out' }, T('spin'));
  H.punch(tl, cam, T('stoppie'), { from: 1.1 });
  tap('tilt', 1.05, 0.2);
  H.punch(tl, cam, T('spin'), { from: 1.06 });
  H.punch(tl, cam, T('pass'), { from: 1.07 });
  tl.fromTo('#L-pfz', { x: -50 }, { x: 0, duration: 0.15, ease: 'expo.out', immediateRender: false }, T('freeze'));
  H.pills(tl, win('hwy'), { times: [0, 2, 4, 6, 8, 10].map(f => T('pills', f)), count: 6, fullAt: T('roll-1') });
  // The snare roll steps the zoom in; the hit resets it.
  [['roll-1', 1.08], ['roll-2', 1.16], ['roll-3', 1.25]].forEach(([id, s]) => tl.set(zoom, { scale: s }, T(id)));
  tl.set(zoom, { scale: 1 }, T('highway'));
  H.punch(tl, cam, T('highway'), { from: 1.08, dur: 0.45 });
  tl.fromTo('.pan-hwy', { scale: 1.02, x: 0 }, { scale: 1.1, x: -30, duration: T('kaleido') - T('highway'), ease: 'none' }, T('highway')); // slow-motion pan

  // I. Phrase three: mirror world, grid, slashes, stutter.
  const kal = win('kal');
  H.strips(tl, kal, { at: T('strip'), ys: [304], height: 56 });
  kal.open(tl, T('kaleido'));
  H.punch(tl, cam, T('kaleido'), { from: 1.06 });
  tl.set('#L-twin-l', { x: -240, y: 130, scale: 0.56 }, T('kaleido'));
  tl.set('#L-twin-r', { x: 240, y: 130, scaleX: -0.56, scaleY: 0.56 }, T('kaleido'));
  tl.set('#L-twin-l', { x: 240, scaleX: -0.56 }, T('twins-swap'));
  tl.set('#L-twin-r', { x: -240, scaleX: 0.56 }, T('twins-swap'));
  tl.set('#L-kal', { filter: 'hue-rotate(110deg) saturate(1.3)' }, T('twins-swap'));
  tap('twins-swap');
  tl.set('#L-real', { x: 42, scale: 0.78 }, T('triptych'));
  tl.fromTo('#L-real', { y: 17 }, { y: 67, duration: 0.24, ease: 'expo.out', immediateRender: false }, T('triptych'));
  H.punch(tl, cam, T('triptych'), { from: 1.06 });
  tl.set('#L-kal', { filter: 'hue-rotate(220deg) saturate(1.5)' }, T('trip-hue'));
  tl.set(['#L-twin-l', '#L-twin-r'], { filter: 'url(#tint-pink)' }, T('trip-hue'));
  tap('trip-hue');
  // Grid: each cell is a whole shot scaled into a quarter of the band (CSS), opening one per 16th.
  ['g1', 'g2', 'g3', 'g4'].forEach((id, i) => {
    const r = win(id).rect({ x: W / 2, y: Hh / 2, width: 0, height: 0 });
    tl.to(r, { attr: { x: 0, y: 0, width: W, height: Hh }, duration: 0.1, ease: 'expo.out' }, T('grid', i * 3));
  });
  H.slashes(tl, win('ride'), { times: [T('slashes'), T('slashes', 2), T('slashes', 4)], count: 3, fullAt: T('slash-full') });
  H.punch(tl, cam, T('slashes'), { from: 1.06 });
  H.flash(tl, $('flash'), T('slashes'), { peak: 0.45, dur: 0.1 }); // the ride is dark; the hit needs light
  tap('slash-full', 1.04, 0.2);
  H.punch(tl, cam, T('duo'), { from: 1.08, dur: 0.2 });
  // Stutter: the zoom steps toward the oncoming rider on the hats.
  tl.set(zoom, { transformOrigin: '470px 330px' }, T('stutter-1'));
  [['stutter-1', 1.07], ['stutter-2', 1.15], ['stutter-3', 1.24], ['stutter-4', 1.34], ['stutter-5', 1.46]].forEach(([id, s]) => tl.set(zoom, { scale: s }, T(id)));
  tl.set(zoom, { scale: 1, transformOrigin: '540px 304px' }, T('pop'));

  // J. Phrase four: the rider breaks out of the band, stacked bands return, cards, torn window, neon.
  H.flash(tl, $('flash'), T('pop'), { peak: 0.5, dur: 0.12 });
  [cam, pop].forEach(el => H.punch(tl, el, T('pop'), { from: 1.1, dur: 0.4 }));
  [cam, pop].forEach(el => H.punch(tl, el, T('pop-world'), { from: 1.04, dur: 0.2 }));
  tl.fromTo('#stack-t', { scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: 'expo.out', immediateRender: false }, T('stack-b'));
  tl.fromTo('#stack-b', { scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: 'expo.out', immediateRender: false }, T('stack-b', 1));
  tl.fromTo(['#stack-t', '#stack-b'], { scaleY: 1 }, { scaleY: 0, duration: 0.1, ease: 'power3.in', immediateRender: false }, T('card'));
  H.punch(tl, cam, T('card'), { from: 1.05 });
  tl.fromTo('#card1', { scale: 0.35, rotation: -22, x: 120 }, { scale: 1, rotation: -7, x: 0, duration: 0.2, ease: 'back.out(1.7)', immediateRender: false }, T('card'));
  tl.fromTo('#L-pfz2', { x: -60 }, { x: 0, duration: 0.2, ease: 'expo.out', immediateRender: false }, T('card'));
  tl.fromTo('#card2', { scale: 0.3, rotation: 30, x: -100 }, { scale: 1, rotation: 8, x: 0, duration: 0.18, ease: 'back.out(1.7)', immediateRender: false }, T('card-2'));
  tl.fromTo('#card3', { scale: 0.3, rotation: -40, y: 120 }, { scale: 1, rotation: -14, y: 0, duration: 0.18, ease: 'back.out(1.7)', immediateRender: false }, T('card-3'));
  H.punch(tl, cam, T('torn'), { from: 1.06 });
  tl.fromTo('.pan-sit', { scale: 1.04, x: 14 }, { scale: 1.16, x: -40, duration: T('blinds') - T('torn'), ease: 'none' }, T('torn')); // slow pan until the blinds
  H.torn(tl, win('torn1'), { at: T('torn'), cx: 330, cy: 250, radius: 215, seed: 11 });
  H.torn(tl, win('torn2'), { at: T('torn-2'), cx: 330, cy: 250, radius: 215, seed: 11, dur: 0.06, ease: 'none' });
  tap('torn-2');
  const glow = c => `drop-shadow(0 0 6px ${c}) drop-shadow(0 0 20px ${c})`;
  tl.set('#L-sit-cut', { filter: glow('#2de2ff') }, T('glow'));
  tl.set(['#L-sit', '#L-torn2'], { filter: 'brightness(0.4) saturate(0.6)' }, T('glow'));
  tl.set('#L-sit-cut', { filter: glow('#ff2d7a') }, T('glow-2'));
  tl.set('#L-sit-cut', { filter: 'none' }, T('neon'));
  tap('glow', 1.04, 0.2);
  tap('glow-2');
  H.punch(tl, cam, T('neon'), { from: 1.07 });
  H.shake(tl, cam, T('neon-shake'), { amp: 12, dur: 0.16, seed: 12 });
  tap('strobe-a', 1.04, 0.12);
  tl.set(zoom, { filter: 'invert(1)' }, T('strobe-b'));
  tl.set(zoom, { filter: 'none' }, T('strobe-b', 2));
  H.blinds(tl, win('blinds'), { times: [0, 2, 4, 6, 7, 8].map(f => T('blinds', f)), count: 6, fullAt: T('loop') });

  window.__timelines = window.__timelines || {};
  window.__timelines['hype-mask-v3'] = tl;
})();
