// Process: box video as a scroll-driven frame sequence (189 frames, 48fps). Box opens, products rise.
(function () {
  var N = 189;
  var CSS = `
#process{position:relative;height:260vh;background:#0B1F14;color:#fff;margin:0 calc(50% - 50vw);width:100vw}
#process .x-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
#process .x-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
#process .x-stage::after{content:"";position:absolute;inset:0;background:linear-gradient(to top right,rgba(6,18,11,.55) 0%,rgba(6,18,11,.15) 30%,rgba(6,18,11,0) 50%);pointer-events:none}
#process .x-copy{position:absolute;z-index:1;left:max(24px,calc((100vw - 1240px) / 2));bottom:56px;max-width:420px}
#process .x-eye{font:400 12px/1 "Geist Mono",monospace;letter-spacing:.12em;color:#A3E635;margin:0 0 12px}
#process h2{font:600 clamp(28px,4vw,44px)/1.1 var(--sans,Geist,sans-serif);color:#fff;margin:0 0 24px}
#process ol{list-style:none;margin:0;padding:0 0 0 16px;position:relative}
#process ol:before{content:"";position:absolute;left:0;top:0;bottom:0;width:1px;background:rgba(163,230,53,.25)}
#process .x-bar{position:absolute;left:0;top:0;width:1px;background:#A3E635;height:0}
#process li{display:grid;grid-template-columns:32px 1fr;gap:4px 8px;padding:6px 0;opacity:.3;transition:opacity .3s}
#process li.on{opacity:1}
#process li span{font:400 12px/1.6 "Geist Mono",monospace;color:#A3E635}
#process li b{font:600 15px/1.4 var(--sans,Geist,sans-serif)}
#process li p{grid-column:2;margin:0;font:400 14px/1.4 var(--sans,Geist,sans-serif);color:rgba(255,255,255,.78)}
@media (max-width:759px){
#process{height:230vh}
#process .x-stage::after{background:linear-gradient(to top,rgba(6,18,11,.9) 0%,rgba(6,18,11,.4) 40%,rgba(6,18,11,0) 52%)}
#process .x-copy{left:20px;right:20px;top:52%;bottom:auto}
#process h2{margin-bottom:14px}
#process li{padding:3px 0}#process li p{font-size:13px}}`;

  var CH = [
    ["Find", "We find the right supplier for your product."],
    ["Source", "Best factory price and terms, negotiated for you."],
    ["Check", "Quality inspection before it ships."],
    ["Pack", "Labels, barcodes and Amazon/Noon-ready packing."],
    ["Ship", "Door-to-door or to the FBA/FBN warehouse."]
  ];
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function init() {
    var anchor = (document.getElementById("cat-track") || document.getElementById("categories"));
    if (!anchor || document.getElementById("process")) return;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    var sec = document.createElement("section");
    sec.id = "process";
    sec.setAttribute("aria-label", "How we work");
    sec.innerHTML =
      '<div class="x-stage"><canvas class="x-cv" aria-hidden="true"></canvas>' +
      '<div class="x-copy"><p class="x-eye">02 / HOW WE WORK</p><h2>From factory to your store.</h2><ol><i class="x-bar"></i>' +
      CH.map(function (c, i) { return '<li><span>0' + (i + 1) + '</span><b>' + c[0] + '</b><p>' + c[1] + '</p></li>'; }).join("") +
      '</ol></div></div>';
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);

    var stage = sec.querySelector(".x-stage"), cv = sec.querySelector(".x-cv"), ctx = cv.getContext("2d");
    var bar = sec.querySelector(".x-bar"), lis = sec.querySelectorAll("li");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var mob = function () { return innerWidth < 760; };
    var SET = mob() ? "m" : "d";
    var src = function (i) { return "bf/" + SET + String(i + 1).padStart(3, "0") + ".webp"; };

    var imgs = new Array(N), ok = new Array(N).fill(false), need = true;
    function load(i) {
      if (imgs[i]) return;
      var im = new Image();
      im.decoding = "async";
      im.onload = function () { ok[i] = true; need = true; };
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

    var started = false;
    function loadAll() {
      if (started) return;
      started = true;
      var order = [];
      for (var s = 8; s >= 1; s = s / 2 | 0) {
        for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i);
        if (s === 1) break; if (s === 2 && innerWidth < 760) break; /* phones: half the frames = half the data */
      }
      order.push(N - 1);
      var q = 0;
      (function next() {
        for (var c = 0; c < 6 && q < order.length; c++) load(order[q++]);
        if (q < order.length) setTimeout(next, (order[q] % 2 && order[q] !== N - 1) ? 140 : 60);
      })();
    }

    var W = 0, H = 0, dpr = 1;
    function size() {
      dpr = Math.min(mob() ? 1.5 : 2, devicePixelRatio || 1);
      W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      need = true;
    }
    // the whole frame always shows (no crop), under the nav, right-aligned; edges fade into the page
    function rect(iw, ih) {
      var top0 = 48;
      if (mob()) {
        var w = Math.min(W, (H * 0.46) * iw / ih), h = w * ih / iw;
        return { x: (W - w) / 2, y: top0, w: w, h: h };
      }
      var s = Math.min(W / iw, (H - top0) / ih), w2 = iw * s, h2 = ih * s;
      return { x: W - w2, y: top0 + (H - top0 - h2) / 2, w: w2, h: h2 };
    }
    function fade(r) {
      function band(x0, y0, x1, y1, fx, fy, fw, fh) {
        var g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "rgba(11,31,20,1)"); g.addColorStop(1, "rgba(11,31,20,0)");
        ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
      }
      var e = r.h * 0.12;
      band(0, r.y, 0, r.y + e, 0, r.y - 1, W, e + 1);
      band(0, r.y + r.h, 0, r.y + r.h - e * 1.4, 0, r.y + r.h - e * 1.4, W, e * 1.4 + 1);
      e = mob() ? r.w * 0.08 : Math.min(r.w * 0.22, 260);
      if (r.x > 1 || mob()) band(r.x, 0, r.x + e, 0, r.x - 1, 0, e + 1, H);
      if (r.x + r.w < W - 1 || mob()) { e = r.w * 0.08; band(r.x + r.w, 0, r.x + r.w - e, 0, r.x + r.w - e, 0, e + 1, H); }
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
      if (window.GSCard.on()) { var M = mob(), iw = (A.naturalWidth || A.width), ih = (A.naturalHeight || A.height), z = M ? 1.12 : 1.3, cx = M ? 0.44 : 0.65, cyy = M ? 0.5 : 0.48;
        var sw = iw / z, sh = ih / z, sx = Math.max(0, Math.min(iw - sw, cx * iw - sw / 2)), sy = Math.max(0, Math.min(ih - sh, cyy * ih - sh / 2));
        var R = window.GSCard.rect(W, H, sw, sh, M, null, true); window.GSCard.draw(ctx, A, (t > 0.02 && ok[b] && b !== ia) ? pic(b) : null, t, R, M, { x: sx, y: sy, w: sw, h: sh }); } else { ctx.drawImage(A, r.x, r.y, r.w, r.h);
      if (t > 0.02 && ok[b] && b !== ia) { ctx.globalAlpha = t; ctx.drawImage(pic(b), r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = "destination-out"; fade(r); ctx.globalCompositeOperation = "source-over"; }
    }
    function progress() {
      var r = sec.getBoundingClientRect(), span = sec.offsetHeight - stage.clientHeight;
      return span > 0 ? cl(-r.top / span) : 0;
    }
    // scroll -> frame: hold the closed box a moment, play slowly, hold the open box at the end
    function frameAt(p) { return cl((p - 0.04) / 0.84) * (N - 1); }
    function steps(p) {
      var act = Math.min(4, Math.floor(p * 5));
      lis.forEach(function (li, i) { li.classList.toggle("on", i === act); });
      bar.style.height = (p * 100) + "%";
    }

    size();
    addEventListener("resize", size);
    load(0);
    if (reduce) {
      load(N - 1);
      steps(1);
      (function w() { if (ok[N - 1]) { draw(N - 1); } else setTimeout(w, 100); })();
      addEventListener("resize", function () { draw(N - 1); });
      return;
    }
    var visible = false, raf = 0, cur = 0, shown = -1;
    function tick() {
      var p = progress(), target = frameAt(p);
      cur += (target - cur) * 0.14;
      if (Math.abs(target - cur) < 0.005) cur = target;
      warm(cur);
    if (need || Math.abs(cur - shown) > (mob() ? 0.5 : 0.004)) { draw(cur); shown = cur; need = false; }
      steps(p);
      raf = visible ? requestAnimationFrame(tick) : 0;
    }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) loadAll();
    }, { rootMargin: "150% 0px" }).observe(sec);
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) { need = true; if (!raf) raf = requestAnimationFrame(tick); }
    }).observe(sec);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
