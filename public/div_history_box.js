(function () {
  const origOpen = window.openStockChart;
  if (typeof origOpen !== "function") return;

  window.openStockChart = async function (sym) {
    await origOpen.apply(this, arguments);
    const chartBox = document.getElementById("inline-stock-chart-box");
    if (!chartBox) return;

    let histBox = document.getElementById("div-10y-history-box");
    if (!histBox) {
      histBox = document.createElement("div");
      histBox.id = "div-10y-history-box";
      histBox.style.cssText = "margin-top:12px;padding-top:12px;border-top:1px solid #1e293b";
      chartBox.appendChild(histBox);
    }

    histBox.innerHTML = `<div style="color:#38bdf8;font-size:.82rem;font-weight:800">⏳ טוען היסטוריית דיבידנדים 10 שנים אחורה עבור ${sym}...</div>`;

    try {
      const res = await (await fetch("/api/dividends?symbol=" + encodeURIComponent(sym) + "&t=" + Date.now())).json();
      const rows = (res && res.history) || [];
      if (!rows.length) {
        histBox.innerHTML = `<div style="color:#8e8e93;font-size:.8rem">לא נמצאו תשלומי דיבידנד היסטוריים למניה ${sym}</div>`;
        return;
      }

      const cardsHtml = rows.map(r => {
        const up = r.pct >= 0;
        const col = up ? "#30d158" : "#ff453a";
        const sign = (up ? "+" : "") + r.pct.toFixed(2) + "%";
        return `
          <div style="background:#14171f;border:1px solid #262934;border-radius:11px;padding:8px 10px;text-align:center;min-width:86px;flex:1">
            <div style="color:#94a3b8;font-family:monospace;font-size:.76rem;font-weight:800">${r.year}</div>
            <div style="color:#ffffff;font-family:monospace;font-size:.98rem;font-weight:900;margin:3px 0;direction:ltr">$${r.amount.toFixed(2)}</div>
            <div style="color:${col};font-family:monospace;font-size:.75rem;font-weight:900;direction:ltr;unicode-bidi:isolate">${sign}</div>
          </div>
        `;
      }).join("");

      histBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <b style="color:#facc15;font-size:.9rem">📊 היסטוריית העלאות דיבידנד שנתיות (${sym} • 10 שנים אחורה)</b>
          <small style="color:#8e8e93">סך דיבידנד שנתי למניה ($) ושיעור ההעלאה משנה קודמת (%)</small>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;direction:ltr">${cardsHtml}</div>
      `;
    } catch {
      histBox.innerHTML = "";
    }
  };
})();
