(function () {
  const SECTORS = {
    tech: { label: "טכנולוגיה ושבבים", syms: ["NVDA","AMD","AVGO","TSM","ASML","MSFT","AAPL","QCOM","TXN","CRM","QQQ"] },
    utils: { label: "תשתיות ומים", syms: ["AWR","SJW","CWT","NEE","NWN","BKH","SO","DUK","AEP","XLU"] },
    cons: { label: "צריכה ומזון", syms: ["KO","PEP","PG","WMT","COST","CL","KMB","TGT","MCD","MO","HRL","SYY","XLP"] },
    health: { label: "בריאות ופארמה", syms: ["JNJ","ABBV","UNH","AMGN","MDT","BDX","LLY","PFE","MRK","XLV"] },
    fin: { label: "פיננסים ובנקים", syms: ["JPM","BLK","V","MA","SPGI","AFL","CINF","TROW","BEN","CBSH","XLF"] },
    energy: { label: "אנרגיה", syms: ["XOM","CVX","COP","SLB","EOG","OXY","MPC","PSX","XLE"] },
    ind: { label: "תעשייה וביטחון", syms: ["CAT","DE","LMT","HON","GE","UPS","DOV","PH","EMR","MMM","ITW","SWK","XLI"] },
    reit: { label: "נדל\"ן מניב", syms: ["O","VICI","FRT","AMT","PLD","SPG","WELL","DLR","XLRE"] },
    comm: { label: "תקשורת ומדיה", syms: ["META","GOOGL","NFLX","DIS","T","VZ","TMUS","CMCSA","XLC"] }
  };

  function findSector(sym) {
    for (const s of Object.values(SECTORS)) {
      if (s.syms.includes(sym)) return s;
    }
    return SECTORS.tech;
  }

  window.refreshScannerFor = async function (sym) {
    const baseSym = (sym || window._curSym || "NVDA").toUpperCase();
    const sigsEl = document.getElementById("sigs");
    const cmpTitle = document.getElementById("cmpt");
    if (!sigsEl) return;

    const sec = findSector(baseSym);
    const targets = sec.syms.filter(s => s !== baseSym).slice(0, 10);

    try {
      const baseRes = await (await fetch("/api/live?symbol=" + baseSym + "&t=" + Date.now())).json();
      if (!baseRes || !baseRes.price || !baseRes.prev) return;
      const baseChg = ((baseRes.price / baseRes.prev) - 1) * 100;

      const rows = await Promise.all(targets.map(async peer => {
        try {
          const q = await (await fetch("/api/live?symbol=" + peer + "&t=" + Date.now())).json();
          if (!q || !q.price || !q.prev) return null;
          const pChg = ((q.price / q.prev) - 1) * 100;
          const spread = baseChg - pChg;
          const z = Number((spread / 1.15).toFixed(2));
          return { symbol: peer, z };
        } catch { return null; }
      }));

      const valid = rows.filter(Boolean).sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
      if (!valid.length) return;

      if (cmpTitle) cmpTitle.textContent = "ארביטראז׳ סקטור (" + sec.label + "): " + baseSym + " מול " + valid[0].symbol;

      sigsEl.innerHTML = valid.map(p => {
        const z = p.z;
        const pct = Math.min(100, Math.max(10, (Math.abs(z) / 2.2) * 100));
        const badge = z <= -1.49 ? "<span class=\"long\">▲ LONG</span>" : z >= 1.49 ? "<span class=\"short\">▼ SHORT</span>" : "<span class=\"wait\">ניטרלי</span>";
        const barCol = z <= 0 ? "#10b981" : "#f43f5e";
        return "<div class=\"sig\" style=\"cursor:pointer\" onclick=\"window.openStockChart('" + p.symbol + "')\"><span><b>" + baseSym + "/" + p.symbol + "</b> (Z:" + z.toFixed(2) + ")</span><div class=\"bar-w\"><div class=\"bar-f\" style=\"width:" + pct + "%;background:" + barCol + "\"></div></div>" + badge + "</div>";
      }).join("");
    } catch {}
  };

  setInterval(() => {
    const ltTxt = (document.getElementById("lt")?.textContent || "").match(/מחיר חי:\s*([A-Z0-9.-]+)/);
    const active = (ltTxt && ltTxt[1]) || window._curSym || "NVDA";
    window.refreshScannerFor(active);
  }, 4000);
})();