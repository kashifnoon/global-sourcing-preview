/* Global Sourcing — premium glass layer: aurora + grain, real glass, glossy buttons,
   silver type, floating glass nav, cursor shine, Lenis smooth scroll, reveals, intro. */
(function () {
  var TH = (location.search.match(/[?&]theme=(\w+)/) || [])[1] || window.GS_THEME || "";
  if (TH) document.documentElement.setAttribute("data-theme", TH);
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;

  var CSS = `
:root{
  --bg:#07130C; --floor:#0B2014; --ov:7,19,12; --tint:14,30,21; --acc-rgb:180,238,79; --acc1:#C9F772; --acc2:#9BDB34; --on-acc:#0A1A0F; --a1:rgba(46,150,84,.55); --a2:rgba(180,238,79,.20); --a3:rgba(120,200,255,.10); --bg-2:#0A1A11; --ink:#EEF4EF; --ink-2:rgba(238,244,239,.64); --ink-3:rgba(238,244,239,.42);
  --line:rgba(255,255,255,.09); --line-2:rgba(255,255,255,.16);
  --lime:#B4EE4F; --lime-2:#8FD12A; --wa:#2BD46B; --wa-2:#17B357;
  --sans:"Geist",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --mono:"Geist Mono",ui-monospace,"SF Mono",Menlo,monospace;
  --e:cubic-bezier(.22,1,.36,1);
  --glass:linear-gradient(180deg,rgba(255,255,255,.085),rgba(255,255,255,.02));
  --glass-sh:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(255,255,255,.03),0 1px 2px rgba(0,0,0,.25),0 18px 40px -18px rgba(0,0,0,.65);
}
html{background:var(--bg)!important}
html body{background:transparent!important;color:var(--ink);font-family:var(--sans)!important;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-feature-settings:"ss01","cv11"}
html body *{font-family:inherit}
::selection{background:rgba(var(--acc-rgb),.3);color:#fff}
html{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}
::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,.16);border-radius:8px}
html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}
.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}

/* ---------- atmosphere: slow aurora + film grain behind everything ---------- */
.p-aura{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:
  radial-gradient(120% 80% at 50% 120%,var(--floor) 0%,transparent 60%),var(--bg)}
.p-aura i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55;will-change:transform}
.p-aura i:nth-child(1){width:60vmax;height:60vmax;left:-18vmax;top:-22vmax;background:radial-gradient(circle,var(--a1),transparent 65%);animation:p-drift1 26s var(--e) infinite alternate}
.p-aura i:nth-child(2){width:50vmax;height:50vmax;right:-16vmax;top:20vh;background:radial-gradient(circle,var(--a2),transparent 65%);animation:p-drift2 32s var(--e) infinite alternate}
.p-aura i:nth-child(3){width:46vmax;height:46vmax;left:30vw;bottom:-26vmax;background:radial-gradient(circle,var(--a3),transparent 65%);animation:p-drift3 38s var(--e) infinite alternate}
@keyframes p-drift1{to{transform:translate3d(14vmax,10vmax,0) scale(1.15)}}
@keyframes p-drift2{to{transform:translate3d(-12vmax,-8vmax,0) scale(.9)}}
@keyframes p-drift3{to{transform:translate3d(-10vmax,-6vmax,0) scale(1.1)}}
.p-grain{position:fixed;inset:-50%;z-index:100;pointer-events:none;opacity:.055;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  animation:p-grain 1.2s steps(4) infinite}
@keyframes p-grain{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-1%)}100%{transform:translate(0,0)}}

/* sections let the atmosphere through */
html body .x-hero,html body #categories,html body #process,html body #products,html body #contact,html body #ad .x-ad,html body #call{background:transparent!important}
html body #categories{background:radial-gradient(60% 55% at 50% 55%,rgba(255,255,255,.035),transparent 70%)!important}
html body .x-hero::after{background:linear-gradient(to top right,rgba(var(--ov),.88) 0%,rgba(var(--ov),.45) 34%,rgba(var(--ov),0) 64%)!important}
html body #process .x-stage::after{background:linear-gradient(to top right,rgba(var(--ov),.6) 0%,rgba(var(--ov),.12) 32%,transparent 52%)!important}
@media (max-width:759px){html body .x-hero::after{background:linear-gradient(to top,rgba(var(--ov),.96) 0%,rgba(var(--ov),.5) 40%,transparent 62%)!important}
  html body #process .x-stage::after{background:linear-gradient(to top,rgba(var(--ov),.94) 0%,rgba(var(--ov),.4) 40%,transparent 54%)!important}}

/* ---------- real glass ---------- */
.gl{background-color:rgba(var(--tint),.34)!important;
  background-image:radial-gradient(220px circle at var(--mx,50%) var(--my,-60%),rgba(255,255,255,.16),transparent 70%),var(--glass)!important;
  border:1px solid var(--line)!important;box-shadow:var(--glass-sh)!important;
  -webkit-backdrop-filter:blur(22px) saturate(170%)!important;backdrop-filter:blur(22px) saturate(170%)!important;color:var(--ink)}
.gl-hi{border-color:var(--line-2)!important}

/* ---------- glossy primary buttons with a light sweep ---------- */
.p-gloss{border:0!important;isolation:isolate;
  background-color:var(--b2)!important;
  background-image:linear-gradient(112deg,transparent 38%,rgba(255,255,255,.55) 50%,transparent 62%),linear-gradient(180deg,var(--b1),var(--b2))!important;
  background-size:260% 100%,100% 100%!important;background-position:140% 0,0 0!important;background-repeat:no-repeat!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 6px rgba(0,0,0,.16),0 0 0 1px rgba(255,255,255,.06),0 10px 28px -8px var(--bg-glow)!important;
  transition:background-position 1s var(--e),transform .35s var(--e),box-shadow .35s var(--e)!important}
.p-gloss:hover{background-position:-40% 0,0 0!important;transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),inset 0 -2px 6px rgba(0,0,0,.14),0 0 0 1px rgba(255,255,255,.1),0 16px 36px -8px var(--bg-glow)!important}
.p-gloss:active{transform:translateY(0) scale(.98)}
.p-lime{--b1:var(--acc1);--b2:var(--acc2);--bg-glow:rgba(var(--acc-rgb),.45);color:var(--on-acc)!important}
.p-wa{--b1:#4BE485;--b2:#1DB85A;--bg-glow:rgba(43,212,107,.5);color:#04200F!important}
.p-gloss.p-auto{animation:p-sweep 4.5s var(--e) 2s infinite}
@keyframes p-sweep{0%,70%{background-position:140% 0,0 0}100%{background-position:-40% 0,0 0}}

/* ---------- floating glass nav ---------- */
html body .x-nav{top:12px!important;left:50%!important;right:auto!important;transform:translateX(-50%);width:min(1120px,calc(100% - 24px));height:52px!important;
  padding:0 8px 0 18px!important;border-radius:999px;gap:20px!important;transition:background-color .4s,box-shadow .4s,top .4s var(--e)!important}
html body .x-nav:not(.is-solid){background-color:rgba(var(--tint),.18)!important}
html body .x-brand{font:600 13px/1 var(--sans)!important;letter-spacing:-.01em!important;color:var(--ink)!important;gap:10px!important}
html body .x-brand span{letter-spacing:.02em}
html body .x-links{gap:4px!important}
html body .x-links a{font:500 13.5px/1 var(--sans)!important;letter-spacing:0!important;text-transform:none!important;color:var(--ink-2)!important;opacity:1!important;padding:0 12px;border-radius:999px;transition:color .25s,background-color .25s}
html body .x-links a:hover{color:var(--ink)!important;background:rgba(255,255,255,.06)}
html body .x-nav .x-pill{min-height:38px!important;padding:0 16px!important;font:600 13.5px var(--sans)!important}
@media (max-width:640px){html body .x-nav{top:10px!important;height:50px!important;width:calc(100% - 20px);padding:0 6px 0 14px!important}}

/* ---------- type: silver headlines, quiet labels ---------- */
.p-silver{background:linear-gradient(180deg,#FFFFFF 0%,#F1F6F2 45%,rgba(214,226,218,.72) 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}
html body .x-hero h1{font:600 clamp(36px,4.2vw,60px)/1.02 var(--sans)!important;letter-spacing:-.045em!important;padding-bottom:.06em}
html body .x-hero__sub{font:400 16px/1.55 var(--sans)!important;color:var(--ink-2)!important;max-width:420px!important}
html body .head h1{font:600 clamp(28px,3.6vw,50px)/1.05 var(--sans)!important;letter-spacing:-.04em!important;padding-bottom:.06em}
html body .head p{font:400 15px/1.5 var(--sans)!important;color:var(--ink-2)!important}
html body #process h2,html body #products h2,html body #contact h2{font-weight:600!important;letter-spacing:-.04em!important;line-height:1.04!important;padding-bottom:.06em}
html body #process h2{font-size:clamp(28px,3.4vw,44px)!important}
html body #products h2{font-size:clamp(30px,4vw,52px)!important}
html body #contact h2{font-size:clamp(32px,5vw,60px)!important}
html body #contact .x-sub,html body #process li p{color:var(--ink-2)!important}
.p-eye{display:inline-flex!important;align-items:center;gap:8px;width:auto!important;padding:7px 13px 7px 11px!important;border-radius:999px;
  font:500 12.5px/1 var(--sans)!important;letter-spacing:.01em!important;text-transform:none!important;color:var(--ink-2)!important}
.p-eye::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 3px rgba(var(--acc-rgb),.14),0 0 12px rgba(var(--acc-rgb),.9);animation:p-dot 2.6s ease-in-out infinite}
@keyframes p-dot{50%{box-shadow:0 0 0 5px rgba(var(--acc-rgb),.06),0 0 18px rgba(var(--acc-rgb),1)}}

/* ---------- categories ---------- */
html body .lbl b{font:500 10.5px/1 var(--mono)!important;color:var(--ink-3)!important;letter-spacing:.14em!important}
html body .lbl strong{font:600 15px/1.2 var(--sans)!important;letter-spacing:-.01em!important;color:var(--ink)}
html body .lbl span{color:var(--ink-2)!important}
html body .ov{padding:20px 22px!important;border-radius:22px}
html body .ov .n{font:500 11px var(--mono)!important;color:var(--ink-3)!important}
html body .ov h2{font:600 clamp(22px,1.9vw,28px)/1.1 var(--sans)!important;letter-spacing:-.03em!important}
html body .ov p{color:var(--ink-2)!important}
html body .btns a{min-height:40px!important;padding:0 16px!important;font:600 13px var(--sans)!important}

/* ---------- process ---------- */
html body #process ol:before{background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.04))!important}
html body #process .x-bar{width:2px!important;left:-.5px!important;background:linear-gradient(180deg,rgba(var(--acc-rgb),.2),var(--lime))!important;box-shadow:0 0 12px rgba(var(--acc-rgb),.8);border-radius:2px}
html body #process li span{font:500 12px/1.6 var(--mono)!important;color:var(--ink-3)!important}
html body #process li.on span{color:var(--acc)!important}
html body #process li b{font:600 15.5px/1.4 var(--sans)!important;letter-spacing:-.01em}
html body #process li{transition:opacity .5s var(--e)!important}

/* ---------- products ---------- */
html body #products .x-pill{border:1px solid var(--line)!important;color:var(--ink-2)!important;font:500 14px/1 var(--sans)!important;transition:color .25s,border-color .25s,transform .35s var(--e)!important}
html body #products .x-pill:hover{color:var(--ink)!important;border-color:var(--line-2)!important}
html body #products .x-pill[aria-pressed="true"]{background:#F2F7F3!important;background-image:none!important;color:var(--bg)!important;border-color:transparent!important;box-shadow:inset 0 1px 0 #fff,0 8px 24px -8px rgba(255,255,255,.35)!important}
html body #products .x-tilt{position:relative}
html body #products .x-tilt::before{content:"";position:absolute;inset:8% 8% 2%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.10),transparent 65%);opacity:.0;transition:opacity .6s var(--e);z-index:-1}
html body #products .x-tilt::after{content:"";position:absolute;left:18%;right:18%;bottom:-12px;height:16px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.55),transparent 70%);filter:blur(3px);transition:transform .6s var(--e),opacity .6s;z-index:-1}
html body #products .x-it:hover .x-tilt::before{opacity:1}
html body #products .x-it:hover .x-tilt::after{transform:scale(.82);opacity:.7}
html body #products .x-tilt img{filter:drop-shadow(0 22px 22px rgba(0,0,0,.42)) saturate(1.04)!important;transition:transform .7s var(--e),filter .7s var(--e)!important}
html body #products .x-it:hover .x-tilt img{filter:drop-shadow(0 0 26px rgba(255,255,255,.16)) drop-shadow(0 30px 26px rgba(0,0,0,.45)) brightness(1.05)!important;transform:translateY(-6px) scale(1.04)!important}
html body #products .x-nm{font:500 14.5px/1.3 var(--sans)!important;letter-spacing:-.01em;color:var(--ink)!important}
html body #products .x-rate{color:var(--acc)!important;font-weight:600}
html body #products .x-moq{color:var(--ink-3)!important}
html body #products .x-add{color:var(--ink)!important;font-weight:400!important;font-size:20px!important;transition:transform .35s var(--e),background .3s!important}
html body #products .x-add:hover{transform:scale(1.08)!important}
html body #products .x-add.is-on{color:var(--on-acc)!important}

/* ---------- order box + sheet ---------- */
html body .x-sbox{animation:none!important}
html body .x-sbox .x-cnt{background:linear-gradient(180deg,var(--acc1),var(--acc2))!important;color:var(--on-acc)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}
html body .x-sbox::after{content:"";position:absolute;inset:-1px;border-radius:999px;padding:1px;pointer-events:none;
  background:conic-gradient(from var(--p-ang,0deg),transparent 0 70%,rgba(var(--acc-rgb),.9) 80%,rgba(255,255,255,.9) 85%,transparent 92%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:p-spin 3.2s linear infinite}
@property --p-ang{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes p-spin{to{--p-ang:360deg}}
html body .x-back{background:rgba(var(--ov),.55)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
html body .x-sheet{background-color:rgba(var(--tint),.74)!important;border-radius:28px 28px 0 0!important}
html body .x-grab:focus{outline:none!important}html body .x-grab:focus-visible::after{background:var(--lime)!important}
html body .x-sheet h3{font:600 22px/1.2 var(--sans)!important;letter-spacing:-.03em}
html body .x-flow{border-radius:20px!important}
html body .x-chip{font:500 14px/1 var(--sans)!important}
html body .x-chip[aria-checked="true"]{background:#F2F7F3!important;background-image:none!important;color:var(--bg)!important;border-color:transparent!important}
html body .x-name{border-radius:14px!important}
html body .x-tip{background-color:rgba(var(--tint),.7)!important;color:var(--ink)!important}
html body .x-tip::after{background:rgba(var(--tint),.95)!important}
html body .x-fab{box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 6px rgba(0,0,0,.16),0 12px 30px -6px rgba(43,212,107,.55)!important}

/* ---------- contact, ad, number, footer ---------- */
html body #contact{border-radius:32px!important;max-width:1180px;margin:64px auto!important;
  background-image:radial-gradient(60% 70% at 50% 0%,rgba(var(--acc-rgb),.12),transparent 70%),var(--glass)!important;
  border:1px solid var(--line)!important;box-shadow:var(--glass-sh)!important}
html body #contact .x-direct a{border-bottom-color:rgba(255,255,255,.25)!important}
html body #contact .x-soc{transition:transform .5s var(--e),box-shadow .5s var(--e),border-color .5s!important}
html body #ad .x-ad{border:1px solid var(--line);box-shadow:var(--glass-sh)}
html body #call .num span{background:linear-gradient(180deg,#FFFFFF 0%,#E9F1EC 40%,#9FB2A6 62%,#F4F8F5 78%,#B8C8BE 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none!important;filter:drop-shadow(0 10px 30px rgba(0,0,0,.45))}
html body #call .num{position:relative;font-weight:700!important;letter-spacing:-.04em!important}
html body #call .num::after{content:"";position:absolute;inset:-10% -5%;pointer-events:none;mix-blend-mode:overlay;
  background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.9) 50%,transparent 60%);background-size:250% 100%;background-position:150% 0;opacity:0}
html body #call.in .num::after{opacity:1;animation:p-numsweep 5s var(--e) 1.6s infinite}
@keyframes p-numsweep{0%,55%{background-position:150% 0}100%{background-position:-50% 0}}
html body #call .num:hover span{-webkit-text-fill-color:transparent}
html body .x-foot{border-top:0!important;position:relative}
html body .x-foot::before{content:"";position:absolute;top:0;left:var(--gutter);right:var(--gutter);height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent)}
html body .x-foot .x-mark{font:600 14px/1 var(--sans)!important;letter-spacing:.02em!important}
html body .x-foot nav a{color:var(--ink-2)!important;transition:color .25s}
html body .x-foot nav a:hover{color:var(--ink)!important;text-decoration:none!important}

/* ---------- scroll reveal ---------- */
.p-rv{opacity:0;transform:translateY(22px);filter:blur(6px);transition:opacity 1.1s var(--e),transform 1.1s var(--e),filter 1.1s var(--e)}
.p-rv.p-on{opacity:1;transform:none;filter:none}

/* ---------- intro ---------- */
.p-intro{position:fixed;inset:0;z-index:200;display:grid;place-items:center;background:var(--bg);transition:opacity .9s var(--e),visibility .9s}
.p-intro.p-off{opacity:0;visibility:hidden}
.p-intro div{display:flex;align-items:center;gap:12px;font:600 15px var(--sans);letter-spacing:.02em;color:var(--ink);
  background:linear-gradient(100deg,rgba(255,255,255,.35) 30%,#fff 50%,rgba(255,255,255,.35) 70%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:p-shim 1.4s linear infinite}
.p-intro svg{width:26px;height:26px;stroke:#B4EE4F}
@keyframes p-shim{from{background-position:100% 0}to{background-position:0 0}}

@media (prefers-reduced-motion:reduce){.p-aura i,.p-grain,.p-gloss.p-auto,.p-eye::before,html body .x-sbox::after,html body #call.in .num::after,.p-intro div{animation:none!important}.p-rv{opacity:1;transform:none;filter:none}}

html[data-theme=gold]{--bg:#0A0A0B;--floor:#17130D;--ov:9,9,10;--tint:26,23,19;--acc:#D4B483;--acc-rgb:212,180,131;--acc1:#EDD6AA;--acc2:#B48F57;--on-acc:#1C150A;
  --a1:rgba(212,180,131,.20);--a2:rgba(150,110,60,.22);--a3:rgba(255,240,220,.05);--ink:#F4EFE7;--ink-2:rgba(244,239,231,.64);--ink-3:rgba(244,239,231,.42)}
html[data-theme=graphite]{--bg:#0E0E10;--floor:#1C1C20;--ov:12,12,14;--tint:30,30,34;--acc:#F2F2F5;--acc-rgb:235,236,242;--acc1:#FFFFFF;--acc2:#D5D6DC;--on-acc:#111113;
  --a1:rgba(150,160,180,.20);--a2:rgba(255,255,255,.07);--a3:rgba(120,150,255,.07);--ink:#F5F5F7;--ink-2:rgba(245,245,247,.62);--ink-3:rgba(245,245,247,.40)}
html[data-theme=navy]{--bg:#060C18;--floor:#0C1830;--ov:6,11,22;--tint:16,26,48;--acc:#FF7A1A;--acc-rgb:255,122,26;--acc1:#FFA057;--acc2:#EE5F0B;--on-acc:#1E0B00;
  --a1:rgba(40,95,210,.38);--a2:rgba(255,122,26,.13);--a3:rgba(110,190,255,.12);--ink:#F1F4FA;--ink-2:rgba(241,244,250,.64);--ink-3:rgba(241,244,250,.42)}
html[data-theme=cream]{--bg:#F3EFE8;--floor:#E9E2D6;--ov:12,20,15;--tint:22,30,25;--acc:#1F3D2B;--acc-rgb:31,61,43;--acc1:#2F5A40;--acc2:#16301F;--on-acc:#F6F2EA;
  --a1:rgba(214,196,160,.45);--a2:rgba(31,61,43,.10);--a3:rgba(255,255,255,.6)}
html[data-theme=cream] .p-aura{background:var(--bg)}
html[data-theme=cream] .p-grain{opacity:.035;mix-blend-mode:multiply}
html[data-theme=cream] body .x-hero,html[data-theme=cream] body #cat-track,html[data-theme=cream] body #process{background:#0A1610!important}
html[data-theme=cream] body #categories{background:radial-gradient(60% 55% at 50% 55%,#12261A,#0A1610 70%)!important}
html[data-theme=cream] body #process .p-eye::before,html[data-theme=cream] body .x-hero .p-eye::before,html[data-theme=cream] body .head .p-eye::before{background:#B4EE4F;box-shadow:0 0 10px rgba(180,238,79,.8)}
html[data-theme=cream] body #process li.on span{color:#B4EE4F!important}
html[data-theme=cream] body #process .x-bar{background:linear-gradient(180deg,rgba(255,255,255,.2),#fff)!important;box-shadow:0 0 10px rgba(255,255,255,.6)}
html[data-theme=cream] .x-hero .p-lime{--b1:#FFFFFF;--b2:#E9E4DA;--bg-glow:rgba(255,255,255,.25);color:#111!important}
html[data-theme=cream] body #products,html[data-theme=cream] body #contact,html[data-theme=cream] body #ad,html[data-theme=cream] body #call,html[data-theme=cream] body .x-foot,html[data-theme=cream] body .x-sheet,html[data-theme=cream] body .x-sbox,html[data-theme=cream] body .x-tip{
  --ink:#151815;--ink-2:rgba(21,24,21,.62);--ink-3:rgba(21,24,21,.44);--line:rgba(0,0,0,.08);--line-2:rgba(0,0,0,.14);--tint:255,255,255;
  --glass:linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.4));--glass-sh:inset 0 1px 0 #fff,0 1px 2px rgba(0,0,0,.06),0 18px 40px -20px rgba(60,45,20,.28);color:var(--ink)}
html[data-theme=cream] body #products{background:linear-gradient(180deg,#0A1610 0,var(--bg) 220px)!important;padding-top:200px!important}
html[data-theme=cream] body #products .p-eye:first-child{margin-top:0}
html[data-theme=cream] body .x-sheet{background-color:rgba(250,247,242,.9)!important}
html[data-theme=cream] .p-silver{background:linear-gradient(180deg,#111 0%,#2A2F2B 100%);-webkit-background-clip:text;background-clip:text}
html[data-theme=cream] body .x-hero .p-silver,html[data-theme=cream] body .head .p-silver,html[data-theme=cream] body #process .p-silver{background:linear-gradient(180deg,#fff,rgba(220,230,222,.75));-webkit-background-clip:text;background-clip:text}
html[data-theme=cream] body #products .x-pill[aria-pressed="true"],html[data-theme=cream] body .x-chip[aria-checked="true"]{background:#151815!important;color:#F6F2EA!important}
html[data-theme=cream] body #products .x-tilt img{filter:drop-shadow(0 22px 20px rgba(70,50,20,.22))!important}
html[data-theme=cream] body #products .x-tilt::after{background:radial-gradient(ellipse at center,rgba(60,40,15,.28),transparent 70%)}
html[data-theme=cream] body #products .x-it:hover .x-tilt img{filter:drop-shadow(0 30px 24px rgba(70,50,20,.25)) brightness(1.03)!important}
html[data-theme=cream] body #products .x-rate{color:#1F3D2B!important}
html[data-theme=cream] body #call .num span{background:linear-gradient(180deg,#2B2F2C 0%,#0E100E 55%,#3A403B 100%);-webkit-background-clip:text;background-clip:text;filter:none}
html[data-theme=cream] body #call .num::after{mix-blend-mode:soft-light}
html[data-theme=cream] body #contact .x-direct a{color:var(--ink)!important}
html[data-theme=cream] body #contact .x-soc{color:var(--ink)!important}
html[data-theme=cream] body .x-foot .x-mark{color:var(--ink)!important}
html[data-theme=cream] body .x-foot::before{background:linear-gradient(90deg,transparent,rgba(0,0,0,.14),transparent)}
html[data-theme=cream] body .x-nav,html[data-theme=cream] body .x-nav:not(.is-solid){background-color:rgba(14,22,17,.78)!important}
html[data-theme=cream] body #contact .x-direct{color:var(--ink-2)!important}
html[data-theme=cream] .x-lensc{mix-blend-mode:difference}

/* ================= LIGHT: porcelain white, black type, forest green accents ================= */
html[data-theme=light]{--bg:#C8CCCC;--floor:#BCC1C1;--ov:200,204,204;--tint:255,255,255;--acc:#1F6B41;--acc-rgb:31,107,65;--acc1:#2E7D4F;--acc2:#165232;--on-acc:#FFFFFF;
  --a1:rgba(170,196,182,.4);--a2:rgba(235,238,237,.55);--a3:rgba(150,158,162,.4);
  --ink:#0E1310;--ink-2:rgba(14,19,16,.62);--ink-3:rgba(14,19,16,.42);--line:rgba(14,19,16,.08);--line-2:rgba(14,19,16,.14);
  --glass:linear-gradient(180deg,rgba(255,255,255,.82),rgba(255,255,255,.5));
  --glass-sh:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(14,19,16,.04),0 1px 2px rgba(16,30,22,.06),0 22px 48px -24px rgba(16,44,28,.30)}
html[data-theme=light] body{color:var(--ink)}
html[data-theme=light] .p-aura{background:radial-gradient(60% 45% at 12% -6%,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 60%),radial-gradient(50% 40% at 92% 18%,rgba(240,243,242,.45),transparent 60%),radial-gradient(60% 50% at 100% 75%,rgba(150,170,160,.35),transparent 62%),radial-gradient(70% 55% at 0% 100%,rgba(140,148,150,.4),transparent 62%),linear-gradient(165deg,#D6D9D9 0%,#C8CCCC 40%,#BCC1C1 72%,#CBCFCF 100%)}
html[data-theme=light] body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 45%,transparent 60%);opacity:.7}
html[data-theme=light] .p-aura i{opacity:.8;filter:blur(110px)}
html[data-theme=light] .p-grain{filter:invert(1);mix-blend-mode:multiply;opacity:.045}
html[data-theme=light] ::selection{background:rgba(31,107,65,.18);color:var(--ink)}
html[data-theme=light]{scrollbar-color:rgba(14,19,16,.2) transparent}
html[data-theme=light] ::-webkit-scrollbar-thumb{background:rgba(14,19,16,.18)}
html[data-theme=light] .p-silver{background:linear-gradient(180deg,#0E1310 0%,#1B241E 55%,#3A4A40 100%);-webkit-background-clip:text;background-clip:text}
html[data-theme=light] .p-eye{color:var(--ink-2)!important}
html[data-theme=light] .p-eye::before{background:#2BBE63;box-shadow:0 0 0 3px rgba(43,190,99,.14),0 0 10px rgba(43,190,99,.55)}
html[data-theme=light] .p-lime{--b1:#2C332F;--b2:#0E1310;--bg-glow:rgba(14,19,16,.35);color:#FFFFFF!important}
html[data-theme=light] .p-gloss{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 6px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.04),0 12px 28px -10px var(--bg-glow)!important}
html[data-theme=light] .p-gloss.p-wa{box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 6px rgba(0,0,0,.12),0 12px 28px -10px var(--bg-glow)!important}
html[data-theme=light] .gl{background-image:radial-gradient(220px circle at var(--mx,50%) var(--my,-60%),rgba(255,255,255,.95),transparent 70%),var(--glass)!important}
/* nav */
html[data-theme=light] body .x-nav,html[data-theme=light] body .x-nav:not(.is-solid){background-color:rgba(255,255,255,.55)!important}
html[data-theme=light] body .x-brand{color:var(--ink)!important}
html[data-theme=light] body .x-brand svg{stroke:#1F6B41}
html[data-theme=light] body .x-links a:hover{background:rgba(14,19,16,.05)}
/* hero + process: cinema card on porcelain */
html[data-theme=light] body .x-hero.seq .x-hero__stick::after,html[data-theme=light] body .x-hero::after,html[data-theme=light] body #process .x-stage::after{display:none!important}
html[data-theme=light] body .x-hero__bg{display:none!important}
html[data-theme=light] body .x-hero__cue{background:linear-gradient(#1F6B41,transparent)!important}
html[data-theme=light] body .x-hero__copy{max-width:min(560px,46vw)!important}
@media (min-width:760px){html[data-theme=light] body .x-hero .x-hero__copy{bottom:7vh!important;top:auto!important;transform:none!important}
  html[data-theme=light] body .x-hero .x-hero__copy h1{font-size:clamp(28px,2.5vw,38px)!important}
  html[data-theme=light] body .x-hero .x-hero__copy .x-hero__sub{font-size:13.5px!important;max-width:560px!important;margin-top:10px!important}}
@media (min-width:760px){
  html[data-theme=light] body .x-hero h1{background:linear-gradient(180deg,#FFFFFF 0%,#E9EFEB 55%,#B9C6BF 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;text-shadow:none}
  html[data-theme=light] body .x-hero__sub{color:rgba(255,255,255,.78)!important}
  html[data-theme=light] body .x-hero .p-eye{color:rgba(255,255,255,.8)!important;background:rgba(255,255,255,.08)!important;border-color:rgba(255,255,255,.18)!important}
  html[data-theme=light] body .x-hero .p-lime{--b1:#FFFFFF;--b2:#DCE3DF;--bg-glow:rgba(0,0,0,.35);color:#0E1310!important}
}
html[data-theme=light] body .x-hero h1{font-size:clamp(36px,4vw,58px)!important}
html[data-theme=light] body #process h2{font-size:clamp(28px,2.8vw,42px)!important}
html[data-theme=light] body #process .x-copy{max-width:min(350px,27vw)!important;bottom:auto!important;top:50%;transform:translateY(-45%)}
html[data-theme=light] body #process ol:before{background:linear-gradient(180deg,rgba(14,19,16,.14),rgba(14,19,16,.04))!important}
html[data-theme=light] body #process .x-bar{background:linear-gradient(180deg,rgba(43,190,99,.2),#1F6B41)!important;box-shadow:0 0 10px rgba(43,190,99,.45)}
html[data-theme=light] body #process li b{color:var(--ink)}
@media (max-width:759px){
  html[data-theme=light] body .x-hero__copy{max-width:none!important;top:auto!important;transform:none!important;bottom:calc(92px + env(safe-area-inset-bottom))!important}
  html[data-theme=light] body #process .x-copy{max-width:none!important;transform:none!important;top:calc(74px + 42vh + 22px)!important}
}
/* categories */
html[data-theme=light] body #categories{background:radial-gradient(55% 50% at 50% 55%,rgba(235,238,237,.55),rgba(235,238,237,0) 70%)!important}
html[data-theme=light] body #categories::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(70% 65% at 50% 50%,rgba(8,14,11,.48),rgba(8,14,11,.74));opacity:0;transition:opacity .9s ease}
html[data-theme=light] body.focus #categories::before{opacity:1}
html[data-theme=light] body #categories #gl{z-index:1}
html[data-theme=light] body .ov{background:none!important;background-image:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border:0!important;padding:0!important;width:auto!important;pointer-events:none!important}
html[data-theme=light] body .ov::before,html[data-theme=light] body .ov::after{display:none!important}
html[data-theme=light] body .ov .n,html[data-theme=light] body .ov p,html[data-theme=light] body .ov .btns{display:none!important}
html[data-theme=light] body .ov h2{font:600 clamp(40px,5.2vw,78px)/1 var(--sans)!important;letter-spacing:-.04em!important;color:#fff!important;text-shadow:0 1px 0 rgba(255,255,255,.4),0 18px 40px rgba(0,0,0,.35);white-space:nowrap;animation:gsFloat 4.5s ease-in-out infinite}
html[data-theme=light] body .ov h2 span{display:inline-block;background:linear-gradient(180deg,#FFFFFF 0%,#EEF1F0 50%,#BFC7C3 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme=light] body.focus .ov h2 span{animation:gsLetter .8s cubic-bezier(.2,.9,.2,1) both;animation-delay:calc(var(--k) * 32ms)}
@keyframes gsLetter{0%{opacity:0;transform:translateY(.55em) rotateX(70deg);filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}
@keyframes gsFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@media (max-width:759px){html[data-theme=light] body .ov h2{font-size:38px!important}}
html[data-theme=light] body .lbl strong{color:var(--ink)!important}
html[data-theme=light] body .x-ring{border-color:rgba(31,107,65,.45)!important;box-shadow:0 0 22px rgba(31,107,65,.12)!important}
html[data-theme=light] body .x-st .h{filter:drop-shadow(0 24px 22px rgba(16,40,26,.22))!important}
html[data-theme=light] body .x-st .h:hover{filter:drop-shadow(0 0 24px rgba(255,255,255,1)) drop-shadow(0 26px 24px rgba(16,40,26,.25))!important}
html[data-theme=light] body #load{background:rgba(14,19,16,.08)!important}
html[data-theme=light] body .ov .btns .b1{color:var(--ink)!important}
/* products */
html[data-theme=light] body #products .x-pill[aria-pressed="true"],html[data-theme=light] body .x-chip[aria-checked="true"]{background:#0E1310!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 10px 24px -10px rgba(14,19,16,.45)!important}
html[data-theme=light] body #products .x-tilt img{filter:drop-shadow(0 1px 1.5px rgba(10,20,15,.28)) drop-shadow(0 10px 12px rgba(10,20,15,.18)) drop-shadow(0 28px 26px rgba(10,20,15,.22)) saturate(1.04)!important}
html[data-theme=light] body #products .x-it:hover .x-tilt img{filter:drop-shadow(0 1px 1.5px rgba(10,20,15,.3)) drop-shadow(0 16px 16px rgba(10,20,15,.2)) drop-shadow(0 40px 34px rgba(10,20,15,.26)) brightness(1.03)!important}
html[data-theme=light] body #products .x-tilt::before{background:radial-gradient(circle,rgba(255,255,255,1),transparent 65%)}
html[data-theme=light] body #products .x-tilt::after{background:radial-gradient(ellipse at center,rgba(10,20,15,.42),transparent 70%)}
html[data-theme=light] body #products .x-add:focus-visible{outline-color:#0E1310}
/* order box + sheet */
html[data-theme=light] body .x-sbox{color:var(--ink)!important}
html[data-theme=light] body .x-sbox svg{color:#1F6B41!important}
html[data-theme=light] body .x-sbox .x-cnt{background:linear-gradient(180deg,#2C332F,#0E1310)!important;color:#fff!important}
html[data-theme=light] body .x-sheet{background-color:rgba(250,249,246,.92)!important;color:var(--ink)!important}
html[data-theme=light] body .x-sheet .x-lbl,html[data-theme=light] body .x-list .x-pm,html[data-theme=light] body .x-rm{color:var(--ink-2)!important}
html[data-theme=light] body .x-list li{border-bottom-color:var(--line)!important}
html[data-theme=light] body .x-ib{color:var(--ink)!important}
html[data-theme=light] body .x-ib:hover{background:rgba(14,19,16,.05)!important}
html[data-theme=light] body .x-chip{color:var(--ink)!important}
html[data-theme=light] body .x-name{color:var(--ink)!important}
html[data-theme=light] body .x-name::placeholder{color:var(--ink-3)}
html[data-theme=light] body .x-grab::after{background:rgba(14,19,16,.2)!important}
html[data-theme=light] body .x-flow .st{color:var(--ink-2)!important}
html[data-theme=light] body .x-flow .ic{background:rgba(31,107,65,.08)!important;color:#1F6B41!important}
html[data-theme=light] body .x-flow .ln{background:rgba(31,107,65,.12)!important}
html[data-theme=light] body .x-flow .ln::after{background:#2BBE63!important;box-shadow:0 0 8px rgba(43,190,99,.7)!important}
html[data-theme=light] body .x-back{background:rgba(30,36,32,.22)!important}
html[data-theme=light] body .x-tip{background-color:rgba(255,255,255,.88)!important;color:var(--ink)!important}
html[data-theme=light] body .x-tip::after{background:rgba(255,255,255,.95)!important}
/* contact, ad, number, footer */
html[data-theme=light] body #contact{background-image:radial-gradient(60% 70% at 50% 0%,rgba(43,190,99,.10),transparent 70%),var(--glass)!important}
html[data-theme=light] body #contact .x-direct{color:var(--ink-2)!important}
html[data-theme=light] body #contact .x-direct a{color:var(--ink)!important;border-bottom-color:rgba(14,19,16,.25)!important}
html[data-theme=light] body #contact .x-soc{color:var(--ink)!important}
html[data-theme=light] body #ad .x-ad{background:#0B1F14!important;box-shadow:0 30px 70px -30px rgba(16,44,28,.45)!important}
html[data-theme=light] body #call{background:transparent!important}
html[data-theme=light] body #call .num span{background:linear-gradient(180deg,#3A4740 0%,#0E1310 48%,#26302A 72%,#5B6B61 100%);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 14px 22px rgba(16,40,26,.18))}
html[data-theme=light] body #call .num::after{mix-blend-mode:soft-light}
html[data-theme=light] body #call .acts .c{color:var(--ink)!important}
html[data-theme=light] body .x-foot .x-mark{color:var(--ink)!important}
html[data-theme=light] body .x-foot::before{background:linear-gradient(90deg,transparent,rgba(14,19,16,.14),transparent)}
html[data-theme=light] .x-lensc{mix-blend-mode:difference}
html[data-theme=light] .p-intro{background:linear-gradient(165deg,#D6D9D9,#BCC1C1)}
html[data-theme=light] .p-intro div{background-image:linear-gradient(100deg,rgba(14,19,16,.3) 30%,#0E1310 50%,rgba(14,19,16,.3) 70%)}
html[data-theme=light] .p-intro svg{stroke:#1F6B41}
html[data-theme=light] .gl{background-image:radial-gradient(220px circle at var(--mx,50%) var(--my,-60%),rgba(255,255,255,.7),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.25))!important}
`;

  // intro first, so the page never flashes unstyled
  var intro = document.createElement("div");
  intro.className = "p-intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML = '<div><svg viewBox="0 0 26 26" fill="none" stroke-width="1.6"><circle cx="13" cy="13" r="11"/><ellipse cx="13" cy="13" rx="4.8" ry="11"/><path d="M2 13h22M4 7.5h18M4 18.5h18"/></svg>Global Sourcing</div>';
  if (!reduce) document.body.appendChild(intro);
  var t0 = Date.now();
  function hideIntro() { setTimeout(function () { intro.classList.add("p-off"); setTimeout(function () { intro.remove(); }, 1000); }, Math.max(0, 650 - (Date.now() - t0))); }
  window.addEventListener("load", hideIntro);
  setTimeout(hideIntro, 2200);

  var aura = document.createElement("div");
  aura.className = "p-aura"; aura.setAttribute("aria-hidden", "true");
  aura.innerHTML = "<i></i><i></i><i></i>";
  document.body.insertBefore(aura, document.body.firstChild);
  var grain = document.createElement("div");
  grain.className = "p-grain"; grain.setAttribute("aria-hidden", "true");
  document.body.appendChild(grain);

  var EYE = { "global sourcing": "For Noon, Amazon & Alibaba sellers", "categories": "Categories", "how we work": "How we work",
    "products": "Products", "stay close": "Stay close", "order direct": "Order direct" };

  function apply() {
    var st = document.createElement("style");
    st.id = "premium-css";
    st.textContent = CSS;
    document.head.appendChild(st);

    function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
    function add(sel, cls) { all(sel).forEach(function (e) { cls.split(" ").forEach(function (c) { e.classList.add(c); }); }); }

    // eyebrows -> glass chips with a living dot
    all(".x-hero__k, .head .k, .x-eye, #call .k").forEach(function (e) {
      var t = e.textContent.replace(/^\s*\d+\s*\/\s*/, "").trim().toLowerCase();
      e.textContent = EYE[t] || (t.charAt(0).toUpperCase() + t.slice(1));
      e.classList.add("p-eye", "gl");
    });
    // silver headlines
    add(".x-hero h1, .head h1, #process h2, #products h2, #contact h2", "p-silver");

    // colour discipline: lime = explore, green = WhatsApp, everything else is glass
    add(".x-hero .x-lime", "p-gloss p-lime");
    add(".x-fab, #contact .x-wa, .x-send, #call .acts .w, .x-sbox .x-go, .btns .b2", "p-gloss p-wa");
    add("#contact .x-wa, .x-fab", "p-auto");
    all(".x-nav .x-pill, .x-hero__btns .x-green").forEach(function (e) {
      e.classList.remove("x-green"); e.classList.add("gl", "gl-hi");
      var svg = e.querySelector("svg"); if (svg) svg.style.color = "#2BD46B";
    });
    add(".x-nav, .ov, .btns .b1, #products .x-pill, .x-chip, .x-sheet, .x-sbox, .x-flow, .x-name, .x-tip, #contact .x-soc, #call .acts .c, #ad .x-play, .x-ib.x-rm", "gl");
    all("#products .x-add").forEach(function (b) { b.classList.add("gl"); });
    // the add button turns glossy lime once picked
    function syncAdd() { all("#products .x-add").forEach(function (b) { var on = b.classList.contains("is-on"); b.classList.toggle("gl", !on); b.classList.toggle("p-gloss", on); b.classList.toggle("p-lime", on); }); }
    syncAdd();
    var pr = document.getElementById("products");
    if (pr) new MutationObserver(syncAdd).observe(pr, { subtree: true, attributes: true, attributeFilter: ["class"] });

    // cursor shine: light follows the pointer across any glass or gloss surface
    if (fine) {
      var last = null;
      document.addEventListener("pointermove", function (e) {
        var g = e.target.closest && e.target.closest(".gl, .p-gloss");
        if (last && last !== g) { last.style.removeProperty("--mx"); last.style.removeProperty("--my"); }
        last = g;
        if (!g) return;
        var r = g.getBoundingClientRect();
        g.style.setProperty("--mx", (e.clientX - r.left) + "px");
        g.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    }

    // gentle reveal for section copy
    if (!reduce && "IntersectionObserver" in window) {
      var rv = all("#products .x-eye, #products h2, #products .x-pills, #contact .x-eye, #contact h2, #contact .x-sub, #contact .x-wa, #contact .x-direct, #contact .x-socrow, #ad .x-ad, .x-foot");
      rv.forEach(function (e, i) { e.classList.add("p-rv"); e.style.transitionDelay = ((i % 4) * 0.08) + "s"; });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("p-on"); io.unobserve(x.target); } });
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
      rv.forEach(function (e) { io.observe(e); });
    }

    // butter smooth scroll (desktop wheel/trackpad; phones keep native touch scroll)
    if (!reduce && window.Lenis) {
      var lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, anchors: { offset: -70 } });
      window.__lenis = lenis;
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      all(".x-sheet").forEach(function (s) { s.setAttribute("data-lenis-prevent", ""); });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
})();

