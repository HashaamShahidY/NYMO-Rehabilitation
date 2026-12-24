/* NYMO Rehabilitation: interactive product screens (made-up cases only).
   Called by <NymoBehaviour/> after initCore, once per page view. Every listener and timer is
   tied to `signal`, so nothing runs on after the visitor leaves the page.
   Each block is driven by a data-attribute and works without the others. */
export function initSite(signal) {
  "use strict";
  var d = document, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var track = function (e, x) { window.nymoTrack && window.nymoTrack(e, x || {}); };
  var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn, { signal: signal }); };
  function flash(el) { if (reduce || !el) return; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  function nowTime() { var t = new Date(); return ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2); }
  function press(group, btn) { group.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); }); }
  // a pressed button that disables, hides or replaces itself would drop keyboard focus to the
  // top of the page: move focus to what the button produced instead
  function land(el) {
    if (!el) return;
    if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function status(el, text) { $("span", el).textContent = text; el.hidden = false; flash(el); land(el); }

  // roving tabs: arrows/Home/End move between tabs, select follows focus
  function tabs(list, select) {
    list.forEach(function (t, i) {
      on(t, "click", function () { select(i); });
      on(t, "keydown", function (e) {
        var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); n = (n + list.length) % list.length; select(n); list[n].focus();
      });
    });
  }

  /* ---------- generic tabbed screens (the hero's case list is one too) ---------- */
  $$("[data-tabs]").forEach(function (s) {
    var list = $$("[data-tab]", s), panels = $$("[data-tabpanel]", s);
    tabs(list, function (i) {
      list.forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      flash(panels[i]);
    });
  });

  /* ---------- one-step actions: chase, request, prepare an invoice ---------- */
  $$("[data-ping]").forEach(function (b) {
    on(b, "click", function () {
      var st = d.getElementById(b.dataset.pingTarget);
      b.disabled = true; $("span", b).textContent = b.dataset.pingDone || "Done";
      if (st) status(st, b.dataset.ping + " at " + nowTime() + ".");
      track("demo_action", { action: b.dataset.pingDone || "" });
    });
  });

  /* ---------- the client, and everyone around them ---------- */
  $$("[data-circle]").forEach(function (m) {
    var btns = $$("[data-cp]", m), cap = $("[data-circle-cap]", m);
    btns.forEach(function (b) { on(b, "click", function () { press(btns, b); cap.textContent = b.dataset.cap; flash(cap); }); });
  });

  /* ---------- Immediate Needs Assessment: 21-day plan from the referral date ---------- */
  var MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), DAY = "Sun Mon Tue Wed Thu Fri Sat".split(" ");
  $$("[data-ina]").forEach(function (s) {
    var inp = $("[data-ina-date]", s), due = $("[data-ina-due]", s);
    function plus(n) { var t = new Date(inp.value + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t; }
    function f(t, y) { return DAY[t.getUTCDay()] + " " + t.getUTCDate() + " " + MON[t.getUTCMonth()] + (y ? " " + t.getUTCFullYear() : ""); }
    on(inp, "change", function () {
      if (!inp.value || inp.validity && !inp.validity.valid) return; // half-typed or out-of-range dates keep the last plan
      due.textContent = f(plus(21), true); flash(due);
      $$("[data-ina-day]", s).forEach(function (el) { el.textContent = f(plus(+el.dataset.inaDay)); });
      track("demo_ina_date", {});
    });
  });

  /* ---------- recommendations: record a funding decision ---------- */
  function pill(cls, text, icon) { return '<span class="sw-status s-' + cls + '">' + icon + esc(text) + "</span>"; }
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L19 7"/></svg>';
  function gbp(n) { return "\u00a3" + n.toLocaleString("en-GB"); }
  $$("[data-funding]").forEach(function (s) {
    var ok = +s.dataset.approved, spent = +s.dataset.spent;
    $$("[data-f-approve]", s).forEach(function (b) {
      on(b, "click", function () {
        var li = b.closest("li"), st = $("[data-f-state]", li);
        ok += +li.dataset.cost;
        st.innerHTML = pill("ok", "Approved", TICK);
        $("[data-f-note]", li).textContent = "Agreed today, " + nowTime();
        $("[data-f-approved]", s).textContent = gbp(ok); $("[data-f-left]", s).textContent = gbp(ok - spent);
        b.remove(); flash(li); land(st); track("demo_funding_approved", {});
      });
    });
  });

  /* ---------- sharing: only what is ticked, only to who is ticked ---------- */
  $$("[data-share]").forEach(function (s) {
    var docs = $$("[data-sh-doc]", s), to = $$("[data-sh-to]", s), go = $("[data-sh-go]", s), log = $("[data-sh-log]", s), count = $("[data-sh-count]", s);
    function picked(l) { return l.filter(function (x) { return x.checked; }); }
    function upd() {
      var n = picked(docs).length, t = picked(to);
      count.textContent = n + " selected"; go.disabled = !n || !t.length;
      $("span", go).textContent = !n ? "Choose a document first" : !t.length ? "Choose who receives it" : t.length === 2 ? "Release to both at the same time" : "Release to the " + t[0].dataset.shTo.toLowerCase();
    }
    docs.concat(to).forEach(function (x) { on(x, "change", upd); });
    on(go, "click", function () {
      var names = picked(docs).map(function (x) { return x.dataset.shDoc; }).join(" and "), t = picked(to);
      var li = d.createElement("li");
      li.innerHTML = "<b>Today " + nowTime() + "</b><span>" + esc(names) + " released to " + (t.length === 2 ? "both parties" : "the " + esc(t[0].dataset.shTo.toLowerCase())) + ". Not opened yet</span>";
      log.insertBefore(li, log.firstChild); while (log.children.length > 3) log.lastChild.remove();
      picked(docs).forEach(function (x) { x.checked = false; }); upd(); flash(li); land(li); track("demo_share", {});
    });
    upd();
  });

  /* ---------- allocate a new referral ---------- */
  $$("[data-alloc]").forEach(function (s) {
    var out = $("[data-alloc-out]", s), state = $("[data-alloc-state]", s), btns = $$("[data-allocate]", s);
    btns.forEach(function (b) {
      on(b, "click", function () {
        var li = b.closest("li"), n = $("[data-load]", li);
        btns.forEach(function (x) { x.disabled = true; });
        n.textContent = +n.textContent + 1; $(".load-bar i", li).style.width = Math.min(100, +n.textContent / +n.dataset.cap * 100) + "%";
        $("span", b).textContent = "Allocated"; $(".sr", b).textContent = " to " + b.dataset.allocate;
        state.textContent = "Allocated"; state.className = "pill pill-ok";
        status(out, "RH-2071 allocated to " + b.dataset.allocate + " at " + nowTime() + ". The report due date, 8 January, is on the case.");
        track("demo_allocate", {});
      });
    });
  });

  /* ---------- time recorded against a case ---------- */
  $$("[data-time]").forEach(function (s) {
    var mins = +s.dataset.mins, list = $("[data-time-list]", s), tot = $("[data-time-total]", s), add = $("[data-time-add]", s), n = 0;
    on(add, "click", function () {
      n++; mins += 15;
      if (n === 1) { var li = d.createElement("li"); li.innerHTML = '<span>Calls added today</span><span class="scr-sub"></span>'; list.appendChild(li); }
      $(".scr-sub", list.lastChild).textContent = n * 15 >= 60 ? "1 h " + ("0" + (n * 15 - 60)).slice(-2) + " min" : n * 15 + " min";
      tot.textContent = Math.floor(mins / 60) + " h " + ("0" + mins % 60).slice(-2) + " min";
      var inv = $("[data-ping-target=in-inv]"); // the invoice bills the time just added
      if (inv) inv.dataset.ping = inv.dataset.ping.replace(/\d+ h \d+ min/, tot.textContent);
      flash(list.lastChild); track("demo_time", {});
      if (n === 4) { add.disabled = true; $("span", add).textContent = "Four calls added"; }
    });
  });

  /* ---------- providers over a long case ---------- */
  $$("[data-lanes]").forEach(function (s) {
    var btns = $$("[data-lane]", s), cap = $("[data-lane-cap]", s);
    btns.forEach(function (b) { on(b, "click", function () { press(btns, b); cap.textContent = b.dataset.cap; flash(cap); }); });
  });

  /* ---------- a team update becomes an action ---------- */
  $$("[data-mdt]").forEach(function (s) {
    var list = $("[data-act-list]", s);
    $$("[data-act]", s).forEach(function (b) {
      on(b, "click", function () {
        var li = d.createElement("li");
        li.innerHTML = "<span>" + esc(b.dataset.act) + '</span><span class="scr-sub">' + esc(b.dataset.owner) + "</span>";
        list.appendChild(li); b.disabled = true; $("span", b).textContent = "Added to actions";
        flash(li); land(li); track("demo_mdt_action", {});
      });
    });
  });

  /* ---------- NYMO Smart AI: sources, correct a word, case manager approves ---------- */
  $$("[data-ai]").forEach(function (a) {
    var draft = $("[data-ai-draft]", a), out = $("[data-ai-out]", a), wait = $("[data-ai-wait]", a), stamp = $("[data-approved]", a), reset = $("[data-ai-reset]", a), appr = $("[data-approve]", a);
    var original = draft.innerHTML;
    function showSrc(n) {
      $$("[data-note]", a).forEach(function (li) { li.classList.toggle("hl", li.dataset.note === n); });
      $$("[data-src]", draft).forEach(function (x) { x.classList.toggle("hl", x.dataset.src === n); });
    }
    function bind() {
      $$("[data-src]", draft).forEach(function (x) {
        on(x, "click", function () { showSrc(x.dataset.src); });
        on(x, "focus", function () { showSrc(x.dataset.src); });
      });
      $$("mark[data-edit]", draft).forEach(function (m) {
        on(m, "click", function (e) {
          e.stopPropagation();
          var sp = d.createElement("span"); sp.className = "accepted"; sp.textContent = m.dataset.edit; m.replaceWith(sp); flash(sp); if (d.activeElement === d.body) land(sp);
        });
      });
    }
    bind();
    on(appr, "click", function () {
      var copy = draft.cloneNode(true);
      $$("sup", copy).forEach(function (n) { n.remove(); });
      $$("mark,.accepted,.src", copy).forEach(function (m) { m.replaceWith(d.createTextNode(m.textContent)); });
      out.innerHTML = copy.innerHTML; out.hidden = false; wait.hidden = true;
      $("[data-approved-time]", a).textContent = "Today, " + nowTime();
      stamp.hidden = false; reset.hidden = false; appr.disabled = true;
      a.classList.add("is-approved"); flash(out); land(out); track("demo_ai_approved", {});
    });
    on(reset, "click", function () {
      draft.innerHTML = original; bind(); showSrc(null);
      out.hidden = true; wait.hidden = false; stamp.hidden = true; reset.hidden = true; appr.disabled = false; a.classList.remove("is-approved"); land(appr);
    });
  });

  /* ---------- pricing quote builder ---------- */
  $$("[data-quote]").forEach(function (q) {
    var out = $("[data-q-summary]", q), link = $("[data-q-link]", q), size = $("[data-q-size]", q), sizeOut = $("[data-q-size-out]", q);
    on(q, "submit", function (e) { e.preventDefault(); }); // builder only, nothing to send
    function upd() {
      var org = ($('input[name="svc"]:checked', q) || {}).value || "";
      $$("[data-svc-card]", q).forEach(function (c) { c.classList.toggle("on", $("input", c).checked); });
      // An independent case manager or small team is up to 5; larger teams are a company
      size.max = $('input[name="svc"]', q).checked ? 5 : 50; // the browser pulls the value down to fit
      var n = +size.value, vol = n === 1 ? "1 case manager" : (n >= 50 ? "50 or more" : n) + " case managers";
      sizeOut.textContent = vol;
      var work = $$('input[name="work"]:checked', q).map(function (m) { return m.value; });
      var mods = $$('input[name="mod"]:checked', q).map(function (m) { return m.value; });
      out.innerHTML = '<div class="q-line"><span>Organisation</span><b>' + esc(org) + '</b></div><div class="q-line"><span>Team size</span><b>' + vol + "</b></div>" +
        '<div class="q-line"><span>Types of injury</span><b>' + (work.length ? esc(work.join(", ")) : "None yet") + '</b></div><div class="q-line"><span>Add-ons</span><b>' + (mods.length ? esc(mods.join(", ")) : "None yet") + "</b></div>";
      link.href = "/book-a-demo/?intent=quote&package=" + encodeURIComponent([org, vol].concat(work, mods).join(", "));
    }
    on(q, "input", upd); on(q, "change", upd); upd();
  });
}
