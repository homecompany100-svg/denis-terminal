(function () {
  const oldSvg = document.getElementById("csvg");
  if (!oldSvg) return;
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const wrap = el("div", "background:#040811;border:1px solid #162033;border-radius:12px;padding:10px;margin-bottom:12px");
  const tfBar = el("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #0f172a");
  const tfBtns = el("div", "display:flex;gap:6px");
  tfBar.append(tfBtns, el("span", "font-family:monospace;font-size:.76rem;color:#94a3b8", "TradingView Pro • EMA-9 + Volume + RSI(14)"));

  const mainDiv = el("div", "width:100%;height:270px;border-radius:8px;overflow:hidden");
  const rsiHead = el("div", "display:flex;justify-content:space-between;font-family:monospace;font-size:.72rem;color:#94a3b8;margin:6px 0 3px;padding-top:4px;border-top:1px solid #0f172a");
  const rsiVal = el("span", "color:#facc15;font-weight:800", "RSI(14): —");
  rsiHead.append(el("span", "", "מדד עוצמה יחסית • RSI (14)"), rsiVal);
  const rsiDiv = el("div", "width:100%;height:85px;border-radius:8px;overflow:hidden");

  wrap.append(tfBar, mainDiv, rsiHead, rsiDiv);
  oldSvg.style.display = "none";
  oldSvg.parentNode.insertBefore(wrap, oldSvg);
  let curRange = "5d", curInterval = "15m", curSym = "NVDA", cMain = null, sCandle = null, sEma = null, sVol = null, cRsi = null, sRsi = null;
  [{ lbl: "1D", r: "1d", i: "5m" }, { lbl: "1W", r: "5d", i: "15m" }, { lbl: "1M", r: "1mo", i: "1h" }, { lbl: "1Y", r: "1y", i: "1d" }, { lbl: "5Y", r: "5y", i: "1wk" }].forEach(tf => {
    const b = el("button", "background:#0a121e;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:4px 10px;border-radius:6px;font-family:monospace;font-size:.78rem;font-weight:800;cursor:pointer", tf.lbl);
    if (tf.r === curRange) { b.style.borderColor = "#facc15"; b.style.color = "#facc15"; }
    b.onclick = () => {
      curRange = tf.r; curInterval = tf.i;
      tfBtns.querySelectorAll("button").forEach(x => { x.style.borderColor = "rgba(255,255,255,.15)"; x.style.color = "#cbd5e1"; });
      b.style.borderColor = "#facc15"; b.style.color = "#facc15"; loadMain(curSym);
    };
    tfBtns.appendChild(b);
  });

  function initTV() {
    if (cMain || !window.LightweightCharts) return;
    const base = { layout: { background: { color: "#040811" }, textColor: "#94a3b8" }, grid: { vertLines: { color: "#0b1320" }, horzLines: { color: "#0b1320" } }, rightPriceScale: { borderColor: "#1e293b" }, timeScale: { borderColor: "#1e293b", timeVisible: true } };
    cMain = window.LightweightCharts.createChart(mainDiv, { ...base, crosshair: { mode: 1 } });
    sCandle = cMain.addCandlestickSeries({ upColor: "#10b981", downColor: "#f43f5e", borderVisible: false, wickUpColor: "#34d399", wickDownColor: "#fb7185" });
    sEma = cMain.addLineSeries({ color: "#facc15", lineWidth: 1.7, priceLineVisible: false });
    sVol = cMain.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "" });
    sVol.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    cRsi = window.LightweightCharts.createChart(rsiDiv, { ...base, timeScale: { visible: false } });
    sRsi = cRsi.addLineSeries({ color: "#38bdf8", lineWidth: 1.8, priceLineVisible: false });
    sRsi.createPriceLine({ price: 70, color: "#fb7185", lineWidth: 1, lineStyle: 2 });
    sRsi.createPriceLine({ price: 30, color: "#34d399", lineWidth: 1, lineStyle: 2 });
    cMain.timeScale().subscribeVisibleLogicalRangeChange(r => { if (r && cRsi) cRsi.timeScale().setVisibleLogicalRange(r); });
    new ResizeObserver(() => { cMain.applyOptions({ width: mainDiv.clientWidth }); cRsi.applyOptions({ width: rsiDiv.clientWidth }); }).observe(mainDiv);
  }

  async function loadMain(sym) {
    curSym = sym || curSym; initTV();
    try {
      const d = await (await fetch("/api/live?symbol=" + curSym + "&range=" + curRange + "&interval=" + curInterval)).json();
      const raw = d.pts || [], seen = new Set(), candles = [], vols = [], emas = [], closes = [];
      let ema = null;
      raw.forEach((p, idx) => {
        const t = Math.floor((p.t || (Date.now() - (raw.length - idx) * 300000)) / 1000);
        if (seen.has(t)) return; seen.add(t);
        const c = Number(p.c || d.price || 0), o = Number(p.o || c), h = Number(p.h || Math.max(o, c)), l = Number(p.l || Math.min(o, c));
        if (!c) return;
        candles.push({ time: t, open: o, high: h, low: l, close: c });
        vols.push({ time: t, value: Number(p.v || Math.abs(c - o) * 8000 + 3000), color: c >= o ? "rgba(16,185,129,.35)" : "rgba(244,63,94,.35)" });
        ema = ema === null ? c : c * 0.2 + ema * 0.8; emas.push({ time: t, value: ema }); closes.push({ t, v: c });
      });
      if (candles.length && sCandle) {
        sCandle.setData(candles); sVol.setData(vols); sEma.setData(emas);
        if (closes.length > 15) {
          let g = 0, l = 0;
          for (let i = 1; i <= 14; i++) { const diff = closes[i].v - closes[i - 1].v; if (diff >= 0) g += diff; else l -= diff; }
          let ag = g / 14, al = l / 14; const rOut = [];
          for (let i = 14; i < closes.length; i++) {
            if (i > 14) { const diff = closes[i].v - closes[i - 1].v; ag = (ag * 13 + (diff > 0 ? diff : 0)) / 14; al = (al * 13 + (diff < 0 ? -diff : 0)) / 14; }
            rOut.push({ time: closes[i].t, value: Number((100 - 100 / (1 + (al === 0 ? 100 : ag / al))).toFixed(2)) });
          }
          sRsi.setData(rOut);
          const lr = rOut[rOut.length - 1].value;
          rsiVal.textContent = "RSI(14): " + lr.toFixed(1);
          rsiVal.style.color = lr >= 70 ? "#fb7185" : lr <= 30 ? "#34d399" : "#facc15";
        }
        cMain.timeScale().fitContent();
      }
    } catch {}
  }

  document.addEventListener("click", e => {
    const card = e.target.closest("#cards .card");
    if (card) { const sym = card.dataset.s || card.querySelector(".c-sym")?.textContent?.trim(); if (sym) loadMain(sym); }
  });
  setTimeout(() => loadMain("NVDA"), 500);
})();
