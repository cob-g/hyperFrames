/* church-text-effect runtime: box-flash editorial captions.
   The builder compiles every word flash, phrase exit, hero move, and drift into frame-exact
   state changes ("sets"), short tweens, and hero flights. This file turns them into one paused,
   seekable GSAP timeline. Nothing here is random or time-based. See ../SKILL.md. */
(function () {
  "use strict";

  function build(cfg) {
    var fps = cfg.fps || 30;
    // A state change lands half a millisecond before its frame's timestamp, so a renderer that
    // seeks to exactly frame/fps always sees it, whatever the float rounding.
    var f = function (frame) {
      return frame > 0 ? Math.round((frame / fps - 0.0005) * 1000000) / 1000000 : 0;
    };
    var root = document.querySelector('[data-composition-id="' + (cfg.root || "main") + '"]') || document;
    var one = function (sel) { return root.querySelector(sel); };
    var all = function (sel) { return root.querySelectorAll(sel); };
    var tl = gsap.timeline({ paused: true });

    // Composition-space centre of an element, from the offset chain. Offsets ignore CSS
    // transforms, so the player's preview scaling never skews the measurement.
    var stop = one(".ct-root") || root;
    function centre(el) {
      var x = 0, y = 0, w = el.offsetWidth, h = el.offsetHeight, n = el;
      while (n && n !== stop && n !== document.body) {
        x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent;
      }
      return { x: x + w / 2, y: y + h / 2, h: h };
    }

    // Slow drifts and colour turns. immediateRender stays off so nothing leaks backwards.
    (cfg.tweens || []).forEach(function (tw) {
      if (!all(tw.sel).length) return;
      var to = Object.assign({ immediateRender: false }, tw.to, {
        duration: Math.max(1, tw.frames) / fps, ease: tw.ease || "none"
      });
      tl.fromTo(all(tw.sel), tw.from, to, f(tw.at));
    });

    // Hero flights: the surviving keyword leaves its line and lands large. The start offset is
    // measured when the tween first renders, after fonts have settled, so it is the real layout.
    (cfg.flies || []).forEach(function (fl) {
      var hero = one(fl.hero), src = one(fl.src);
      if (!hero || !src) return;
      var g = null;
      var geo = function () {
        if (!g) {
          var a = centre(src), b = centre(hero);
          g = { x: a.x - b.x, y: a.y - b.y, s: b.h ? Math.max(0.2, a.h / b.h) : 0.4 };
        }
        return g;
      };
      tl.fromTo(hero,
        { x: function () { return geo().x; }, y: function () { return geo().y; },
          scale: function () { return geo().s; }, filter: "blur(" + (fl.blur || 10) + "px)" },
        { x: 0, y: 0, scale: 1, filter: "blur(0px)", immediateRender: false,
          duration: Math.max(1, fl.frames) / fps, ease: fl.ease || "expo.out" },
        f(fl.at));
    });

    // Frame-exact state changes in frame order. A set records the value it replaces, so
    // seeking backwards restores the earlier state.
    var sets = (cfg.sets || []).slice().sort(function (a, b) { return a[0] - b[0]; });
    sets.forEach(function (s) {
      if (!all(s[1]).length) return;
      tl.set(all(s[1]), s[2], f(s[0]));
    });

    return tl;
  }

  window.ChurchText = { build: build };
})();
