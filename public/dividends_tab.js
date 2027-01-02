(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || document.getElementById("tab-div")) return;

  const DIV_20 = [
    { sym: "AWR",  name: "American States Water", years: 72, yld: 2.35, ann: 1.86, sec: "תשתיות מים" },
    { sym: "DOV",  name: "Dover Corp",            years: 71, yld: 1.15, ann: 2.08, sec: "תעשייה" },
    { sym: "GPC",  name: "Genuine Parts",         years: 70, yld: 3.35, ann: 4.12, sec: "חלפי רכב" },
    { sym: "PG",   name: "Procter & Gamble",      years: 70, yld: 2.45, ann: 4.10, sec: "צריכה בסיסית" },
    { sym: "PH",   name: "Parker-Hannifin",       years: 70, yld: 1.05, ann: 6.60, sec: "תעשייה" },
    { sym: "EMR",  name: "Emerson Electric",      years: 69, yld: 1.75, ann: 2.12, sec: "אוטומציה" },
    { sym: "MMM",  name: "3M Company",            years: 68, yld: 2.15, ann: 2.92, sec: "תעשייה" },
    { sym: "CINF", name: "Cincinnati Financial",  years: 66, yld: 2.40, ann: 3.36, sec: "ביטוח" },
    { sym: "KO",   name: "Coca-Cola",             years: 64, yld: 3.10, ann: 2.04, sec: "משקאות" },
    { sym: "JNJ",  name: "Johnson & Johnson",     years: 64, yld: 3.25, ann: 5.04, sec: "בריאות" },
    { sym: "CL",   name: "Colgate-Palmolive",     years: 63, yld: 2.25, ann: 2.04, sec: "צריכה בסיסית" },
    { sym: "LOW",  name: "Lowe's Companies",      years: 62, yld: 1.95, ann: 4.68, sec: "קמעונאות" },
    { sym: "HRL",  name: "Hormel Foods",          years: 60, yld: 3.65, ann: 1.16, sec: "מזון" },
    { sym: "ABBV", name: "AbbVie Inc.",           years: 54, yld: 3.45, ann: 6.56, sec: "ביופארמה" },
    { sym: "PEP",  name: "PepsiCo",               years: 54, yld: 3.55, ann: 5.48, sec: "מזון ומשקאות" },
    { sym: "WMT",  name: "Walmart",               years: 53, yld: 0.95, ann: 0.94, sec: "קמעונאות" },
    { sym: "MO",   name: "Altria Group",          years: 56, yld: 7.45, ann: 4.16, sec: "צריכה" },
    { sym: "O",    name: "Realty Income",         years: 31, yld: 5.65, ann: 3.22, sec: "נדל\"ן מניב" },
    { sym: "XOM",  name: "Exxon Mobil",           years: 43, yld: 3.40, ann: 3.96, sec: "אנרגיה" },
    { sym: "CVX",  name: "Chevron Corp",          years: 39, yld: 4.35, ann: 6.84, sec: "אנרגיה" }
  ];

  const btn = document.createElement("button");
  btn.id = "tab-div";
  btn.className = "tab-btn";
  btn.textContent = "💰 מניות דיבידנד (20)";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-div";
  panel.className = "panel";
  panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
      <div>
        <h2 style="color:#ffffff;margin:0;font-size:1.08rem">💰 20 מניות הדיבידנד הוותיקות והגדולות (Dividend Kings & Aristocrats)</h2>
        <small style="color:#8e8e93">לחץ על כל חברה לצפייה בגרף החי • ממוין לפי ותק חלוקה רצוף</small>
      </div>
      <span id="div-clk" style="color:#30d158;font-family:monospace;font-size:.8rem;font-weight:800">● נתונים חיים</span>
    </div>
    <div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
      <table class="ext-tbl">
        <thead>
          <tr>
            <th>#</th>
            <th>חברה</th>
            <th>ותק חלוקה</th>
            <th>תשואת דיבידנד</th>
            <th>דיבידנד שנתי</th>
            <th>שער ($)</th>
            <th>שווי (₪)</th>
            <th>שינוי יומי</th>
            <th>סקטור</th>
          </tr>
        </thead>
        <tbody id="div-body"></tbody>
      </table>
    </div>
  `;

  window.renderDividends = async function () {
    const tbody = document.getElementById("div-body");
    if (!tbody) return;

    const fxRate = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);

    const rowsData = await Promise.all(DIV_20.map(async (item, idx) => {
      try {
        const q = await (await fetch("/api/live?symbol=" + item.sym + "&t=" + Date.now())).json();
        return { ...item, idx: idx + 1, price: Number(q?.price) || 0, prev: Number(q?.prev) || 0 };
      } catch {
        return { ...item, idx: idx + 1, price: 0, prev: 0 };
      }
    }));

    tbody.innerHTML = rowsData.map(m => {
      const c = (m.price && m.prev) ? ((m.price / m.prev - 1) * 100) : 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";
      const badge = typeof window.getTickerBadge === "function" ? window.getTickerBadge(m.sym) : "";
      const yldCol = m.yld >= 4.0 ? "#facc15" : "#30d158";

      return `<tr style="cursor:pointer" onclick="window.openStockChart('${m.sym}')">
        <td style="color:#8e8e93;font-family:monospace">${m.idx}</td>
        <td>
          <div style="display:inline-flex;align-items:center;gap:8px">
            ${badge}
            <div>
              <b style="color:#ffffff;font-family:monospace;font-size:.95rem;display:block">${m.sym}</b>
              <small style="color:#94a3b8;font-size:.72rem">${m.name}</small>
            </div>
          </div>
        </td>
        <td><span style="background:rgba(250,204,21,0.16);border:1px solid rgba(250,204,21,0.5);color:#facc15;padding:3px 8px;border-radius:8px;font-weight:900;font-size:.8rem">🏆 ${m.years} שנים</span></td>
        <td style="color:${yldCol};font-family:monospace;font-weight:900;font-size:.92rem;direction:ltr">${m.yld.toFixed(2)}%</td>
        <td style="color:#ffffff;font-family:monospace;direction:ltr">$${m.ann.toFixed(2)}</td>
        <td><b style="color:#ffffff;font-family:monospace">${m.price ? "$" + m.price.toFixed(2) : "—"}</b></td>
        <td style="color:#ffffff;font-weight:800;font-family:monospace">${m.price ? "₪" + (m.price * fxRate).toFixed(2) : "—"}</td>
        <td style="color:${clr};font-family:monospace;font-weight:900;direction:ltr;unicode-bidi:isolate">${m.price ? ((c >= 0 ? "+" : "") + c.toFixed(2) + "%") : "—"}</td>
        <td style="color:#cbd5e1;font-size:.78rem">${m.sec}</td>
      </tr>`;
    }).join("");

    const clk = document.getElementById("div-clk");
    if (clk) clk.textContent = "● עודכן " + new Date().toLocaleTimeString("he-IL");
  };

  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem", "v-mag7", "v-watch", "v-div"].forEach(id => {
      const p = document.getElementById(id);
      if (p) p.style.display = "none";
    });
    panel.style.display = "block";
    window.renderDividends();
  });

  document.querySelectorAll(".tab-btn").forEach(b => {
    if (b.id !== "tab-div") {
      b.addEventListener("click", () => { panel.style.display = "none"; });
    }
  });
})();
