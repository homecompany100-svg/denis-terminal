(function () {
  function showChartAboveSymbols(sym) {
    const s = (sym || window._curSym || "NVDA").toUpperCase().trim();
    window._curSym = s;
    const isMobile = window.innerWidth <= 900;
    const isIL = document.body.classList.contains("il-market-active") || /\.TA$/i.test(s);

    if ((isMobile || isIL) && typeof window.openLeumiChart === "function") {
      window.openLeumiChart(s);
      return;
    }

    const csvg = document.getElementById("csvg");
    const mainCard = csvg ? csvg.closest(".card, section, div") : null;
    const watchSec = document.getElementById("v-watch");
    if (mainCard && watchSec && mainCard.parentElement !== watchSec) {
      watchSec.insertBefore(mainCard, watchSec.firstChild);
    }
    if (mainCard) mainCard.style.display = "block";
    const icBox = document.getElementById("inline-stock-chart-box");
    if (icBox) icBox.style.display = "block";

    if (typeof window.renderProChart === "function") {
      if (csvg) window.renderProChart(s, "csvg");
      if (document.getElementById("ic-svg")) window.renderProChart(s, "ic-svg");
    }
    setTimeout(() => {
      if (typeof window.renderUniversalArbitrage === "function") {
        window.renderUniversalArbitrage(s);
      }
    }, 150);
  }
  window.openUnifiedProChart = showChartAboveSymbols;

  window.addEventListener("load", () => {
    setTimeout(() => {
      if (window.innerWidth > 900 && !document.body.classList.contains("il-market-active")) {
        showChartAboveSymbols(window._curSym || "NVDA");
      }
    }, 600);
  });

  document.addEventListener("click", function (ev) {
    if (ev.target.closest("button, input, select, a, .tab-btn, #bull-search-modal, #inline-stock-chart-box, #leumi-mobile-modal, #pro-chart-bar, #inline-pro-bar")) return;
    const row = ev.target.closest("tr, .card");
    if (!row || row.contains(document.getElementById("csvg"))) return;
    const symEl = row.querySelector("b, .sym, td:first-child");
    const raw = (symEl?.textContent || "").trim();
    const match = raw.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    if (match && match[1] && !["USD", "EUR", "ILS", "DOW", "NDX"].includes(match[1])) {
      ev.preventDefault();
      ev.stopPropagation();
      showChartAboveSymbols(match[1]);
    }
  }, true);
})();