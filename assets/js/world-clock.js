/* World clock: clicking the Seoul time badge (#clock) opens a small card with Seoul and
   Washington, D.C. Shared by the main page, the blog and the office.
   Theme: day and night follow Seoul time until the visitor picks one. The card can go back
   to Seoul time, and with data-switch on the badge it can also switch day and night.
   After changing the saved theme it fires a "themesaved" event so the page can redraw. */
(function () {
  "use strict";
  var badge = document.getElementById("clock");
  if (!badge || !window.Intl) return;

  var CITIES = [
    { name: "Seoul", tz: "Asia/Seoul", abbr: "KST" },
    { name: "Washington, D.C.", tz: "America/New_York" }
  ];

  var css = [
    ".wclock{position:fixed;z-index:80;width:272px;padding:8px;border-radius:16px;",
    "background:var(--surface,#fff);color:var(--ink,#1c2333);border:1px solid var(--line,#e1e5ee);",
    "box-shadow:0 18px 40px -14px rgba(24,36,64,.35);font-size:14px;line-height:1.35;}",
    ".wclock[hidden]{display:none}",
    ".wc-row{display:grid;grid-template-columns:18px 1fr auto;align-items:center;gap:10px;padding:9px 10px;border-radius:11px}",
    ".wc-row+.wc-row{margin-top:2px}",
    ".wc-row.home{background:var(--chip,#eaeef5)}",
    ".wc-city b{display:block;font-weight:800;font-size:14px}",
    ".wc-city small{display:block;color:var(--muted,#5a6476);font-size:12px;font-weight:600}",
    ".wc-time{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.01em}",
    ".wc-ico{width:12px;height:12px;margin:0 3px;border-radius:50%;background:#f2b84b;box-shadow:0 0 0 3px rgba(242,184,75,.25)}",
    ".wc-ico.night{background:none;box-shadow:inset -3px -2px 0 0 #c9a93f;transform:rotate(-20deg)}",
    ":root[data-theme=dark] .wc-ico.night{box-shadow:inset -3px -2px 0 0 #f6dc96}",
    ".wc-foot{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;padding:8px 10px 4px;border-top:1px solid var(--line,#e1e5ee);",
    "font-size:12.5px;color:var(--muted,#5a6476)}",
    ".wc-foot p{margin:0;flex:1 1 100%}",
    ".wc-foot button{font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;padding:5px 11px;border-radius:999px;",
    "border:1px solid var(--line,#e1e5ee);background:transparent;color:var(--ink,#1c2333)}",
    ".wc-foot button:hover{border-color:var(--accent,#2c6b70)}"
  ].join("");
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var card = document.createElement("div");
  card.className = "wclock";
  card.id = "wclock";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-label", "World clock");
  card.hidden = true;
  document.body.appendChild(card);
  badge.setAttribute("aria-haspopup", "dialog");
  badge.setAttribute("aria-controls", "wclock");
  badge.setAttribute("aria-expanded", "false");

  function partsIn(tz, d) {
    var o = {};
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, year: "numeric", month: "numeric", day: "numeric",
      hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23"
    }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    o.h = +o.hour % 24;
    o.m = +o.minute;
    o.utc = Date.UTC(+o.year, +o.month - 1, +o.day, o.h, o.m);
    return o;
  }
  function tzAbbr(tz, d) {
    try {
      var n = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(d)
        .filter(function (p) { return p.type === "timeZoneName"; })[0];
      return n ? n.value : "";
    } catch (e) { return ""; }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isNight(h) { return h >= 19.5 || h < 5.5; }
  function savedTheme() {
    try { var t = localStorage.getItem("theme"); return t === "light" || t === "dark" ? t : null; } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render() {
    var now = new Date();
    var home = partsIn(CITIES[0].tz, now);
    var html = "";
    CITIES.forEach(function (c, i) {
      var p = i === 0 ? home : partsIn(c.tz, now);
      var sub = p.weekday + " · " + (c.abbr || tzAbbr(c.tz, now));
      if (i > 0) {
        var diff = Math.round((home.utc - p.utc) / 3600000);
        sub += diff > 0 ? " · " + diff + "h behind" : diff < 0 ? " · " + (-diff) + "h ahead" : "";
      }
      html += '<div class="wc-row' + (i === 0 ? " home" : "") + '">' +
        '<span class="wc-ico' + (isNight(p.h + p.m / 60) ? " night" : "") + '" aria-hidden="true"></span>' +
        '<span class="wc-city"><b>' + esc(c.name) + "</b><small>" + esc(sub) + "</small></span>" +
        '<span class="wc-time">' + pad(p.h) + ":" + pad(p.m) + "</span></div>";
    });
    var saved = savedTheme();
    html += '<div class="wc-foot">';
    html += "<p>" + (saved ? "You picked " + (saved === "dark" ? "night" : "day") + " mode." : "Day and night here follow Seoul time.") + "</p>";
    if (badge.hasAttribute("data-switch")) {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      html += '<button type="button" data-wc="switch">Switch to ' + (dark ? "day" : "night") + "</button>";
    }
    if (saved) html += '<button type="button" data-wc="follow">Follow Seoul time</button>';
    html += "</div>";
    card.innerHTML = html;
  }

  function place() {
    var r = badge.getBoundingClientRect();
    var w = card.offsetWidth;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    card.style.left = left + "px";
    card.style.top = (r.bottom + 8) + "px";
  }

  var timer = null;
  function open() {
    render();
    card.hidden = false;
    place();
    badge.setAttribute("aria-expanded", "true");
    timer = setInterval(render, 15000);
  }
  function close() {
    if (card.hidden) return;
    card.hidden = true;
    badge.setAttribute("aria-expanded", "false");
    clearInterval(timer);
  }

  badge.addEventListener("click", function (e) {
    e.stopPropagation();
    if (card.hidden) open(); else close();
  });
  card.addEventListener("click", function (e) {
    e.stopPropagation();
    var b = e.target.closest ? e.target.closest("[data-wc]") : null;
    if (!b) return;
    try {
      if (b.getAttribute("data-wc") === "follow") localStorage.removeItem("theme");
      else localStorage.setItem("theme", document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    } catch (err) {}
    document.dispatchEvent(new Event("themesaved"));
    render();
  });
  document.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  document.addEventListener("themechange", function () { if (!card.hidden) render(); });
  window.addEventListener("resize", function () { if (!card.hidden) place(); });
  window.addEventListener("scroll", function () { if (!card.hidden) place(); }, { passive: true });
})();
