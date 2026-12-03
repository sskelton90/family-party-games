/* If something fails to load (an old cached file, a dropped connection), say so instead of showing a blank screen.
   Load this first, in <head>, before anything else: <script src="../shared/oops.js?v=…"></script>
   The picture follows the season set on the page: <html data-season="christmas">. */
(function () {
  var FACES = { halloween: "🎃", christmas: "⛄" };
  var shown = false;
  function show(msg) {
    if (shown) return; shown = true;
    var face = FACES[document.documentElement.getAttribute("data-season")] || "🙈";
    var d = document.createElement("div");
    d.setAttribute("style", "position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#1b0f33;color:#fff6e6;font:500 18px system-ui,sans-serif");
    d.innerHTML = '<div style="font-size:56px"></div><div style="font:800 26px system-ui,sans-serif">Oops, part of the game didn\'t load</div><div style="max-width:30em;opacity:.85">Reload to try again. If it keeps happening, check the internet connection.</div><button style="font:800 22px system-ui,sans-serif;padding:10px 32px;border-radius:999px;border:0;background:#ff8a1f;color:#1b0f33">Reload</button><div style="font-size:13px;opacity:.55;max-width:40em;word-break:break-word"></div>';
    d.firstChild.textContent = face;
    d.lastChild.textContent = String(msg || "");
    d.querySelector("button").onclick = function () { location.reload(); };
    (document.body || document.documentElement).appendChild(d);
  }
  // Only step in when the screen would otherwise be blank: a missing file, or a crash that left nothing showing.
  function blank() {
    var els = document.querySelectorAll("#home, #screen, #pad, .games");
    for (var i = 0; i < els.length; i++) if (!els[i].hidden) return false;
    return true;
  }
  window.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "SCRIPT") { show("Couldn't load " + (t.getAttribute("src") || "a script")); return; }
    // our own style sheets only: a web font that fails to arrive just falls back to a plain one
    if (t && t.tagName === "LINK" && !/^https?:/.test(t.getAttribute("href") || "")) { show("Couldn't load " + t.getAttribute("href")); return; }
    var msg = e.message;
    setTimeout(function () { if (blank()) show(msg); }, 0);
  }, true);
})();
