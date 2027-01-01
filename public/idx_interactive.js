(function () {
  const MAP = {
    "S&P 500": { sym: "SPY", name: "S&P 500 (SPY)", badge: "500" },
    "NASDAQ 100": { sym: "QQQ", name: "NASDAQ 100 (QQQ)", badge: "NDX" },
    "DOW JONES": { sym: "DIA", name: "DOW JONES (DIA)", badge: "DOW" }
  };

  function styleIndices() {
    document.querySelectorAll("#idx-bar > div, .idx").forEach(box => {
      const txt = box.textContent || "";
      const key = Object.keys(MAP).find(k => txt.includes(k));
      if (!key) return;

      const info = MAP[key];
      const isUp = txt.includes("+") || (!txt.includes("-") && !txt.includes("−"));
      const color = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "linear-gradient(145deg, rgba(48,209,88,0.22), rgba(10,16,24,0.95))" : "linear-gradient(145deg, rgba(255,69,58,0.24), rgba(10,16,24,0.95))";
      const border = isUp ? "rgba(48, 209, 88, 0.65)" : "rgba(255, 69, 58, 0.65)";

      box.style.setProperty("background", bg, "important");
      box.style.setProperty("border", "1.5px solid " + border, "important");
      box.style.setProperty("border-radius", "16px", "important");
      box.style.cursor = "pointer";
      box.style.transition = "all 0.25s ease";
   box.style.setProperty("color", "#ffffff", "important");
   box.querySelectorAll("small, b, span, div").forEach(el => {
     if (!el.classList.contains("idx-3d-emblem") && !el.textContent.includes("%")) {
       el.style.setProperty("color", "#ffffff", "important");
     }
   });

      // הסרת החץ הישן אם קיים
      const oldArrow = box.querySelector(".idx-dyn-icon");
      if (oldArrow) oldArrow.remove();

      // יצירת סמל 3D יוקרתי למדד
      let emblem = box.querySelector(".idx-3d-emblem");
      if (!emblem) {
        emblem = document.createElement("div");
        emblem.className = "idx-3d-emblem";
        emblem.style.cssText = "width:34px;height:34px;margin:0 auto 5px auto;border-radius:11px;display:flex;align-items:center;justify-content:center;font-family:ui-monospace,Menlo,monospace;font-weight:900;font-size:0.78rem;letter-spacing:-0.5px;flex-shrink:0;transition:all 0.25s ease";
        box.insertBefore(emblem, box.firstChild);
      }

      emblem.textContent = info.badge;
      emblem.style.background = isUp
        ? "linear-gradient(145deg, #34d399, #059669)"
        : "linear-gradient(145deg, #fb7185, #e11d48)";
      emblem.style.color = "#ffffff";
      emblem.style.border = "1.5px solid rgba(255, 255, 255, 0.45)";
      emblem.style.boxShadow = isUp
        ? "0 6px 14px rgba(16, 185, 129, 0.45), inset 0 1.5px 2px rgba(255,255,255,0.6)"
        : "0 6px 14px rgba(244, 63, 94, 0.45), inset 0 1.5px 2px rgba(255,255,255,0.6)";

      if (!box.dataset.bound) {
        box.dataset.bound = "1";
        box.title = "לחץ לצפייה בגרף החי של " + key;
        box.addEventListener("click", () => {
          if (typeof sw === "function") sw("arb");
          if (typeof live === "function") live(info.sym);
          const lt = document.getElementById("lt");
          if (lt) setTimeout(() => { lt.textContent = lt.textContent.replace(info.sym, info.name); }, 400);
          document.querySelectorAll("#idx-bar > div, .idx").forEach(x => x.style.boxShadow = "none");
          box.style.boxShadow = "0 0 20px " + border;
          const chart = document.getElementById("csvg");
          if (chart) chart.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    });
  }

  styleIndices();
  setInterval(styleIndices, 1500);
})();
