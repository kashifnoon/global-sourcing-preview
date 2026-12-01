// Process: box video as a scroll-driven frame sequence (189 frames, 48fps). Box opens, products rise.
(function () {
  var N = 189;
  var CSS = `
#process{position:relative;height:420vh;background:#0B1F14;color:#fff;margin:0 calc(50% - 50vw);width:100vw}
#process .x-stage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}
#process .x-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
#process .x-stage::after{content:"";position:absolute;inset:0;background:linear-gradient(to top right,rgba(6,18,11,.8) 0%,rgba(6,18,11,.35) 30%,rgba(6,18,11,0) 55%);pointer-events:none}
#process .x-copy{position:absolute;z-index:1;left:var(--gutter,24px);bottom:48px;max-width:420px}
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
#process{height:380vh}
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
    var anchor = document.getElementById("categories");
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
    var started = false;
    function loadAll() {
      if (started) return;
      started = true;
      var order = [];
      for (var s = 8; s >= 1; s = s / 2 | 0) {
        for (var i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i);
        if (s === 1) break;
      }
      order.push(N - 1);
      var q = 0;
      (function next() {
        for (var c = 0; c < 6 && q < order.length; c++) load(order[q++]);
        if (q < order.length) setTimeout(next, 60);
      })();
    }

    var W = 0, H = 0, dpr = 1;
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      need = true;
    }
    function rect(iw, ih) {
      if (mob()) {
        var w = Math.min(W * 1.04, H * 0.46 * iw / ih), h = w * ih / iw;
        return { x: (W - w) / 2, y: 60, w: w, h: h, band: true };
      }
      var s = Math.max(W / iw, H / ih), w2 = iw * s, h2 = ih * s;
      return { x: (W - w2) / 2, y: (H - h2) / 2, w: w2, h: h2, band: false };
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
        var e = r.w * 0.12;
        [[0, r.y, 0, r.y + r.h * 0.14, r.y - 1, r.h * 0.14 + 1, 1],
         [0, r.y + r.h * 0.8, 0, r.y + r.h, r.y + r.h * 0.8, r.h * 0.2 + 1, 0]].forEach(function (g) {
          var gr = ctx.createLinearGradient(g[0], g[1], g[2], g[3]);
          gr.addColorStop(0, "rgba(11,31,20," + g[6] + ")"); gr.addColorStop(1, "rgba(11,31,20," + (1 - g[6]) + ")");
          ctx.fillStyle = gr; ctx.fillRect(0, g[4], W, g[5]);
        });
        if (r.x > -e) {
          var gl = ctx.createLinearGradient(r.x, 0, r.x + e, 0);
          gl.addColorStop(0, "rgba(11,31,20,1)"); gl.addColorStop(1, "rgba(11,31,20,0)");
          ctx.fillStyle = gl; ctx.fillRect(r.x - 1, r.y, e + 1, r.h);
          var gR = ctx.createLinearGradient(r.x + r.w - e, 0, r.x + r.w, 0);
          gR.addColorStop(0, "rgba(11,31,20,0)"); gR.addColorStop(1, "rgba(11,31,20,1)");
          ctx.fillStyle = gR; ctx.fillRect(r.x + r.w - e, r.y, e + 1, r.h);
        }
      }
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
      cur += (target - cur) * 0.085;
      if (Math.abs(target - cur) < 0.005) cur = target;
      if (need || Math.abs(cur - shown) > 0.004) { draw(cur); shown = cur; need = false; }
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
