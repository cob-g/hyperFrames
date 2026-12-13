/*
 * hype-mask.js: deterministic mask windows for HyperFrames + GSAP hype edits.
 *
 * A "window" is an SVG clipPath attached to a non-timed layer wrapper that holds
 * one muted, timed <video>. Shapes start closed, so the layer is invisible until
 * a preset opens a shape. Every animation is a GSAP attr tween placed on the
 * composition timeline at an explicit time: seekable, no callbacks, no randomness
 * beyond a seeded PRNG.
 *
 *   const win = HypeMask.window(layer, { width: 1080, height: 608, outline: { parent: band, color: '#ff3b4f', z: 40 } });
 *   HypeMask.slats(tl, win, { times: [0.78, 1.15, 1.51, 1.88, 2.28] });
 *   HypeMask.cross(tl, win, { at: 4.78 });
 *   win.end(tl, 5.85);
 */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  function prng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function svg(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  var defsRoot = null;
  function defs() {
    if (!defsRoot) {
      var holder = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' }, document.body);
      defsRoot = svg('defs', {}, holder);
    }
    return defsRoot;
  }

  /** Attach a clip window to a layer wrapper. */
  function windowOn(layer, opts) {
    opts = opts || {};
    var w = opts.width || 1080, h = opts.height || 608;
    var id = 'hm-clip-' + (++uid);
    var clip = svg('clipPath', { id: id, clipPathUnits: 'userSpaceOnUse' }, defs());
    layer.style.clipPath = 'url(#' + id + ')';
    layer.style.webkitClipPath = 'url(#' + id + ')';
    var outline = null, o = opts.outline;
    if (o) {
      outline = svg('svg', {
        viewBox: '0 0 ' + w + ' ' + h, width: w, height: h,
        style: 'position:absolute;left:0;top:0;pointer-events:none;overflow:visible;z-index:' + (o.z || 50),
      }, o.parent || layer.parentNode);
    }
    function add(tag, attrs, withOutline) {
      var pair = [svg(tag, attrs, clip)];
      if (outline && withOutline !== false) {
        var copy = {};
        for (var k in attrs) copy[k] = attrs[k];
        copy.fill = 'none';
        copy.stroke = o.color || '#ff3b4f';
        copy['stroke-width'] = o.width || 2;
        copy['vector-effect'] = 'non-scaling-stroke';
        pair.push(svg(tag, copy, outline));
      }
      return pair;
    }
    return {
      layer: layer, clip: clip, outline: outline, width: w, height: h,
      rect: function (a, withOutline) { return add('rect', a, withOutline); },
      circle: function (a, withOutline) { return add('circle', a, withOutline); },
      polygon: function (a, withOutline) { return add('polygon', a, withOutline); },
      /** Hard open on a hit: the whole band shows this layer from `at`. */
      open: function (tl, at) {
        var r = add('rect', { x: 0, y: 0, width: 0, height: h }, false);
        tl.set(r, { attr: { width: w } }, at);
        return r;
      },
      /** Hide the outline (and optionally the layer) at `at`, e.g. on the next hit. */
      end: function (tl, at, hideLayer) {
        if (outline) tl.set(outline, { opacity: 0 }, at);
        if (hideLayer) tl.set(layer, { opacity: 0 }, at);
      },
    };
  }

  function timeAt(o, i, stagger) {
    return o.times && o.times[i] != null ? o.times[i] : (o.at || 0) + i * stagger;
  }

  /** Horizontal bars that slide open from alternating sides (count-in builds). */
  function slats(tl, win, o) {
    o = o || {};
    var n = o.count || (o.times ? o.times.length : 5), rnd = prng(o.seed || 7);
    var top = o.top != null ? o.top : win.height * 0.04, bottom = o.bottom != null ? o.bottom : win.height * 0.62;
    var pitch = (bottom - top) / n, bar = pitch * (1 - (o.gap != null ? o.gap : 0.3));
    var shapes = [];
    for (var i = 0; i < n; i++) {
      var inset = win.width * (0.03 + rnd() * (o.jitter != null ? o.jitter : 0.06));
      var bw = win.width - inset * 2 - rnd() * win.width * 0.04;
      var fromLeft = o.from === 'left' ? true : o.from === 'right' ? false : i % 2 === 0;
      var x0 = fromLeft ? inset : inset + bw;
      var pair = win.rect({ x: x0, y: top + i * pitch, width: 0, height: bar, rx: o.rx || 0 });
      var to = fromLeft ? { width: bw } : { x: inset, width: bw };
      tl.to(pair, { attr: to, duration: o.dur || 0.22, ease: o.ease || 'expo.out' }, timeAt(o, i, o.stagger || 0.12));
      shapes.push(pair);
    }
    return shapes;
  }

  /** One or more full-width strips that open from the centre line (eye strips). */
  function strips(tl, win, o) {
    o = o || {};
    var ys = o.ys || [win.height * 0.45], hh = o.height || win.height * 0.16, shapes = [];
    ys.forEach(function (y, i) {
      var pair = win.rect({ x: 0, y: y, width: win.width, height: 0 });
      tl.to(pair, { attr: { y: y - hh / 2, height: hh }, duration: o.dur || 0.18, ease: o.ease || 'power4.out' }, timeAt(o, i, o.stagger || 0.06));
      shapes.push(pair);
    });
    return shapes;
  }

  /** Vertical rounded pills rising left to right, finishing as a full reveal. */
  function pills(tl, win, o) {
    o = o || {};
    var n = o.count || 6, gap = o.gap != null ? o.gap : 14, pw = (win.width - gap * (n + 1)) / n;
    var shapes = [];
    for (var i = 0; i < n; i++) {
      var x = gap + i * (pw + gap), y1 = o.margin != null ? o.margin : win.height * 0.08, hh = win.height - y1 * 2;
      var pair = win.rect({ x: x, y: y1 + hh, width: pw, height: 0, rx: o.rx != null ? o.rx : pw * 0.18 });
      tl.to(pair, { attr: { y: y1, height: hh }, duration: o.dur || 0.28, ease: o.ease || 'expo.out' }, timeAt(o, i, o.stagger || 0.07));
      shapes.push(pair);
    }
    if (o.fullAt != null) win.open(tl, o.fullAt);
    return shapes;
  }

  /** Cross/plus window punched open from its centre. */
  function cross(tl, win, o) {
    o = o || {};
    var cx = o.cx != null ? o.cx : win.width / 2, cy = o.cy != null ? o.cy : win.height * 0.42;
    var arm = o.arm || win.width * 0.34, thick = o.thick || win.height * 0.26, tall = o.tall || win.height * 0.8;
    var hBar = win.rect({ x: cx, y: cy - thick / 2, width: 0, height: thick });
    var vBar = win.rect({ x: cx - thick * 0.42, y: cy, width: thick * 0.84, height: 0 });
    var at = o.at || 0, d = o.dur || 0.2, ease = o.ease || 'expo.out';
    tl.to(hBar, { attr: { x: cx - arm, width: arm * 2 }, duration: d, ease: ease }, at);
    tl.to(vBar, { attr: { y: cy - tall * 0.42, height: tall }, duration: d, ease: ease }, at + 0.03);
    return [hBar, vBar];
  }

  /** Circle iris (dot reveals, portal pops). */
  function iris(tl, win, o) {
    o = o || {};
    var pair = win.circle({ cx: o.cx != null ? o.cx : win.width / 2, cy: o.cy != null ? o.cy : win.height / 2, r: o.from || 0 });
    tl.to(pair, { attr: { r: o.to || Math.hypot(win.width, win.height) / 2 }, duration: o.dur || 0.3, ease: o.ease || 'power3.inOut' }, o.at || 0);
    return pair;
  }

  /** Diagonal slashes that sweep across, finishing as a full reveal. */
  function slashes(tl, win, o) {
    o = o || {};
    var n = o.count || 4, angle = o.angle != null ? o.angle : -32, thick = o.thick || win.height * 0.22;
    var span = Math.hypot(win.width, win.height) * 1.2, shapes = [];
    for (var i = 0; i < n; i++) {
      var off = (i - (n - 1) / 2) * thick * (o.spacing || 1.6);
      var cx = win.width / 2 + off, cy = win.height / 2;
      var pair = win.rect({ x: cx - span / 2, y: cy - thick / 2, width: 0, height: thick, transform: 'rotate(' + angle + ' ' + cx + ' ' + cy + ')' });
      tl.to(pair, { attr: { width: span }, duration: o.dur || 0.22, ease: o.ease || 'power4.out' }, timeAt(o, i, o.stagger || 0.05));
      shapes.push(pair);
    }
    if (o.fullAt != null) win.open(tl, o.fullAt);
    return shapes;
  }

  function polygonPoints(cx, cy, radius, count, rnd, rough, scale) {
    var pts = [];
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + rnd() * 0.25;
      var r = radius * (1 - rough + rnd() * rough * 2) * scale;
      pts.push((cx + Math.cos(a) * r * 1.25).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
    }
    return pts.join(' ');
  }

  /** Torn-paper polygon that tears open behind the subject. */
  function torn(tl, win, o) {
    o = o || {};
    var cx = o.cx != null ? o.cx : win.width * 0.42, cy = o.cy != null ? o.cy : win.height * 0.45;
    var count = o.points || 11, rough = o.rough != null ? o.rough : 0.28, radius = o.radius || win.height * 0.42;
    var closed = polygonPoints(cx, cy, radius, count, prng(o.seed || 11), rough, 0.02);
    var open = polygonPoints(cx, cy, radius, count, prng(o.seed || 11), rough, 1);
    var pair = win.polygon({ points: closed });
    tl.to(pair, { attr: { points: open }, duration: o.dur || 0.24, ease: o.ease || 'back.out(1.6)' }, o.at || 0);
    if (o.wobble) {
      var alt = polygonPoints(cx, cy, radius, count, prng((o.seed || 11) + 1), rough, 1.04);
      tl.to(pair, { attr: { points: alt }, duration: o.wobble, ease: 'sine.inOut' }, (o.at || 0) + (o.dur || 0.24));
    }
    return pair;
  }

  /** Bars that close over the frame (blinds); use on a black or next-shot layer. */
  function blinds(tl, win, o) {
    o = o || {};
    var n = o.count || 6, pitch = win.height / n, rnd = prng(o.seed || 5), shapes = [];
    for (var i = 0; i < n; i++) {
      var y = i * pitch, inset = win.width * (0.03 + rnd() * 0.05);
      var pair = win.rect({ x: inset, y: y + pitch / 2, width: win.width - inset * 2, height: 0, rx: o.rx != null ? o.rx : 10 });
      tl.to(pair, { attr: { y: y + pitch * 0.06, height: pitch * 0.88 }, duration: o.dur || 0.2, ease: o.ease || 'power3.out' }, timeAt(o, i, o.stagger || 0.06));
      shapes.push(pair);
    }
    if (o.fullAt != null) win.open(tl, o.fullAt);
    return shapes;
  }

  /**
   * Glitch blocks: rectangles that jump (never tween) to new seeded positions at
   * each time in `times`. region is [x, y, w, h] in band pixels.
   */
  function blocks(tl, win, o) {
    o = o || {};
    var n = o.count || 6, rnd = prng(o.seed || 13), times = o.times || [o.at || 0];
    var r = o.region || [0, 0, win.width, win.height];
    var minW = o.minW || win.width * 0.08, maxW = o.maxW || win.width * 0.3;
    var minH = o.minH || win.height * 0.05, maxH = o.maxH || win.height * 0.2;
    var shapes = [];
    for (var i = 0; i < n; i++) shapes.push(win.rect({ x: 0, y: 0, width: 0, height: 0 }, o.outline));
    times.forEach(function (t) {
      shapes.forEach(function (pair) {
        var bw = minW + rnd() * (maxW - minW), bh = minH + rnd() * (maxH - minH);
        tl.set(pair, { attr: { x: r[0] + rnd() * (r[2] - bw), y: r[1] + rnd() * (r[3] - bh), width: bw, height: bh } }, t);
      });
    });
    return shapes;
  }

  /** Scale punch on a hit: the frame lands slightly big and settles. */
  function punch(tl, el, at, o) {
    o = o || {};
    tl.fromTo(el, { scale: o.from || 1.08 }, { scale: 1, duration: o.dur || 0.35, ease: o.ease || 'expo.out', immediateRender: false }, at);
  }

  /** Short seeded camera shake. */
  function shake(tl, el, at, o) {
    o = o || {};
    var rnd = prng(o.seed || 3), steps = o.steps || 5, amp = o.amp || 10, d = (o.dur || 0.18) / steps;
    for (var i = 0; i < steps; i++) {
      var k = 1 - i / steps;
      tl.to(el, { x: (rnd() - 0.5) * 2 * amp * k, y: (rnd() - 0.5) * 2 * amp * k, duration: d, ease: 'none' }, at + i * d);
    }
    tl.to(el, { x: 0, y: 0, duration: d, ease: 'power2.out' }, at + steps * d);
  }

  /** One-frame-ish flash overlay (white or colour div with opacity 0). */
  function flash(tl, el, at, o) {
    o = o || {};
    tl.fromTo(el, { opacity: o.peak || 0.85 }, { opacity: 0, duration: o.dur || 0.12, ease: 'power2.out', immediateRender: false }, at);
  }

  root.HypeMask = {
    prng: prng, window: windowOn,
    slats: slats, strips: strips, pills: pills, cross: cross, iris: iris,
    slashes: slashes, torn: torn, blinds: blinds, blocks: blocks,
    punch: punch, shake: shake, flash: flash,
  };
})(window);
