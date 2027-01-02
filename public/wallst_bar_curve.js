(function () {
  function buildSpark(pts, isUp) {
    if (!pts || pts.length < 2) return "";
    const vals = pts.map(p => p.c);
    const mn = Math.min(...vals), mx = Math.max(...vals) || mn + 1;
    const toX = i => (i / (vals.length - 1)) * 78;
    const toY = v => 20 - ((v - mn) / (mx - mn)) * 16 - 2;

    const coords = vals.map((v, i) => ({ x: toX(i), y: toY(v) }));
    let d = `M ${coords[0].x.toFixed(1)},${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i === 0 ? 0 : i - 1], p1 = coords[i], p2 = coords[i + 1], p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6, cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6, cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }

    const col = isUp ? "#30d158" : "#fb7185";
    return `<svg viewBox="0 0 78 22" style="width:76px;height:20px;overflow:visible;display:block">
      <defs><linearGradient id="wsBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${col}" stop-opacity="0.4"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L 78,22 L 0,22 Z" fill="url(#wsBarGrad)"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${col})"/>
    </svg>`;
  }

  async function updateWallStCurve() {
    const bar = document.getElementById("world-clock-bar");
    if (!bar) return;

    let slot = document.getElementById("ws-bar-spark-slot");
    if (!slot) {
      slot = document.createElement("span");
      slot.id = "ws-bar-spark-slot";
      slot.style.cssText = "display:inline-flex;align-items:center;margin-right:4px";
      bar.appendChild(slot);
    }

    try {
      const res = await (await fetch(`/api/live?symbol=SPY&range=1d&interval=5m&t=${Date.now()}`)).json();
      if (!res || !res.pts || res.pts.length < 3) return;
      const pts = res.pts.slice(-28);
      const isUp = (res.price && res.prev) ? (res.price >= res.prev) : (pts.at(-1).c >= pts[0].c);
      slot.innerHTML = buildSpark(pts, isUp);
    } catch {}
  }

  updateWallStCurve();
  setInterval(updateWallStCurve, 15000);
})();
