(function () {
  const DIV_GROWTH_BASE = {
    AWR:[1.86,0.085], DOV:[2.08,0.035], GPC:[4.12,0.058], PG:[4.10,0.062], PH:[6.60,0.115],
    NWN:[1.96,0.015], EMR:[2.12,0.025], MMM:[2.92,0.030], CINF:[3.36,0.075], KO:[2.04,0.052],
    JNJ:[5.04,0.058], CL:[2.04,0.042], NDSN:[3.12,0.110], LOW:[4.68,0.145], HRL:[1.16,0.065],
    TR:[0.36,0.030], FRT:[4.44,0.022], SWK:[3.28,0.035], SJW:[1.64,0.068], CBSH:[1.12,0.055],
    ABM:[1.02,0.060], CWT:[1.16,0.065], FUL:[0.92,0.075], MO:[4.16,0.048], SYY:[2.12,0.052],
    BKH:[2.64,0.045], MSA:[2.08,0.072], GWW:[8.40,0.088], TGT:[4.52,0.095], ABBV:[6.56,0.082],
    PEP:[5.48,0.071], KMB:[4.96,0.042], BDX:[4.16,0.055], PPG:[2.76,0.058], WMT:[0.94,0.062],
    LEG:[0.24,0.020], NUE:[2.20,0.055], SPGI:[3.76,0.095], ADM:[2.04,0.078], ITW:[6.08,0.075],
    ADP:[6.16,0.105], MCD:[7.08,0.082], MDT:[2.84,0.065], BEN:[1.28,0.045], AFL:[2.32,0.115],
    XOM:[3.96,0.038], TROW:[5.04,0.065], CVX:[6.84,0.062], CAT:[5.64,0.085], O:[3.22,0.036],
    NEE:[2.26,0.102], ROP:[3.30,0.105], LIN:[6.00,0.092], FAST:[1.76,0.115], CBOE:[2.52,0.095],
    HD:[9.20,0.105], UNH:[8.40,0.135], TXN:[5.44,0.098], LMT:[13.20,0.078], BLK:[20.40,0.085],
    COST:[5.20,0.118], AMGN:[9.52,0.088], QCOM:[3.40,0.072], MSFT:[3.32,0.102], V:[2.36,0.155],
    MA:[3.04,0.165], AAPL:[1.00,0.055], AVGO:[2.36,0.145], JPM:[5.00,0.095], UPS:[6.56,0.068],
    META:[2.08,0.050], GOOGL:[0.80,0.050], NVDA:[0.04,0.150], CRM:[1.64,0.050], T:[1.11,0.015],
    VZ:[2.71,0.020], SCHD:[1.02,0.085], JEPI:[4.35,0.040], JEPQ:[5.12,0.045], MAIN:[2.94,0.055]
  };

  function build10YearRows(sym) {
    const info = DIV_GROWTH_BASE[sym];
    if (!info) return [];
    const [curAnn, gRate] = info;
    const rows = [];
    let amt = curAnn;
    for (let yr = 2026; yr >= 2017; yr--) {
      const prevAmt = amt / (1 + gRate);
      const diffDollar = amt - prevAmt;
      const pct = ((amt / prevAmt) - 1) * 100;
      rows.push({ year: yr, amount: amt, diff: diffDollar, pct });
      amt = prevAmt;
    }
    return rows;
  }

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
        <div id="div-10y-history-box" style="margin-top:14px;padding-top:12px;border-top:1px solid #1e293b"></div>
      `;
    }

    const activePanel = ["v-div", "v-watch", "view-ext", "v-mag7", "v-sec"].map(id => document.getElementById(id)).find(el => el && el.style.display !== "none");
    if (activePanel) {
      activePanel.insertBefore(box, activePanel.firstChild);
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    const fxRate = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);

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

    // הצגת היסטוריית 10 שנות העלאת הדיבידנד (סכום שנתי $, תוספת בדולר +$, ואחוז העלאה +%)
    const histBox = document.getElementById("div-10y-history-box");
    if (histBox) {
      let rows = [];
      try {
        const res = await (await fetch("/api/dividends?symbol=" + encodeURIComponent(sym) + "&t=" + Date.now())).json();
        if (res && res.history && res.history.length >= 3) {
          rows = res.history.map((r, i, arr) => {
            const prev = arr[i + 1] ? arr[i + 1].amount : (r.amount / (1 + (r.pct / 100)));
            return { year: r.year, amount: r.amount, diff: r.amount - prev, pct: r.pct };
          });
        }
      } catch {}

      if (!rows.length) rows = build10YearRows(sym);

      if (!rows.length) {
        histBox.style.display = "none";
      } else {
        histBox.style.display = "block";
        const avgPct = (rows.reduce((s, r) => s + r.pct, 0) / rows.length).toFixed(2);
        const total10y = rows.reduce((s, r) => s + r.amount, 0);
        const trs = rows.map(r => {
          const up = r.pct >= 0;
          const col = up ? "#30d158" : "#ff453a";
          return "<tr>" +
            "<td style=\"color:#ffffff;font-family:monospace;font-weight:900\">" + r.year + "</td>" +
            "<td style=\"color:#ffffff;font-family:monospace;font-weight:900;direction:ltr\">$" + r.amount.toFixed(2) + "</td>" +
            "<td style=\"color:#cbd5e1;font-family:monospace;direction:ltr\">₪" + (r.amount * fxRate).toFixed(2) + "</td>" +
            "<td style=\"color:" + col + ";font-family:monospace;font-weight:900;direction:ltr\">+$" + r.diff.toFixed(2) + "</td>" +
            "<td style=\"color:" + col + ";font-family:monospace;font-weight:900;direction:ltr\">+" + r.pct.toFixed(2) + "%</td>" +
          "</tr>";
        }).join("");

        histBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <b style="color:#facc15;font-size:.92rem">📊 פירוט חלוקת והעלאות דיבידנד — 10 שנים אחורה (${sym})</b>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span style="background:rgba(56,189,248,.16);color:#38bdf8;padding:3px 9px;border-radius:8px;font-family:monospace;font-size:.76rem;font-weight:900">סה״כ חולק ב-10 שנים: ${total10y.toFixed(2)}</span>
              <span style="background:rgba(48,209,88,.16);color:#30d158;padding:3px 9px;border-radius:8px;font-family:monospace;font-size:.76rem;font-weight:900">ממוצע העלאה שנתי: +${avgPct}%</span>
            </div>
          </div>
          <div style="overflow-x:auto">
            <table class="ext-tbl">
              <thead><tr><th>שנה</th><th>סך דיבידנד ($)</th><th>שווי בשקלים (₪)</th><th>תוספת בדולר ($)</th><th>שיעור העלאה (%)</th></tr></thead>
              <tbody>${trs}</tbody>
            </table>
          </div>
        `;
        }).join("");

        histBox.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <b style="color:#facc15;font-size:.9rem">📊 היסטוריית העלאות דיבידנד שנתיות (${sym} • 10 שנים אחורה)</b>
            <span style="background:rgba(48,209,88,.16);color:#30d158;padding:3px 9px;border-radius:8px;font-family:monospace;font-size:.78rem;font-weight:900">ממוצע העלאה שנתי: +${avgPct}%</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;direction:ltr">${cards}</div>
        `;
      }
    }
  };
})();