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
      `;
    }

    // הצבת הגרף בראש הלשונית הפתוחה כרגע (רשימת מעקב או מסחר מאוחר)
    const activePanel = ["v-watch", "view-ext", "v-mag7", "v-sec"].map(id => document.getElementById(id)).find(el => el && el.style.display !== "none");
    if (activePanel) {
      activePanel.insertBefore(box, activePanel.firstChild);
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    try {
      let fxRate = 3.38;
      const fxEl = document.getElementById("fx-usd");
      const mFx = fxEl && fxEl.textContent.match(/(\d+\.\d+)/);
      if (mFx) fxRate = parseFloat(mFx[1]);

      const d = await (await fetch("/api/live?symbol=" + sym + "&t=" + Date.now())).json();
      const p = Number(d.price) || 0;
      const c = d.prev ? ((p / d.prev - 1) * 100) : 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";

      box.style.borderColor = clr;
      document.getElementById("ic-logo").innerHTML = typeof window.getTickerBadge === "function" ? window.getTickerBadge(sym) : "";
      document.getElementById("ic-title").innerHTML = `${sym} $${p.toFixed(2)} <span style="color:${clr};direction:ltr;unicode-bidi:isolate">(${c >= 0 ? "+" : ""}${c.toFixed(2)}%)</span>`;
      document.getElementById("ic-ils").textContent = `שווי בשקלים: ₪${(p * fxRate).toFixed(2)}`;
      document.getElementById("ic-stats").innerHTML = `<span>גבוה: <b style="color:#30d158">$${(d.high || 0).toFixed(2)}</b></span><span>נמוך: <b style="color:#ff453a">$${(d.low || 0).toFixed(2)}</b></span><span>סגירה: <b>$${(d.prev || 0).toFixed(2)}</b></span>`;

      if (d.pts && d.pts.length > 2) {
        const pts = d.pts.slice(-60);
        const all = pts.flatMap(x => [x.h || x.c, x.l || x.c]);
        const mn = Math.min(...all), mx = Math.max(...all) || mn + 1;
        const toY = v => 188 - ((v - mn) / (mx - mn)) * 162, w = 635 / pts.length;

        const gr = [0, 0.5, 1].map(r => {
          const val = mx - r * (mx - mn), y = 26 + r * 162;
          return `<line x1="65" y1="${y}" x2="705" y2="${y}" stroke="#162033"/><text x="60" y="${y + 4}" fill="#94a3b8" font-size="11" font-family="monospace" text-anchor="end">$${val.toFixed(2)}</text>`;
        }).join("");

        const ly = toY(pts.at(-1).c);
        const ll = `<line x1="65" y1="${ly}" x2="705" y2="${ly}" stroke="${clr}" stroke-dasharray="4"/><rect x="4" y="${ly - 9}" width="58" height="18" rx="4" fill="${clr}"/><text x="33" y="${ly + 4}" fill="#040812" font-size="10.5" font-weight="900" font-family="monospace" text-anchor="middle">$${pts.at(-1).c.toFixed(2)}</text>`;

        const cs = pts.map((pt, i) => {
          const x = 68 + i * w + w / 2, o = pt.o || pt.c, cl = pt.c, col = cl >= o ? "#10b981" : "#f43f5e";
          const yT = toY(Math.max(o, cl)), yB = Math.max(yT + 2.5, toY(Math.min(o, cl)));
          return `<line x1="${x}" y1="${toY(pt.h || cl)}" x2="${x}" y2="${toY(pt.l || cl)}" stroke="${col}"/><rect x="${x - w * 0.34}" y="${yT}" width="${w * 0.68}" height="${yB - yT}" fill="${col}"/>`;
        }).join("");

        document.getElementById("ic-svg").innerHTML = gr + cs + ll;
      }
    } catch {}
  };
})();
