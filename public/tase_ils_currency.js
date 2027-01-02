(function () {
  function isIsraeli(sym) {
    return /\.(TA|TASE)$/i.test((sym || "").trim());
  }

  // 1. תיקון תצוגת המטבע בגרף המובייל (לאומי טרייד באייפון)
  setInterval(() => {
    const symEl = document.getElementById("lm-sym");
    const sym = (symEl?.textContent || "").trim();
    if (!sym) return;
    const isIL = isIsraeli(sym);
    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);

    const pEl = document.getElementById("lm-price");
    const iEl = document.getElementById("lm-ils");
    if (isIL && pEl && pEl.textContent.startsWith("$")) {
      const val = parseFloat(pEl.textContent.replace(/[^0-9.]/g, "")) || 0;
      const nis = val > 500 ? (val / 100) : val; // בורסת ת"א מחזירה לעיתים באגורות
      pEl.textContent = "₪" + nis.toFixed(2);
      if (iEl) iEl.textContent = "$" + (nis / fx).toFixed(2);
    }

    ["lm-prev", "lm-high", "lm-low"].forEach(id => {
      const el = document.getElementById(id);
      if (isIL && el && el.textContent.startsWith("$")) {
        const v = parseFloat(el.textContent.replace(/[^0-9.]/g, "")) || 0;
        el.textContent = "₪" + (v > 500 ? (v / 100) : v).toFixed(2);
      }
    });

    // תיקון סימן המטבע בציר המחירים של ה-SVG ובבר הגרירה העליון
    const svg = document.getElementById("lm-svg") || document.getElementById("csvg") || document.getElementById("ic-svg");
    if (isIL && svg) {
      svg.querySelectorAll("text").forEach(t => {
        if (t.textContent.startsWith("$")) {
          const v = parseFloat(t.textContent.slice(1)) || 0;
          t.textContent = "₪" + (v > 500 ? (v / 100) : v).toFixed(1);
        }
      });
      const banner = svg.parentNode?.querySelector(".finger-date-banner");
      if (banner && banner.innerHTML.includes("$")) {
        banner.innerHTML = banner.innerHTML.replace(/\$([0-9.]+)\s*<small[^>]*>\(₪[0-9.]+\)<\/small>/g, (_, num) => {
          const v = parseFloat(num) || 0;
          const nis = v > 500 ? (v / 100) : v;
          return `₪${nis.toFixed(2)} <small style="color:#38bdf8">($${(nis / fx).toFixed(2)})</small>`;
        });
      }
    }
  }, 250);
})();
