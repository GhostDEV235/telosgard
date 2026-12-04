// Telosgard landing page (docs/landingPRD.md). Our own code only: no third-party scripts (ADR 0009).
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var lang = document.body.getAttribute("data-lang");
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  };

  // An app link typed or pasted while this page is open (/#lesson-5) still goes to the app; the head
  // script handles links that load the page.
  var sections = ["top", "main", "how", "curriculum", "philosophy", "about", "faq", "invite"];
  addEventListener("hashchange", function () {
    var h = location.hash.slice(1);
    if (h && sections.indexOf(h) < 0) location.replace("/app/#" + h);
  });

  // Language: the page's language is remembered and handed to the app (it reads the same key).
  store.set("gs-lang", lang);
  document.querySelectorAll("[data-lang-to]").forEach(function (a) {
    a.addEventListener("click", function () { store.set("gs-lang", a.getAttribute("data-lang-to")); store.set("gs-landing-lang-chosen", "1"); });
  });
  // First visit to / from a French browser: offer the French page once, never forced.
  var offer = document.querySelector(".offer");
  var browserFr = (navigator.languages || [navigator.language || ""]).some(function (l) { return /^fr\b/i.test(l); });
  var wantsOffer = lang === "en" ? browserFr : false;
  if (offer && wantsOffer && !store.get("gs-landing-lang-chosen")) {
    offer.hidden = false;
    offer.querySelector("[data-dismiss]").addEventListener("click", function () { offer.hidden = true; store.set("gs-landing-lang-chosen", "1"); });
  }

  // ?ref= tags which post, video or site brought a Visitor (PRD §5); kept for the session.
  var ref = new URLSearchParams(location.search).get("ref");
  if (ref && /^[\w.-]{1,40}$/.test(ref)) session.set("gs-ref", ref);

  // A Partner's link (?ref=<code>): if the code is an active Community, show the Partner's banner.
  // Unknown or paused codes answer 404 and the page stays as it is. Their text goes in as text.
  var partner = document.querySelector(".partner");
  var partnerRef = session.get("gs-ref");
  if (partner && partnerRef) {
    fetch("/api/communities/" + encodeURIComponent(partnerRef), { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c || !c.partnerName) return;
        var bio = lang === "fr" && c.bioFr ? c.bioFr : c.bioEn;
        var joining = partner.getAttribute("data-joining").split("{name}").join(c.partnerName);
        partner.querySelector(".partner-name").textContent = c.partnerName;
        var bioEl = partner.querySelector(".partner-bio");
        bioEl.textContent = bio || "";
        bioEl.hidden = !bio;
        document.querySelectorAll(".partner-join").forEach(function (el) { el.textContent = joining; el.hidden = false; });
        var img = partner.querySelector(".partner-photo");
        if (c.photo && /^\/api\/communities\//.test(c.photo)) { img.src = c.photo; img.hidden = false; }
        partner.hidden = false;
      })
      .catch(function () {});
  }

  // Signed-in Learners see "Resume lesson" (LP-10).
  fetch("/api/me", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (me) {
    if (!me || !me.signedIn) return;
    document.querySelectorAll("[data-cta]").forEach(function (a) { a.textContent = a.getAttribute("data-resume"); a.setAttribute("href", "/app/"); });
    document.querySelectorAll("[data-signin]").forEach(function (a) { a.hidden = true; });
  }).catch(function () {});

  // Mobile menu sheet: opens and closes by keyboard, traps focus while open (LP-06).
  var sheet = document.getElementById("sheet");
  var menuBtn = document.querySelector(".menu-btn");
  function focusables() { return sheet.querySelectorAll("a[href], button:not([disabled])"); }
  function openSheet() {
    sheet.hidden = false; menuBtn.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden";
    focusables()[0].focus();
  }
  function closeSheet() {
    sheet.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; menuBtn.focus();
  }
  if (sheet && menuBtn) {
    menuBtn.addEventListener("click", openSheet);
    sheet.querySelector(".close").addEventListener("click", closeSheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet || e.target.closest("nav a, .pill")) { if (e.target === sheet) closeSheet(); else { sheet.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; } } });
    document.addEventListener("keydown", function (e) {
      if (sheet.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); closeSheet(); return; }
      if (e.key !== "Tab") return;
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  // Hero exercise (LP-01).
  var quiz = document.querySelector(".quiz");
  if (quiz) {
    var answer = Number(quiz.getAttribute("data-answer"));
    var why = JSON.parse(quiz.getAttribute("data-why"));
    var fb = quiz.querySelector(".feedback");
    var opts = quiz.querySelectorAll(".opt");
    opts.forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-i"));
        opts.forEach(function (o) { o.setAttribute("aria-pressed", "false"); o.classList.remove("right", "wrong"); o.disabled = true; });
        b.setAttribute("aria-pressed", "true");
        b.classList.add(i === answer ? "right" : "wrong");
        fb.querySelector(".verdict").textContent = quiz.getAttribute(i === answer ? "data-right" : "data-wrong");
        fb.querySelector(".why").textContent = why[i];
        fb.hidden = false;
      });
    });
    fb.querySelector(".retry").addEventListener("click", function () {
      opts.forEach(function (o) { o.disabled = false; o.setAttribute("aria-pressed", "false"); o.classList.remove("right", "wrong"); });
      fb.hidden = true; opts[0].focus();
    });
  }

  // Lot-size toggle (LP-02): 0.01 lot = 1 oz, so each $1 move is $1 per 0.01 lot.
  var lots = document.querySelector(".lots");
  if (lots) {
    var nf = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-US");
    var money = function (n) { return lang === "fr" ? nf.format(n) + " $" : "$" + nf.format(n); };
    var radios = lots.querySelectorAll("[role=radio]");
    var pick = function (btn) {
      radios.forEach(function (r) { r.setAttribute("aria-checked", String(r === btn)); r.tabIndex = r === btn ? 0 : -1; });
      var oz = Number(btn.getAttribute("data-oz"));
      lots.querySelector('[data-out="oz"]').textContent = nf.format(oz) + " oz";
      lots.querySelector('[data-out="move"]').textContent = money(oz);
      lots.querySelector('[data-out="stop"]').textContent = money(oz * 8);
    };
    radios.forEach(function (r, i) {
      r.tabIndex = i === 0 ? 0 : -1;
      r.addEventListener("click", function () { pick(r); });
      r.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = radios[(i + d + radios.length) % radios.length]; pick(n); n.focus();
      });
    });
  }

  // Reveal on scroll; under reduced motion everything is simply shown (CSS).
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // Invite Request form (LP-03); present only once invites are open. The server enforces the spam
  // rules (LP-04); the time stamp lets it reject forms sent faster than a person could.
  var loadedAt = Date.now();
  var form = document.querySelector(".invite-form");
  if (form) {
    var status = form.querySelector("[role=status]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = form.getAttribute("data-invalid"); form.email.focus(); return; }
      var btn = form.querySelector("button[type=submit]");
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = form.getAttribute("data-sending"); status.textContent = "";
      fetch("/api/invite-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email,
          level: (form.querySelector("input[name=level]:checked") || {}).value || "new",
          news: form.news.checked,
          lang: lang,
          ref: session.get("gs-ref") || null,
          website: form.website.value,
          elapsedMs: Date.now() - loadedAt,
        }),
      }).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        form.hidden = true;
        var done = form.parentNode.querySelector(".done");
        done.hidden = false; done.setAttribute("tabindex", "-1"); done.focus();
      }).catch(function () {
        status.textContent = form.getAttribute("data-error");
        btn.disabled = false; btn.textContent = label;
      });
    });
  }
})();
