const WA_CHANNEL = "https://whatsapp.com/channel/0029Vb8oRJa002T8pTwHxR1n";
const SOCIAL = { instagram: "#", facebook: "#", tiktok: "#", youtube: "#" };
const AD_VIDEO = "";
const HERO_VIDEO = "";

document.addEventListener("DOMContentLoaded", function () {
  var holder = document.getElementById("finale-imgs");
  var pimg = holder && holder.querySelector("img");
  var POSTER = pimg ? pimg.src : "hero_poster.webp";
  var waHref = window.wa ? window.wa("Assalam o Alaikum! I want to source products.") : "https://wa.me/";

  var css = document.createElement("style");
  css.textContent = [
    "#contact{position:relative;overflow:hidden;background:#0B1F14;color:#fff;border-radius:var(--r-xl);padding:clamp(64px,10vw,120px) var(--gutter);margin:48px 0;text-align:center;perspective:900px}",
    "#contact .x-eye{font:400 13px/1 'Geist Mono',monospace;letter-spacing:.12em;color:#A3E635;margin:0 0 18px}",
    "#contact h2{font-family:var(--sans);font-weight:600;font-size:clamp(34px,6vw,64px);line-height:1.05;letter-spacing:-.02em;margin:0 auto 16px;max-width:12em;color:#fff;position:relative;z-index:2}",
    "#contact .x-sub{font:var(--type-body);color:rgba(255,255,255,.75);max-width:30em;margin:0 auto 28px;position:relative;z-index:2}",
    "#contact .x-wa{display:inline-flex;align-items:center;gap:10px;min-height:var(--tap);padding:0 26px;border-radius:var(--r-pill);background:#25D366;color:#0B1F14;font:var(--type-label);font-weight:600;text-decoration:none;position:relative;z-index:2;transition:transform var(--dur-quick) var(--ease-out)}",
    "#contact .x-direct{margin:18px 0 0;font:var(--type-small);color:rgba(255,255,255,.6);position:relative;z-index:2}#contact .x-direct a{color:#fff;text-decoration:none;border-bottom:1px solid rgba(163,230,53,.5);padding-bottom:1px}#contact .x-direct a:hover{color:#A3E635}",
    "#contact .x-wa:hover{transform:translateY(-2px)}",
    "#contact .x-socrow{display:flex;justify-content:center;gap:14px;margin:40px auto 0;position:relative;z-index:2}",
    "#contact .x-soc{position:relative;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;color:rgba(255,255,255,.85);background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 10px 30px rgba(0,0,0,.35);transition:transform .35s cubic-bezier(.2,.8,.2,1),color .3s,border-color .3s,box-shadow .35s;animation:x-float 6s ease-in-out infinite}",
    "#contact .x-soc:nth-child(2){animation-delay:-1.2s}#contact .x-soc:nth-child(3){animation-delay:-2.4s}#contact .x-soc:nth-child(4){animation-delay:-3.6s}#contact .x-soc:nth-child(5){animation-delay:-4.8s}",
    "#contact .x-soc svg{width:22px;height:22px;transition:transform .35s cubic-bezier(.2,.8,.2,1)}",
    "#contact .x-soc:hover,#contact .x-soc:focus-visible{animation-play-state:paused;transform:translateY(-6px);color:#fff;border-color:var(--c);box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 0 0 4px color-mix(in srgb,var(--c) 18%,transparent),0 14px 36px color-mix(in srgb,var(--c) 45%,transparent);outline:none}",
    "#contact .x-soc:hover svg{transform:scale(1.12)}",
    "#contact .x-soc.s-instagram{--c:#E1306C}#contact .x-soc.s-facebook{--c:#1877F2}#contact .x-soc.s-tiktok{--c:#25F4EE}#contact .x-soc.s-youtube{--c:#FF0033}#contact .x-soc.s-whatsapp{--c:#25D366}",
    "@keyframes x-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}",
    "@media (max-width:760px){#contact .x-socrow{gap:12px;margin-top:32px}#contact .x-soc{width:52px;height:52px}}",
    "@media (prefers-reduced-motion:reduce){#contact .x-soc{animation:none}}",
    "@media (max-width:760px){footer.x-foot{padding-right:88px}}",
    "#contact a.x-wa,.x-foot nav a{display:inline-flex!important;align-items:center;min-height:44px!important;min-width:44px;padding-top:12px;padding-bottom:12px;box-sizing:border-box;line-height:20px}",
    "#ad{max-width:1200px;margin:48px auto}",
    "#ad .x-ad{position:relative;aspect-ratio:16/9;border-radius:var(--r-xl);overflow:hidden;background:#0B1F14}",
    "#ad .x-ad video,#ad .x-ad img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}",
    "#ad .x-play{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);backdrop-filter:blur(var(--hark-blur,12px));-webkit-backdrop-filter:blur(var(--hark-blur,12px));color:#fff}",
    "#ad .x-play svg{width:30px;height:30px;margin-left:4px}",
    "#ad .x-cap{position:absolute;left:0;right:0;bottom:18px;text-align:center;font:var(--type-small);color:#fff;margin:0;text-shadow:0 1px 8px rgba(0,0,0,.5)}",
    "#ad .x-sound{position:absolute;right:14px;bottom:14px;width:var(--tap);height:var(--tap);border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;display:grid;place-items:center;cursor:pointer}",
    "#ad .x-sound svg{width:20px;height:20px}",
    ".x-foot{max-width:var(--page-max);margin:0 auto;padding:40px var(--gutter) 56px;border-top:1px solid var(--stroke-secondary);display:grid;gap:14px;color:var(--text-secondary);font:var(--type-small)}",
    ".x-foot .x-mark{font:400 14px/1 'Geist Mono',monospace;letter-spacing:.14em;color:var(--text-primary);margin:0}",
    ".x-foot p{margin:0}",
    ".x-foot nav{display:flex;flex-wrap:wrap;gap:4px 20px}",
    ".x-foot nav a{color:var(--text-primary);text-decoration:none;min-height:var(--tap);display:inline-flex;align-items:center}",
    ".x-foot nav a:hover{text-decoration:underline}",
    ".x-herovid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none}"
  ].join("\n");
  document.head.appendChild(css);

  var I = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3c.3 2.2 1.6 3.6 3.8 3.8v2.6c-1.3.1-2.5-.3-3.8-1.1v5.6c0 3.4-2.6 5.6-5.6 5.6-3.1 0-5.4-2.5-5.4-5.4 0-3.3 3-5.8 6.4-5.3v2.8c-1.6-.4-3.4.6-3.4 2.4 0 1.4 1.1 2.6 2.5 2.6 1.6 0 2.6-1.1 2.6-2.8V3h2.9z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2c-.2-1.5-1-2.5-2.5-2.7C17.3 5.2 12 5.2 12 5.2s-5.3 0-7.5.3C3 5.7 2.2 6.7 2 8.2 1.8 9.5 1.8 12 1.8 12s0 2.5.2 3.8c.2 1.5 1 2.5 2.5 2.7 2.2.3 7.5.3 7.5.3s5.3 0 7.5-.3c1.5-.2 2.3-1.2 2.5-2.7.2-1.3.2-3.8.2-3.8s0-2.5-.2-3.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.4 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>'
  };
  var play = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';
  var muted = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  var loud = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

  function soc(name, href, label) {
    if (!href || href === "#") return "";
    return '<a class="x-soc s-' + name + '" href="' + href + '" target="_blank" rel="noopener" aria-label="' + label + '">' + I[name] + "</a>";
  }

  // A) Contact
  var contact = document.createElement("section");
  contact.id = "contact";
  contact.setAttribute("data-nav", "Contact");
  contact.innerHTML =
    '<p class="x-eye">04 / STAY CLOSE</p>' +
    "<h2>New products every week.</h2>" +
    '<p class="x-sub">Join our WhatsApp channel for new arrivals and sourcing tips.</p>' +
    '<a class="x-wa" href="' + WA_CHANNEL + '" target="_blank" rel="noopener">' + I.whatsapp.replace("<svg ", '<svg width="20" height="20" ') + "Join WhatsApp channel</a>" +
    '<p class="x-direct">Direct order? <a href="' + waHref + '" target="_blank" rel="noopener">Chat on WhatsApp</a> \u00b7 <a href="tel:+923713310242">+92 371 3310242</a></p>' +
    '<div class="x-socrow">' +
    soc("instagram", SOCIAL.instagram, "Instagram") +
    soc("facebook", SOCIAL.facebook, "Facebook") +
    soc("tiktok", SOCIAL.tiktok, "TikTok") +
    soc("youtube", SOCIAL.youtube, "YouTube") +
    soc("whatsapp", waHref, "WhatsApp") +
    '<a class="x-soc s-whatsapp" href="' + WA_CHANNEL + '" target="_blank" rel="noopener" aria-label="WhatsApp channel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l6 4V6L7 10H4z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg></a>' + "</div>";

  // B) Ad
  var ad = document.createElement("section");
  ad.id = "ad";
  ad.setAttribute("aria-label", "Brand video");
  var box = document.createElement("div");
  box.className = "x-ad";
  ad.appendChild(box);
  if (AD_VIDEO) {
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.preload = "none"; v.poster = POSTER; v.src = AD_VIDEO;
    box.appendChild(v);
    var btn = document.createElement("button");
    btn.className = "x-sound"; btn.type = "button";
    btn.setAttribute("aria-label", "Turn sound on");
    btn.innerHTML = muted;
    btn.addEventListener("click", function () {
      v.muted = !v.muted;
      btn.innerHTML = v.muted ? muted : loud;
      btn.setAttribute("aria-label", v.muted ? "Turn sound on" : "Turn sound off");
    });
    box.appendChild(btn);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }, { threshold: 0.4 }).observe(box);
    }
  } else {
    box.innerHTML = '<img src="' + POSTER + '" alt="Global Sourcing brand video poster" loading="lazy" />' +
      '<span class="x-play" aria-hidden="true">' + play + "</span>" +
      '<p class="x-cap">Brand video coming soon</p>';
  }

  var anchor = document.getElementById("products");
  var main = document.querySelector("main") || document.body;
  if (anchor && anchor.parentNode) {
    anchor.after(contact, ad);
  } else {
    main.appendChild(contact);
    main.appendChild(ad);
  }

  // C) Footer
  var foot = document.createElement("footer");
  foot.className = "x-foot";
  foot.innerHTML =
    '<p class="x-mark">GLOBAL SOURCING</p>' +
    "<p>Sourcing for Noon, Amazon &amp; Alibaba sellers.</p>" +
    '<nav aria-label="Footer"><a href="#categories">Categories</a><a href="#process">Process</a><a href="#products">Products</a>' +
    '<a href="' + waHref + '" target="_blank" rel="noopener">WhatsApp</a></nav>' +
    "<p>© 2026 Global Sourcing</p>";
  var realMain = document.querySelector("main");

  // E) Big contact number: digits fall in from the sides
  var NUM = "+92 371 3310242";
  var ncss = document.createElement("style");
  ncss.textContent = [
    "#call{position:relative;overflow:hidden;padding:clamp(80px,14vh,150px) 20px clamp(70px,12vh,130px);text-align:center;perspective:1000px;background:radial-gradient(ellipse at 50% 60%,rgba(37,211,102,.14),transparent 60%)}",
    "#call .k{font:500 12px/1 'Geist Mono',monospace;letter-spacing:.3em;color:#A3E635;margin:0 0 22px}",
    "#call .num{display:flex;justify-content:center;flex-wrap:nowrap;gap:.02em;font:800 clamp(38px,9.5vw,150px)/1 var(--sans);letter-spacing:-.02em;color:#fff;text-decoration:none;white-space:nowrap;text-shadow:0 0 40px rgba(163,230,53,.25)}",
    "#call .num span{display:inline-block;will-change:transform,opacity;opacity:0;transition:transform 1.1s cubic-bezier(.2,1.3,.4,1),opacity .6s ease-out}",
    "#call .num span{flex-shrink:0}#call .num span.sp{width:.26em}","@media (max-width:760px){#call .num{font-size:9.2vw}}",
    "#call.in .num span{opacity:1;transform:none!important}",
    "#call .num:hover span{color:#A3E635}",
    "#call .acts{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:34px;opacity:0;transform:translateY(16px);transition:opacity .6s 1.4s,transform .6s 1.4s}",
    "#call.in .acts{opacity:1;transform:none}",
    "#call .acts a{display:inline-flex;align-items:center;gap:8px;min-height:50px;padding:0 22px;border-radius:999px;font:600 15px var(--sans);text-decoration:none}",
    "#call .acts .w{background:#25D366;color:#06210F;box-shadow:0 10px 30px rgba(37,211,102,.3)}",
    "#call .acts .c{color:#fff;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.05)}",
    "#call .acts svg{width:20px;height:20px}",
    "@media (prefers-reduced-motion:reduce){#call .num span,#call .acts{transition:none;opacity:1;transform:none!important}}"
  ].join("\n");
  document.head.appendChild(ncss);
  var call = document.createElement("section");
  call.id = "call";
  call.setAttribute("aria-label", "Call or WhatsApp us");
  var digits = NUM.split("").map(function (ch, k) {
    if (ch === " ") return '<span class="sp"></span>';
    var side = k % 2 ? 1 : -1, n = NUM.length;
    var dx = side * (40 + Math.random() * 40), dy = -(60 + Math.random() * 60), rz = side * (40 + Math.random() * 80), rx = 60 + Math.random() * 60;
    var d = (k * 0.06).toFixed(2);
    return '<span style="transform:translate3d(' + dx.toFixed(0) + 'vw,' + dy.toFixed(0) + 'vh,0) rotateZ(' + rz.toFixed(0) + 'deg) rotateX(' + rx.toFixed(0) + 'deg);transition-delay:' + d + 's">' + ch + "</span>";
  }).join("");
  call.innerHTML = '<p class="k">05 / ORDER DIRECT</p>' +
    '<a class="num" href="tel:+923713310242" aria-label="Call +92 371 3310242">' + digits + "</a>" +
    '<div class="acts"><a class="w" href="' + waHref + '" target="_blank" rel="noopener">' + I.whatsapp + 'WhatsApp now</a>' +
    '<a class="c" href="tel:+923713310242"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Call</a></div>';
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) call.classList.add("in");
        else if (e.boundingClientRect.top > 0) call.classList.remove("in");
      });
    }, { threshold: 0.35 });
    io.observe(call);
  } else call.classList.add("in");
  if (realMain) realMain.after(foot); else document.body.appendChild(foot);
  foot.before(call);

  // D) Hero scrub video
  var top = document.getElementById("top");
  if (HERO_VIDEO && top) {
    var hv = document.createElement("video");
    hv.className = "x-herovid";
    hv.muted = true; hv.playsInline = true;
    hv.setAttribute("muted", ""); hv.setAttribute("playsinline", "");
    hv.preload = "auto"; hv.poster = POSTER; hv.src = HERO_VIDEO;
    if (getComputedStyle(top).position === "static") top.style.position = "relative";
    top.insertBefore(hv, top.firstChild);
    var cur = 0;
    (function tick() {
      var h = top.offsetHeight || 1;
      var target = Math.min(1, Math.max(0, window.scrollY / h));
      cur += (target - cur) * 0.12;
      if (hv.duration && isFinite(hv.duration)) {
        var t = cur * hv.duration;
        if (Math.abs(hv.currentTime - t) > 0.01) hv.currentTime = t;
      }
      requestAnimationFrame(tick);
    })();
  }
});
