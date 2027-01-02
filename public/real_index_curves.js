(function () {
  const IDX_SYMS = ["DIA", "QQQ", "SPY"]; // מייצגים את DOW, NDX, S&P 500 עם נקודות תוך-יומיות אמיתיות

  function buildSmoothSvg(pts, isUp, idx) {
    if (!pts || pts.length < 2) return "";
    const vals = pts.map(p => p.c);
    const mn = Math.min(...vals), mx = Math.max(...vals) || mn + 1;
    const toX = i => (i / (vals.length - 1)) * 120;
    const toY = v => 30 - ((v - mn) / (mx - mn)) * 24 - 3;

    const coords = vals.map((v, i) => ({ x: toX(i), y: toY(v) }));
    let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i === 0 ? 0 : i - 1], p1 = coords[i], p2 = coords[i + 1], p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }

    const col = isUp ? "#30d158" : "#fb7185";
    return `<svg viewBox="0 0 120 34" style="width:100%;height:100%;overflow:visible">
      <defs><linearGradient id="realIg-${idx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${col}" stop-opacity="0.42"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L 120,34 L 0,34 Z" fill="url(#realIg-${idx})"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${col})"/>
    </svg>`;
  }

  async function updateRealIndexWaves() {
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    if (cards.length < 3) return;

    await Promise.all(IDX_SYMS.map(async (sym, i) => {
      const card = cards[i];
      if (!card) return;
      try {
        const res = await (await fetch(`/api/live?symbol=${sym}&range=1d&interval=5m&t=${Date.now()}`)).json();
        if (!res || !res.pts || res.pts.length < 3) return;
        const pts = res.pts.slice(-30);
        const isUp = (res.price && res.prev) ? (res.price >= res.prev) : (pts.at(-1).c >= pts[0].c);

        let wEl = card.querySelector(".idx-dyn-wave");
        if (!wEl) {
          wEl = document.createElement("div");
          wEl.className = "idx-dyn-wave";
          card.insertBefore(wEl, card.firstChild);
        }
        wEl.style.cssText = "position:absolute;top:4px;left:4px;right:4px;height:24px;pointer-events:none;opacity:0.85;z-index:1";
        wEl.innerHTML = buildSmoothSvg(pts, isUp, i);
      } catch {}
    }));
  }

  updateRealIndexWaves();
  setInterval(updateRealIndexWaves, 15000);
})();
