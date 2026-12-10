/* GS services agent: a little robot working on a laptop in the corner.
   At the end of the page it flies to the centre, shows the services tag,
   and a circle wipe takes the visitor to services.html.
   Edit the services list here (also in services.html). */
(function () {
  var SERVICES = [
    ["Category & Brand Approval", "M5 12l4 4 10-10"],
    ["Store Management", "M4 5h16v14H4zM4 10h16M10 10v9"],
    ["Listing & SEO", "M4 20h4L19 9l-4-4L4 16v4z"],
    ["Product Hunting", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"],
    ["PPC Ads", "M4 18l6-6 4 4 6-8M14 8h6v6"],
    ["Account Health", "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"]
  ];
  var LINE = "Sourcing ho gayi? Ab aap ka store bhi hum chalate hain!";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var BOT =
    '<svg class="ga-bot" viewBox="0 0 160 160" aria-hidden="true">' +
    '<defs><radialGradient id="gaH" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e9edeb"/><stop offset="1" stop-color="#b7bfbb"/></radialGradient>' +
    '<linearGradient id="gaV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a23"/><stop offset="1" stop-color="#050807"/></linearGradient>' +
    '<linearGradient id="gaL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4440"/><stop offset="1" stop-color="#151b18"/></linearGradient>' +
    '<radialGradient id="gaG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#A3E635" stop-opacity=".55"/><stop offset="1" stop-color="#A3E635" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="80" cy="153" rx="46" ry="5" fill="rgba(0,0,0,.25)"/>' +
    '<g class="ga-body">' +
    '<line x1="80" y1="24" x2="80" y2="11" stroke="#9aa39f" stroke-width="3"/><circle class="ga-ant" cx="80" cy="10" r="5.5" fill="#A3E635"/>' +
    '<path d="M54 96 Q80 86 106 96 L102 124 Q80 132 58 124 Z" fill="url(#gaH)" stroke="#aab2ae" stroke-width="1.5"/>' +
    '<path class="ga-armL" d="M56 100 Q48 110 60 116" stroke="#dfe4e1" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<path class="ga-armR" d="M104 100 Q112 110 100 116" stroke="#dfe4e1" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<g class="ga-wave"><path d="M106 98 Q124 90 128 70" stroke="#dfe4e1" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="128" cy="67" r="6.5" fill="#fff" stroke="#aab2ae" stroke-width="1.5"/></g>' +
    '<ellipse cx="80" cy="56" rx="44" ry="38" fill="url(#gaH)" stroke="#aab2ae" stroke-width="1.5"/>' +
    '<rect x="48" y="38" width="64" height="35" rx="17.5" fill="url(#gaV)"/>' +
    '<g class="ga-eyesD"><rect x="58" y="58" width="13" height="6" rx="3" fill="#C8FF7A"/><rect x="89" y="58" width="13" height="6" rx="3" fill="#C8FF7A"/></g>' +
    '<g class="ga-eyesU"><path d="M58 59 Q64.5 51 71 59" stroke="#C8FF7A" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M89 59 Q95.5 51 102 59" stroke="#C8FF7A" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M74 66 Q80 70 86 66" stroke="#A3E635" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>' +
    '<ellipse cx="62" cy="33" rx="11" ry="5" fill="#fff" opacity=".85" transform="rotate(-20 62 33)"/>' +
    '<rect x="30" y="46" width="10" height="22" rx="5" fill="#0d1210"/><rect x="120" y="46" width="10" height="22" rx="5" fill="#0d1210"/>' +
    '<path d="M35 66 Q38 84 60 82" stroke="#0d1210" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="62" cy="82" r="3.4" fill="#A3E635"/>' +
    '</g>' +
    '<ellipse class="ga-glow" cx="80" cy="96" rx="52" ry="30" fill="url(#gaG)"/>' +
    '<path d="M40 106 L120 106 Q124 106 125 110 L131 146 Q131 150 127 150 L33 150 Q29 150 29 146 L35 110 Q36 106 40 106 Z" fill="url(#gaL)"/>' +
    '<path d="M40 107 L120 107" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>' +
    '<g transform="translate(80 128)" stroke="#A3E635" stroke-width="1.6" fill="none" opacity=".95"><circle r="9"/><ellipse rx="4" ry="9"/><path d="M-9 0H9M-7.5-4.5H7.5M-7.5 4.5H7.5"/></g>' +
    '</svg>';

  var css = [
    ".ga-dock{position:fixed;right:-2px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:90;width:96px;height:96px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 10px 16px rgba(0,0,0,.28));transition:transform .4s cubic-bezier(.2,.8,.2,1),opacity .3s}",
    ".ga-dock:hover{transform:translateY(-4px) scale(1.05)}",
    ".ga-dock.gone{opacity:0;pointer-events:none}",
    ".ga-bot{width:100%;height:100%;display:block;overflow:visible}",
    ".ga-bot .ga-body{animation:ga-breathe 3.2s ease-in-out infinite;transform-origin:80px 120px}",
    ".ga-bot .ga-armL{animation:ga-type .28s ease-in-out infinite alternate}",
    ".ga-bot .ga-armR{animation:ga-type .28s ease-in-out .14s infinite alternate}",
    ".ga-bot .ga-glow{animation:ga-flick 2.4s steps(6) infinite}",
    ".ga-bot .ga-ant{animation:ga-ant 1.8s ease-in-out infinite}",
    ".ga-bot .ga-eyesD{animation:ga-blink 4.5s infinite;transform-origin:80px 61px}",
    ".ga-bot .ga-eyesU,.ga-bot .ga-wave{display:none}",
    ".ga-bot.up .ga-eyesD{display:none}.ga-bot.up .ga-eyesU{display:inline}",
    ".ga-bot.up .ga-wave{display:inline;animation:ga-wave .5s ease-in-out infinite alternate;transform-origin:106px 98px}",
    ".ga-bot.up .ga-armR{display:none}",
    ".ga-dock:hover .ga-bot .ga-eyesD{display:none}.ga-dock:hover .ga-bot .ga-eyesU{display:inline}",
    ".ga-dock:hover .ga-bot .ga-wave{display:inline;animation:ga-wave .5s ease-in-out infinite alternate;transform-origin:106px 98px}.ga-dock:hover .ga-bot .ga-armR{display:none}",
    ".ga-tip{position:absolute;right:88px;bottom:52px;white-space:nowrap;background:#fff;color:#0d1210;border-radius:16px 16px 4px 16px;padding:9px 13px;font:600 13px/1.2 var(--sans,'Geist',sans-serif);box-shadow:0 12px 28px rgba(0,0,0,.18);opacity:0;transform:translateY(6px) scale(.96);transform-origin:100% 100%;transition:.3s cubic-bezier(.2,.8,.2,1);pointer-events:none}",
    ".ga-tip b{color:#1d8f4e;font-weight:700}",
    ".ga-dock:hover .ga-tip,.ga-dock.peek .ga-tip{opacity:1;transform:none}",
    "@keyframes ga-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}",
    "@keyframes ga-type{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}",
    "@keyframes ga-flick{0%,100%{opacity:.9}30%{opacity:.6}55%{opacity:1}80%{opacity:.7}}",
    "@keyframes ga-ant{0%,100%{opacity:1}50%{opacity:.45}}",
    "@keyframes ga-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}",
    "@keyframes ga-wave{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}",
    /* takeover */
    ".ga-stage{position:fixed;inset:0;z-index:300;display:none}",
    ".ga-stage.on{display:block}",
    ".ga-veil{position:absolute;inset:0;background:radial-gradient(900px 600px at 50% 55%,rgba(20,48,32,.78),rgba(5,12,8,.92));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .5s}",
    ".ga-stage.in .ga-veil{opacity:1}",
    ".ga-fly{position:fixed;left:0;top:0;width:96px;height:96px;z-index:2;transition:transform .9s cubic-bezier(.5,-.25,.25,1.25);will-change:transform;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}",
    ".ga-say{position:absolute;left:50%;transform:translate(-50%,10px);z-index:3;max-width:min(92vw,520px);background:#fff;color:#0d1210;border-radius:22px 22px 22px 6px;padding:14px 20px;font:600 clamp(15px,2vw,19px)/1.35 var(--sans,'Geist',sans-serif);box-shadow:0 20px 50px rgba(0,0,0,.35);opacity:0;transition:.4s cubic-bezier(.2,.8,.2,1);text-align:center}",
    ".ga-say.on{opacity:1;transform:translate(-50%,0)}",
    ".ga-say i{display:inline-block;width:2px;height:1em;background:#1d8f4e;vertical-align:-2px;margin-left:2px;animation:ga-ant .8s steps(2) infinite}",
    ".ga-chip{position:absolute;z-index:2;display:flex;gap:9px;align-items:center;padding:9px 14px 9px 9px;border-radius:16px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font:600 13.5px/1 var(--sans,'Geist',sans-serif);white-space:nowrap;opacity:0;transition:transform .7s cubic-bezier(.2,1.4,.3,1),opacity .4s}",
    ".ga-chip span{width:28px;height:28px;border-radius:9px;background:#A3E635;display:grid;place-items:center}",
    ".ga-chip svg{width:16px;height:16px;stroke:#0d1210;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}",
    ".ga-acts{position:absolute;left:50%;transform:translate(-50%,14px);z-index:3;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0;transition:.5s cubic-bezier(.2,.8,.2,1)}",
    ".ga-acts.on{opacity:1;transform:translate(-50%,0)}",
    ".ga-tag{position:relative;display:inline-flex;align-items:center;gap:12px;padding:15px 18px 15px 26px;border-radius:999px;border:0;cursor:pointer;white-space:nowrap;background:linear-gradient(#b8f15a,#86c824);color:#0d1210;font:700 17px/1 var(--sans,'Geist',sans-serif);letter-spacing:.01em;box-shadow:0 0 0 6px rgba(163,230,53,.18),0 0 40px rgba(163,230,53,.45),inset 0 1px 0 rgba(255,255,255,.6)}",
    ".ga-tag em{font-style:normal;width:34px;height:34px;border-radius:50%;background:#0d1210;color:#A3E635;display:grid;place-items:center;transition:transform .3s}",
    ".ga-tag:hover em{transform:translateX(4px) rotate(-45deg)}",
    ".ga-tag::after{content:'';position:absolute;inset:-6px;border-radius:inherit;border:2px solid rgba(163,230,53,.6);animation:ga-ring 1.6s ease-out infinite}",
    "@keyframes ga-ring{from{transform:scale(1);opacity:.9}to{transform:scale(1.25);opacity:0}}",
    ".ga-later{background:none;border:0;color:rgba(255,255,255,.7);font:500 14px var(--sans,'Geist',sans-serif);cursor:pointer;padding:8px 12px}",
    ".ga-later:hover{color:#fff}",
    ".ga-x{position:absolute;right:18px;top:18px;z-index:4;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer}",
    ".ga-wipe{position:fixed;z-index:400;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:#0B1F14;transform:scale(0);transition:transform .75s cubic-bezier(.7,0,.3,1);pointer-events:none}",
    "@media (max-width:760px){.ga-dock{width:72px;height:72px;right:-2px;bottom:calc(76px + env(safe-area-inset-bottom))}.ga-tip{right:66px;bottom:40px;font-size:12px}.ga-chip{font-size:11.5px;padding:7px 10px 7px 7px;white-space:normal;line-height:1.2}.ga-chip span{width:24px;height:24px}}",
    "@media (prefers-reduced-motion:reduce){.ga-bot *{animation:none!important}.ga-fly,.ga-chip,.ga-wipe{transition:none!important}}"
  ].join("\n");

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function init() {
    var st = el("style"); st.textContent = css; document.head.appendChild(st);
    window.GA_BOT = BOT; window.GA_SERVICES = SERVICES;
    if (document.body.hasAttribute("data-noagent")) { document.dispatchEvent(new Event("ga-ready")); return; }

    var dock = el("button", "ga-dock", '<span class="ga-tip">Psst! Hum <b>store bhi chalate hain</b> &rarr;</span>' + BOT);
    dock.setAttribute("aria-label", "Hamari services dekhein");
    document.body.appendChild(dock);
    setTimeout(function () { dock.classList.add("peek"); setTimeout(function () { dock.classList.remove("peek"); }, 4200); }, 6000);

    var shown = false, busy = false, stage, fly, say, acts, chips = [];

    function build() {
      stage = el("div", "ga-stage");
      stage.setAttribute("role", "dialog"); stage.setAttribute("aria-label", "Hamari services");
      stage.appendChild(el("div", "ga-veil"));
      fly = el("div", "ga-fly", BOT); stage.appendChild(fly);
      say = el("div", "ga-say"); stage.appendChild(say);
      SERVICES.forEach(function (s) {
        var c = el("div", "ga-chip", '<span><svg viewBox="0 0 24 24"><path d="' + s[1] + '"/></svg></span>' + s[0]);
        stage.appendChild(c); chips.push(c);
      });
      acts = el("div", "ga-acts", '<button class="ga-tag" type="button">Hamari Services <em>&rarr;</em></button><button class="ga-later" type="button">Baad mein</button>');
      stage.appendChild(acts);
      var x = el("button", "ga-x", "&times;"); x.type = "button"; x.setAttribute("aria-label", "Band karein"); stage.appendChild(x);
      document.body.appendChild(stage);
      acts.querySelector(".ga-tag").addEventListener("click", go);
      acts.querySelector(".ga-later").addEventListener("click", close);
      x.addEventListener("click", close);
      stage.querySelector(".ga-veil").addEventListener("click", close);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && stage.classList.contains("on")) close(); });
    }

    function layout() {
      var W = innerWidth, H = innerHeight, m = W < 760, L = { m: m };
      if (!m) {
        L.S = Math.min(H * 0.36, 290); L.cy = H / 2 - 10;
        L.sayTop = Math.max(16, L.cy - L.S / 2 - 96);
        L.chips = SERVICES.map(function (_, i) {
          var side = i < 3 ? -1 : 1, j = i % 3;
          return [W / 2 + side * (L.S / 2 + 40 + (j === 1 ? 60 : 0)), L.cy - 70 + j * 70, side];
        });
        L.actsTop = L.cy + L.S / 2 + 14;
      } else {
        L.S = Math.min(W * 0.44, H * 0.24); L.sayTop = 64;
        L.cy = L.sayTop + 92 + L.S / 2;
        var y0 = L.cy + L.S / 2 + 26;
        L.chips = SERVICES.map(function (_, i) { return [W / 2 + (i % 2 ? 1 : -1) * W / 4, y0 + Math.floor(i / 2) * 46, 0]; });
        L.actsTop = y0 + 3 * 46;
      }
      return L;
    }

    function open() {
      if (busy) return; busy = true; shown = true;
      if (!stage) build();
      if (window.__lenis) window.__lenis.stop();
      var r = dock.getBoundingClientRect(), L = layout();
      var botEl = fly.querySelector(".ga-bot"); botEl.classList.remove("up");
      fly.style.transition = "none";
      fly.style.transform = "translate(" + r.left + "px," + r.top + "px) scale(" + (r.width / 96) + ")";
      dock.classList.add("gone");
      stage.classList.add("on");
      say.classList.remove("on"); acts.classList.remove("on"); say.textContent = "";
      say.style.top = L.sayTop + "px"; acts.style.top = L.actsTop + "px";
      chips.forEach(function (c, i) {
        var p = L.chips[i];
        c.style.left = p[0] + "px"; c.style.top = p[1] + "px";
        c.style.width = L.m ? (innerWidth / 2 - 28) + "px" : "";
        c.style.opacity = 0; c.style.transform = "translate(" + (p[2] < 0 ? "-100%" : p[2] > 0 ? "0" : "-50%") + ",-50%) scale(.4)";
        c.dataset.tx = p[2] < 0 ? "-100%" : p[2] > 0 ? "0" : "-50%";
      });
      void fly.offsetWidth;
      stage.classList.add("in");
      fly.style.transition = "";
      fly.style.transform = "translate(" + (innerWidth / 2 - 48) + "px," + (L.cy - 48) + "px) scale(" + (L.S / 96) + ")";
      setTimeout(function () {
        botEl.classList.add("up");
        say.classList.add("on"); type(LINE, 0);
        chips.forEach(function (c, i) {
          setTimeout(function () { c.style.opacity = 1; c.style.transform = "translate(" + c.dataset.tx + ",-50%) scale(1)"; }, 110 * i);
        });
        setTimeout(function () { acts.classList.add("on"); busy = false; acts.querySelector(".ga-tag").focus({ preventScroll: true }); }, 900);
      }, reduce ? 0 : 900);
    }

    function type(t, i) {
      if (!say.classList.contains("on")) return;
      say.innerHTML = t.slice(0, i) + "<i></i>";
      if (i < t.length) setTimeout(function () { type(t, i + 1); }, reduce ? 0 : 26);
    }

    function close() {
      if (!stage || busy) return;
      stage.classList.remove("in"); say.classList.remove("on"); acts.classList.remove("on");
      chips.forEach(function (c) { c.style.opacity = 0; });
      var r = dock.getBoundingClientRect();
      fly.style.transform = "translate(" + r.left + "px," + r.top + "px) scale(" + (r.width / 96) + ")";
      setTimeout(function () {
        stage.classList.remove("on"); dock.classList.remove("gone");
        if (window.__lenis) window.__lenis.start();
      }, reduce ? 0 : 850);
    }

    function go() {
      var b = acts.querySelector(".ga-tag").getBoundingClientRect();
      var w = el("div", "ga-wipe"); w.style.left = (b.left + b.width / 2) + "px"; w.style.top = (b.top + b.height / 2) + "px";
      document.body.appendChild(w);
      var need = Math.hypot(Math.max(b.left, innerWidth - b.left), Math.max(b.top, innerHeight - b.top)) * 2 / 40 + 2;
      requestAnimationFrame(function () { w.style.transform = "scale(" + need + ")"; });
      try { sessionStorage.setItem("ga-wipe", "1"); } catch (e) {}
      setTimeout(function () { location.href = "services.html"; }, reduce ? 0 : 760);
    }

    dock.addEventListener("click", open);

    // end of the page: comes out once per visit
    function atEnd() {
      if (shown) return;
      var h = document.documentElement.scrollHeight;
      if (scrollY + innerHeight >= h - 60 && scrollY > innerHeight) open();
    }
    addEventListener("scroll", atEnd, { passive: true });

    // coming back from the services page: undo the wipe
    addEventListener("pageshow", function (e) {
      document.querySelectorAll(".ga-wipe").forEach(function (w) { w.remove(); });
      if (e.persisted && stage) { busy = false; close(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
