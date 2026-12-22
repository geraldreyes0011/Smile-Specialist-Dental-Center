(function () {
  "use strict";
  var CLINIC_MOBILE = "+639532491222";
  var CLINIC_EMAIL = "smilespecialistdc@gmail.com";
  var OPEN_H = 10, CLOSE_H = 18; // Monday–Saturday, 10 AM – 6 PM (Manila time)

  document.documentElement.classList.remove("no-js");
  var yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* Header shadow */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("open") && !e.target.closest(".nav") && !e.target.closest(".menu-btn")) setMenu(false);
  });

  /* Active nav link */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle("active", sections[i] === en.target); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* Open / closed badge (Asia/Manila) */
  var status = document.getElementById("status");
  function manilaNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
    var o = { h: 0, m: 0, d: "" };
    parts.forEach(function (p) {
      if (p.type === "hour") o.h = +p.value;
      if (p.type === "minute") o.m = +p.value;
      if (p.type === "weekday") o.d = p.value;
    });
    return o;
  }
  function updateStatus() {
    if (!status) return;
    var n = manilaNow(), t = n.h + n.m / 60;
    var openDay = n.d !== "Sun";
    var open = openDay && t >= OPEN_H && t < CLOSE_H;
    var text;
    if (open) text = "Open now · until 6 PM today";
    else if (openDay && t < OPEN_H) text = "Closed now · opens today at 10 AM";
    else if (n.d === "Sat" || n.d === "Sun") text = "Closed now · opens Monday at 10 AM";
    else text = "Closed now · opens tomorrow at 10 AM";
    status.classList.toggle("open", open);
    status.querySelector(".status-text").textContent = text;
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* Lightbox */
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector(".lb-cap");
  var lastTrigger = null;
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-full]");
    if (!t) return;
    var img = t.querySelector("img");
    var fig = t.closest("figure");
    lastTrigger = t;
    lbImg.src = t.dataset.full;
    lbImg.alt = img ? img.alt : "";
    lbCap.textContent = fig && fig.querySelector("figcaption") ? fig.querySelector("figcaption").textContent.trim() : "";
    if (typeof lb.showModal === "function") lb.showModal(); else window.open(t.dataset.full, "_blank");
  });
  function closeLb() { if (lb.open) lb.close(); }
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  lb.addEventListener("close", function () { if (lastTrigger) lastTrigger.focus(); });

  /* Appointment form */
  var form = document.getElementById("book");
  var statusEl = document.getElementById("form-status");
  var dateIn = document.getElementById("f-date");
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateIn.min = iso;

  function setErr(id, msg) {
    var input = document.getElementById("f-" + id);
    var err = document.getElementById("e-" + id);
    input.closest(".field").classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) input.setAttribute("aria-describedby", "e-" + id); else input.removeAttribute("aria-describedby");
    err.textContent = msg || "";
    return !msg;
  }
  function isSunday(v) { return new Date(v + "T00:00:00").getDay() === 0; }
  function validate() {
    var ok = true, first = null;
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[\s\-()]/g, "");
    var d = form.date.value;
    var checks = [
      ["name", name.length < 2 ? "Please enter your full name." : ""],
      ["phone", !/^(\+?63|0)9\d{9}$/.test(phone) ? "Please enter a valid PH mobile number, e.g. 0917 123 4567." : ""],
      ["date", !d ? "Please choose a date." : d < iso ? "Please choose today or a later date." : isSunday(d) ? "The clinic is open Monday to Saturday. Please choose another day." : ""],
      ["time", !form.time.value ? "Please choose a preferred time." : ""]
    ];
    checks.forEach(function (c) {
      if (!setErr(c[0], c[1])) { ok = false; if (!first) first = document.getElementById("f-" + c[0]); }
    });
    if (first) first.focus();
    return ok;
  }
  ["name", "phone", "date", "time"].forEach(function (id) {
    var el = document.getElementById("f-" + id);
    el.addEventListener(id === "time" || id === "date" ? "change" : "input", function () {
      if (el.closest(".field").classList.contains("invalid")) setErr(id, "");
    });
  });

  function niceDate(v) {
    return new Date(v + "T00:00:00").toLocaleDateString("en-PH", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.className = "form-status";
    statusEl.textContent = "";
    if (!validate()) {
      statusEl.className = "form-status bad";
      statusEl.textContent = "Please fix the highlighted fields.";
      return;
    }
    var via = (e.submitter && e.submitter.value) || "sms";
    var lines = [
      "Hello Smile Specialist Dental Center! I'd like to book an appointment.",
      "Name: " + form.name.value.trim(),
      "Mobile: " + form.phone.value.trim(),
      "Preferred date: " + niceDate(form.date.value),
      "Preferred time: " + form.time.value,
      "Service: " + form.service.value
    ];
    var msg = form.message.value.trim();
    if (msg) lines.push("Message: " + msg);
    var body = lines.join("\n");
    var href;
    if (via === "email") {
      href = "mailto:" + CLINIC_EMAIL + "?subject=" + encodeURIComponent("Appointment request: " + form.name.value.trim()) + "&body=" + encodeURIComponent(body);
    } else {
      var sep = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? "&" : "?";
      href = "sms:" + CLINIC_MOBILE + sep + "body=" + encodeURIComponent(body);
    }
    window.location.href = href;
    statusEl.className = "form-status ok";
    statusEl.textContent = via === "email"
      ? "Your email app should open with your request. Press send, and the clinic will reply to confirm."
      : "Your messaging app should open with your request. Press send, and the clinic will reply to confirm. On a computer? Use “Send by email” or call 0953 249 1222.";
  });
})();
