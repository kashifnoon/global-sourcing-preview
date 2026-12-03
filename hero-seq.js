/* light theme: frame sequences sit in a floating rounded "cinema" card */
window.GSCard = window.GSCard || {
  on: function () { return document.documentElement.getAttribute("data-theme") === "light"; },
  rect: function (W, H, iw, ih, mob, top, big) {
    var pad = mob ? 12 : 28, t = mob ? 74 : 84, w, h, x, y;
    if (mob) { w = W - pad * 2; h = w * ih / iw; if (h > H * 0.42) { h = H * 0.42; w = h * iw / ih; } x = (W - w) / 2; y = top != null ? top : t; }
    else { var aw = W * (big ? 0.66 : 0.6) - pad, ah = H - t - 40; w = aw; h = w * ih / iw; if (h > ah) { h = ah; w = h * iw / ih; } x = W - pad - w - Math.max(0, (W - 1240) / 2 - 24); y = t + (ah - h) / 2; }
    return { x: x, y: y, w: w, h: h };
  },
  path: function (ctx, r, rad) {
    ctx.beginPath(); ctx.moveTo(r.x + rad, r.y); ctx.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, rad); ctx.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, rad);
    ctx.arcTo(r.x, r.y + r.h, r.x, r.y, rad); ctx.arcTo(r.x, r.y, r.x + r.w, r.y, rad); ctx.closePath();
  },
  hero: function (ctx, A, B, t, W, H, mob) {
    /* wide view: whole frame visible (truck never leaves the screen), edges melt into deep green */
    var iw = (A.naturalWidth || A.width), ih = (A.naturalHeight || A.height), G = "6,40,20";
    var rh = mob ? Math.min(H * 0.62, W / 1.3 + 74) : H;
    var s = mob ? (W / iw) * 1.0 : Math.min(W / iw, rh / ih) * 0.9;
    var w = iw * s, h = ih * s, x = (W - w) / 2, y = mob ? 56 + (rh - 56 - h) / 2 : (H - h) / 2 - H * 0.02;
    ctx.fillStyle = "rgb(" + G + ")"; ctx.fillRect(0, 0, W, rh);
    ctx.drawImage(A, x, y, w, h);
    if (B) { ctx.globalAlpha = t; ctx.drawImage(B, x, y, w, h); ctx.globalAlpha = 1; }
    function band(x0, y0, x1, y1, fx, fy, fw, fh) { var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "rgba(" + G + ",1)"); g.addColorStop(1, "rgba(" + G + ",0)"); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh); }
    var ex = Math.min(140, w * 0.1), ey = Math.min(90, h * 0.12);
    band(x, 0, x + ex, 0, x - 1, y, ex + 1, h); band(x + w, 0, x + w - ex, 0, x + w - ex, y, ex + 1, h);
    band(0, y, 0, y + ey, x, y - 1, w, ey + 1); band(0, y + h, 0, y + h - ey, x, y + h - ey, w, ey + 1);
    if (!mob) { var g0 = ctx.createLinearGradient(0, H, W * 0.35, H * 0.45); g0.addColorStop(0, "rgba(5,16,10,.6)"); g0.addColorStop(1, "rgba(5,16,10,0)"); ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = "destination-out";
    var fb = mob ? rh * 0.3 : H * 0.12, yb = rh, g = ctx.createLinearGradient(0, yb - fb, 0, yb);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = g; ctx.fillRect(0, yb - fb, W, fb + 1);
    if (mob) ctx.fillRect(0, yb, W, H);
    ctx.globalCompositeOperation = "source-over";
  },
  draw: function (ctx, A, B, t, r, mob, src) {
    var rad = mob ? 22 : 30;
    ctx.save(); ctx.shadowColor = "rgba(20,44,30,.30)"; ctx.shadowBlur = mob ? 40 : 80; ctx.shadowOffsetY = mob ? 18 : 36;
    this.path(ctx, r, rad); ctx.fillStyle = "#0B1F14"; ctx.fill(); ctx.restore();
    ctx.save(); this.path(ctx, r, rad); ctx.clip();
    if (src) { ctx.drawImage(A, src.x, src.y, src.w, src.h, r.x, r.y, r.w, r.h); if (B) { ctx.globalAlpha = t; ctx.drawImage(B, src.x, src.y, src.w, src.h, r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; } }
    else { ctx.drawImage(A, r.x, r.y, r.w, r.h); if (B) { ctx.globalAlpha = t; ctx.drawImage(B, r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; } }
    var g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h * 0.5); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h * 0.5);
    ctx.restore();
    ctx.save(); this.path(ctx, { x: r.x + .5, y: r.y + .5, w: r.w - 1, h: r.h - 1 }, rad); ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
};
// Hero: truck video as a scroll-driven frame sequence (221 frames, 48fps).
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
    ".x-hero.seq{height:280vh;overflow:visible;min-height:0}",
    ".x-hero.seq::after{display:none}",
    ".x-hero__stick{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}",
    ".x-hero.seq .x-hero__stick::after{content:'';position:absolute;inset:0;background:linear-gradient(to top right,rgba(6,18,11,.6) 0%,rgba(6,18,11,.2) 30%,rgba(6,18,11,0) 50%);pointer-events:none;z-index:0}",
    ".x-hero__cv{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".x-hero.seq .x-hero__bg{opacity:0}",
    ".x-hero.seq .x-hero__copy{transition:none;will-change:opacity}",
    ".x-hero__cue{position:absolute;z-index:1;right:24px;bottom:96px;width:1px;height:46px;background:linear-gradient(#A3E635,transparent);animation:x-cue 1.8s ease-in-out infinite}",
    "@keyframes x-cue{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}",
    "@media (max-width:759px){.x-hero.seq{height:250vh}.x-hero.seq .x-hero__stick::after{background:linear-gradient(to top,rgba(6,18,11,.92) 0%,rgba(6,18,11,.45) 34%,rgba(6,18,11,0) 52%)}.x-hero__cue{display:none}}"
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
  /* smooth on phones: keep decoded bitmaps of the frames around the current one */
  var bm = [], pend = [], lastK = -99, RAD = 10;
  function pic(i) { return bm[i] || imgs[i]; }
  function warm(c) {
    var k = Math.round(c); if (k === lastK || !window.createImageBitmap || innerWidth >= 760) return; /* bitmaps only on phones */ lastK = k;
    for (var d = -RAD; d <= RAD; d++) { var i = k + d; if (i < 0 || i >= N || !ok[i] || bm[i] || pend[i]) continue;
      pend[i] = 1; (function (i) { createImageBitmap(imgs[i]).then(function (b) { pend[i] = 0; if (Math.abs(i - lastK) > RAD + 6) { b.close && b.close(); return; } bm[i] = b; }, function () { pend[i] = 0; }); })(i); }
    for (var j = 0; j < N; j++) if (bm[j] && Math.abs(j - k) > RAD + 6) { bm[j].close && bm[j].close(); bm[j] = null; }
  }


  var W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(mob() ? 1.5 : 2, devicePixelRatio || 1);
    W = stick.clientWidth; H = stick.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    need = true;
  }
  // where the frame sits: the whole frame always shows (no crop/zoom), under the nav,
  // right-aligned on wide screens so the text has its own space; edges fade into the page
  function rect(iw, ih) {
    var top0 = 48;
    if (mob()) {
      var w = W * 1.2, h = w * ih / iw;
      var yt = top0 + Math.max(0, (H * 0.55 - top0 - h) / 2), yc = (H - h) / 2;
      return { x: (W - w) / 2, y: yt + (yc - yt) * zoom, w: w, h: h };
    }
    var s = Math.min(W / iw, (H - top0) / ih), w2 = iw * s, h2 = ih * s;
    return { x: W - w2, y: top0 + (H - top0 - h2) / 2, w: w2, h: h2 };
  }
  function fade(r) {
    var bg = "11,31,20", e;
    function band(x0, y0, x1, y1, fx, fy, fw, fh) {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, "rgba(" + bg + ",1)"); g.addColorStop(1, "rgba(" + bg + ",0)");
      ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
    }
    e = r.h * 0.12;
    band(0, r.y, 0, r.y + e, 0, r.y - 1, W, e + 1);
    band(0, r.y + r.h, 0, r.y + r.h - e * 1.4, 0, r.y + r.h - e * 1.4, W, e * 1.4 + 1);
    if (r.x > 1) { e = Math.min(r.w * 0.22, 260); band(r.x, 0, r.x + e, 0, r.x - 1, 0, e + 1, H); }
    if (r.x + r.w < W - 1 || mob()) { e = r.w * 0.06; band(r.x + r.w, 0, r.x + r.w - e, 0, r.x + r.w - e, 0, e + 1, H); band(r.x, 0, r.x + e, 0, r.x - 1, 0, e + 1, H); }
  }
  function draw(f) {
    if (mob()) f = Math.round(f);
    var a = Math.floor(f), t = f - a, b = Math.min(N - 1, a + 1);
    var ia = nearest(a);
    if (ia < 0) return;
    var A = pic(ia), r = rect((A.naturalWidth || A.width), (A.naturalHeight || A.height));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    if (window.GSCard.on()) { window.GSCard.hero(ctx, A, (t > 0.02 && ok[b] && b !== ia) ? pic(b) : null, t, W, H, mob()); } else { ctx.drawImage(A, r.x, r.y, r.w, r.h);
    if (t > 0.02 && ok[b] && b !== ia) { ctx.globalAlpha = t; ctx.drawImage(pic(b), r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; }
    ctx.globalCompositeOperation = "destination-out"; fade(r); ctx.globalCompositeOperation = "source-over"; }
  }

  // scroll -> frame: even speed, like the box section
  
  function frameAt(p) { return Math.min(1, Math.max(0, (p - 0.03) / 0.9)) * (N - 1); }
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
      if (s === 1) break; if (s === 2 && innerWidth < 760) break; /* phones: half the frames = half the data */
    }
    order.push(N - 1);
    var q = 0;
    (function next() {
      for (var c = 0; c < 6 && q < order.length; c++) load(order[q++], null);
      if (q < order.length) setTimeout(next, (order[q] % 2 && order[q] !== N - 1) ? 140 : 60);
    })();
  }
  if (document.readyState === "complete") rest(); else addEventListener("load", rest);

  var hvis = true, hraf = 0;
  new IntersectionObserver(function (es) { hvis = es[0].isIntersecting; if (hvis && !hraf) { need = true; hraf = requestAnimationFrame(tick); } }).observe(top);
  function tick() {
    if (!hvis) { hraf = 0; return; }
    var p = progress();
    var target = frameAt(p);
    cur += (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.005) cur = target;
    warm(cur);
    if (need || Math.abs(cur - shown) > (mob() ? 0.5 : 0.004)) { draw(cur); shown = cur; need = false; }
    var o = 1 - sm(0.015, 0.08, p) + sm(0.88, 0.97, p);
    o = Math.min(1, Math.max(0, o));
    var zt = mob() ? 1 - o : 0;
    if (Math.abs(zt - zoom) > 0.002) { zoom += (zt - zoom) * 0.12; need = true; }
    copy.style.opacity = o.toFixed(3);
    copy.style.pointerEvents = o < 0.3 ? "none" : "";
    cue.style.opacity = (1 - sm(0, 0.05, p)).toFixed(3);
    hraf = requestAnimationFrame(tick);
  }
  hraf = requestAnimationFrame(tick);
})();
