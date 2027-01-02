(function(){
  const origOpen = window.openUnifiedProChart;
  window.openUnifiedProChart = function(sym) {
    const s = (sym || "").toUpperCase().trim();
    if (typeof origOpen === "function") origOpen(s);
    if (/\.TA$/i.test(s)) {
      setTimeout(() => {
        const rangeBtns = Array.from(document.querySelectorAll("#leumi-mobile-modal button, #inline-stock-chart-box button"));
        const b1m = rangeBtns.find(b => b.textContent.trim() === "1M" || b.textContent.includes("חודש"));
        const svg = document.getElementById("lm-svg") || document.getElementById("ic-svg");
        if (b1m && svg && !svg.querySelector("path, polyline")) b1m.click();
      }, 450);
    }
  };
})();