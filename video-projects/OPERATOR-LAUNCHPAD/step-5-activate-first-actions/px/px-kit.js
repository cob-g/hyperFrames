/* Proptix editing style: the motion runtime.
   build-proptix.mjs resolves every anchor to seconds and compiles every move into a list of ops
   with explicit start and end values; this file turns that list into one paused, seekable GSAP
   timeline. Nothing here reads the clock or random numbers. Cursor targets and zoom origins are
   measured from the laid-out page once, while the timeline is built (clips are hidden with
   `visibility`, so their layout exists at load). See ../SKILL.md. */
(function () {
  "use strict";

  function build(cfg) {
    var tl = gsap.timeline({ paused: true });
    var root = document.getElementById(cfg.root || "main");
    var one = function (sel) { return root.querySelector(sel); };
    var all = function (sel) { return root.querySelectorAll(sel); };
    var cursors = {};

    // Centre of `target` in the coordinate space of `host` (unscaled CSS pixels).
    function centreIn(target, host, dx, dy) {
      var t = one(target), h = one(host);
      if (!t || !h) return null;
      var tr = t.getBoundingClientRect(), hr = h.getBoundingClientRect();
      var k = h.offsetWidth ? hr.width / h.offsetWidth : 1;
      return { x: (tr.left - hr.left + tr.width / 2) / k + (dx || 0), y: (tr.top - hr.top + tr.height / 2) / k + (dy || 0) };
    }

    var ops = (cfg.ops || []).slice().sort(function (a, b) { return a.t - b.t || (a.o || 0) - (b.o || 0); });
    ops.forEach(function (op) {
      var t = Math.max(0, op.t);
      if (op.op === "fromTo") {
        if (!all(op.sel).length) return;
        var to = Object.assign({ immediateRender: false, duration: op.d, ease: op.ease || "power2.out" }, op.to);
        if (op.stagger) to.stagger = op.stagger;
        tl.fromTo(op.sel, op.from, to, t);
      } else if (op.op === "set") {
        if (!all(op.sel).length) return;
        tl.set(op.sel, op.props, t);
      } else if (op.op === "cursor") {
        // Move a cursor to the centre of a target (plus the hotspot offset).
        var cur = one(op.cur);
        if (!cur) return;
        var host = cur.offsetParent ? "#" + cur.offsetParent.id : op.host;
        var p = centreIn(op.target, host, op.dx, op.dy);
        if (!p) return;
        var prev = cursors[op.cur];
        if (!prev || op.jump) {
          tl.set(op.cur, { x: p.x, y: p.y }, t);
        } else {
          tl.fromTo(op.cur, { x: prev.x, y: prev.y }, { x: p.x, y: p.y, duration: op.d || 0.6, ease: op.ease || "power2.inOut", immediateRender: false }, t);
        }
        cursors[op.cur] = p;
      } else if (op.op === "zoom") {
        // Push in on a target: scale a wrapper around the target's centre.
        var w = one(op.sel);
        if (!w) return;
        var c = centreIn(op.target, op.sel, 0, 0);
        if (!c) return;
        tl.set(op.sel, { transformOrigin: c.x + "px " + c.y + "px" }, t);
        tl.fromTo(op.sel, { scale: op.from || 1 }, { scale: op.scale, duration: op.d || 0.7, ease: op.ease || "power2.inOut", immediateRender: false }, t);
      }
    });
    return tl;
  }

  window.PX = { build: build };
})();
