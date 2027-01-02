(function () {
  window.openStockChart = async function (sym) {
    window._curSym = sym;

    let box = document.getElementById("inline-stock-chart-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "inline-stock-chart-box";
      box.style.cssText = "background:#090e17;border:1.5px solid #30d158;border-radius:18px;padding:16px;margin-bottom:14px;box-shadow:0 12px 35px rgba(0,0,0,.85);direction:rtl";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
          <div style="display:flex;align-items:center;gap:10px">
            <span id="ic-logo"></span>
            <div>
              <b id="ic-title" style="color:#ffffff;font-size:1.15rem">טוען גרף...</b>
              <div id="ic-ils" style="color:#34d399;font-family:monospace;font-size:.85rem;font-weight:800"></div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <div id="ic-stats" style="display:flex;gap:10px;font-family:monospace;font-size:.78rem;color:#cbd5e1"></div>
            <button onclick="document.getElementById('inline-stock-chart-box').style.display='none'" style="background:#2c2c2e;border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:900">✕</button>
          </div>
        </div>
        <svg id="ic-svg" viewBox="0 0 720 210" style="width:100%;height:215px;background:#040811;border-radius:12px;border:1px solid #162033"></svg>
        <div id="div-10y-history-box" style="margin-top:12px;padding-top:12px;border-top:1px solid #1e293b"></div>
      `;
    }

    const activePanel = ["v-div", "v-watch", "view-ext", "v-mag7", "v-sec"].map(id => document.getElementById(id)).find(el => el && el.style.display !== "none");
    if (activePanel) {
      activePanel.insertBefore(box, activePanel.firstChild);
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    const fxRate = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);

    // טעינת מחיר חי וגרף
    try {
      const d = await (await fetch("/api/live?symbol=" + encodeURIComponent(sym) + "&t=" + Date.now())).json();
      const p = Number(d.price) || 0;
      const c = d.prev ? ((p / d.prev - 1) * 100) : 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";
      box.style.borderColor = clr;
      document.getElementById("ic-logo").innerHTML = typeof window.getTickerBadge === "function" ? window.getTickerBadge(sym) : "";
      document.getElementById("ic-title").innerHTML = sym + " $" + p.toFixed(2) + " <span style=\"color:" + clr + ";direction:ltr;unicode-bidi:isolate\">(" + (c >= 0 ? "+" : "") + c.toFixed(2) + "%)</span>";
      document.getElementById("ic-ils").textContent = "שווי בשקלים: ₪" + (p * fxRate).toFixed(2);
      document.getElementById("ic-stats").innerHTML = "<span>גבוה: <b style=\"color:#30d158\">$" + (d.high || 0).toFixed(2) + "</b></span><span>נמוך: <b style=\"color:#ff453a\">$" + (d.low || 0).toFixed(2) + "</b></span><span>סגירה: <b>$" + (d.prev || 0).toFixed(2) + "</b></span>";
      if (typeof window.renderProChart === "function") window.renderProChart(sym, "ic-svg");
    } catch {}

    // טעינת היסטוריית 10 שנות דיבידנדים במספרים ואחוזים
    const histBox = document.getElementById("div-10y-history-box");
    if (histBox) {
      histBox.innerHTML = "<div style=\"color:#38bdf8;font-size:.8rem;font-weight:800\">⏳ טוען נתוני העלאות דיבידנד 10 שנים אחורה עבור " + sym + "...</div>";
      try {
        const res = await (await fetch("/api/dividends?symbol=" + encodeURIComponent(sym) + "&t=" + Date.now())).json();
        const rows = (res && res.history) || [];
        if (!rows.length) {
          histBox.style.display = "none";
        } else {
          histBox.style.display = "block";
          const cards = rows.map(r => {
            const up = r.pct >= 0;
            const col = up ? "#30d158" : "#ff453a";
            return "<div style=\"background:#14171f;border:1px solid #262934;border-radius:10px;padding:7px 9px;text-align:center;min-width:82px;flex:1\"><div style=\"color:#94a3b8;font-family:monospace;font-size:.74rem;font-weight:800\">" + r.year + "</div><div style=\"color:#ffffff;font-family:monospace;font-size:.95rem;font-weight:900;margin:2px 0;direction:ltr\">$" + r.amount.toFixed(2) + "</div><div style=\"color:" + col + ";font-family:monospace;font-size:.74rem;font-weight:900;direction:ltr;unicode-bidi:isolate\">" + (up ? "+" : "") + r.pct.toFixed(2) + "%</div></div>";
          }).join("");
          histBox.innerHTML = "<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px\"><b style=\"color:#facc15;font-size:.88rem\">📊 היסטוריית העלאות דיבידנד שנתיות (" + sym + " • 10 שנים אחורה)</b><small style=\"color:#8e8e93\">תשלום שנתי למניה ($) ושיעור העלאה (%)</small></div><div style=\"display:flex;gap:6px;flex-wrap:wrap;direction:ltr\">" + cards + "</div>";
        }
      } catch { histBox.style.display = "none"; }
    }
  };
})();