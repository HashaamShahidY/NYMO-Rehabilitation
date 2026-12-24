/* =====================================================================
   NYMO specialist sites: shared behaviour
   Header + mega menu, mobile drawer, accordions, steppers, scroll reveals,
   interactive network canvas, cookie consent, tracking, demo form.
   No dependencies. Everything degrades to plain links and visible content.
   ===================================================================== */
// Ported to Next.js: runs once per page view from <NymoBehaviour/>. Every listener,
// observer and animation loop is tied to `signal`, so the previous page's work stops
// when the route changes and nothing is bound twice.
import { CONTACT_ERRORS, parsePhone, suggestEmail, validEmail } from "./contact";
import { postForm, runVerify } from "./verify";

export function initCore(signal) {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  var reduce = w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------------- tracking (only after consent) ---------------- */
  var CONSENT_KEY = "nymo-consent";
  function consent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function saveTags() { try { if (w.nymoTags) sessionStorage.setItem("nymo-utm", JSON.stringify(w.nymoTags)); } catch (e) {} }
  w.dataLayer = w.dataLayer || [];
  function track(event, data) {
    if (consent() !== "all") return;
    var o = { event: event, page: location.pathname };
    for (var k in data) o[k] = data[k];
    w.dataLayer.push(o);
  }
  w.nymoTrack = track;

  /* campaign tags: recorded with the form. Saved on the device only once analytics is accepted */
  try {
    var qs = new URLSearchParams(location.search), tags = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"].forEach(function (k) { if (qs.get(k)) tags[k] = qs.get(k); });
    if (Object.keys(tags).length) w.nymoTags = tags; // this page view only, until consent
    if (consent() === "all") saveTags(); else sessionStorage.removeItem("nymo-utm");
  } catch (e) {}

  /* ---------------- header: hide top bar on scroll ---------------- */
  var top = $(".site-top");
  function onScroll() { if (top) top.classList.toggle("scrolled", w.scrollY > 24); }
  w.addEventListener("scroll", onScroll, { passive: true, signal: signal }); onScroll();

  /* ---------------- mega menus: click + keyboard (hover is a bonus) ---------------- */
  var groups = $$(".nav > div[data-menu]");
  function closeAll(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove("open");
      var b = $(".navbtn", g); if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  groups.forEach(function (g) {
    var btn = $(".navbtn", g), hoverT, openedByHover = 0;
    function open(v) {
      if (v) closeAll(g);
      g.classList.toggle("open", v); btn.setAttribute("aria-expanded", v ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      if (Date.now() - openedByHover < 400) return; // hover just opened it
      open(!g.classList.contains("open"));
    }, { signal: signal });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); open(true); var f = $(".mi", g); if (f) f.focus(); }
    }, { signal: signal });
    g.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && g.classList.contains("open")) { open(false); btn.focus(); }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && e.target.classList.contains("mi")) {
        e.preventDefault();
        var items = $$(".mi", g), i = items.indexOf(e.target);
        items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
      }
    }, { signal: signal });
    g.addEventListener("focusout", function (e) { if (!g.contains(e.relatedTarget)) open(false); }, { signal: signal });
    if (w.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      g.addEventListener("mouseenter", function () { clearTimeout(hoverT); if (!g.classList.contains("open")) { openedByHover = Date.now(); open(true); } }, { signal: signal });
      g.addEventListener("mouseleave", function () { hoverT = setTimeout(function () { open(false); }, 180); }, { signal: signal });
    }
  });
  d.addEventListener("click", function (e) { if (!e.target.closest(".nav")) closeAll(); }, { signal: signal });

  /* ---------------- mobile drawer ---------------- */
  var drawer = $("#drawer"), burger = $(".burger");
  function setDrawer(v) {
    if (!drawer) return;
    drawer.classList.toggle("open", v);
    burger.setAttribute("aria-expanded", v ? "true" : "false");
    d.body.style.overflow = v ? "hidden" : "";
    if (v) {
      // QA: a 50ms timer raced the drawer becoming visible, so focus sometimes stayed outside it.
      // Flush styles so the drawer is visible now, then focus; retry once the slide-in ends.
      void drawer.offsetWidth;
      var c = $(".drawer-close", drawer);
      if (c) { c.focus(); if (d.activeElement !== c) setTimeout(function () { if (drawer.classList.contains("open")) c.focus(); }, 260); }
    }
    else burger.focus();
  }
  closeAll();
  d.body.style.overflow = ""; // a drawer left open by the previous page no longer locks scrolling
  if (drawer && drawer.classList.contains("open")) { drawer.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger) burger.addEventListener("click", function () { setDrawer(true); }, { signal: signal });
  // QA: turning a tablet sideways hides the burger; an open drawer would cover and lock the desktop layout
  w.addEventListener("resize", function () {
    if (!drawer || !drawer.classList.contains("open") || burger.offsetParent !== null) return;
    drawer.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); d.body.style.overflow = "";
  }, { signal: signal });
  // Escape closes the drawer wherever focus is
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer && drawer.classList.contains("open")) setDrawer(false); }, { signal: signal });
  if (drawer) {
    $(".drawer-close", drawer).addEventListener("click", function () { setDrawer(false); }, { signal: signal });
    drawer.addEventListener("keydown", function (e) {
      if (e.key === "Tab") { // simple focus trap
        var f = $$("a,button", drawer).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }, { signal: signal });
  }

  /* ---------------- generic disclosure: [data-disclosure] buttons ---------------- */
  $$("[data-disclosure]").forEach(function (b) {
    var p = d.getElementById(b.getAttribute("aria-controls"));
    b.addEventListener("click", function () {
      var v = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", v ? "true" : "false");
      if (p) p.hidden = !v;
      var host = b.closest(".ftr-col"); if (host) host.classList.toggle("open", v);
    }, { signal: signal });
  });

  /* ---------------- FAQ accordions ---------------- */
  $$(".faq-item").forEach(function (it) {
    var b = $("button", it), a = $(".ans", it);
    b.addEventListener("click", function () {
      var v = !it.classList.contains("open");
      it.classList.toggle("open", v); b.setAttribute("aria-expanded", v ? "true" : "false");
      a.setAttribute("aria-hidden", v ? "false" : "true");
      $$("a", a).forEach(function (l) { l.tabIndex = v ? 0 : -1; });
    }, { signal: signal });
  });

  /* ---------------- stepper (Neuro "one connected workflow") ---------------- */
  $$("[data-stepper]").forEach(function (st) {
    var tabs = $$("[role=tab]", st), prog = $(".prog", st), box = $(".step-detail", st);
    var wave = $(".wave-on", st), groups = $$("[data-steps]", st);
    groups.forEach(function (g) { g.addEventListener("click", function () { select(+g.dataset.steps.split(",")[0]); track("workflow_stage", { stage: g.textContent.trim() }); }, { signal: signal }); });
    function select(i, focus) {
      if (wave) wave.style.strokeDashoffset = String(100 - 100 * i / (tabs.length - 1));
      groups.forEach(function (g) { g.setAttribute("aria-pressed", g.dataset.steps.split(",").indexOf(String(i)) > -1 ? "true" : "false"); });
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle("done", j < i);
      });
      var t = tabs[i];
      if (t.id) box.setAttribute("aria-labelledby", t.id);
      $(".n", box).textContent = String(i + 1).padStart(2, "0");
      $("b", box).textContent = t.dataset.title;
      $("p", box).textContent = t.dataset.text;
      var who = $(".who", box); if (who) who.textContent = t.dataset.who;
      if (prog) prog.style.width = "calc((100% - 100% / " + tabs.length + ") * " + (i / (tabs.length - 1)) + ")";
      if (!reduce) { box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash"); }
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); track("workflow_step", { step: t.dataset.title }); }, { signal: signal });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length;
        if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); select((i + 1) % n, true); }
        if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === "Home") { e.preventDefault(); select(0, true); }
        if (k === "End") { e.preventDefault(); select(n - 1, true); }
      }, { signal: signal });
    });
    select(Math.max(0, tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; })));
  });

  /* ---------------- scroll reveal with stagger + failsafe ---------------- */
  root.classList.add("js");
  var rev = $$(".reveal");
  if (reduce || !("IntersectionObserver" in w)) rev.forEach(function (e) { e.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rev.forEach(function (e) { io.observe(e); });
    signal.addEventListener("abort", function () { io.disconnect(); });
    setTimeout(function () { rev.forEach(function (e) { e.classList.add("in"); }); }, 3500);
  }

  // Decorative canvases: full screen resolution made phones draw millions of pixels a frame
  // (QA: 8fps on a mid-range phone). Faint lines look the same at 1x on phones and 1.5x above;
  // the globe keeps 1.5x everywhere so its label text stays sharp.
  function canvasDpr(textOnIt) { return Math.min(w.devicePixelRatio || 1, textOnIt || w.innerWidth >= 760 ? 1.5 : 1); }

  /* ---------------- network canvas (Neuro hero "fire a signal") ----------------
     Nodes drift very slowly; pointer move or tap sends a signal along the links.
     Off under reduced motion, paused off-screen. */
  $$("canvas[data-network]").forEach(function (cv) {
    if (reduce) return;
    // faint lines at partial opacity look the same at 1x, and cost a fraction of the pixels
    var ctx = cv.getContext("2d"), host = cv.parentElement, dpr = 1;
    var W, H, nodes = [], links = [], sigs = [], running = false, last = 0, raf;
    var dens = +cv.dataset.density || 1;
    var css = getComputedStyle(root);
    var cLine = css.getPropertyValue("--on-dark").trim() || "#7FD3CB";
    var cSpark = css.getPropertyValue("--accent").trim() || "#F2B84B";
    function rgba(hex, a) { var h = hex.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); var n = parseInt(h, 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
    var baseLine = rgba(cLine, .07), baseNode = rgba(cLine, .35);
    function build() {
      var r = host.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(110, (W * H) / 14000) * dens);
      nodes = []; for (var i = 0; i < count; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .06, vy: (Math.random() - .5) * .06, r: Math.random() * 1.6 + .8, glow: 0 });
      links = []; var max = Math.min(170, Math.max(110, W / 9));
      for (var a = 0; a < nodes.length; a++) for (var b = a + 1; b < nodes.length; b++) {
        var dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y;
        if (dx * dx + dy * dy < max * max) links.push([a, b]);
      }
    }
    function neighbours(i) { var o = []; links.forEach(function (l) { if (l[0] === i) o.push(l[1]); else if (l[1] === i) o.push(l[0]); }); return o; }
    function fire(x, y) {
      var best = -1, bd = 1e12;
      nodes.forEach(function (n, i) { var dd = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y); if (dd < bd) { bd = dd; best = i; } });
      if (best < 0) return;
      nodes[best].glow = 1;
      neighbours(best).slice(0, 4).forEach(function (j) { sigs.push({ a: best, b: j, t: 0, hops: 3 }); });
      if (sigs.length > 60) sigs.splice(0, sigs.length - 60);
    }
    function frame(ts) {
      // the nodes drift very slowly, so 30 frames a second looks the same and halves the work
      if (ts - last < 30) { if (running) raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(48, ts - last || 16); last = ts;
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(function (n) { n.x += n.vx * dt * .06; n.y += n.vy * dt * .06; if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1; n.glow *= .96; });
      // Unlit links and nodes share one style, so each goes out in a single path (QA: per-item
      // strokes kept slower phones at ~15fps). Only the few lit ones are drawn one by one.
      ctx.lineWidth = 1;
      ctx.strokeStyle = baseLine; ctx.beginPath();
      links.forEach(function (l) {
        var A = nodes[l[0]], B = nodes[l[1]];
        if (A.glow < .02 && B.glow < .02) { ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); }
      });
      ctx.stroke();
      links.forEach(function (l) {
        var A = nodes[l[0]], B = nodes[l[1]], g = Math.max(A.glow, B.glow);
        if (g < .02) return;
        ctx.strokeStyle = rgba(cLine, .07 + g * .35);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      });
      ctx.fillStyle = baseNode; ctx.beginPath();
      nodes.forEach(function (n) { if (n.glow < .02) { ctx.moveTo(n.x + n.r, n.y); ctx.arc(n.x, n.y, n.r, 0, 6.283); } });
      ctx.fill();
      nodes.forEach(function (n) {
        if (n.glow < .02) return;
        ctx.fillStyle = rgba(cLine, .35 + n.glow * .6);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + n.glow * 2.5, 0, 6.283); ctx.fill();
        if (n.glow > .05) { ctx.fillStyle = rgba(cSpark, n.glow * .25); ctx.beginPath(); ctx.arc(n.x, n.y, 10 * n.glow + 4, 0, 6.283); ctx.fill(); }
      });
      for (var i = sigs.length - 1; i >= 0; i--) {
        var s = sigs[i]; s.t += dt / 520;
        var A = nodes[s.a], B = nodes[s.b], x = A.x + (B.x - A.x) * s.t, y = A.y + (B.y - A.y) * s.t;
        ctx.strokeStyle = rgba(cSpark, .9); ctx.lineWidth = 2;
        var tx = A.x + (B.x - A.x) * Math.max(0, s.t - .25), ty = A.y + (B.y - A.y) * Math.max(0, s.t - .25);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        if (s.t >= 1) {
          B.glow = 1; sigs.splice(i, 1);
          if (s.hops > 1) { var nb = neighbours(s.b).filter(function (j) { return j !== s.a; }); if (nb.length) sigs.push({ a: s.b, b: nb[Math.floor(Math.random() * nb.length)], t: 0, hops: s.hops - 1 }); }
        }
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    build();
    var throttle = 0;
    host.addEventListener("pointermove", function (e) {
      var now = Date.now(); if (now - throttle < 220) return; throttle = now;
      var r = cv.getBoundingClientRect(); fire(e.clientX - r.left, e.clientY - r.top);
    }, { signal: signal });
    host.addEventListener("pointerdown", function (e) { var r = cv.getBoundingClientRect(); fire(e.clientX - r.left, e.clientY - r.top); }, { signal: signal });
    var rt; w.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 200); }, { signal: signal });
    var nio = new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }); nio.observe(host);
    signal.addEventListener("abort", function () { nio.disconnect(); stop(); });
    d.addEventListener("visibilitychange", function () { d.hidden || signal.aborted ? stop() : start(); }, { signal: signal });
    cv.nymoFire = fire;
  });

  /* ---------------- 3D globe: the connected record (Neuro's 3D brain, for this site) ----------------
     Points on a sphere joined to their neighbours, rotating slowly, perspective-projected with
     depth shading. Labelled hubs (data-labels) trade signals along great-circle arcs.
     Pointer tilts it; tap fires a signal. Reduced motion: one still frame. */
  $$("canvas[data-globe]").forEach(function (cv) {
    var ctx = cv.getContext("2d"), dpr = canvasDpr(true);
    var calm = cv.hasAttribute("data-calm"); // slower turn, signals only on interaction
    var css = getComputedStyle(root);
    var cA = css.getPropertyValue("--on-dark").trim() || "#7FD3CB", cB = css.getPropertyValue("--accent").trim() || "#F2B84B";
    function rgb(hex) { var h = hex.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    var A = rgb(cA), B = rgb(cB), labelFont = "700 13px " + (css.getPropertyValue("--font") || "sans-serif"); // read once, not every frame
    var col = function (c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; };
    var N = +cv.dataset.points || 240, labels = (cv.dataset.labels || "").split(",").filter(Boolean);
    var pts = [], edges = [], hubs = [], sigs = [];
    var ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) { var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = ga * i; pts.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
    pts.forEach(function (p, i) { // 3 nearest neighbours
      var d = pts.map(function (q, j) { return [j, (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) + (p[2] - q[2]) * (p[2] - q[2])]; }).sort(function (a, b) { return a[1] - b[1]; });
      for (var k = 1; k <= 3; k++) if (i < d[k][0]) edges.push([i, d[k][0]]);
    });
    var hubDirs = [[0, .55, .83], [.85, .1, .5], [0, -.6, .8], [-.85, .05, .52], [.4, .85, -.3], [-.5, -.7, -.5]];
    labels.forEach(function (l, i) { var v = hubDirs[i % hubDirs.length], m = Math.hypot(v[0], v[1], v[2]); hubs.push({ p: [v[0] / m, v[1] / m, v[2] / m], label: l, glow: 0 }); });
    var W, H, R, cx, cy, rotY = .4, rotX = -.18, tX = 0, tY = 0, curX = 0, curY = 0, running = false, raf, last = 0, spawnT = 0;
    function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); R = Math.min(W, H) * (+cv.dataset.scale || .36); cx = W * (+cv.dataset.cx || .5); cy = H * (+cv.dataset.cy || .5); }
    function rot(p) {
      var ay = rotY + curY, ax = rotX + curX;
      var x = p[0] * Math.cos(ay) + p[2] * Math.sin(ay), z = -p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      var y = p[1] * Math.cos(ax) - z * Math.sin(ax); z = p[1] * Math.sin(ax) + z * Math.cos(ax);
      return [x, y, z];
    }
    function proj(v) { var f = 2.6, s = f / (f - v[2]); return [cx + v[0] * R * s, cy - v[1] * R * s, s, v[2]]; }
    function slerp(a, b, t) {
      var d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), om = Math.acos(d), so = Math.sin(om) || 1e-6;
      var k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so, lift = 1 + Math.sin(Math.PI * t) * .18;
      return [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift];
    }
    function send(a, b) { if (hubs.length < 2) return; sigs.push({ a: a, b: b, t: 0 }); }
    cv.nymoSend = function (from, to) {
      var ia = labels.indexOf(from), ib = labels.indexOf(to);
      send(ia < 0 ? 0 : ia, ib < 0 ? 1 : ib);
    };
    function draw(dt) {
      // A hidden canvas (display:none on phones and some pages) measures 0 x 0: drawing it would
      // build a gradient from NaN stops and throw. Nothing to draw, so stop here (QA: reduced motion).
      if (!(W > 0 && H > 0 && R > 0)) return;
      ctx.clearRect(0, 0, W, H);
      // atmosphere
      // The glow must fade to nothing before the canvas edge, or it is cut off in a hard line.
      // Its outer radius shrinks to the room available (never below 1.1R), and the rim follows.
      var r0 = R * .2, gR = Math.max(R * 1.1, Math.min(R * 1.45, cx, W - cx, cy, H - cy));
      var rim = Math.min(R * 1.1, gR * .86), mid = Math.min(R * .975, rim * .89), t = function (r) { return Math.max(0, Math.min(1, (r - r0) / (gR - r0))); };
      var g = ctx.createRadialGradient(cx, cy, r0, cx, cy, gR);
      g.addColorStop(0, col(A, .10)); g.addColorStop(t(mid), col(A, .05)); g.addColorStop(t(rim), col(A, .12)); g.addColorStop(1, col(A, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, gR, 0, 6.283); ctx.fill();
      var P = pts.map(function (p) { return proj(rot(p)); });
      // edges, back to front
      // Depth shading in 8 bands: one path per band instead of one per edge or point (QA perf).
      ctx.lineWidth = 1;
      var BANDS = 8, band = function (z) { return Math.max(0, Math.min(BANDS - 1, Math.floor((z + 1) / 2 * BANDS))); };
      var eb = [], pb = [];
      for (var k = 0; k < BANDS; k++) { eb.push([]); pb.push([]); }
      edges.forEach(function (e) { var a = P[e[0]], b = P[e[1]]; eb[band((a[3] + b[3]) / 2)].push(a, b); });
      P.forEach(function (p) { pb[band(p[3])].push(p); });
      for (k = 0; k < BANDS; k++) {
        var zc = (k + .5) / BANDS * 2 - 1, L = eb[k], Q = pb[k], j;
        if (L.length) { ctx.strokeStyle = col(A, .05 + (zc + 1) * .16); ctx.beginPath(); for (j = 0; j < L.length; j += 2) { ctx.moveTo(L[j][0], L[j][1]); ctx.lineTo(L[j + 1][0], L[j + 1][1]); } ctx.stroke(); }
        if (Q.length) { ctx.fillStyle = col(A, .18 + (zc + 1) * .38); ctx.beginPath(); for (j = 0; j < Q.length; j++) { var p = Q[j], rr = (p[3] > 0 ? 1.7 : 1.1) * p[2]; ctx.moveTo(p[0] + rr, p[1]); ctx.arc(p[0], p[1], rr, 0, 6.283); } ctx.fill(); }
      }
      // signals along arcs
      for (var i = sigs.length - 1; i >= 0; i--) {
        var s = sigs[i]; s.t += dt / 1500;
        var ha = hubs[s.a].p, hb = hubs[s.b].p;
        ctx.lineWidth = 2.2; ctx.lineCap = "round";
        var steps = 18, t0 = Math.max(0, s.t - .35);
        ctx.beginPath();
        for (var k = 0; k <= steps; k++) { var tt = t0 + (Math.min(1, s.t) - t0) * (k / steps), q = proj(rot(slerp(ha, hb, tt))); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        var hp = proj(rot(slerp(ha, hb, Math.min(1, s.t))));
        var lg = ctx.createLinearGradient(hp[0] - 40, hp[1] - 40, hp[0], hp[1]); lg.addColorStop(0, col(B, 0)); lg.addColorStop(1, col(B, .95));
        ctx.strokeStyle = lg; ctx.stroke();
        ctx.fillStyle = col(B, 1); ctx.beginPath(); ctx.arc(hp[0], hp[1], 3.2, 0, 6.283); ctx.fill();
        ctx.fillStyle = col(B, .25); ctx.beginPath(); ctx.arc(hp[0], hp[1], 10, 0, 6.283); ctx.fill();
        if (s.t >= 1) { hubs[s.b].glow = 1; sigs.splice(i, 1); }
      }
      // hubs + labels
      ctx.font = labelFont;
      hubs.forEach(function (h) {
        var v = rot(h.p), p = proj(v), front = v[2] > -.15, al = front ? 1 : .35;
        h.glow *= .97;
        var rr = 5 * p[2];
        ctx.fillStyle = col(A, .18 * al + h.glow * .3); ctx.beginPath(); ctx.arc(p[0], p[1], rr * 3.2 + h.glow * 10, 0, 6.283); ctx.fill();
        ctx.fillStyle = h.glow > .1 ? col(B, 1) : col(A, al); ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 6.283); ctx.fill();
        if (front && cv.dataset.showLabels !== "false") {
          var tw = ctx.measureText(h.label).width, bx = p[0] + 12, by = p[1] - 13;
          if (bx + tw + 22 > W) bx = p[0] - 12 - tw - 18;
          ctx.fillStyle = "rgba(7,20,31,.72)"; ctx.strokeStyle = col(A, .35);
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, tw + 18, 26, 13); else ctx.rect(bx, by, tw + 18, 26); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.fillText(h.label, bx + 9, by + 17);
        }
      });
    }
    function frame(ts) {
      // Calm mode turns so slowly that 30 frames a second looks the same and halves the work
      if (calm && ts - last < 30) { if (running) raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(48, ts - last || 16); last = ts;
      rotY += dt * (calm ? .00005 : .00011); curX += (tX - curX) * .05; curY += (tY - curY) * .05;
      spawnT += dt; if (!calm && spawnT > 2400 && hubs.length > 1) { spawnT = 0; var a = Math.floor(Math.random() * hubs.length), b = (a + 1 + Math.floor(Math.random() * (hubs.length - 1))) % hubs.length; send(a, b); }
      draw(dt);
      if (running) raf = requestAnimationFrame(frame);
    }
    size();
    if (reduce) { draw(0); w.addEventListener("resize", function () { size(); draw(0); }, { signal: signal }); return; }
    var host = cv.closest("section") || cv.parentElement;
    host.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); tY = ((e.clientX - r.left) / r.width - .5) * .7; tX = ((e.clientY - r.top) / r.height - .5) * .4; }, { signal: signal });
    host.addEventListener("pointerleave", function () { tX = tY = 0; }, { signal: signal });
    cv.addEventListener("pointerdown", function () { if (hubs.length > 1) { var a = Math.floor(Math.random() * hubs.length); send(a, (a + 1) % hubs.length); send(a, (a + 2) % hubs.length); } }, { signal: signal });
    var rt; w.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 150); }, { signal: signal });
    var gio = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !signal.aborted) { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } } else { running = false; cancelAnimationFrame(raf); } }); gio.observe(cv);
    signal.addEventListener("abort", function () { gio.disconnect(); running = false; cancelAnimationFrame(raf); });
    if (!calm) setTimeout(function () { send(0, 2 % Math.max(hubs.length, 1)); }, 900);
  });

  /* ---------------- 3D tilt + spotlight (cards, tiles, stages) ---------------- */
  if (!reduce && w.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".card, .tile, .trust a, [data-tilt]").forEach(function (el) {
      var stage = el.hasAttribute("data-tilt"), max = +(el.dataset.tilt || 5);
      var target = stage ? el.querySelector(".tilt") || el : el;
      var bx = stage ? +(el.dataset.rx || 4) : 0, by = stage ? +(el.dataset.ry || -9) : 0;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        if (stage) { // only stages rotate; cards just get the spotlight (subtle, never seasick)
          target.style.setProperty("--ry", (by + (px - .5) * max * 2).toFixed(2) + "deg");
          target.style.setProperty("--rx", (bx - (py - .5) * max * 2).toFixed(2) + "deg");
        }
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%"); el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      }, { signal: signal });
      el.addEventListener("pointerleave", function () { target.style.removeProperty("--rx"); target.style.removeProperty("--ry"); }, { signal: signal });
    });
  }

  /* ---------------- feature ticker: pausable (WCAG 2.2.2), still under reduced motion ---------------- */
  $$("[data-ticker]").forEach(function (tk) {
    var b = $("[data-ticker-toggle]", tk); if (!b) return;
    b.addEventListener("click", function () {
      var p = tk.classList.toggle("paused");
      b.setAttribute("aria-pressed", p ? "true" : "false");
      b.setAttribute("aria-label", p ? "Play the feature list" : "Pause the feature list");
    }, { signal: signal });
  });

  /* ---------------- parallax glow orbs ---------------- */
  var orbs = $$("[data-parallax]");
  if (orbs.length && !reduce) {
    var ticking = false;
    var par = function () {
      orbs.forEach(function (o) { var r = o.parentElement.getBoundingClientRect(); o.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -(+o.dataset.parallax || .15)).toFixed(1) + "px,0)"; });
      ticking = false;
    };
    w.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true, signal: signal }); par();
  }

  /* ---------------- CTA attribution: which page + button led to the form ---------------- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) { track("phone_click", { location: a.dataset.loc || "" }); return; }
    if (href.indexOf("/book-a-demo/") === 0 && !a.hasAttribute("data-no-attr")) {
      var intent = a.dataset.intent || "demo";
      track(intent === "quote" ? "quote_cta_click" : "demo_cta_click", { button: a.textContent.trim() });
      var u = new URL(a.href, location.href);
      u.searchParams.set("intent", intent);
      u.searchParams.set("from", location.pathname);
      u.searchParams.set("btn", a.textContent.trim().slice(0, 60));
      a.href = u.pathname + u.search + u.hash;
    }
  }, { signal: signal });

  /* ---------------- cookie consent ---------------- */
  var ck = $("#cookie"), ckFrom = null;
  function loadAnalytics() {
    // Analytics ID to be confirmed. Load the tag here once supplied.
    w.dataLayer.push({ event: "consent_granted" });
  }
  function setConsent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
    if (ck) {
      // QA: the button just pressed disappears, so hand focus back to where the visitor was
      var had = ck.contains(d.activeElement), to = ckFrom || $("#main");
      ck.classList.remove("show"); ckFrom = null;
      if (had && to) to.focus({ preventScroll: true });
    }
    if (v === "all") { saveTags(); loadAnalytics(); }
    else try { sessionStorage.removeItem("nymo-utm"); } catch (e) {}
  }
  if (ck) {
    var c = consent();
    if (c !== "all" && c !== "essential") ck.classList.add("show"); else if (c === "all") loadAnalytics();
    $("[data-consent=all]", ck).addEventListener("click", function () { setConsent("all"); }, { signal: signal });
    $("[data-consent=essential]", ck).addEventListener("click", function () { setConsent("essential"); }, { signal: signal });
    $$("[data-cookie-settings]").forEach(function (b) { b.addEventListener("click", function () { ckFrom = b; ck.classList.add("show"); $("[data-consent=essential]", ck).focus(); }, { signal: signal }); });
  }

  /* ---------------- demo / quote form ---------------- */
  $$("form[data-demo-form]").forEach(function (f) {
    var qs = new URLSearchParams(location.search);
    // URL values are untrusted: keep intent to the known three, paths to site paths, and cap lengths
    var intent = ({ demo: 1, quote: 1, speak: 1 })[qs.get("intent")] ? qs.get("intent") : "demo";
    var clean = function (v, max) { return String(v || "").replace(/[<>"`]/g, "").slice(0, max || 120); };
    var path = function (v) { return /^\/[\w\-\/]*$/.test(v || "") ? v : ""; };
    var set = function (n, v) { var el = f.elements[n]; if (el) el.value = v || ""; };
    set("website", location.hostname || "nymorehabilitation.co.uk");
    set("source_page", path(qs.get("from")) || path(d.referrer.replace(location.origin, "").split("?")[0]) || location.pathname);
    set("source_button", clean(qs.get("btn"), 60) || "Direct");
    set("intent", intent);
    try { var t = w.nymoTags || JSON.parse(sessionStorage.getItem("nymo-utm") || "{}"); set("campaign", clean(Object.keys(t).map(function (k) { return k + "=" + t[k]; }).join("&"), 300)); } catch (e) {}
    var pkg = clean(qs.get("package"), 300); if (pkg) set("package", pkg);
    // QA: show the setup chosen on the pricing page, so people can see it came with them
    var setup = $("[data-setup]"); if (setup && pkg) { $("span", setup).textContent = pkg; setup.hidden = false; }
    // The button is off in the HTML: without this script nothing would be sent (see book-a-demo/page.tsx)
    $$("button[type=submit][data-needs-js]").forEach(function (b) { b.disabled = false; });
    $$("[data-intent-text]").forEach(function (el) { var m = JSON.parse(el.dataset.intentText); if (m[intent]) el.textContent = m[intent]; });

    var rules = {
      name: function (v) { return v.trim().length > 1 || "Enter your full name"; },
      business: function (v) { return v.trim().length > 1 || "Enter your business name"; },
      phone: function (v) { var p = parsePhone(v); return p.error ? CONTACT_ERRORS[p.error] : true; },
      email: function (v) { return validEmail(v) || CONTACT_ERRORS.email_format; }
    };
    var refused = {}; // values the server turned down (for example a domain that takes no email)
    function check(name) {
      var el = f.elements[name], r = rules[name](el.value), err = $("#" + el.id + "-err");
      if (r === true && refused[name] && refused[name].value === el.value) r = refused[name].msg;
      var bad = r !== true;
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (err) { err.querySelector("span").textContent = bad ? r : ""; err.classList.toggle("show", bad); }
      return bad ? { id: el.id, msg: r } : null;
    }
    // Skip the blur check when focus is moving to the submit button: the message would push the
    // button down between mousedown and mouseup, the click would be lost, and submit validates anyway.
    var submitBtn = $("button[type=submit]", f);
    Object.keys(rules).forEach(function (n) { var el = f.elements[n]; el.addEventListener("blur", function (e) { if (el.value && e.relatedTarget !== submitBtn) check(n); }, { signal: signal }); el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") check(n); }, { signal: signal }); });
    // "Did you mean alex@gmail.com?": an offer, never a block
    var email = f.elements.email, hint = $("[data-email-hint]", f);
    if (hint) {
      var showHint = function () { var s = suggestEmail(email.value); hint.hidden = !s; hint.querySelector("button").textContent = s; };
      email.addEventListener("change", showHint, { signal: signal });
      email.addEventListener("input", function () { hint.hidden = true; }, { signal: signal });
      hint.querySelector("button").addEventListener("click", function () { email.value = this.textContent; hint.hidden = true; check("email"); email.focus(); }, { signal: signal });
    }
    var sum = $(".err-summary", f);
    function showErrors(errs) {
        sum.querySelector("ul").innerHTML = errs.map(function (x) { return '<li><a href="#' + x.id + '">' + x.msg + "</a></li>"; }).join("");
        sum.classList.add("show"); sum.focus();
        track("form_error", { fields: errs.map(function (x) { return x.id; }).join(",") });
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = Object.keys(rules).map(check).filter(Boolean);
      if (errs.length) return showErrors(errs);
      sum.classList.remove("show");
      var btn = submitBtn, label = btn.querySelector("span"), idle = btn.dataset.label || (btn.dataset.label = label.textContent);
      var busy = function (text) { btn.disabled = true; label.textContent = text; };
      var ready = function (text) { btn.disabled = false; label.textContent = text || idle; };
      var problem = function (msg) { sum.querySelector("ul").innerHTML = "<li></li>"; sum.querySelector("li").textContent = msg; sum.classList.add("show"); sum.focus(); };
      var data = {}; new FormData(f).forEach(function (v, k) { data[k] = v; });
      // The server found something the format check cannot see: mark the field, back on the form
      var refuse = function (errors) {
        ready();
        showErrors(Object.keys(errors).filter(function (n) { return rules[n]; }).map(function (n) {
          refused[n] = { value: f.elements[n].value, msg: CONTACT_ERRORS[errors[n]] || "Check this and try again" };
          return check(n);
        }).filter(Boolean));
      };
      // Everything is checked: send the enquiry. Only a 2xx reply counts as sent.
      var send = function (passes) {
        track(intent === "quote" ? "quote_request" : "demo_request", { button: f.elements.source_button.value });
        return postForm(f.dataset.endpoint, Object.assign({}, data, passes)).then(function (r) {
          if (r.ok) { location.href = "/thank-you/"; return true; }
          return r;
        });
      };
      var fail = function (r) {
        if (r.body.errors) return refuse(r.body.errors);
        ready("Try again");
        problem(r.status === 429 ? "Too many tries from this connection. Please wait a while, or call us." : "Your details were not sent. Check your connection and try again, or call us.");
      };
      busy("Checking…");
      postForm(f.dataset.verify + "begin/", { phone: data.phone, email: data.email }).then(function (r) {
        if (signal.aborted) return;
        if (!r.ok) return fail(r);
        if (!r.body.channels.length && !r.body.emailCode) { // verification is not switched on
          busy("Sending…");
          return send({}).then(function (s) { if (s !== true) fail(s); });
        }
        ready();
        runVerify({ form: f, panel: $("[data-verify-panel]"), base: f.dataset.verify, contact: r.body, signal: signal, track: track, send: send });
      });
    }, { signal: signal });
  });
}
