(function () {
  const SEC_ETF = {
    "טכנולוגיה": "XLK", "פיננסים": "XLF", "בריאות": "XLV", "אנרגיה": "XLE",
    "צריכה מחזורית": "XLY", "צריכה בסיסית": "XLP", "תעשייה": "XLI",
    "חומרי גלם": "XLB", "תשתיות": "XLU", "נדל": "XLRE", "תקשורת": "XLC"
  };
  const chgCache = {};

  async function refreshSectorRates() {
    for (const sym of Object.values(SEC_ETF)) {
      try {
        const d = await (await fetch("/api/live?symbol=" + sym)).json();
        if (d && d.price && d.prev) {
          chgCache[sym] = ((d.price / d.prev) - 1) * 100;
        }
      } catch {}
    }
    paintSectors();
  }

  function paintSectors() {
    const panel = document.getElementById("v-sec");
    if (!panel) return;

    panel.querySelectorAll("button, .sec-btn, .sec-card, tr").forEach(el => {
      const txt = el.textContent || "";
      const secKey = Object.keys(SEC_ETF).find(k => txt.includes(k));
      const sym = secKey ? SEC_ETF[secKey] : null;
      const hasPct = txt.includes("%");

      if (!sym && !hasPct) return;

      let isUp = true;
      let pctText = "";
      if (sym && chgCache[sym] !== undefined) {
        isUp = chgCache[sym] >= 0;
        pctText = (isUp ? "+" : "") + chgCache[sym].toFixed(2) + "%";
      } else if (hasPct) {
        isUp = txt.includes("+") || (!txt.includes("-") && !txt.includes("−"));
      } else {
        return;
      }

      const color = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "rgba(48, 209, 88, 0.22)" : "rgba(255, 69, 58, 0.24)";
      const border = isUp ? "rgba(48, 209, 88, 0.7)" : "rgba(255, 69, 58, 0.7)";

      if (el.tagName !== "TR") {
        el.style.setProperty("background", bg, "important");
        el.style.setProperty("border", "1.5px solid " + border, "important");
        el.style.setProperty("color", "#ffffff", "important");
      }

      if (sym && pctText) {
        let pBadge = el.querySelector(".sec-live-pct");
        if (!pBadge) {
          pBadge = document.createElement("span");
          pBadge.className = "sec-live-pct";
          pBadge.style.cssText = "display:block;font-size:0.74rem;font-weight:900;margin-top:3px;direction:ltr;unicode-bidi:isolate";
          el.appendChild(pBadge);
        }
        pBadge.textContent = (isUp ? "▲ " : "▼ ") + pctText;
        pBadge.style.color = color;
      }

      if (!el.dataset.secChartBound) {
        el.dataset.secChartBound = "1";
        el.style.cursor = "pointer";
        el.addEventListener("click", () => {
          const mSym = sym || (txt.match(/\b[A-Z]{2,5}\b/) || [])[0];
          if (mSym && typeof live === "function") {
            if (typeof sw === "function" && !sym) sw("arb");
            live(mSym);
            const chart = document.getElementById("csvg");
            if (chart && !sym) chart.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
      }
    });
  }

  refreshSectorRates();
  setInterval(refreshSectorRates, 15000);
  setInterval(paintSectors, 1500);
})();
