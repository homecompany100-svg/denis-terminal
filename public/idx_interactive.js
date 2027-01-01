(function () {
  const MAP = {
    "S&P 500": { sym: "SPY", name: "S&P 500 (SPY)" },
    "NASDAQ 100": { sym: "QQQ", name: "NASDAQ 100 (QQQ)" },
    "DOW JONES": { sym: "DIA", name: "DOW JONES (DIA)" }
  };

  function enhanceIndices() {
    document.querySelectorAll("#idx-bar > div, .idx").forEach(box => {
      const txt = box.textContent || "";
      const key = Object.keys(MAP).find(k => txt.includes(k));
      if (!key) return;

      const isUp = txt.includes("+") || (!txt.includes("-") && !txt.includes("−"));
      const color = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "rgba(48, 209, 88, 0.14)" : "rgba(255, 69, 58, 0.14)";
      const border = isUp ? "rgba(48, 209, 88, 0.55)" : "rgba(255, 69, 58, 0.55)";

      box.style.setProperty("background", bg, "important");
      box.style.setProperty("border", "1.5px solid " + border, "important");
      box.style.cursor = "pointer";
      box.style.transition = "all 0.25s ease";

      let icon = box.querySelector(".idx-dyn-icon");
      if (!icon) {
        icon = document.createElement("span");
        icon.className = "idx-dyn-icon";
        icon.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;font-size:0.75rem;font-weight:900;margin-inline-end:6px;flex-shrink:0";
        const titleEl = box.querySelector("small, b, span") || box;
        titleEl.insertBefore(icon, titleEl.firstChild);
      }
      icon.textContent = isUp ? "▲" : "▼";
      icon.style.background = color;
      icon.style.color = "#000";

      if (!box.dataset.bound) {
        box.dataset.bound = "1";
        box.title = "לחץ לצפייה בגרף החי של " + key;
        box.addEventListener("click", () => {
          const info = MAP[key];
          if (typeof sw === "function") sw("arb");
          if (typeof live === "function") live(info.sym);
          const lt = document.getElementById("lt");
          if (lt) setTimeout(() => { lt.textContent = lt.textContent.replace(info.sym, info.name); }, 400);
          document.querySelectorAll("#idx-bar > div, .idx").forEach(x => x.style.boxShadow = "none");
          box.style.boxShadow = "0 0 18px " + border;
          const chart = document.getElementById("csvg");
          if (chart) chart.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    });
  }

  enhanceIndices();
  setInterval(enhanceIndices, 2000);
})();
