(function () {
  const PEERS = ["NVDA", "AMD", "AVGO", "TSM", "ASML", "MSFT", "META", "GOOGL", "QQQ", "SOXX", "SMH"];

  window.refreshScannerFor = async function (sym) {
    const baseSym = (sym || window._curSym || "NVDA").toUpperCase();
    const sigsEl = document.getElementById("sigs");
    const cmpTitle = document.getElementById("cmpt");
    if (!sigsEl || baseSym === "NVDA") return;

    try {
      const baseRes = await (await fetch("/api/live?symbol=" + baseSym + "&t=" + Date.now())).json();
      if (!baseRes || !baseRes.price || !baseRes.prev) return;
      const baseChg = ((baseRes.price / baseRes.prev) - 1) * 100;

      const targets = PEERS.filter(s => s !== baseSym);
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

      if (cmpTitle) cmpTitle.textContent = "השוואת תשואה מצטברת: " + baseSym + " מול " + valid[0].symbol;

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
    if (active !== "NVDA") window.refreshScannerFor(active);
  }, 3000);
})();