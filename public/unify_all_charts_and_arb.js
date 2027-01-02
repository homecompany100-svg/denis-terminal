(function () {
  // 1. הפניה אחידה של כל לחיצה על מניה בכל הטבלאות והכרטיסיות לגרף הפרו המרכזי
  function openUnifiedProChart(sym) {
    const s = (sym || "").toUpperCase().trim();
    if (!s) return;
    window._curSym = s;
    const isMobile = document.body.classList.contains("il-market-active") || window.innerWidth <= 900 || ("ontouchstart" in window && window.innerWidth <= 1024);
    if (isMobile && typeof window.openLeumiChart === "function") {
      window.openLeumiChart(s);
    } else if (typeof window.openStockChart === "function") {
      window.openStockChart(s);
      const box = document.getElementById("inline-stock-chart-box");
      if (box) { box.style.display = "block"; box.scrollIntoView({ behavior: "smooth", block: "center" }); }
    }
    setTimeout(() => {
      if (typeof window.renderUniversalArbitrage === "function") {
        window.renderUniversalArbitrage(s);
      }
    }, 180);
  }
  window.openUnifiedProChart = openUnifiedProChart;

  // 2. יירוט לחיצות על שורות מניות בכל הלשוניות (דיבידנדים, 7 הגדולות, סקטורים, מעקב, מסחר מאוחר)
  document.addEventListener("click", function (ev) {
    if (ev.target.closest("button, input, a, .tab-btn, #bull-search-modal, #inline-stock-chart-box, #leumi-mobile-modal")) return;
    const row = ev.target.closest("tr, .card");
    if (!row) return;
    const symEl = row.querySelector("b, .sym, td:first-child");
    const raw = (symEl?.textContent || "").trim();
    const match = raw.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    if (match && match[1] && !["USD", "EUR", "ILS", "DOW", "NDX"].includes(match[1])) {
      ev.preventDefault();
      ev.stopPropagation();
      openUnifiedProChart(match[1]);
    }
  }, true);

  // 3. הבטחת ארביטראז' חי גם למניות שלא הוגדרו מראש ברשימת הסקטורים
  const origRenderArb = window.renderUniversalArbitrage;
  window.renderUniversalArbitrage = async function (sym) {
    const s = (sym || window._curSym || "NVDA").toUpperCase();
    if (typeof origRenderArb === "function") {
      await origRenderArb(s);
    }
    const slot = document.getElementById("lm-extra-slot") || document.getElementById("inline-stock-chart-box");
    if (slot && !slot.querySelector("#universal-arb-box")) {
      const box = document.createElement("div");
      box.id = "universal-arb-box";
      box.style.cssText = "margin-top:12px;background:rgba(13,20,36,0.92);border:1px solid rgba(250,204,21,0.35);border-radius:14px;padding:12px;direction:rtl";
      box.innerHTML = `<div style="color:#facc15;font-weight:900;font-size:.88rem;margin-bottom:8px">⚡ ארביטראז׳ בזמן אמת: ${s} מול מדדי השוק (${/\.TA$/i.test(s) ? "ת״א 35 / ת״א 125 / ת״א 90" : "SPY / QQQ / DIA"})</div><div id="arb-fallback-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;font-family:monospace;font-size:.78rem;color:#cbd5e1">טוען נתוני השוואה...</div>`;
      slot.appendChild(box);
      try {
        const isIL = /\.TA$/i.test(s);
        const syms = isIL ? [s, "TA35.TA", "TA125.TA", "TA90.TA"] : [s, "SPY", "QQQ", "DIA"];
        const resAll = await Promise.all(syms.map(x => fetch("/api/live?symbol=" + encodeURIComponent(x) + "&range=1d&interval=5m").then(r => r.json())));
        const basePct = resAll[0]?.prev ? ((resAll[0].price / resAll[0].prev - 1) * 100) : 0;
        const grid = box.querySelector("#arb-fallback-grid");
        grid.innerHTML = resAll.slice(1).map(item => {
          const mPct = item?.prev ? ((item.price / item.prev - 1) * 100) : 0;
          const gap = (basePct - mPct).toFixed(2);
          return `<div style="background:#131c31;padding:8px;border-radius:10px;border:1px solid rgba(148,163,184,0.2)"><b>${s} / ${item.symbol}</b><br><span style="color:${gap <= 0 ? "#30d158" : "#fb7185"}">פער יומי: ${gap > 0 ? "+" : ""}${gap}%</span></div>`;
        }).join("");
      } catch {}
    }
  };
})();
