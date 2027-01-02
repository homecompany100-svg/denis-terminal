(function () {
  window.openStockChart = async function (sym) {
    window._curSym = sym; if (typeof window.renderProChart === "function") setTimeout(() => window.renderProChart(sym, "ic-svg"), 80);

    let box = document.getElementById("inline-stock-chart-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "inline-stock-chart-box";
      box.style.cssText = "background:#090e17;border:1.5px solid #30d158;border-radius:18px;padding:16px;margin-bottom:14px;box-shadow:0 12px 35px rgba(0,0,0,.85);direction:rtl";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
          <div style="display:flex;align-items:center;gap:10px">
            <span id="ic-logo"></span>
            <div>
              <b id="ic-title" style="color:#ffffff;font-size:1.15rem">טוען גרף...</b>
              <div id="ic-ils" style="color:#34d399;font-family:monospace;font-size:.85rem;font-weight:800"></div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <div id="ic-stats" style="display:flex;gap:10px;font-family:monospace;font-size:.78rem;color:#cbd5e1"></div>
            <button onclick="document.getElementById('inline-stock-chart-box').style.display='none'" style="background:#2c2c2e;border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:900">✕</button>
          </div>
        </div>
        <svg id="ic-svg" viewBox="0 0 720 210" style="width:100%;height:215px;background:#040811;border-radius:12px;border:1px solid #162033"></svg>
      `;
    }

    // הצבת הגרף בראש הלשונית הפתוחה כרגע (רשימת מעקב או מסחר מאוחר)
    const activePanel = ["v-watch", "view-ext", "v-div", "v-mag7", "v-sec"].map(id => document.getElementById(id)).find(el => el && el.style.display !== "none");
    if (activePanel) {
      activePanel.insertBefore(box, activePanel.firstChild);
      box.style.display = "block";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    try {
      let fxRate = window.getIlsRate ? window.getIlsRate() : (window.ils || 3.3642);
  };
})();
