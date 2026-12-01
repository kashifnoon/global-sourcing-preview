(function () {
  var CSS = `
#process{position:relative;height:400vh;background:#0B1F14;color:#fff;margin:0 calc(50% - 50vw);width:100vw}
#process .x-stage{position:sticky;top:0;height:100vh;overflow:hidden}
#process .x-scene{position:absolute;left:64%;top:54%;width:0;height:0;--s:240px}
#process .x-glow{position:absolute;left:calc(var(--s)*-1);top:calc(var(--s)*.35);width:calc(var(--s)*2);height:calc(var(--s)*.5);border-radius:50%;background:radial-gradient(closest-side,rgba(163,230,53,.45),rgba(163,230,53,0));filter:blur(14px)}
#process .x-view{position:absolute;left:0;top:0;perspective:1100px}
#process .x-cube{position:absolute;width:var(--s);height:var(--s);left:calc(var(--s)/-2);top:calc(var(--s)/-2);transform-style:preserve-3d;transform:rotateX(-22deg) rotateY(-32deg)}
#process .x-f{position:absolute;inset:0;background:#B98A57;border:1px solid rgba(0,0,0,.18);backface-visibility:visible}
#process .x-front{transform:translateZ(calc(var(--s)/2))}
#process .x-back{transform:rotateY(180deg) translateZ(calc(var(--s)/2));background:#a87c4c}
#process .x-right{transform:rotateY(90deg) translateZ(calc(var(--s)/2));background:#a37548}
#process .x-left{transform:rotateY(-90deg) translateZ(calc(var(--s)/2));background:#a37548}
#process .x-bottom{transform:rotateX(-90deg) translateZ(calc(var(--s)/2));background:#7d5a35}
#process .x-lid{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(90deg) translateZ(calc(var(--s)/2))}
#process .x-flap{position:absolute;top:0;width:50%;height:100%;background:#c49763;border:1px solid rgba(0,0,0,.18);transform-style:preserve-3d}
#process .x-fl{left:0;transform-origin:0 50%}
#process .x-fr{right:0;transform-origin:100% 50%}
#process .x-tape{position:absolute;top:0;bottom:0;width:22%;background:#A3E635}
#process .x-fl .x-tape{right:0}#process .x-fr .x-tape{left:0}
#process .x-ftape{position:absolute;left:0;right:0;top:0;height:22%;background:#A3E635;display:flex;align-items:center;justify-content:center;font:600 max(12px,calc(var(--s)*.055))/1 "Geist Mono",monospace;letter-spacing:.1em;white-space:nowrap;color:#0B1F14}
#process .x-stamp{position:absolute;left:50%;top:62%;width:44%;aspect-ratio:1;border-radius:50%;border:3px solid #A3E635;color:#A3E635;background:rgba(11,31,20,.85);display:flex;align-items:center;justify-content:center;text-align:center;font:700 calc(var(--s)*.06)/1.15 "Geist Mono",monospace;transform:translate(-50%,-50%) rotate(-12deg) scale(0);opacity:0}
#process .x-items{position:absolute;left:0;top:0}
#process .x-items img{position:absolute;width:140px;height:140px;object-fit:contain;left:-70px;top:-70px;filter:drop-shadow(0 14px 18px rgba(0,0,0,.45));opacity:0;will-change:transform}
#process .x-copy{position:absolute;left:var(--gutter,24px);bottom:48px;max-width:420px}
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
#process .x-scene{left:50%;top:27%;--s:170px}
#process .x-items img{width:calc(var(--s)*.56);height:calc(var(--s)*.56);left:calc(var(--s)*-.28);top:calc(var(--s)*-.28)}
#process .x-copy{left:20px;right:20px;top:calc(48% + 12px);bottom:auto}
#process li{padding:3px 0}#process li p{font-size:13px}}`;

  var IMGS = ["p_headphones.webp", "p_sneaker.webp", "p_blender.webp", "p_serum.webp", "p_watch.webp"];
  var CH = [
    ["Find", "We find the right supplier for your product."],
    ["Source", "Best factory price and terms, negotiated for you."],
    ["Check", "Quality inspection before it ships."],
    ["Pack", "Labels, barcodes and Amazon/Noon-ready packing."],
    ["Ship", "Door-to-door or to the FBA/FBN warehouse."]
  ];
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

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
      '<div class="x-stage"><div class="x-scene"><div class="x-glow"></div><div class="x-view"><div class="x-cube">' +
      '<div class="x-f x-back"></div><div class="x-f x-left"></div><div class="x-f x-right"></div><div class="x-f x-bottom"></div>' +
      '<div class="x-lid"><div class="x-flap x-fl"><div class="x-tape"></div></div><div class="x-flap x-fr"><div class="x-tape"></div></div></div>' +
      '<div class="x-f x-front"><div class="x-ftape">GLOBAL SOURCING</div><div class="x-stamp">QC<br>PASSED ✓</div></div>' +
      '</div></div><div class="x-items"></div></div>' +
      '<div class="x-copy"><p class="x-eye">02 / HOW WE WORK</p><h2>From factory to your store.</h2><ol><i class="x-bar"></i>' +
      CH.map(function (c, i) { return '<li><span>0' + (i + 1) + '</span><b>' + c[0] + '</b><p>' + c[1] + '</p></li>'; }).join("") +
      '</ol></div></div>';
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);

    // Images come from static <img> tags in index.html so they are bundled.
    var holder = document.getElementById("process-imgs");
    var box = sec.querySelector(".x-items");
    var imgs = IMGS.map(function (n) {
      var el = holder && holder.querySelector('img[src$="' + n + '"]');
      if (el) { el.alt = ""; box.appendChild(el); }
      return el;
    });
    var fl = sec.querySelector(".x-fl"), fr = sec.querySelector(".x-fr");
    var stamp = sec.querySelector(".x-stamp"), bar = sec.querySelector(".x-bar");
    var lis = sec.querySelectorAll("li"), scene = sec.querySelector(".x-scene");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cur = 0, raf = 0, visible = false, phone = false;
    var stageEl = sec.querySelector(".x-stage");
    // Phones: fit the box and its rising products between 90px and 48% of the stage.
    function layout() {
      phone = innerWidth < 760;
      if (!phone) { scene.style.top = ""; scene.style.removeProperty("--s"); return; }
      var h = stageEl.clientHeight || innerHeight;
      var c = (90 + h * 0.48) / 2;
      var s = Math.max(60, Math.min(170, (c - 86) / 1.38, (innerWidth / 2 - 8) / 1.76, (h * 0.48 - c) / 0.85));
      scene.style.top = c + "px";
      scene.style.setProperty("--s", s + "px");
    }
    layout();
    addEventListener("resize", layout);

    function target() {
      var r = sec.getBoundingClientRect();
      return cl(-r.top / (r.height - innerHeight));
    }
    function render(p, time) {
      var s = parseFloat(getComputedStyle(scene).getPropertyValue("--s")) || 240;
      var o = ease(cl((p - 0.1) / 0.2)) * 115;
      fl.style.transform = "rotateY(" + -o + "deg)";
      fr.style.transform = "rotateY(" + o + "deg)";
      var R = s * 1.35;
      imgs.forEach(function (im, i) {
        if (!im) return;
        var t = ease(cl((p - 0.3 - i * 0.05) / 0.15));
        var a = (phone ? -80 + i * 40 : -60 + i * 30) * Math.PI / 180;
        var bob = t >= 1 && !reduce ? Math.sin(time / 600 + i * 1.3) * 6 : 0;
        var Rx = phone ? s * 1.5 : R, Ry = phone ? s * 0.7 : R;
        var x = Rx * Math.sin(a) * t;
        var y = -s * 0.25 + (-Ry * Math.cos(a) - s * 0.15) * t + bob;
        im.style.opacity = cl(t * 3);
        im.style.transform = "translate(" + x + "px," + y + "px) scale(" + (0.3 + 0.7 * t) + ")";
      });
      var k = cl((p - 0.7) / 0.1);
      var sc = k <= 0 ? 0 : k < 0.7 ? k / 0.7 * 1.2 : 1.2 - (k - 0.7) / 0.3 * 0.2;
      stamp.style.opacity = k > 0 ? 1 : 0;
      stamp.style.transform = "translate(-50%,-50%) rotate(-12deg) scale(" + sc + ")";
      var act = Math.min(4, Math.floor(p * 5));
      lis.forEach(function (li, i) { li.classList.toggle("on", i === act); });
      bar.style.height = (p * 100) + "%";
    }
    if (reduce) { render(1, 0); return; }
    function loop(time) {
      cur += (target() - cur) * 0.1;
      render(cur, time);
      raf = visible ? requestAnimationFrame(loop) : 0;
    }
    cur = target();
    render(cur, 0);
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(sec);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
