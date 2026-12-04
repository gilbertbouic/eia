/* Mkweli sites menu · v1 (4 Dec 2026)
   One small drop-down that lists the Mkweli sites so visitors can move between them.
   Self-contained: no external requests, no cookies, no storage, no tracking.
   The same file is copied into every Mkweli site repo. To add or rename a site,
   edit SITES below in ONE place and copy the file everywhere (see sync.sh notes in the PR).

   Usage (static pages), right after <body> (after any skip link):
     <script src="/mkweli-menu.js?v=1" data-current="tenders"></script>
   Usage (React / Next pages): render <div data-mkweli-menu data-current="pfw"></div>
     and load the script afterInteractive.
   Optional attributes: data-current (site id), data-theme (light | dark | auto), data-align (left | right),
     data-short (show just "Mkweli" on the button; for tight headers),
     data-chrome ("none" = toggle only, for pages that already draw their own top strip),
     data-mode ("bar" default | "float" small fixed corner button, appended to <html> so React-hydrated pages are not disturbed), data-max (bar content width, px).
   Labels follow <body data-lang>, <html data-lang> or <html lang> (en / fr) and update live. */
(function () {
  "use strict";
  if (window.__mkweliMenu) return;
  window.__mkweliMenu = true;
  try { if (window.top !== window.self) return; } catch { return; }

  var SITES = [
    { id: "hub", en: "Mkweli home", fr: "Accueil Mkweli", href: "https://mkweli.tech/", fr_href: "https://mkweli.tech/accueil.html" },
    { sep: true },
    { id: "tenders", en: "Tenders", fr: "Marchés publics", href: "https://tenders.mkweli.tech/" },
    { id: "pfw", en: "Public Funds Watch", fr: "Fonds publics", href: "https://pfw.mkweli.tech/" },
    { id: "land", en: "Land", fr: "Foncier", href: "https://land.mkweli.tech/" },
    { id: "eia", en: "Environmental impact (EIA)", fr: "Impact environnemental (EIE)", href: "https://eia.mkweli.tech/" },
    { id: "assets", en: "Assets", fr: "Patrimoine", href: "https://assets.mkweli.tech/" },
    { id: "audit", en: "Audit Tracker", fr: "Suivi des audits", href: "https://audit.mkweli.tech/" },
    { id: "meridian", en: "Meridian", fr: "Meridian", href: "https://meridian.mkweli.tech/" },
    { id: "water", en: "Water", fr: "Eau", href: "https://water.mkweli.tech/" },
    { sep: true },
    { id: "integrity", en: "Integrity", fr: "Intégrité", href: "https://integrity.mkweli.tech/" },
    { id: "payroll", en: "Payroll", fr: "Paie", href: "https://payroll.mkweli.tech/", fr_href: "https://payroll.mkweli.tech/fr/" },
    { id: "compliance-ai", en: "Compliance AI", fr: "IA de conformité", href: "https://mkweli.tech/compliance-ai/" },
    { id: "lorlamer", en: "Lor Lamer", fr: "Lor Lamer", href: "https://mkweli.tech/lorlamer/" },
    { sep: true },
    { id: "aml", en: "AML app", fr: "Application AML", href: "https://aml.mkweli.tech/", fr_href: "https://aml.mkweli.tech/fr.html" },
    { id: "lakazagri", en: "LakazAgri", fr: "LakazAgri", href: "https://lakazagri.mkweli.tech/", fr_href: "https://lakazagri.mkweli.tech/fr.html" }
  ];

  var T = {
    en: { label: "Mkweli sites", nav: "Mkweli sites" },
    fr: { label: "Sites Mkweli", nav: "Sites Mkweli" }
  };

  var script = document.currentScript;
  var instances = [];

  var CSS =
    ".mk-bar{position:relative;z-index:2147483000;box-sizing:border-box;width:100%;min-height:30px;display:block;margin:0;padding:0;" +
    "font:500 13px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;letter-spacing:0;text-transform:none;text-align:left;" +
    "background:#f4f2ed;color:#2b2b2b;border-bottom:1px solid rgba(0,0,0,.09);-webkit-text-size-adjust:100%}" +
    ".mk-bar--dark{background:#0d1217;color:#d7dde3;border-bottom-color:rgba(255,255,255,.12)}" +
    ".mk-bar--none,.mk-bar--none.mk-bar--dark{background:transparent;border:0;color:inherit;min-height:0;width:auto;display:inline-block}" +
    ".mk-bar--none .mk-btn{min-height:24px}" +
    ".mk-bar *,.mk-bar *::before,.mk-bar *::after{box-sizing:border-box}" +
    ".mk-in{max-width:var(--mk-max,1120px);margin:0 auto;padding:0 16px;display:flex;align-items:center;min-height:30px}" +
    ".mk-bar--none .mk-in{max-width:none;margin:0;padding:0;min-height:0}" +
    ".mk-wrap{position:relative;display:inline-block}" +
    ".mk-btn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 4px;margin:0 -4px;cursor:pointer;" +
    "font:inherit;color:inherit;opacity:.88;-webkit-tap-highlight-color:transparent}" +
    ".mk-btn:hover{opacity:1;text-decoration:underline;text-underline-offset:3px}" +
    ".mk-btn:focus-visible,.mk-list a:focus-visible{outline:2px solid currentColor;outline-offset:2px;border-radius:3px}" +
    ".mk-caret{width:9px;height:9px;flex:0 0 auto;transition:transform .12s ease}" +
    ".mk-btn[aria-expanded=true] .mk-caret{transform:rotate(180deg)}" +
    ".mk-panel{position:absolute;z-index:2;top:calc(100% + 2px);left:-8px;box-sizing:border-box;min-width:236px;max-width:calc(100vw - 24px);max-height:calc(100vh - 56px);max-height:calc(100dvh - 56px);overflow:auto;" +
    "background:#fff;color:#1c1c1c;border:1px solid rgba(0,0,0,.14);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;overscroll-behavior:contain}" +
    ".mk-panel[hidden]{display:none}" +
    ".mk-bar--dark .mk-panel,.mk-float--dark .mk-panel{background:#151b21;color:#e6ebf0;border-color:rgba(255,255,255,.16);box-shadow:0 10px 30px rgba(0,0,0,.5)}" +
    ".mk-list{list-style:none;margin:0;padding:0}" +
    ".mk-list li{margin:0;padding:0;list-style:none}" +
    ".mk-list li.mk-sep{height:1px;margin:5px 6px;background:currentColor;opacity:.13}" +
    ".mk-list a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px;padding:6px 10px;border-radius:6px;color:inherit;text-decoration:none;font:inherit;font-size:14px}" +
    ".mk-list a:hover{background:rgba(127,127,127,.16)}" +
    ".mk-list a[aria-current=page]{font-weight:700;background:rgba(127,127,127,.12)}" +
    ".mk-list a[aria-current=page]::after{content:'';width:7px;height:7px;border-radius:50%;background:currentColor;flex:0 0 auto}" +
    ".mk-float{position:fixed;z-index:2147483000;top:8px;left:8px;font:500 12.5px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}" +
    ".mk-float .mk-btn{min-height:28px;margin:0;padding:0 10px;border-radius:14px;background:rgba(244,242,237,.92);color:#2b2b2b;border:1px solid rgba(0,0,0,.14);opacity:.9}" +
    ".mk-float--dark .mk-btn{background:rgba(13,18,23,.88);color:#d7dde3;border-color:rgba(255,255,255,.2)}" +
    ".mk-float .mk-panel{left:0}" +
    ".mk-right .mk-panel{left:auto;right:-8px}" +
    "@media (max-width:520px){.mk-bar{font-size:13px}.mk-in{padding:0 12px}.mk-panel{left:-4px;min-width:min(260px,calc(100vw - 24px))}}" +
    "@media (pointer:coarse){.mk-list a{min-height:40px}}" +
    "@media (prefers-reduced-motion:reduce){.mk-caret{transition:none}}" +
    "@media print{.mk-bar,.mk-float{display:none!important}}";

  function lang() {
    var b = document.body, h = document.documentElement;
    var l = (b && b.getAttribute("data-lang")) || h.getAttribute("data-lang") || h.getAttribute("lang") || "en";
    return l.slice(0, 2).toLowerCase() === "fr" ? "fr" : "en";
  }

  function isDark(theme) {
    if (theme === "dark") return true;
    if (theme === "light") return false;
    try {
      var n = document.body, bg = "";
      while (n && n !== document.documentElement.parentNode) {
        var c = getComputedStyle(n).backgroundColor;
        if (c && c !== "transparent" && c !== "rgba(0, 0, 0, 0)") { bg = c; break; }
        n = n.parentElement;
      }
      var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return false;
      return (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) < 110;
    } catch { return false; }
  }

  function svgCaret() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "mk-caret"); s.setAttribute("viewBox", "0 0 10 10");
    s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", "M1.5 3.5 5 7l3.5-3.5"); p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor"); p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
    s.appendChild(p); return s;
  }

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function addStyle() {
    if (document.querySelector("style[data-mkweli-menu-css]")) return;
    var st = document.createElement("style");
    st.setAttribute("data-mkweli-menu-css", "");
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  // cfg: { current, mode, chrome, theme, max, align, short }
  function build(cfg) {
    addStyle();
    var uid = "mk-menu-" + Math.floor(Math.random() * 1e9);
    var float = cfg.mode === "float";
    var root = el("div", (float ? "mk-float" : "mk-bar" + (cfg.chrome === "none" ? " mk-bar--none" : "")) + (cfg.align === "right" ? " mk-right" : ""));
    var inner = float ? root : el("div", "mk-in");
    if (!float) inner.style.setProperty("--mk-max", cfg.max + "px");
    var wrap = el("div", "mk-wrap");
    var btn = el("button", "mk-btn", { type: "button", "aria-expanded": "false", "aria-controls": uid });
    var lab = el("span", "mk-label");
    btn.appendChild(lab); btn.appendChild(svgCaret());
    var panel = el("nav", "mk-panel", { id: uid });
    panel.hidden = true;
    var ul = el("ul", "mk-list");
    var anchors = [];
    SITES.forEach(function (s) {
      var li = el("li", s.sep ? "mk-sep" : "");
      if (s.sep) { li.setAttribute("aria-hidden", "true"); ul.appendChild(li); return; }
      var a = el("a", "", { href: s.href, "data-site": s.id });
      if (s.id === cfg.current) a.setAttribute("aria-current", "page");
      a.appendChild(el("span", "mk-name"));
      li.appendChild(a); ul.appendChild(li); anchors.push({ a: a, s: s });
    });
    panel.appendChild(ul);
    wrap.appendChild(btn); wrap.appendChild(panel);
    if (!float) { inner.appendChild(wrap); root.appendChild(inner); } else { root.appendChild(wrap); }

    function paint() {
      var L = lang(), t = T[L];
      lab.textContent = cfg.short ? "Mkweli" : t.label;
      if (cfg.short) btn.setAttribute("aria-label", t.label);
      panel.setAttribute("aria-label", t.nav);
      anchors.forEach(function (o) {
        o.a.firstChild.textContent = o.s[L];
        o.a.setAttribute("href", (L === "fr" && o.s.fr_href) ? o.s.fr_href : o.s.href);
        o.a.setAttribute("lang", L);
      });
    }
    function open(focusFirst) {
      panel.hidden = false; btn.setAttribute("aria-expanded", "true");
      if (focusFirst && anchors[0]) (panel.querySelector("a[aria-current]") || anchors[0].a).focus();
    }
    function close(returnFocus) {
      if (panel.hidden) return;
      panel.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (returnFocus) btn.focus();
    }
    btn.addEventListener("click", function (e) {
      if (panel.hidden) open(e.detail === 0); else close(false);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); open(true); }
      else if (e.key === "Escape") close(true);
    });
    panel.addEventListener("keydown", function (e) {
      var links = anchors.map(function (o) { return o.a; });
      var i = links.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); links[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); links[links.length - 1].focus(); }
    });
    wrap.addEventListener("focusout", function (e) {
      var to = e.relatedTarget;
      if (to && !wrap.contains(to)) close(false);
    });
    function onDoc(e) {
      if (!root.isConnected) { document.removeEventListener("click", onDoc); return; }
      if (!wrap.contains(e.target)) close(false);
    }
    document.addEventListener("click", onDoc);
    window.addEventListener("pagehide", function () { close(false); });

    paint();
    root.classList.toggle(float ? "mk-float--dark" : "mk-bar--dark", isDark(cfg.theme));
    instances.push({ root: root, paint: paint });
    return root;
  }

  function repaintAll() {
    instances = instances.filter(function (i) { return i.root.isConnected; });
    instances.forEach(function (i) { i.paint(); });
  }

  function cfgFrom(node) {
    function g(name, dflt) {
      var v = (node && node.getAttribute("data-" + name)) || (script && script.getAttribute("data-" + name));
      return v == null || v === "" ? dflt : v;
    }
    return {
      current: g("current", ""), mode: g("mode", "bar"), chrome: g("chrome", "bar"), theme: g("theme", "auto"),
      max: parseInt(g("max", "1120"), 10) || 1120, align: g("align", "left"), short: g("short", "") !== ""
    };
  }

  // Fill every empty <... data-mkweli-menu> slot. Pages built with React can re-create a slot when the
  // visitor switches language or route, so a light observer fills any new empty slot.
  function fillSlots() {
    var slots = document.querySelectorAll("[data-mkweli-menu]");
    for (var i = 0; i < slots.length; i++) {
      if (!slots[i].firstChild) slots[i].appendChild(build(cfgFrom(slots[i])));
    }
  }

  function mount() {
    if (!document.body) return;
    if (document.querySelector("[data-mkweli-menu]")) {
      fillSlots();
      if (window.MutationObserver) {
        var pending = false;
        new MutationObserver(function () {
          if (pending) return; pending = true;
          (window.requestAnimationFrame || setTimeout)(function () { pending = false; fillSlots(); });
        }).observe(document.body, { childList: true, subtree: true });
      }
    } else {
      var cfg = cfgFrom(null);
      var root = build(cfg);
      if (cfg.mode === "float") document.documentElement.appendChild(root);
      else if (script && script.parentNode && script.parentNode !== document.head && script.parentNode !== document.documentElement) script.parentNode.insertBefore(root, script);
      else document.body.insertBefore(root, document.body.firstChild);
    }
    if (window.MutationObserver) {
      var mo = new MutationObserver(repaintAll);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-lang"] });
      mo.observe(document.body, { attributes: true, attributeFilter: ["data-lang"] });
    }
  }

  // Float mode is used on React-hydrated pages: wait until the page has finished loading and hydrating
  // before adding the button, so hydration never sees an unexpected node.
  function start() {
    if (cfgFrom(null).mode === "float" && !document.querySelector("[data-mkweli-menu]")) {
      var go = function () { setTimeout(mount, 700); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    } else if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount);
  }
  start();
})();
