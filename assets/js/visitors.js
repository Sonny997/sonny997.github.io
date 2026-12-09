/* Visitor counter, shared by the main page, the blog and the office.
   GitHub Pages has no server, so the number is kept by Abacus (https://abacus.jasoncameron.dev),
   a free public counter API. Each browser session is counted once, wherever it lands first;
   local previews only read the number. Any element with data-visitors gets the number in its <b>
   and is shown; if the counter can't be reached, those elements simply stay hidden.
   (Idea from Jongseo Lee's walk-in-homepage, MIT.) */
(function () {
  "use strict";
  // EDIT: use your own site address here if you copy this site, so the count starts from zero.
  var COUNTER = { namespace: "sonny997.github.io", key: "visits" };
  var API = "https://abacus.jasoncameron.dev";
  if (!window.fetch) return;

  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || location.protocol === "file:";
  var seen = false;
  try { seen = sessionStorage.getItem("site-counted") === "1"; } catch (e) {}
  var action = local || seen ? "get" : "hit";

  fetch(API + "/" + action + "/" + COUNTER.namespace + "/" + COUNTER.key)
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      var n = data && Number(data.value);
      if (!isFinite(n) || n <= 0) return;
      if (action === "hit") { try { sessionStorage.setItem("site-counted", "1"); } catch (e) {} }
      var els = document.querySelectorAll("[data-visitors]");
      for (var i = 0; i < els.length; i++) {
        var b = els[i].querySelector("b");
        if (b) b.textContent = "#" + n.toLocaleString("en-US");
        els[i].hidden = false;
      }
    })
    .catch(function () {});
})();
