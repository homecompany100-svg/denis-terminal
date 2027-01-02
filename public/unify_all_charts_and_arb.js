(function () {
  function showInlineChartAboveSymbols(sym) {
    const s = (sym || window._curSym || "NVDA").toUpperCase().trim();
    window._curSym = s;
    const isMobile = window.innerWidth <= 900;
    const isIL = document.body.classList.contains("il-market-active") || /\.TA$/i.test(s);

    if ((isMobile || isIL) && typeof window.openLeumiChart === "function") {
      window.openLeumiChart(s);
      return;
    }

    // מיקום ופתיחת הגרף המוטמע מעל טבלת הסמלים בוול סטריט
    const box = document.getElementById("inline-stock-chart-box");
    const watchSec = document.getElementById("v-watch");
    if (box && watchSec && box.parentElement !== watchSec) {
      watchSec.insertBefore(box, watchSec.firstChild);
    }
    if (box) {
      box.style.display = "block";
    }
    if (typeof window.renderProChart === "function") {
      window.renderProChart(s, "ic-svg");
    }
    setTimeout(() => {
      if (typeof window.renderUniversalArbitrage === "function") {
        window.renderUniversalArbitrage(s);
      }
    }, 150);
  }
  window.openUnifiedProChart = showInlineChartAboveSymbols;

  // הצגה אוטומטית של הגרף מעל הסמלים בוול סטריט בעליית העמוד במחשב
  window.addEventListener("load", () => {
    setTimeout(() => {
      if (window.innerWidth > 900 && !document.body.classList.contains("il-market-active")) {
        showInlineChartAboveSymbols(window._curSym || "NVDA");
      }
    }, 600);
  });

  // יירוט לחיצה על כל מניה להצגה מיידית בגרף שמעל הסמלים
  document.addEventListener("click", function (ev) {
    if (ev.target.closest("button, input, select, a, .tab-btn, #bull-search-modal, #inline-stock-chart-box, #leumi-mobile-modal")) return;
    const row = ev.target.closest("tr, .card");
    if (!row) return;
    const symEl = row.querySelector("b, .sym, td:first-child");
    const raw = (symEl?.textContent || "").trim();
    const match = raw.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    if (match && match[1] && !["USD", "EUR", "ILS", "DOW", "NDX"].includes(match[1])) {
      ev.preventDefault();
      ev.stopPropagation();
      showInlineChartAboveSymbols(match[1]);
    }
  }, true);
})();