/* ===== water float: the page drifts like it sits on water, and ripples with scroll speed ===== */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var SEL = ".x-hero__copy,#process canvas,#process .x-copy,#categories .head,#gl,#products h2,#products .x-pills,#products .x-it,#contact,#ad .x-ad,#call .k,#call .num,#call .acts,.x-foot";
  var els = [], last = null, v = 0, run = 0;
  function collect() { els = [].slice.call(document.querySelectorAll(SEL)); }
  function y0() { return window.__lenis ? window.__lenis.scroll : (window.scrollY || 0); }
  function tick(now) {
    var y = y0(); if (last === null) last = y;
    var d = y - last; last = y;
    v += (Math.max(-60, Math.min(60, d)) - v) * 0.08;
    var t = now / 1000, H = innerHeight, W = innerWidth;
    for (var i = 0; i < els.length; i++) {
      var e = els[i], r = e.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) continue;
      var cy = (r.top + r.height / 2) / H, cx = (r.left + r.width / 2) / W;
      var big = r.height > H * 0.6 ? 0.35 : 1;
      var idle = Math.sin(t * 0.9 + cy * 3 + cx * 4) * 5 * big;
      var wave = v * 0.9 * Math.sin(cx * Math.PI * 2 + cy * 2.4 + t * 1.6) * big;
      var tilt = (v * 0.018 * Math.cos(cx * Math.PI * 2 + t)) * big;
      e.style.translate = "0 " + (idle + wave).toFixed(2) + "px";
      e.style.rotate = tilt.toFixed(3) + "deg";
    }
    requestAnimationFrame(tick);
  }
  function start() { collect(); setTimeout(collect, 2500); requestAnimationFrame(tick); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* ===== bubbles: tiny water bubbles follow the cursor / finger and rise when you scroll ===== */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:45";
  document.body.appendChild(c);
  var x = c.getContext("2d"), P = [], R = [], dpr = Math.min(2, devicePixelRatio || 1), W, H, lx = -1, ly = -1, last = null;
  function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener("resize", size);
  function add(px, py, r, vy) { if (P.length > 140) P.shift(); P.push({ x: px, y: py, r: r, vy: vy, vx: (Math.random() - 0.5) * 0.3, ph: Math.random() * 6.28, life: 1, d: 0.006 + Math.random() * 0.006 }); }
  function move(px, py) {
    if (lx < 0) { lx = px; ly = py; return; }
    var dist = Math.hypot(px - lx, py - ly);
    if (dist > 14) { var n = Math.min(3, Math.floor(dist / 14)); for (var i = 0; i < n; i++) add(px + (Math.random() - 0.5) * 10, py + (Math.random() - 0.5) * 10, 2 + Math.random() * 5, -0.4 - Math.random() * 0.8); lx = px; ly = py; }
  }
  addEventListener("pointermove", function (e) { move(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", function (e) { R.push({ x: e.clientX, y: e.clientY, r: 4, a: 0.5 }); for (var i = 0; i < 6; i++) add(e.clientX, e.clientY, 2 + Math.random() * 6, -0.6 - Math.random() * 1.2); }, { passive: true });
  function bubble(b) {
    var a = b.life;
    var g = x.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.1, b.x, b.y, b.r);
    g.addColorStop(0, "rgba(255,255,255," + (0.0 * a) + ")"); g.addColorStop(0.7, "rgba(255,255,255," + (0.08 * a) + ")"); g.addColorStop(1, "rgba(255,255,255," + (0.55 * a) + ")");
    x.fillStyle = g; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.283); x.fill();
    x.strokeStyle = "rgba(255,255,255," + (0.6 * a) + ")"; x.lineWidth = 0.8; x.stroke();
    x.strokeStyle = "rgba(20,40,30," + (0.16 * a) + ")"; x.beginPath(); x.arc(b.x, b.y, b.r + 0.8, 0.3, 2.8); x.stroke();
    x.fillStyle = "rgba(255,255,255," + (0.9 * a) + ")"; x.beginPath(); x.arc(b.x - b.r * 0.38, b.y - b.r * 0.4, Math.max(0.6, b.r * 0.18), 0, 6.283); x.fill();
  }
  function tick() {
    var y = window.__lenis ? window.__lenis.scroll : scrollY; if (last === null) last = y;
    var d = Math.abs(y - last); last = y;
    if (d > 2) { var n = Math.min(4, Math.floor(d / 12) + (Math.random() < d / 40 ? 1 : 0)); for (var i = 0; i < n; i++) add(Math.random() * W, H + 10, 2 + Math.random() * 7, -1 - Math.random() * 2.2); }
    x.clearRect(0, 0, W, H);
    for (var i = P.length - 1; i >= 0; i--) {
      var b = P[i]; b.ph += 0.06; b.x += b.vx + Math.sin(b.ph) * 0.35; b.y += b.vy; b.vy *= 0.995; b.life -= b.d;
      if (b.life <= 0 || b.y < -20) { P.splice(i, 1); continue; }
      bubble(b);
    }
    for (var j = R.length - 1; j >= 0; j--) {
      var q = R[j]; q.r += 2.2; q.a *= 0.94; if (q.a < 0.02) { R.splice(j, 1); continue; }
      x.strokeStyle = "rgba(255,255,255," + q.a + ")"; x.lineWidth = 1.2; x.beginPath(); x.ellipse(q.x, q.y, q.r, q.r * 0.55, 0, 0, 6.283); x.stroke();
      x.strokeStyle = "rgba(255,255,255," + q.a * 0.5 + ")"; x.beginPath(); x.ellipse(q.x, q.y, q.r * 0.6, q.r * 0.33, 0, 0, 6.283); x.stroke();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
