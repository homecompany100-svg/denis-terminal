(function () {
  const FX_MAP = {
    "fx-usd": { sym: "USDILS=X", name: "דולר אמריקאי / שקל חדש (USD/ILS)", from: "$", to: "₪" },
    "fx-eur": { sym: "EURILS=X", name: "אירו / שקל חדש (EUR/ILS)", from: "€", to: "₪" },
    "fx-eu":  { sym: "EURUSD=X", name: "אירו / דולר אמריקאי (EUR/USD)", from: "€", to: "$" }
  };

  function bindFxClicks() {
    Object.entries(FX_MAP).forEach(([id, info]) => {
      const box = document.getElementById(id);
      if (!box || box.dataset.chartBound === "1") return;
      box.dataset.chartBound = "1";
      box.style.cursor = "pointer";
      box.title = "לחץ לפתיחת גרף חי בזמן אמת וממיר מטבעות";

      box.onclick = async function () {
        const pxText = document.getElementById(id + "-p")?.textContent || "";
        const rate = parseFloat(pxText.replace(/[^0-9.]/g, "")) || (id === "fx-usd" ? 3.3642 : id === "fx-eur" ? 3.5462 : 1.0541);

        if (typeof window.openLeumiChart === "function" && (window.innerWidth <= 1024 || "ontouchstart" in window)) {
          await window.openLeumiChart(info.sym);
        } else if (typeof window.openStockChart === "function") {
          await window.openStockChart(info.sym);
        }

        // הוספת ממיר מט"ח בזמן אמת מתחת לגרף שנפתח
        setTimeout(() => {
          const targetSlot = document.getElementById("lm-extra-slot") || document.getElementById("inline-stock-chart-box");
          if (!targetSlot) return;

          let conv = document.getElementById("fx-realtime-converter");
          if (!conv) {
            conv = document.createElement("div");
            conv.id = "fx-realtime-converter";
            conv.style.cssText = "background:#0d162c;border:1.5px solid rgba(250,204,21,0.45);border-radius:14px;padding:12px;margin-top:10px;direction:rtl";
            targetSlot.prepend(conv);
          }

          conv.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <b style="color:#facc15;font-size:.9rem">💱 ${info.name} • שער חי: ${info.to}${rate.toFixed(4)}</b>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="flex:1;min-width:120px">
                <small style="color:#94a3b8;display:block;font-size:.7rem">סכום (${info.from})</small>
                <input id="fx-in-amt" type="number" value="1000" style="width:100%;background:#161e31;border:1px solid #475569;color:#fff;padding:7px 10px;border-radius:9px;font-family:monospace;font-size:.95rem;font-weight:900;box-sizing:border-box">
              </div>
              <span style="color:#facc15;font-weight:900;font-size:1.2rem;margin-top:14px">⇄</span>
              <div style="flex:1;min-width:120px">
                <small style="color:#94a3b8;display:block;font-size:.7rem">תמורה בזמן אמת (${info.to})</small>
                <div id="fx-out-amt" style="background:#111827;border:1px solid #30d158;color:#30d158;padding:7px 10px;border-radius:9px;font-family:monospace;font-size:.98rem;font-weight:900;direction:ltr">${info.to}${(1000 * rate).toFixed(2)}</div>
              </div>
            </div>
          `;

          const inp = document.getElementById("fx-in-amt");
          const out = document.getElementById("fx-out-amt");
          if (inp && out) {
            inp.oninput = () => {
              const v = parseFloat(inp.value) || 0;
              out.textContent = info.to + (v * rate).toFixed(2);
            };
          }
        }, 300);
      };
    });
  }

  bindFxClicks();
  setInterval(bindFxClicks, 600);
})();
