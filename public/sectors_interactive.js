(function () {
  const SEC_ETF = {
    "טכנולוגיה": "XLK", "פיננסים": "XLF", "בריאות": "XLV", "אנרגיה": "XLE",
    "צריכה מחזורית": "XLY", "צריכה בסיסית": "XLP", "תעשייה": "XLI",
    "חומרי גלם": "XLB", "תשתיות": "XLU", "נדל\"ן": "XLRE", "תקשורת": "XLC"
  };

  function styleSectors() {
    const panel = document.getElementById("v-sec");
    if (!panel) return;

    panel.querySelectorAll("button, .sec-btn, .sec-card, tr").forEach(el => {
      const txt = el.textContent || "";
      const hasPct = txt.includes("%");
      if (!hasPct) return;

      const isUp = txt.includes("+") || (!txt.includes("-") && !txt.includes("−"));
      const color = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "rgba(48, 209, 88, 0.13)" : "rgba(255, 69, 58, 0.13)";
      const border = isUp ? "rgba(48, 209, 88, 0.5)" : "rgba(255, 69, 58, 0.5)";

      if (el.tagName !== "TR") {
        el.style.setProperty("background", bg, "important");
        el.style.setProperty("border", "1.5px solid " + border, "important");
      }

      let badge = el.querySelector(".sec-dyn-arrow");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "sec-dyn-arrow";
        badge.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;font-size:.7rem;font-weight:900;margin-inline-end:6px;flex-shrink:0";
        el.insertBefore(badge, el.firstChild);
      }
      badge.textContent = isUp ? "▲" : "▼";
      badge.style.background = color;
      badge.style.color = "#000";

      if (!el.dataset.secChartBound) {
        el.dataset.secChartBound = "1";
        el.style.cursor = "pointer";
        el.addEventListener("click", () => {
          const secKey = Object.keys(SEC_ETF).find(k => txt.includes(k));
          const symMatch = txt.match(/\b[A-Z]{2,5}\b/);
          const targetSym = secKey ? SEC_ETF[secKey] : (symMatch ? symMatch[0] : null);
          if (targetSym && typeof live === "function") {
            if (typeof sw === "function" && !secKey) sw("arb");
            live(targetSym);
            const chart = document.getElementById("csvg");
            if (chart && !secKey) chart.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
      }
    });
  }

  styleSectors();
  setInterval(styleSectors, 2000);
})();
