// Games list on a big screen (TV, laptop, iPad in landscape): size the cards so every game fits on one
// screen with no scrolling, however many games the season has. Each card is a picture and a name.
// Phones (narrow screens, or a phone that followed the TV here) keep the scrolling list with descriptions.
// Load at the end of <body>, after the page's own script has removed any cards it doesn't need.
(() => {
  const big = matchMedia("(min-width: 900px) and (min-height: 500px)");
  const GAP = 16, SHAPE = 1.3;   // the gap between cards (px), and how much wider than tall a card likes to be
  function fit() {
    const grid = document.querySelector(".games"); if (!grid) return;
    const on = big.matches && !document.body.classList.contains("phone");
    document.body.classList.toggle("fit", on);
    if (!on) { ["--cols", "--w", "--h"].forEach((k) => grid.style.removeProperty(k)); return; }
    // on the TV the join card (QR code) sits in the top-right corner: start the cards below it
    let top = 0;
    const jc = document.getElementById("joinCard");
    grid.style.setProperty("--top", "0px");
    if (jc && jc.getClientRects().length) {
      const r = jc.getBoundingClientRect(), g = grid.getBoundingClientRect();
      if (r.left < g.right && r.bottom > g.top) top = Math.ceil(r.bottom + 10 - g.top);
    }
    grid.style.setProperty("--top", `${top}px`);
    const n = grid.querySelectorAll(".game").length || 1;
    const W = grid.clientWidth - 16, H = grid.clientHeight - 16 - top;
    let best = null;
    for (let cols = 2; cols <= 8; cols++) {          // the column count that gives the biggest cards
      const rows = Math.ceil(n / cols);
      const w = (W - GAP * (cols - 1)) / cols, h = (H - GAP * (rows - 1)) / rows;
      const size = Math.min(w, h * SHAPE);
      if (!best || size > best.size + 1) best = { size, cols, w, h };
    }
    grid.style.setProperty("--cols", best.cols);
    grid.style.setProperty("--w", `${Math.floor(best.w)}px`);
    grid.style.setProperty("--h", `${Math.floor(best.h)}px`);
  }
  fit();
  addEventListener("resize", fit);
  // the join card turns up once the TV is ready, and shrinks when a phone joins
  if (window.MutationObserver) new MutationObserver(fit).observe(document.body, { childList: true });
  if (window.ResizeObserver) {
    const watch = new ResizeObserver(fit);
    const look = () => { const jc = document.getElementById("joinCard"); if (jc && !jc.dataset.fitWatch) { jc.dataset.fitWatch = "1"; watch.observe(jc); } };
    look(); if (window.MutationObserver) new MutationObserver(look).observe(document.body, { childList: true });
  }
  addEventListener("load", fit);                     // once the title font has loaded
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit).catch(() => {});
})();
