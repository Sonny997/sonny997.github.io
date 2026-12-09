/* Blog behavior: theme switch (shared with the main page), post filters and search,
   writing streak, reading-path tabs, and on post pages the table of contents,
   reading bar, code copy buttons and math. */
(function () {
  "use strict";
  var root = document.documentElement;
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* ---------- theme (same localStorage key as index.html) ---------- */
  var darkMQ = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() {
    var t = root.getAttribute("data-theme");
    return t ? t === "dark" : darkMQ.matches;
  }
  var themeBtn = document.getElementById("theme-toggle");
  function syncToggle() {
    var d = isDark();
    themeBtn.setAttribute("aria-checked", String(d));
    themeBtn.title = d ? "Switch to light mode" : "Switch to dark mode";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncToggle();
    });
    var onSystem = function () { if (!root.getAttribute("data-theme")) syncToggle(); };
    if (darkMQ.addEventListener) darkMQ.addEventListener("change", onSystem);
    else if (darkMQ.addListener) darkMQ.addListener(onSystem);
    syncToggle();
  }

  /* ---------- Seoul clock: day and night follow Seoul time until the visitor picks a theme ---------- */
  var clockBtn = document.getElementById("clock");
  var clockTime = document.getElementById("clock-time");
  function savedTheme() {
    try { var t = localStorage.getItem("theme"); return t === "light" || t === "dark" ? t : null; } catch (e) { return null; }
  }
  function tickClock() {
    if (!window.seoulHour) return;
    var h = window.seoulHour(), hh = Math.floor(h) % 24, mm = Math.round((h - Math.floor(h)) * 60) % 60;
    var label = (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
    if (clockTime) clockTime.textContent = label;
    if (!savedTheme()) {
      var want = window.seoulIsNight() ? "dark" : "light";
      if (root.getAttribute("data-theme") !== want) { root.setAttribute("data-theme", want); if (themeBtn) syncToggle(); }
    }
  }
  // clicking the badge opens the world clock (world-clock.js), which can send the page back to Seoul time
  document.addEventListener("themesaved", function () {
    tickClock();
    if (themeBtn) syncToggle();
  });
  tickClock();
  setInterval(tickClock, 30000);

  var list = document.getElementById("post-list");
  if (list) initHome(list);
  var prose = document.getElementById("prose");
  if (prose) initPost(prose);

  /* ================= blog home ================= */
  function initHome(list) {
    var items = $$(".post-item", list);
    var empty = document.getElementById("post-empty");
    var search = document.getElementById("post-search");
    var topicBox = document.getElementById("topics");
    var kindBtns = $$(".filters button[data-kind]");
    var state = { kind: "all", topic: "", q: "" };

    var params = new URLSearchParams(location.search);
    if (params.get("kind") === "review" || params.get("kind") === "study") state.kind = params.get("kind");
    if (params.get("topic")) state.topic = params.get("topic");
    if (params.get("q")) { state.q = params.get("q"); search.value = state.q; }

    // topic chips, most used first
    var counts = {};
    items.forEach(function (li) {
      (li.getAttribute("data-topics") || "").split("|").forEach(function (t) {
        t = t.trim();
        if (t) counts[t] = (counts[t] || 0) + 1;
      });
    });
    var topics = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    topics.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = t + " " + counts[t];
      b.setAttribute("data-topic", t);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        state.topic = state.topic === t ? "" : t;
        apply(true);
      });
      topicBox.appendChild(b);
    });
    topicBox.hidden = topics.length === 0;

    kindBtns.forEach(function (b) {
      b.addEventListener("click", function () { state.kind = b.getAttribute("data-kind"); apply(true); });
    });
    search.addEventListener("input", function () { state.q = search.value; apply(true); });

    function apply(updateUrl) {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      items.forEach(function (li) {
        var ok = state.kind === "all" || li.getAttribute("data-kind") === state.kind;
        if (ok && state.topic) ok = ("|" + li.getAttribute("data-topics") + "|").indexOf("|" + state.topic + "|") !== -1;
        if (ok && words.length) {
          var text = (li.getAttribute("data-text") || "").toLowerCase();
          ok = words.every(function (w) { return text.indexOf(w) !== -1; });
        }
        li.hidden = !ok;
        if (ok) shown++;
      });
      kindBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-kind") === state.kind)); });
      $$("button", topicBox).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-topic") === state.topic)); });
      if (items.length) {
        empty.hidden = shown > 0;
        empty.textContent = "No posts match. Try another filter or word.";
      }
      if (updateUrl && window.history && history.replaceState) {
        var p = new URLSearchParams();
        if (state.kind !== "all") p.set("kind", state.kind);
        if (state.topic) p.set("topic", state.topic);
        if (state.q) p.set("q", state.q);
        var qs = p.toString();
        history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
      }
    }
    apply(false);

    drawStreak(items.map(function (li) { return li.getAttribute("data-date"); }));
    initPath();
  }

  /* writing streak: one square per day, 20 weeks, newest on the right */
  function drawStreak(dates) {
    var grid = document.getElementById("streak-grid");
    if (!grid) return;
    var WEEKS = 20;
    var perDay = {};
    dates.forEach(function (d) { if (d) perDay[d] = (perDay[d] || 0) + 1; });
    function key(d) {
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
    }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var start = new Date(today); start.setDate(start.getDate() - start.getDay() - (WEEKS - 1) * 7);
    var total = 0, frag = document.createDocumentFragment();
    for (var i = 0; i < WEEKS * 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = key(d), n = perDay[k] || 0;
      var cell = document.createElement("i");
      if (d > today) cell.className = "future";
      else {
        total += n;
        cell.className = (n >= 2 ? "l2" : n === 1 ? "l1" : "") + (d.getTime() === today.getTime() ? " today" : "");
        cell.title = k + (n ? " · " + n + (n > 1 ? " posts" : " post") : "");
      }
      frag.appendChild(cell);
    }
    grid.appendChild(frag);

    // current streak: days in a row with a post, counting back from today (or yesterday)
    var streak = 0, c = new Date(today);
    if (!perDay[key(c)]) c.setDate(c.getDate() - 1);
    while (perDay[key(c)]) { streak++; c.setDate(c.getDate() - 1); }
    var sum = document.getElementById("streak-sum");
    sum.textContent = total + (total === 1 ? " post" : " posts") + (streak > 1 ? " · " + streak + "-day streak" : "");
    var fmt = function (d) { return d.toLocaleDateString("en-US", { month: "short", year: "numeric" }); };
    document.getElementById("streak-range").textContent = fmt(start) + " to " + fmt(today);
  }

  /* reading path: tabs like the Travel places on the main page */
  function initPath() {
    var tabs = $$(".stage-tab");
    var panels = $$(".stage-panel");
    if (!tabs.length) return;
    function select(id, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-stage") === String(id);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(function (p) { p.hidden = p.getAttribute("data-stage") !== String(id); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t.getAttribute("data-stage")); });
      t.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -2;
        if (j === -2) return;
        e.preventDefault();
        var n = tabs[(j + tabs.length) % tabs.length];
        select(n.getAttribute("data-stage"), true);
      });
    });
    var start = tabs[0].parentNode.getAttribute("data-current");
    select(start !== "" && start !== null ? start : tabs[0].getAttribute("data-stage"));
  }

  /* ================= post page ================= */
  function initPost(prose) {
    // table of contents from h2/h3
    var toc = document.getElementById("toc");
    var heads = $$("h2[id], h3[id]", prose);
    if (toc && heads.length >= 2) {
      var label = document.createElement("p");
      label.className = "label";
      label.textContent = "On this page";
      var ol = document.createElement("ol");
      var links = heads.map(function (h) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        if (h.tagName === "H3") a.className = "sub";
        li.appendChild(a);
        ol.appendChild(li);
        return a;
      });
      toc.appendChild(label);
      toc.appendChild(ol);
      toc.hidden = false;
      if ("IntersectionObserver" in window) {
        var spy = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            var i = heads.indexOf(en.target);
            links.forEach(function (a, j) { a.classList.toggle("on", j === i); });
          });
        }, { rootMargin: "-80px 0px -70% 0px" });
        heads.forEach(function (h) { spy.observe(h); });
      }
    }

    // reading bar under the top bar
    var bar = document.getElementById("read-bar");
    if (bar) {
      var ticking = false;
      var update = function () {
        ticking = false;
        var r = prose.getBoundingClientRect();
        var total = r.height - window.innerHeight * 0.5;
        var p = total > 0 ? Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / total)) : 1;
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      };
      window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener("resize", update);
      update();
    }

    // copy buttons on code blocks
    $$("div.highlighter-rouge, figure.highlight", prose).forEach(function (box) {
      var pre = box.querySelector("pre");
      if (!pre) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "copy-code";
      b.textContent = "Copy";
      b.addEventListener("click", function () {
        var done = function (msg) { b.textContent = msg; setTimeout(function () { b.textContent = "Copy"; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pre.textContent).then(function () { done("Copied"); }, function () { done("Select to copy"); });
        } else done("Select to copy");
      });
      box.appendChild(b);
    });

    $$("img", prose).forEach(function (img) { if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy"); });
  }

  // math: called when the KaTeX auto-render script has loaded
  window.renderBlogMath = function () {
    if (!window.renderMathInElement) return;
    var article = document.querySelector("article") || document.body;
    window.renderMathInElement(article, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false
    });
  };
  if (window.renderMathInElement) window.renderBlogMath();
})();
