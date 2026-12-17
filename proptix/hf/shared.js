// Proptix Operator, Lesson 01: shared deterministic helpers. Times are global seconds (window.K);
// each scene converts with g(t) = t - SCENE_START. Visual hits land 1 frame before the word onset.
window.PX = (function () {
  const F = 1 / 30;
  function hit(t) { return t - F; } // 1 frame before the aligned onset
  // pop-in with a slight overshoot, 11 frames
  function pop(tl, el, t, opts) {
    tl.fromTo(el, Object.assign({ opacity: 0, scale: 0.72, y: 18 }, (opts && opts.from) || {}),
      Object.assign({ opacity: 1, scale: 1, y: 0, duration: 0.37, ease: "back.out(1.5)" }, (opts && opts.to) || {}), t);
  }
  // ease-out slide, 12 frames
  function slide(tl, el, t, dx, dy, ease) {
    tl.fromTo(el, { opacity: 0, x: dx || 0, y: dy || 0 }, { opacity: 1, x: 0, y: 0, duration: 0.4, ease: ease || "power3.out" }, t);
  }
  function show(tl, el, t0, t1) { tl.set(el, { opacity: 1 }, t0); if (t1 != null) tl.set(el, { opacity: 0 }, t1); }
  // thought bubble: pops, then types at 18 characters per second (mono font, width in ch)
  function bubble(tl, el, text, t0, tOut) {
    const typed = el.querySelector(".typed");
    typed.textContent = text;
    const n = text.length, cps = 18;
    tl.set(typed, { width: "0ch" }, 0);
    pop(tl, el, t0, { from: { scale: 0.5, y: 30 } });
    for (let i = 1; i <= n; i++) tl.set(typed, { width: i + "ch" }, t0 + 0.18 + i / cps);
    // caret blinks a few times after typing, finite repeats
    tl.fromTo(typed, { borderRightColor: "rgba(132,84,192,1)" }, { borderRightColor: "rgba(132,84,192,0)", duration: 0.25, repeat: 5, yoyo: true, ease: "steps(1)" }, t0 + 0.2 + n / cps);
    if (tOut != null) tl.to(el, { opacity: 0, scale: 0.85, y: -20, duration: 0.25, ease: "power2.in" }, tOut);
    return t0 + 0.18 + n / cps; // typing end
  }
  // cursor glide (eases out, no linear motion)
  function cursorTo(tl, el, t, x, y, dur, ease) { tl.to(el, { x: x, y: y, duration: dur || 0.5, ease: ease || "power3.inOut" }, t); }
  function click(tl, cur, ripple, t) {
    tl.to(cur, { scale: 0.86, duration: 0.06, ease: "power2.out", transformOrigin: "10% 6%" }, t)
      .to(cur, { scale: 1, duration: 0.12, ease: "power2.out" }, t + 0.06);
    tl.fromTo(ripple, { opacity: 0.9, scale: 0.3 }, { opacity: 0, scale: 1.4, duration: 0.4, ease: "power2.out", immediateRender: false }, t);
  }
  // grain: stepped, deterministic background shift
  function grain(tl, el, dur) {
    tl.fromTo(el, { backgroundPosition: "0px 0px" }, { backgroundPosition: Math.round(dur * 15) * 97 + "px " + Math.round(dur * 15) * 61 + "px", duration: dur, ease: "steps(" + Math.round(dur * 15) + ")" }, 0);
  }
  // counter roll using a proxy (seekable)
  function count(tl, el, from, to, t, dur, ease) {
    const p = { v: from };
    tl.to(p, { v: to, duration: dur, ease: ease || "power2.inOut", onUpdate: () => { el.textContent = Math.round(p.v); } }, t);
  }
  return { F, hit, pop, slide, show, bubble, cursorTo, click, grain, count };
})();
// checklist tick: box fills, check mark draws, row text brightens (the signature tick)
window.PX.tick = function (tl, row, t) {
  tl.fromTo(row + " .fillv", { scale: 0 }, { scale: 1, duration: 0.2, ease: "back.out(2)" }, t);
  tl.fromTo(row + " .ck", { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.24, ease: "power2.out" }, t + 0.06);
  tl.fromTo(row + " .box", { scale: 1 }, { keyframes: [{ scale: 1.22, duration: 0.09 }, { scale: 1, duration: 0.22, ease: "power2.out" }] }, t);
};
