(function () {
  const SECTOR_MAP = [
    { name: "טכנולוגיה ושבבים", etf: "SOXX", idx: ["QQQ", "SPY", "XLK"], peers: ["NVDA", "AMD", "AVGO", "TSM", "ASML", "MSFT", "AAPL", "QCOM", "TXN", "CRM"] },
    { name: "תשתיות ומים",      etf: "XLU",  idx: ["SPY", "DIA", "XLU"], peers: ["AWR", "SJW", "CWT", "NEE", "NWN", "BKH", "SO", "DUK", "AEP"] },
    { name: "צריכה ומזון",      etf: "XLP",  idx: ["SPY", "DIA", "XLP"], peers: ["KO", "PEP", "PG", "WMT", "COST", "CL", "KMB", "TGT", "MCD", "MO"] },
    { name: "בריאות ופארמה",    etf: "XLV",  idx: ["SPY", "DIA", "XLV"], peers: ["JNJ", "ABBV", "UNH", "AMGN", "MDT", "BDX", "LLY", "PFE", "MRK"] },
    { name: "פיננסים ובנקים",   etf: "XLF",  idx: ["SPY", "DIA", "XLF"], peers: ["JPM", "BLK", "V", "MA", "SPGI", "AFL", "CINF", "TROW", "BEN"] },
    { name: "אנרגיה וגז",      etf: "XLE",  idx: ["SPY", "DIA", "XLE"], peers: ["XOM", "CVX", "COP", "SLB", "EOG", "OXY", "MPC", "PSX"] },
    { name: "תעשייה וביטחון",   etf: "XLI",  idx: ["SPY", "DIA", "XLI"], peers: ["CAT", "DE", "LMT", "HON", "GE", "UPS", "DOV", "PH", "EMR", "MMM"] },
    { name: "נדל\"ן מניב",      etf: "XLRE", idx: ["SPY", "IYR", "XLRE"],peers: ["O", "VICI", "FRT", "AMT", "PLD", "SPG", "WELL", "DLR"] },
    { name: "תקשורת ודיגיטל",   etf: "XLC",  idx: ["QQQ", "SPY", "XLC"], peers: ["META", "GOOGL", "NFLX", "DIS", "T", "VZ", "TMUS", "CMCSA"] },
    { name: "רכב וצריכה מחזורית",etf: "XLY",  idx: ["QQQ", "SPY", "XLY"], peers: ["TSLA", "AMZN", "HD", "LOW", "NKE", "SBUX", "BKNG"] }
  ];

  function getGroup(sym) {
    const s = sym.toUpperCase();
    for (const g of SECTOR_MAP) {
      if (g.peers.includes(s) || g.etf === s) return g;
    }
    return SECTOR_MAP[0];
  }

  window.renderUniversalArbitrage = async function (sym) {
    const chartBox = document.getElementById("lm-extra-slot") || document.getElementById("inline-stock-chart-box");
    if (!chartBox) return;

    let arbBox = document.getElementById("universal-arb-box");
    if (!arbBox) {
      arbBox = document.createElement("div");
      arbBox.id = "universal-arb-box";
      arbBox.style.cssText = "margin-top:12px;padding-top:12px;border-top:1px solid rgba(96,165,250,0.28)";
      chartBox.appendChild(arbBox);
    }

    const grp = getGroup(sym);
    arbBox.innerHTML = `<div style="color:#38bdf8;font-size:.82rem;font-weight:800">⚡ מחשב ארביטראז׳ חי עבור ${sym} מול סקטור ${grp.name} ומדדי השוק...</div>`;

    try {
      const baseRes = await (await fetch("/api/live?symbol=" + encodeURIComponent(sym) + "&t=" + Date.now())).json();
      if (!baseRes || !baseRes.price || !baseRes.prev) return;
      const baseChg = ((baseRes.price / baseRes.prev) - 1) * 100;

      const compareList = Array.from(new Set([...grp.idx, ...grp.peers.filter(p => p !== sym).slice(0, 6)]));
      const results = await Promise.all(compareList.map(async target => {
        try {
          const q = await (await fetch("/api/live?symbol=" + encodeURIComponent(target) + "&t=" + Date.now())).json();
          if (!q || !q.price || !q.prev) return null;
          const tChg = ((q.price / q.prev) - 1) * 100;
          const spread = baseChg - tChg;
          const z = Number((spread / 1.15).toFixed(2));
          const isIdx = grp.idx.includes(target);
          return { target, tChg, spread, z, isIdx };
        } catch { return null; }
      }));

      const valid = results.filter(Boolean).sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
      if (!valid.length) return;

      const rowsHtml = valid.map(r => {
        const pct = Math.min(100, Math.max(12, (Math.abs(r.z) / 2.2) * 100));
        const isLong = r.z <= -1.25;
        const isShort = r.z >= 1.25;
        const badge = isLong
          ? `<span style="background:rgba(48,209,88,.18);color:#30d158;padding:2px 7px;border-radius:6px;font-weight:900;font-size:.72rem">▲ LONG</span>`
          : isShort
            ? `<span style="background:rgba(255,69,58,.18);color:#ff453a;padding:2px 7px;border-radius:6px;font-weight:900;font-size:.72rem">▼ SHORT</span>`
            : `<span style="background:rgba(148,163,184,.14);color:#94a3b8;padding:2px 7px;border-radius:6px;font-weight:800;font-size:.72rem">ניטרלי</span>`;
        const barCol = r.z <= 0 ? "#30d158" : "#ff453a";
        const tag = r.isIdx ? `<small style="color:#facc15;font-size:.66rem;margin-right:4px">[מדד/ETF]</small>` : "";

        return `
          <div onclick="window.openStockChart('${r.target}')" style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#0d1528;border:1px solid rgba(96,165,250,0.2);padding:7px 10px;border-radius:10px;cursor:pointer">
            <div style="min-width:135px;font-family:monospace;font-size:.82rem;color:#fff">
              <b>${sym}/${r.target}</b> ${tag}
              <span style="color:#94a3b8;font-size:.74rem;direction:ltr;unicode-bidi:isolate">(Z: ${r.z >= 0 ? "+" : ""}${r.z.toFixed(2)})</span>
            </div>
            <div style="flex:1;height:6px;background:#1e293b;border-radius:99px;overflow:hidden;max-width:140px">
              <div style="width:${pct}%;height:100%;background:${barCol}"></div>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-family:monospace;font-size:.74rem;color:${barCol};direction:ltr;unicode-bidi:isolate">פער: ${r.spread >= 0 ? "+" : ""}${r.spread.toFixed(2)}%</span>
              ${badge}
            </div>
          </div>
        `;
      }).join("");

      arbBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <b style="color:#38bdf8;font-size:.9rem">⚡ ארביטראז׳ בזמן אמת: ${sym} מול מדדי השוק וסקטור ${grp.name}</b>
          <small style="color:#94a3b8">Z שלילי = מניה זולה יחסית למדד (LONG) • Z חיובי = יקרה יחסית (SHORT)</small>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:6px">${rowsHtml}</div>
      `;
    } catch {
      arbBox.innerHTML = "";
    }
  };

  const prevOpen = window.openStockChart;
  const prevLeumi = window.openLeumiChart; if (typeof prevLeumi === "function") { window.openLeumiChart = async function(sym) { await prevLeumi.apply(this, arguments); setTimeout(() => window.renderUniversalArbitrage(sym), 200); }; }
  if (typeof prevOpen === "function") {
    window.openStockChart = async function (sym) {
      await prevOpen.apply(this, arguments);
      window.renderUniversalArbitrage(sym);
    };
  }
})();
