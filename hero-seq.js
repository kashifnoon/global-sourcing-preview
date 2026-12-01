// Hero: truck video as a scroll-driven frame sequence (112 frames, Apple style).
// The hero pins for a few screens; scrolling plays the truck in, drifts it (slow-mo), opens the door.
(function () {
  var N = 221;
  var top = document.getElementById("top");
  if (!top) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mob = function () { return innerWidth < 760; };
  var SET = mob() ? "m" : "d";
  var src = function (i) { return "hf/" + SET + String(i + 1).padStart(3, "0") + ".webp"; };

  var css = document.createElement("style");
  css.textContent = [
    ".x-hero.seq{height:520vh;overflow:visible;min-height:0}",
    ".x-hero.seq::after{display:none}",
    ".x-hero__stick{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}",
    ".x-hero.seq .x-hero__stick::after{content:'';position:absolute;inset:0;background:linear-gradient(to top right,rgba(6,18,11,.78) 0%,rgba(6,18,11,.35) 28%,rgba(6,18,11,0) 52%);pointer-events:none;z-index:0}",
    ".x-hero__cv{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".x-hero.seq .x-hero__bg{opacity:0}",
    ".x-hero.seq .x-hero__copy{transition:none;will-change:opacity}",
    ".x-hero__cue{position:absolute;z-index:1;right:24px;bottom:96px;width:1px;height:46px;background:linear-gradient(#A3E635,transparent);animation:x-cue 1.8s ease-in-out infinite}",
    "@keyframes x-cue{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}",
    "@media (max-width:759px){.x-hero.seq{height:420vh}.x-hero.seq .x-hero__stick::after{background:linear-gradient(to top,rgba(6,18,11,.92) 0%,rgba(6,18,11,.45) 34%,rgba(6,18,11,0) 52%)}.x-hero__cue{display:none}}"
  ].join("\n");
  document.head.appendChild(css);

  // wrap hero contents in a sticky stage
  var stick = document.createElement("div");
  stick.className = "x-hero__stick";
  while (top.firstChild) stick.appendChild(top.firstChild);
  top.appendChild(stick);
  var cv = document.createElement("canvas");
  cv.className = "x-hero__cv";
  cv.setAttribute("aria-hidden", "true");
  stick.insertBefore(cv, stick.firstChild);
  var copy = stick.querySelector(".x-hero__copy");
  var ctx = cv.getContext("2d");

  var imgs = new Array(N), ok = new Array(N).fill(false);
  function load(i, cb) {
    if (imgs[i]) return;
    var im = new Image();
    im.decoding = "async";
    im.onload = function () { ok[i] = true; if (cb) cb(); need = true; };
    im.src = src(i);
    imgs[i] = im;
  }
  function nearest(i) {
    if (ok[i]) return i;
    for (var d = 1; d < N; d++) {
      if (i - d >= 0 && ok[i - d]) return i - d;
      if (i + d < N && ok[i + d]) return i + d;
    }
    return -1;
  }

  var W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = stick.clientWidth; H = stick.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    need = true;
  }
  // where the frame sits: desktop = cover (focus a little right of centre);
  // mobile = a wide band under the nav, centred on the truck, edges faded into the page
  function rect(iw, ih) {
    if (mob()) {
      var w = W * 1.12 * push, h = w * ih / iw, y0 = 64 + H * 0.05;
      return { x: (W - w) / 2, y: y0 + ((H - h) * 0.42 - y0) * zoom, w: w, h: h, band: true };
    }
    var s = Math.max(W / iw, (H * 0.84) / ih) * push, w2 = iw * s, h2 = ih * s;
    return { x: (W - w2) * 0.5, y: Math.min(0, (H - h2) / 2) + Math.max(0, (H - h2) / 2), w: w2, h: h2, band: h2 < H + 2 };
  }
  function draw(f) {
    var a = Math.floor(f), t = f - a, b = Math.min(N - 1, a + 1);
    var ia = nearest(a);
    if (ia < 0) return;
    var A = imgs[ia], r = rect(A.naturalWidth, A.naturalHeight);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#0B1F14";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(A, r.x, r.y, r.w, r.h);
    if (t > 0.02 && ok[b] && b !== ia) { ctx.globalAlpha = t; ctx.drawImage(imgs[b], r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; }
    if (r.band) {
      var g1 = ctx.createLinearGradient(0, r.y, 0, r.y + r.h * 0.16);
      g1.addColorStop(0, "rgba(11,31,20,1)"); g1.addColorStop(1, "rgba(11,31,20,0)");
      ctx.fillStyle = g1; ctx.fillRect(0, r.y - 1, W, r.h * 0.16 + 1);
      var g2 = ctx.createLinearGradient(0, r.y + r.h * 0.8, 0, r.y + r.h);
      g2.addColorStop(0, "rgba(11,31,20,0)"); g2.addColorStop(1, "rgba(11,31,20,1)");
      ctx.fillStyle = g2; ctx.fillRect(0, r.y + r.h * 0.8, W, r.h * 0.2 + 1);
    }
  }

  // scroll -> frame, piecewise: the drift gets half the scroll (slow motion)
  var KEYS = [[0, 0], [0.03, 0], [0.18, 48], [0.68, 139], [0.94, N - 1], [1, N - 1]];
  function frameAt(p) {
    for (var k = 1; k < KEYS.length; k++) {
      if (p <= KEYS[k][0]) {
        var p0 = KEYS[k - 1], p1 = KEYS[k], u = (p - p0[0]) / (p1[0] - p0[0] || 1);
        return p0[1] + (p1[1] - p0[1]) * u;
      }
    }
    return N - 1;
  }
  function sm(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function progress() {
    var r = top.getBoundingClientRect(), span = top.offsetHeight - stick.clientHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }

  var need = true, cur = 0, shown = -1, zoom = 0, push = 1;

  if (reduce) {
    load(N - 1, function () { size(); draw(N - 1); });
    addEventListener("resize", function () { size(); draw(N - 1); });
    return;
  }

  top.classList.add("seq");
  var cue = document.createElement("i");
  cue.className = "x-hero__cue";
  stick.appendChild(cue);
  size();
  addEventListener("resize", size);
  load(0, function () { draw(0); });

  // the rest after the page has loaded: a coarse pass first, then fill in
  function rest() {
    var order = [];
    for (var s = 8; s >= 1; s = s / 2 | 0) {
      for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i);
      if (s === 1) break;
    }
    order.push(N - 1);
    var q = 0;
    (function next() {
      for (var c = 0; c < 6 && q < order.length; c++) load(order[q++], null);
      if (q < order.length) setTimeout(next, 60);
    })();
  }
  if (document.readyState === "complete") rest(); else addEventListener("load", rest);

  (function tick() {
    var p = progress();
    var target = frameAt(p);
    cur += (target - cur) * 0.085;
    if (Math.abs(target - cur) < 0.005) cur = target;
    if (need || Math.abs(cur - shown) > 0.004) { draw(cur); shown = cur; need = false; }
    var o = 1 - sm(0.015, 0.08, p) + sm(0.88, 0.97, p);
    o = Math.min(1, Math.max(0, o));
    var zt = mob() ? 1 - o : 0;
    var pt = 1 + 0.035 * sm(0, 1, p);
    if (Math.abs(pt - push) > 0.0005) { push += (pt - push) * 0.085; need = true; }
    if (Math.abs(zt - zoom) > 0.002) { zoom += (zt - zoom) * 0.12; need = true; }
    copy.style.opacity = o.toFixed(3);
    copy.style.pointerEvents = o < 0.3 ? "none" : "";
    cue.style.opacity = (1 - sm(0, 0.05, p)).toFixed(3);
    requestAnimationFrame(tick);
  })();
})();
