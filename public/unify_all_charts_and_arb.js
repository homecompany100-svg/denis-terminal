(function () {
  function openUnifiedProChart(sym) {
    const s = (sym || "").toUpperCase().trim();
    if (!s) return;
    window._curSym = s;
    const isMobile = window.innerWidth <= 900;
    const isIL = document.body.classList.contains("il-market-active") || /.TA$/i.test(s);

    // במובייל או במצב ישראל פותחים את מודאל הגרף המלא
    if ((isMobile || isIL) && typeof window.openLeumiChart === "function") {
      window.openLeumiChart(s);
      return;
    }

    // במחשב בוול סטריט: פתיחת הגרף המוטמע מעל הסמלים (#inline-stock-chart-box)
    const box = document.getElementById("inline-stock-chart-box");
    const watchSec = document.getElementById("v-watch");
    if (box && watchSec && box.parentElement !== watchSec) {
      watchSec.insertBefore(box, watchSec.firstChild);
    }
    if (box) {
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    const sel = document.getElementById("ic-sym-select") || document.querySelector("#inline-stock-chart-box select");
    if (sel) {
      if (!Array.from(sel.options).some(o => o.value === s)) {
        const opt = document.createElement("option");
        opt.value = s; opt.textContent = s;
        sel.appendChild(opt);
      }
      sel.value = s;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const titleEl = document.getElementById("ic-title") || document.querySelector("#inline-stock-chart-box .ic-sym, #inline-stock-chart-box b");
    if (titleEl && /^[A-Z0-9.-]+$/.test(titleEl.textContent.trim())) titleEl.textContent = s;

    setTimeout(() => {
      if (typeof window.renderUniversalArbitrage === "function") {
        window.renderUniversalArbitrage(s);
      }
    }, 150);
  }
  window.openUnifiedProChart = openUnifiedProChart;

  document.addEventListener("click", function (ev) {
    if (ev.target.closest("button, input, select, a, .tab-btn, #bull-search-modal, #inline-stock-chart-box, #leumi-mobile-modal")) return;
    const row = ev.target.closest("tr, .card");
    if (!row) return;
    const symEl = row.querySelector("b, .sym, td:first-child");
    const raw = (symEl?.textContent || "").trim();
    const match = raw.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    if (match && match[1] && !["USD", "EUR", "ILS", "DOW", "NDX"].includes(match[1])) {
      // אם זו שורה בתוך טבלת המעקב בוול סטריט במחשב, נאפשר גם ל-pro_charts המקורי לרוץ ונבטיח שהתיבה מעל הסמלים גלויה
      if (row.closest("#watch-tbody") && window.innerWidth > 900 && !document.body.classList.contains("il-market-active")) {
        const box = document.getElementById("inline-stock-chart-box");
        if (box) box.style.display = "block";
        return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      openUnifiedProChart(match[1]);
    }
  }, true);
})();