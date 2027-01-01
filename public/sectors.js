(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || !window.SEC_DATA) return;

  const btn = document.createElement("button");
  btn.id = "tab-sec"; btn.className = "tab-btn";
  btn.textContent = "🌐 11 הסקטורים • טרייד פרו";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-sec"; panel.className = "panel"; panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • לחץ על מניה לפתיחת גרף מסחר מלא"), badge);

  const secGrid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:14px");

  // אזור טרמינל המסחר של המניה
  const tradeBox = el("div", "background:#050a14;border:1.5px solid rgba(250,204,21,.45);border-radius:14px;padding:12px;margin-bottom:14px;box-shadow:0 12px 30px rgba(0,0,0,.7)");
  const topBar = el("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #132234");
  const titleBox = el("div", "display:flex;align-items:center;gap:10px");
  const priceBox = el("div", "display:flex;gap:12px;font-family:monospace;font-size:.88rem;align-items:center");
  topBar.append(titleBox, priceBox);

  const ohlcBar = el("div", "display:flex;gap:14px;flex-wrap:wrap;font-family:monospace;font-size:.76rem;color:#94a3b8;margin-bottom:8px");
  const chartDiv = el("div", "width:100%;height:310px;border-radius:10px;overflow:hidden;border:1px solid #132234");
  tradeBox.append(topBar, ohlcBar, chartDiv);

  const stkGrid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:9px");
  panel.append(head, secGrid, tradeBox, stkGrid);

  let tvChart = null, candleSeries = null, volSeries = null, emaSeries = null, curSec = "XLK";

  function initTV() {
    if (tvChart || !window.LightweightCharts) return;
    tvChart = window.LightweightCharts.createChart(chartDiv, {
      layout: { background: { color: "#040811" }, textColor: "#94a3b8" },
      grid: { vertLines: { color: "#0d1726" }, horzLines: { color: "#0d1726" } },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: "#1e293b" },
      timeScale: { borderColor: "#1e293b", timeVisible: true }
    });
    candleSeries = tvChart.addCandlestickSeries({
      upColor: "#10b981", downColor: "#f43f5e", borderVisible: false,
      wickUpColor: "#34d399", wickDownColor: "#fb7185"
    });
    emaSeries = tvChart.addLineSeries({ color: "#facc15", lineWidth: 1.8, priceLineVisible: false });
    volSeries = tvChart.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "" });
    volSeries.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    new ResizeObserver(() => tvChart.applyOptions({ width: chartDiv.clientWidth })).observe(chartDiv);
  }

  async function openStock(sym, co, cap) {
    document.querySelectorAll(".stk-box").forEach(x => x.classList.toggle("sel", x.dataset.s === sym));
    titleBox.textContent = "";
    const logo = document.createElement("img"); logo.src = "/logos/" + sym + ".svg";
    logo.style.cssText = "width:28px;height:28px;border-radius:7px;background:#0a121e;padding:3px;object-fit:contain";
    logo.onerror = () => { logo.style.display = "none"; };
    titleBox.append(logo, el("b", "color:#facc15;font-size:1.1rem;font-family:monospace", sym), el("span", "color:#cbd5e1;font-size:.86rem", co + " • " + cap));
    priceBox.textContent = "טוען נתוני מסחר..."; ohlcBar.textContent = "";

    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + sym)).json();
      const px = Number(d.price || 0), ch = Number(d.changePct || 0), up = ch >= 0;
      const col = up ? "#34d399" : "#fb7185";
      priceBox.textContent = "";
      priceBox.append(
        el("b", "color:#fff;font-size:1.15rem", "$" + px.toFixed(2)),
        el("span", "color:" + col + ";font-weight:900;background:rgba(255,255,255,.06);padding:2px 7px;border-radius:6px", (up ? "+" : "") + ch.toFixed(2) + "%"),
        el("span", "color:#6ee7b7;font-weight:800", "₪" + (px * rate).toFixed(2))
      );

      ohlcBar.textContent = "";
      ohlcBar.append(
        el("span", "", "פתיחה: $" + Number(d.prevClose || px).toFixed(2)),
        el("span", "color:#34d399", "גבוה: $" + Number(d.dayHigh || px).toFixed(2)),
        el("span", "color:#fb7185", "נמוך: $" + Number(d.dayLow || px).toFixed(2)),
        el("span", "color:#facc15", "EMA-9 (צהוב)")
      );

      initTV();
      const raw = d.pts || [];
      const seen = new Set(), candles = [], vols = [], emas = [];
      let emaVal = null;
      raw.forEach((p, idx) => {
        const t = Math.floor((p.t || (Date.now() - (raw.length - idx) * 300000)) / 1000);
        if (seen.has(t)) return;
        seen.add(t);
        const c = Number(p.c || px), o = Number(p.o || c), h = Number(p.h || Math.max(o, c)), l = Number(p.l || Math.min(o, c));
        candles.push({ time: t, open: o, high: h, low: l, close: c });
        vols.push({ time: t, value: Number(p.v || Math.abs(c - o) * 10000 + 5000), color: c >= o ? "rgba(16,185,129,.35)" : "rgba(244,63,94,.35)" });
        emaVal = emaVal === null ? c : c * 0.2 + emaVal * 0.8;
        emas.push({ time: t, value: emaVal });
      });
      if (candles.length && candleSeries) {
        candleSeries.setData(candles);
        volSeries.setData(vols);
        emaSeries.setData(emas);
        tvChart.timeScale().fitContent();
      }
    } catch {}
  }

  function openSec(k) {
    curSec = k; secGrid.textContent = ""; stkGrid.textContent = "";
    Object.entries(window.SEC_DATA).forEach(([key, [name, icon]]) => {
      const sel = key === curSec, c = el("div", "padding:9px 5px;text-align:center;cursor:pointer;border-radius:11px");
      c.className = "card" + (sel ? " sel" : "");
      c.onclick = () => openSec(key);
      c.append(el("div", "font-size:1.2rem", icon), el("div", "font-size:.75rem;font-weight:800;color:" + (sel ? "#facc15" : "#fff"), name), el("div", "font-size:.65rem;color:#94a3b8", key));
      secGrid.appendChild(c);
    });
    const [secName, , list] = window.SEC_DATA[curSec];
    badge.textContent = curSec + " • " + secName;
    const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
    list.forEach(([sym, co, cap], i) => {
      const box = el("div", "padding:10px;cursor:pointer;border-radius:12px;display:flex;flex-direction:column;gap:5px");
      box.className = "card stk-box"; box.dataset.s = sym;
      box.onclick = () => openStock(sym, co, cap);
      const r1 = el("div", "display:flex;justify-content:space-between;font-size:.7rem;font-family:monospace");
      const chEl = el("span", "color:#94a3b8;font-weight:800", "—");
      r1.append(el("span", "color:#facc15;font-weight:900", "#" + (i + 1) + " • " + cap), chEl);
      const r2 = el("div", "display:flex;align-items:center;gap:8px");
      const im = document.createElement("img"); im.src = "/logos/" + sym + ".svg";
      im.style.cssText = "width:26px;height:26px;border-radius:6px;background:#09111d;padding:2px;object-fit:contain";
      im.onerror = () => { im.style.display = "none"; };
      r2.append(im, el("b", "color:#fff;font-family:monospace", sym), el("span", "color:#94a3b8;font-size:.72rem", co));
      const r3 = el("div", "display:flex;justify-content:space-between;font-family:monospace;font-size:.84rem;border-top:1px solid rgba(255,255,255,.07);padding-top:5px");
      const pxEl = el("b", "color:#fff", "טוען..."), ilsEl = el("span", "color:#6ee7b7", "—");
      r3.append(pxEl, ilsEl);
      box.append(r1, r2, r3); stkGrid.appendChild(box);
      fetch("/api/live?symbol=" + sym).then(r => r.json()).then(d => {
        if (!d || !d.price) return;
        const px = Number(d.price), ch = Number(d.changePct || 0), up = ch >= 0;
        pxEl.textContent = "$" + px.toFixed(2); ilsEl.textContent = "₪" + (px * rate).toFixed(2);
        chEl.textContent = (up ? "+" : "") + ch.toFixed(2) + "%"; chEl.style.color = up ? "#34d399" : "#fb7185";
      }).catch(() => {});
    });
    if (list[0]) openStock(list[0][0], list[0][1], list[0][2]);
  }

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active");
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext");
    if (b.id === "tab-sec") { if (va) va.style.display = "none"; if (ve) ve.style.display = "none"; panel.style.display = "block"; openSec(curSec); }
    else { panel.style.display = "none"; }
  }));
})();
