(function () {
  // ===== EDIT HERE: products, rate (per piece) and MOQ =====
  // rate: just the number, CURRENCY is added in front. Leave rate "" to show "Ask rate".
  // moq: minimum order quantity, e.g. "50 pcs". (Current numbers are SAMPLES, change them.)
  var CURRENCY = "$";
  var PRODUCTS = [
    { name: "Wireless Headphones", rate: "18", moq: "50 pcs", cat: "Electronics", img: "p_headphones.webp" },
    { name: "Wireless Earbuds", rate: "12", moq: "100 pcs", cat: "Electronics", img: "p_earbuds.webp" },
    { name: "Fast Charger", rate: "6", moq: "100 pcs", cat: "Electronics", img: "p_charger.webp" },
    { name: "USB-C Cable", rate: "2", moq: "200 pcs", cat: "Electronics", img: "p_cable.webp" },
    { name: "Smart Watch", rate: "22", moq: "50 pcs", cat: "Electronics", img: "p_watch.webp" },
    { name: "Sneakers", rate: "25", moq: "30 pairs", cat: "Fashion", img: "p_sneaker.webp" },
    { name: "Handbag", rate: "20", moq: "30 pcs", cat: "Fashion", img: "p_bag.webp" },
    { name: "Sunglasses", rate: "5", moq: "100 pcs", cat: "Fashion", img: "p_sunglasses.webp" },
    { name: "Blender", rate: "28", moq: "20 pcs", cat: "Home & Kitchen", img: "p_blender.webp" },
    { name: "Electric Kettle", rate: "14", moq: "30 pcs", cat: "Home & Kitchen", img: "p_kettle.webp" },
    { name: "Ceramic Mug", rate: "3", moq: "100 pcs", cat: "Home & Kitchen", img: "p_mug.webp" },
    { name: "Non-stick Pan", rate: "10", moq: "50 pcs", cat: "Home & Kitchen", img: "p_pan.webp" },
    { name: "Face Serum", rate: "4", moq: "100 pcs", cat: "Beauty & Health", img: "p_serum.webp" },
    { name: "Face Cream", rate: "4", moq: "100 pcs", cat: "Beauty & Health", img: "p_cream.webp" },
    { name: "Lipstick", rate: "2", moq: "200 pcs", cat: "Beauty & Health", img: "p_lipstick.webp" },
    { name: "Perfume", rate: "9", moq: "50 pcs", cat: "Beauty & Health", img: "p_perfume.webp" }
  ];
  var CATS = ["All", "Electronics", "Fashion", "Home & Kitchen", "Beauty & Health"];
  var QUESTIONS = ["Is it available?", "Send me more details", "I'm ready — what's the process?"];
  var STORES = ["Noon", "Amazon", "Alibaba", "Other"];

  var CSS = `
#products{position:relative;background:#0B1F14;color:#fff;margin:0 calc(50% - 50vw);width:100vw;padding:96px 0 120px;overflow:hidden}
#products .x-in{max-width:1120px;margin:0 auto;padding:0 24px}
#products .x-eye{font-family:"Geist Mono",ui-monospace,monospace;font-size:13px;letter-spacing:.12em;color:#A3E635;margin:0 0 12px}
#products h2{font-size:clamp(30px,5vw,52px);font-weight:600;line-height:1.05;letter-spacing:-.02em;margin:0 0 28px;color:#fff}
#products .x-pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 40px}
#products .x-pill{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(163,230,53,.3);background:transparent;color:rgba(255,255,255,.8);font:500 14px/1 inherit;font-family:inherit;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
#products .x-pill:hover{border-color:#A3E635;color:#fff}
#products .x-pill[aria-pressed="true"]{background:#A3E635;border-color:#A3E635;color:#0B1F14}
#products .x-field{display:grid;grid-template-columns:repeat(4,1fr);column-gap:24px;row-gap:56px;align-items:start}
#products .x-it{display:flex;flex-direction:column;align-items:center;margin-top:0;transition:opacity .38s ease,transform .38s ease}

#products .x-it.x-out{opacity:0;transform:translateY(-28px) scale(.9)}

#products .x-it.x-gone{display:none}
#products .x-bob{animation:x-bob var(--t,5s) ease-in-out var(--d,0s) infinite alternate}
@keyframes x-bob{from{transform:translateY(-7px)}to{transform:translateY(7px)}}
#products .x-tilt{width:180px;height:180px;transform:perspective(600px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out}
#products .x-tilt img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 18px rgba(0,0,0,.45));transition:filter .3s,transform .3s}
#products .x-it:hover .x-tilt img{filter:drop-shadow(0 0 22px rgba(163,230,53,.55)) drop-shadow(0 18px 18px rgba(0,0,0,.4));transform:scale(1.04)}
#products .x-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;width:100%;max-width:200px}
#products .x-nm{font-size:14px;color:rgba(255,255,255,.9);display:block}
#products .x-txt{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}
#products .x-meta{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:12px;line-height:1.2}
#products .x-rate{color:#A3E635;font-weight:600}
#products .x-moq{color:rgba(255,255,255,.6)}
#products .x-add{position:relative;flex-shrink:0;width:46px;height:46px;border-radius:50%;border:0;background:#A3E635;color:#0B1F14;font:600 18px/1 inherit;font-family:inherit;cursor:pointer;display:grid;place-items:center;transition:transform .2s,background .2s}
#products .x-add::before{content:"";position:absolute;inset:-6px}
#products .x-add:hover{transform:scale(1.1)}
#products .x-add.is-on{background:#fff}
#products .x-add:focus-visible,#products .x-pill:focus-visible{outline:2px solid #fff;outline-offset:3px}
@media (max-width:720px){
  #products{padding:72px 0 96px}
  #products .x-field{grid-template-columns:repeat(2,1fr);column-gap:12px}
  #products .x-tilt{width:120px;height:120px}

  #products .x-nm{font-size:13px}
  #products .x-meta{font-size:11px;flex-direction:column}
  #products .x-add{width:44px;height:44px}
}
.x-list .x-pm{display:block;font-size:12px;color:rgba(255,255,255,.6);margin-top:2px}
@media (prefers-reduced-motion:reduce){#products .x-bob{animation:none}#products .x-it,#products .x-tilt{transition:opacity .2s}}
.x-sbox{position:fixed;left:20px;bottom:20px;z-index:60;width:60px;height:60px;border-radius:50%;border:1px solid rgba(163,230,53,.35);background:rgba(15,42,26,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#A3E635;display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:scale(0);opacity:0;transition:transform .35s cubic-bezier(.3,1.5,.5,1),opacity .25s}
.x-sbox.is-on{transform:scale(1);opacity:1}
.x-sbox svg{width:28px;height:28px}
.x-sbox .x-cnt{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#A3E635;color:#0B1F14;font:600 12px/22px "Geist",sans-serif;text-align:center}
.x-cnt.x-pop{animation:x-pop .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes x-pop{0%{transform:scale(1)}40%{transform:scale(1.5) translateY(-4px)}100%{transform:scale(1)}}
.x-fly{position:fixed;z-index:70;pointer-events:none;object-fit:contain;transition:transform .7s cubic-bezier(.5,-.2,.6,1),opacity .7s ease-in}
.x-back{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .3s}
.x-back.is-open{opacity:1;pointer-events:auto}
.x-sheet{position:fixed;left:0;right:0;bottom:0;z-index:81;max-width:560px;margin:0 auto;max-height:86vh;overflow:auto;background:rgba(15,42,26,.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-radius:24px 24px 0 0;color:#fff;padding:10px 20px 24px;transform:translateY(105%);transition:transform .38s cubic-bezier(.2,.8,.2,1);font-family:"Geist",sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.4)}
.x-sheet.is-open{transform:translateY(0)}
.x-grab{display:block;width:100%;height:46px;border:0;background:transparent;cursor:grab;touch-action:none}
.x-grab::after{content:"";display:block;width:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.3);margin:0 auto}
.x-sheet h3{font-size:20px;font-weight:600;margin:4px 0 14px}
.x-sheet .x-lbl{font-size:13px;color:rgba(255,255,255,.65);margin:20px 0 8px}
.x-sheet .x-lbl small{font-size:12px}
.x-list{list-style:none;margin:0;padding:0}
.x-list li{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.x-list img{width:44px;height:44px;object-fit:contain}
.x-list .x-n{flex:1;font-size:15px}
.x-q{display:flex;align-items:center}
.x-q span{min-width:22px;text-align:center;font-size:15px}
.x-ib{flex-shrink:0;min-width:46px;min-height:46px;width:46px;height:46px;border:0;background:transparent;color:#fff;font:500 20px/1 "Geist",sans-serif;cursor:pointer;border-radius:50%}
.x-ib:hover{background:rgba(255,255,255,.08)}
.x-rm{color:rgba(255,255,255,.55);font-size:13px;width:auto;padding:0 10px;border-radius:999px}
.x-chips{display:flex;flex-wrap:wrap;gap:8px}
.x-chip{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font:500 14px/1 "Geist",sans-serif;cursor:pointer}
.x-chip[aria-checked="true"]{background:#A3E635;border-color:#A3E635;color:#0B1F14}
.x-name{width:100%;box-sizing:border-box;min-height:48px;padding:0 16px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font:400 15px "Geist",sans-serif}
.x-name::placeholder{color:rgba(255,255,255,.5)}
.x-name:focus,.x-chip:focus-visible,.x-ib:focus-visible,.x-send:focus-visible,.x-sbox:focus-visible{outline:2px solid #A3E635;outline-offset:2px}
.x-sbox{width:auto!important;height:58px!important;border-radius:999px!important;padding:0 8px 0 18px;gap:10px;display:flex!important;align-items:center;font:600 15px "Geist",sans-serif;color:#fff!important;background:rgba(11,31,20,.88)!important;border:1px solid rgba(163,230,53,.55)!important;box-shadow:0 0 0 0 rgba(163,230,53,.5),0 14px 40px rgba(0,0,0,.45)!important;animation:x-glowp 2.4s ease-out infinite}
.x-sbox svg{color:#A3E635;width:26px!important;height:26px!important}
.x-sbox .x-cnt{position:static!important;margin-left:-4px}
.x-sbox .x-go{display:inline-flex;align-items:center;gap:6px;height:42px;padding:0 14px;border-radius:999px;background:#25D366;color:#06210f;font:700 14px "Geist",sans-serif}
.x-sbox .x-go svg{color:#06210f;width:18px!important;height:18px!important}
@keyframes x-glowp{0%{box-shadow:0 0 0 0 rgba(163,230,53,.45),0 14px 40px rgba(0,0,0,.45)}70%{box-shadow:0 0 0 16px rgba(163,230,53,0),0 14px 40px rgba(0,0,0,.45)}100%{box-shadow:0 0 0 0 rgba(163,230,53,0),0 14px 40px rgba(0,0,0,.45)}}
.x-tip{position:fixed;left:20px;bottom:90px;z-index:61;max-width:260px;padding:12px 14px;border-radius:16px;background:#fff;color:#0B1F14;font:500 14px/1.35 "Geist",sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.4);opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s;pointer-events:none}
.x-tip.on{opacity:1;transform:none}
.x-tip::after{content:"";position:absolute;left:28px;bottom:-7px;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
.x-flow{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:2px 0 18px;padding:14px 12px;border-radius:18px;background:rgba(255,255,255,.04)}
.x-flow .st{flex:0 0 auto;display:grid;justify-items:center;gap:6px;font:500 11.5px "Geist",sans-serif;color:rgba(255,255,255,.75);text-align:center;width:72px}
.x-flow .ic{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:rgba(163,230,53,.12);color:#A3E635;animation:x-stp 3s ease-in-out infinite}
.x-flow .st:nth-child(3) .ic{animation-delay:1s}.x-flow .st:nth-child(5) .ic{animation-delay:2s;background:#25D366;color:#06210f}
.x-flow .ic svg{width:24px;height:24px}
.x-flow .ln{flex:1;height:2px;position:relative;background:rgba(163,230,53,.18);border-radius:2px;overflow:hidden;margin-bottom:20px}
.x-flow .ln::after{content:"";position:absolute;top:-1px;left:-30%;width:30%;height:4px;border-radius:2px;background:#A3E635;box-shadow:0 0 10px #A3E635;animation:x-run 1.5s linear infinite}
.x-flow .ln:nth-of-type(4)::after{animation-delay:.75s}
@keyframes x-run{to{left:100%}}
@keyframes x-stp{0%,100%{transform:scale(1)}15%{transform:scale(1.15)}30%{transform:scale(1)}}
@media (max-width:760px){.x-sbox{left:12px!important;bottom:14px!important;height:54px!important}.x-tip{left:12px;bottom:80px}}
@media (prefers-reduced-motion:reduce){.x-sbox,.x-flow .ic,.x-flow .ln::after{animation:none}}
.x-grab:focus:not(:focus-visible){outline:none}
.x-send{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;margin-top:24px;border:0;border-radius:999px;background:#25D366;color:#06210f;font:600 17px "Geist",sans-serif;cursor:pointer}
.x-send svg{width:22px;height:22px}
`;

  var WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  var BOX_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>';

  function rateText(p) { return p.rate ? CURRENCY + p.rate + " / pc" : "Ask rate"; }
  function slug(s) { return s.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function waLink(t) { return typeof wa === "function" ? wa(t) : "https://wa.me/?text=" + encodeURIComponent(t); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function init() {
    if (document.getElementById("products")) return;
    var anchor = document.getElementById("process") || document.getElementById("categories");
    if (!anchor) return;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var holder = document.getElementById("products-imgs");
    var held = holder ? holder.querySelectorAll("img") : [];
    function srcFor(i) {
      var n = PRODUCTS[i].img;
      var m = holder && holder.querySelector('img[src$="' + n + '"]');
      if (m) return m.getAttribute("src");
      if (held[i]) return held[i].getAttribute("src");
      return n;
    }

    var sec = el("section");
    sec.id = "products";
    sec.setAttribute("aria-label", "Products");
    var inner = el("div", "x-in",
      '<p class="x-eye">03 / PRODUCTS</p><h2>Pick products. Send your list.</h2>' +
      '<div class="x-pills" role="group" aria-label="Filter products">' +
      CATS.map(function (c) { return '<button type="button" class="x-pill" data-cat="' + c + '" aria-pressed="' + (c === "All") + '">' + c + "</button>"; }).join("") +
      '</div><div class="x-field"></div>');
    sec.appendChild(inner);
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    var field = inner.querySelector(".x-field");

    var items = PRODUCTS.map(function (p, i) {
      p.src = srcFor(i);
      var it = el("div", "x-it");
      it.dataset.cat = p.cat;

      it.innerHTML =
        '<div class="x-bob" style="--t:' + (4 + Math.random() * 3).toFixed(2) + "s;--d:-" + (Math.random() * 6).toFixed(2) + 's">' +
        '<div class="x-tilt"><img alt="' + p.name + '" loading="lazy" decoding="async"></div></div>' +
        '<div class="x-row"><div class="x-txt"><span class="x-nm">' + p.name + '</span><span class="x-meta"><span class="x-rate">' + rateText(p) + '</span><span class="x-moq">MOQ ' + (p.moq || "ask") + '</span></span></div><button type="button" class="x-add" aria-label="Add to box">+</button></div>';
      it.querySelector("img").src = p.src;
      field.appendChild(it);
      it.querySelector(".x-add").addEventListener("click", function () { toggle(i, it); });
      return it;
    });

    // Tilt toward the cursor, desktop only
    if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var mx = 0, my = 0, ticking = false;
      sec.addEventListener("mousemove", function (e) {
        mx = e.clientX; my = e.clientY;
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          items.forEach(function (it) {
            if (it.classList.contains("x-gone")) return;
            var t = it.querySelector(".x-tilt"), r = t.getBoundingClientRect();
            var dx = (mx - (r.left + r.width / 2)) / window.innerWidth;
            var dy = (my - (r.top + r.height / 2)) / window.innerHeight;
            t.style.setProperty("--ry", Math.max(-14, Math.min(14, dx * 28)).toFixed(1) + "deg");
            t.style.setProperty("--rx", Math.max(-14, Math.min(14, -dy * 28)).toFixed(1) + "deg");
          });
        });
      });
      sec.addEventListener("mouseleave", function () {
        items.forEach(function (it) { var t = it.querySelector(".x-tilt"); t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
      });
    }

    // Filtering
    var current = "All", ftimer;
    function setFilter(cat) {
      var match = CATS.filter(function (c) { return c === cat || slug(c) === slug(String(cat || "")); })[0] || "All";
      current = match;
      inner.querySelectorAll(".x-pill").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === match)); });
      items.forEach(function (it) { if (!it.classList.contains("x-gone")) it.classList.add("x-out"); });
      clearTimeout(ftimer);
      ftimer = setTimeout(function () {
        items.forEach(function (it) {
          var show = match === "All" || it.dataset.cat === match;
          it.classList.toggle("x-gone", !show);
          it.classList.add("x-out");
        });
        void field.offsetWidth;
        items.forEach(function (it, k) {
          if (it.classList.contains("x-gone")) return;
          setTimeout(function () { it.classList.remove("x-out"); }, reduce ? 0 : (k % 8) * 40);
        });
      }, reduce ? 0 : 380);
    }
    inner.querySelector(".x-pills").addEventListener("click", function (e) {
      var b = e.target.closest(".x-pill");
      if (b) setFilter(b.dataset.cat);
    });
    function onFilterEvent(e) { setFilter(e.detail && (e.detail.cat || e.detail)); }
    window.addEventListener("gs-filter", onFilterEvent);
    document.addEventListener("gs-filter", function (e) { if (e.target !== window) onFilterEvent(e); });
    function fromHash() {
      var h = decodeURIComponent(location.hash || "");
      if (h.indexOf("#products-") !== 0) return;
      setFilter(h.slice(10));
      sec.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();

    // Sourcing box
    var cart = []; // {i, qty}
    var q = 0, store = -1;
    var boxBtn = el("button", "x-sbox", BOX_SVG + '<span>My box</span><span class="x-cnt">0</span><span class="x-go">' + WA_SVG + 'Order</span>');
    var tip = el("div", "x-tip", "Added to your box. Tap here to send your order on WhatsApp.");
    tip.setAttribute("aria-hidden", "true"); document.body.appendChild(tip);
    var tipDone = false;
    boxBtn.type = "button";
    boxBtn.setAttribute("aria-label", "Open sourcing box");
    boxBtn.setAttribute("aria-haspopup", "dialog");
    boxBtn.tabIndex = -1;
    var cnt = boxBtn.querySelector(".x-cnt");
    var back = el("div", "x-back");
    var sheet = el("div", "x-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "Your sourcing box");
    sheet.innerHTML =
      '<button type="button" class="x-grab" aria-label="Close sourcing box"></button>' +
      '<h3>Your sourcing box</h3>' +
      '<div class="x-flow" aria-label="Pick products, they go in your box, then send the order on WhatsApp"><div class="st"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span>Pick products</div><span class="ln"></span><div class="st"><span class="ic">' + BOX_SVG + '</span>Your box</div><span class="ln"></span><div class="st"><span class="ic">' + WA_SVG + '</span>Order on WhatsApp</div></div>' +
      '<ul class="x-list"></ul>' +
      '<p class="x-lbl">What do you want to ask?</p><div class="x-chips x-qs" role="radiogroup" aria-label="Question">' +
      QUESTIONS.map(function (t, k) { return '<button type="button" class="x-chip" role="radio" data-k="' + k + '" aria-checked="' + (k === 0) + '">' + t + "</button>"; }).join("") +
      '</div><p class="x-lbl">Your name <small>(optional)</small></p><input class="x-name" type="text" autocomplete="name" placeholder="Your name" aria-label="Your name">' +
      '<p class="x-lbl">Where do you sell? <small>(optional)</small></p><div class="x-chips x-ss" role="radiogroup" aria-label="Store">' +
      STORES.map(function (t, k) { return '<button type="button" class="x-chip" role="radio" data-k="' + k + '" aria-checked="false">' + t + "</button>"; }).join("") +
      '</div><button type="button" class="x-send">' + WA_SVG + "Send on WhatsApp</button>";
    document.body.appendChild(boxBtn);
    document.body.appendChild(back);
    document.body.appendChild(sheet);
    var list = sheet.querySelector(".x-list"), nameIn = sheet.querySelector(".x-name");
    sheet.inert = true;

    function total() { return cart.reduce(function (s, c) { return s + c.qty; }, 0); }
    function find(i) { for (var k = 0; k < cart.length; k++) if (cart[k].i === i) return k; return -1; }
    function syncButtons() {
      items.forEach(function (it, i) {
        var b = it.querySelector(".x-add"), on = find(i) > -1;
        b.textContent = on ? "✓" : "+";
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-label", on ? "Added to box, remove" : "Add to box");
      });
    }
    function update(pop) {
      var n = total();
      cnt.textContent = n;
      var vis = cart.length > 0;
      boxBtn.classList.toggle("is-on", vis);
      boxBtn.tabIndex = vis ? 0 : -1;
      boxBtn.setAttribute("aria-label", "Open sourcing box, " + n + " items");
      if (pop) { cnt.classList.remove("x-pop"); void cnt.offsetWidth; cnt.classList.add("x-pop"); }
      syncButtons();
      renderList();
      if (!vis && sheet.classList.contains("is-open")) close();
    }
    function renderList() {
      list.innerHTML = "";
      cart.forEach(function (c) {
        var p = PRODUCTS[c.i];
        var li = el("li", "",
          '<img alt=""><span class="x-n">' + p.name + '<small class="x-pm">' + rateText(p) + ' · MOQ ' + (p.moq || "ask") + '</small></span><span class="x-q">' +
          '<button type="button" class="x-ib" data-a="dec" aria-label="Fewer ' + p.name + '">−</button><span>' + c.qty + "</span>" +
          '<button type="button" class="x-ib" data-a="inc" aria-label="More ' + p.name + '">+</button></span>' +
          '<button type="button" class="x-ib x-rm" data-a="rm" aria-label="Remove ' + p.name + '">Remove</button>');
        li.querySelector("img").src = p.src;
        li.dataset.i = c.i;
        list.appendChild(li);
      });
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]");
      if (!b) return;
      var i = +b.closest("li").dataset.i, k = find(i);
      if (k < 0) return;
      if (b.dataset.a === "inc") cart[k].qty++;
      else if (b.dataset.a === "dec") cart[k].qty = Math.max(1, cart[k].qty - 1);
      else cart.splice(k, 1);
      update(false);
      if (cart.length && b.dataset.a === "rm") { var f = list.querySelector("button"); if (f) f.focus(); }
    });

    function fly(it) {
      if (reduce) return;
      var src = it.querySelector(".x-tilt img"), r = src.getBoundingClientRect();
      var c = document.createElement("img");
      c.className = "x-fly";
      c.src = src.src; c.alt = "";
      c.style.left = r.left + "px"; c.style.top = r.top + "px";
      c.style.width = r.width + "px"; c.style.height = r.height + "px";
      document.body.appendChild(c);
      var b = boxBtn.getBoundingClientRect();
      var tx = b.left + b.width / 2 - (r.left + r.width / 2), ty = b.top + b.height / 2 - (r.top + r.height / 2);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          c.style.transform = "translate(" + tx + "px," + ty + "px) scale(.12) rotate(-20deg)";
          c.style.opacity = ".3";
        });
      });
      setTimeout(function () { c.remove(); }, 760);
    }
    function toggle(i, it) {
      var k = find(i);
      if (k > -1) { cart.splice(k, 1); update(false); return; }
      cart.push({ i: i, qty: 1 });
      var first = !boxBtn.classList.contains("is-on");
      update(false);
      fly(it);
      setTimeout(function () { update(true); }, reduce ? 0 : (first ? 640 : 600));
      if (!tipDone) { tipDone = true; setTimeout(function () { tip.classList.add("on"); }, 700); setTimeout(function () { tip.classList.remove("on"); }, 5200); }
    }

    function chipGroup(sel, cb) {
      var g = sheet.querySelector(sel);
      g.addEventListener("click", function (e) {
        var b = e.target.closest(".x-chip");
        if (!b) return;
        g.querySelectorAll(".x-chip").forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); });
        cb(+b.dataset.k);
      });
    }
    chipGroup(".x-qs", function (k) { q = k; });
    chipGroup(".x-ss", function (k) { store = k; });

    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      sheet.inert = false;
      back.classList.add("is-open");
      sheet.classList.add("is-open");
      sheet.style.transform = "";
      setTimeout(function () { sheet.querySelector(".x-grab").focus(); }, 50);
    }
    function close() {
      back.classList.remove("is-open");
      sheet.classList.remove("is-open");
      sheet.style.transform = "";
      sheet.inert = true;
      if (lastFocus && lastFocus.focus && document.contains(lastFocus) && boxBtn.classList.contains("is-on")) lastFocus.focus();
    }
    boxBtn.addEventListener("click", function () { tip.classList.remove("on"); open(); });
    back.addEventListener("click", close);
    sheet.querySelector(".x-grab").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("is-open")) close(); });

    // Swipe down to close
    var y0 = null, dy = 0;
    sheet.addEventListener("touchstart", function (e) {
      if (sheet.scrollTop > 0 && !e.target.closest(".x-grab")) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0;
      sheet.style.transition = "none";
    }, { passive: true });
    sheet.addEventListener("touchmove", function (e) {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      sheet.style.transform = "translateY(" + dy + "px)";
    }, { passive: true });
    sheet.addEventListener("touchend", function () {
      if (y0 == null) return;
      sheet.style.transition = "";
      y0 = null;
      if (dy > 90) close(); else sheet.style.transform = "";
    });

    sheet.querySelector(".x-send").addEventListener("click", function () {
      if (!cart.length) return;
      var lines = ["Hi Global Sourcing!", "My sourcing list:"];
      cart.forEach(function (c, k) { var P = PRODUCTS[c.i]; lines.push("", k + 1 + ". " + P.name + " x" + c.qty + " (" + rateText(P) + ", MOQ " + (P.moq || "ask") + ")");
        if (P.img) { try { lines.push("Photo: " + new URL(P.img, location.href).href); } catch (e) {} } });
      lines.push("");
      lines.push("Question: " + QUESTIONS[q]);
      var nm = nameIn.value.trim();
      if (nm) lines.push("Name: " + nm);
      if (store > -1) lines.push("Store: " + STORES[store]);
      window.open(waLink(lines.join("\n")), "_blank", "noopener");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
