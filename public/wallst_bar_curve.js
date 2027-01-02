(function () {
  function buildSpark(pts, prevClose, isUp) {
    if (!pts || pts.length < 2) return "";
    const vals = pts.map(p => p.c);
    const allVals = prevClose ? [...vals, prevClose] : vals;
    const mn = Math.min(...allVals), mx = Math.max(...allVals) || mn + 1;
    const toX = i => (i / (vals.length - 1)) * 74;
    const toY = v => 19 - ((v - mn) / (mx - mn)) * 15 - 2;

    const coords = vals.map((v, i) => ({ x: toX(i), y: toY(v) }));
    let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i === 0 ? 0 : i - 1], p1 = coords[i], p2 = coords[i + 1], p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }

    const col = isUp ? "#30d158" : "#ff453a";
    const refY = prevClose ? toY(prevClose).toFixed(1) : "10";
    return `<svg viewBox="0 0 74 21" style="width:72px;height:19px;overflow:visible;display:block">
      <defs><linearGradient id="wsBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${col}" stop-opacity="0.42"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" y1="${refY}" x2="74" y2="${refY}" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="2,2"/>
      <path d="${d} L 74,21 L 0,21 Z" fill="url(#wsBarGrad)"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${col})"/>
    </svg>`;
  }

  let lastMode = "";

  async function updateTopBarIndexCurve(force) {
    const bar = document.getElementById("world-clock-bar");
    if (!bar) return;

    const isIL = document.body.classList.contains("il-market-active");
    const mode = isIL ? "IL" : "US";
    if (!force && bar.dataset.busy === "1") return;
    bar.dataset.busy = "1";

    let slot = document.getElementById("ws-bar-spark-slot");
    if (!slot) {
      slot = document.createElement("span");
      slot.id = "ws-bar-spark-slot";
      slot.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin-right:4px";
      bar.appendChild(slot);
    }

    try {
      const targetSym = isIL ? "TA35.TA" : "^GSPC";
      const label = isIL ? "ת״א 35" : "S&P 500";
      let res = await (await fetch(`/api/live?symbol=${encodeURIComponent(targetSym)}&range=1d&interval=5m&t=${Date.now()}`)).json();
      if (!isIL && (!res || !res.pts || res.pts.length < 3)) {
        res = await (await fetch(`/api/live?symbol=SPY&range=1d&interval=5m&t=${Date.now()}`)).json();
      }
      if (!res || !res.pts || res.pts.length < 2) return;

      const pts = res.pts;
      const lastPrice = Number(res.price) || pts.at(-1).c;
      const prevClose = Number(res.prev) || pts[0].c;
      const pct = prevClose ? ((lastPrice / prevClose) - 1) * 100 : 0;
      const isUp = pct >= 0;

      const col = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.18)";
      const arrow = isUp ? "▲ +" : "▼ ";

      slot.innerHTML = `
        <span style="background:${bg};color:${col};padding:2px 7px;border-radius:6px;font-family:monospace;font-size:.72rem;font-weight:900;direction:ltr;unicode-bidi:isolate">${label} ${arrow}${pct.toFixed(2)}%</span>
        ${buildSpark(pts, prevClose, isUp)}
      `;
    } catch {} finally {
      bar.dataset.busy = "0";
    }
  }

  updateTopBarIndexCurve(true);
  setInterval(() => updateTopBarIndexCurve(false), 15000);
  setInterval(() => {
    const cur = document.body.classList.contains("il-market-active") ? "IL" : "US";
    if (cur !== lastMode) { lastMode = cur; updateTopBarIndexCurve(true); }
  }, 300);
})();
