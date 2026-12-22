/* =====================================================================
   NYMO specialist sites: phone and email code step for the demo form
   Shown after the four fields pass their checks. Asks for a code sent by
   text, WhatsApp or phone call, then one sent by email, and hands back the
   signed passes the enquiry needs. The server decides; this is only the screen.
   ===================================================================== */

/** POST JSON; always resolves to { ok, status, body }, with status 0 when there was no reply */
export function postForm(url, data) {
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { return { ok: r.ok && b.ok !== false, status: r.status, body: b || {} }; }); },
      function () { return { ok: false, status: 0, body: {} }; });
}

var SENT = { sms: "We sent a text to ", whatsapp: "We sent a WhatsApp message to ", call: "We are calling ", email: "We sent an email to " };
var ERR = {
  wrong: "That code is not right. Check it and try again.",
  expired: "That code has run out. Ask for a new one.",
  too_many: "Too many tries. Wait 10 minutes and try again, or call us.",
  bad_number: "We could not send a code to that number. Try another way, or change your number.",
  invalid: "We could not send a code there. Check your details.",
  unavailable: "We cannot send codes right now. Please try another way, or call us."
};
var WAIT = 30; // seconds before another code can be sent

var passes = {}; // "phone|+44…" -> { pass, at }: going back to fix the email does not mean checking the phone twice

export function runVerify(o) {
  var c = o.contact, P = o.panel, run = new AbortController(), on = { signal: run.signal };
  var el = function (n) { return P.querySelector('[data-v="' + n + '"]'); };
  var code = P.elements.code, confirm = P.querySelector("button[type=submit]"), steps = [], at = 0, way = "", timer = 0;
  if (c.channels.length) steps.push({ kind: "phone", to: c.phone, show: o.form.elements.phone.value.trim(), ways: c.channels });
  if (c.emailCode) steps.push({ kind: "email", to: c.email, show: c.email, ways: ["email"] });
  var stop = function () { clearInterval(timer); run.abort(); };
  o.signal.addEventListener("abort", stop, on);

  function msg(text, bad) { el("msg").textContent = text || ""; el("msg").classList.toggle("bad", !!bad); }
  function invalid(yes) { if (yes) code.setAttribute("aria-invalid", "true"); else code.removeAttribute("aria-invalid"); }
  function known(s) { var p = passes[s.kind + "|" + s.to]; return p && Date.now() - p.at < 25 * 60000 ? p.pass : ""; }
  function lock(yes) { P.querySelectorAll("button").forEach(function (b) { b.disabled = yes; }); if (!yes && timer) el("again").disabled = true; }

  function show() {
    while (at < steps.length && known(steps[at])) at++;
    if (at === steps.length) return finish();
    var s = steps[at];
    clearInterval(timer); timer = 0; msg(""); invalid(false); code.value = "";
    el("step").textContent = steps.length > 1 ? "Step " + (at + 1) + " of " + steps.length : "";
    el("title").textContent = s.kind === "phone" ? "Check your phone number" : "Check your email address";
    P.querySelectorAll("[data-way]").forEach(function (b) { b.hidden = s.ways.indexOf(b.dataset.way) < 0; });
    el("other").hidden = s.ways.length < 2;
    choose(s);
    el("title").focus();
    if (s.kind === "email") send("email"); // only one way to send it, so no need to ask
  }
  function choose(s) {
    el("text").textContent = s.kind === "phone" ? "We will send a code to " + s.show + ". How would you like to get it?" : "Sending a code to " + s.show + "…";
    el("ways").hidden = s.kind !== "phone"; el("entry").hidden = true;
  }
  function countdown() {
    var left = WAIT, b = el("again");
    var tick = function () {
      b.disabled = left > 0; b.textContent = left > 0 ? "Send a new code in " + left + "s" : "Send a new code";
      if (left-- <= 0) { clearInterval(timer); timer = 0; }
    };
    clearInterval(timer); timer = setInterval(tick, 1000); tick();
  }
  function send(w) {
    var s = steps[at];
    way = w; lock(true); msg("Sending your code…");
    postForm(o.base + "start/", { channel: w, to: s.to }).then(function (r) {
      if (run.signal.aborted) return;
      lock(false);
      if (!r.ok) {
        msg(ERR[r.body.error] || ERR.unavailable, true);
        // Nothing to choose from on the email step: leave a way to try again
        if (s.kind === "email") { el("text").textContent = "We need to send a code to " + s.show + "."; el("entry").hidden = false; el("again").textContent = "Send the code again"; el("again").disabled = false; }
        return;
      }
      o.track("verify_code_sent", { channel: w });
      el("text").textContent = SENT[w] + s.show + ". Enter the code below. It lasts 10 minutes.";
      el("ways").hidden = true; el("entry").hidden = false; msg(""); invalid(false); code.value = ""; code.focus();
      countdown();
    });
  }
  function finish() {
    lock(true); msg("Sending your details…");
    var given = {}; steps.forEach(function (s) { given[s.kind + "_pass"] = known(s); });
    o.send(given).then(function (r) {
      if (r === true || run.signal.aborted) return;
      lock(false);
      if (r.status === 403) { steps.forEach(function (s) { delete passes[s.kind + "|" + s.to]; }); at = 0; show(); return msg("Your check has run out. Please get a new code.", true); }
      // Codes are done: only the sending failed, so the button now sends again
      el("title").textContent = "Your details were not sent"; el("text").textContent = "Your phone and email are checked. Try sending again, or call us.";
      el("ways").hidden = true; el("entry").hidden = true; msg("");
      retry.hidden = false; retry.focus();
    });
  }
  var retry = P.querySelector("[data-retry]");
  if (!retry) { retry = document.createElement("button"); retry.type = "button"; retry.className = "btn btn-primary"; retry.dataset.retry = ""; retry.textContent = "Send again"; P.insertBefore(retry, el("msg")); }
  retry.hidden = true;
  retry.addEventListener("click", function () { retry.hidden = true; finish(); }, on);

  P.addEventListener("click", function (e) {
    var b = e.target.closest("[data-way]");
    if (b) send(b.dataset.way);
  }, on);
  el("again").addEventListener("click", function () { send(way); }, on);
  el("other").addEventListener("click", function () { msg(""); choose(steps[at]); P.querySelector("[data-way]:not([hidden])").focus(); }, on);
  el("back").addEventListener("click", function () { stop(); P.hidden = true; o.form.hidden = false; o.form.elements.phone.focus(); }, on);
  code.addEventListener("input", function () { invalid(false); if (el("msg").classList.contains("bad")) msg(""); }, on);
  P.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = code.value.replace(/\s/g, ""), s = steps[at];
    if (el("entry").hidden) return;
    if (!/^\d{4,10}$/.test(v)) { invalid(true); msg("Enter the code, numbers only.", true); return code.focus(); }
    lock(true); msg("Checking…");
    postForm(o.base + "check/", { kind: s.kind, to: s.to, code: v }).then(function (r) {
      if (run.signal.aborted) return;
      lock(false);
      if (!r.ok) { invalid(r.body.error === "wrong"); msg(ERR[r.body.error] || ERR.unavailable, true); return code.focus(); }
      passes[s.kind + "|" + s.to] = { pass: r.body.pass, at: Date.now() };
      o.track("verify_ok", { kind: s.kind });
      at++; show();
    });
  }, on);

  o.form.hidden = true; P.hidden = false;
  show();
}
