(function () {
  const DAYS_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "יום שבת"];

  function updateClocks() {
    const clk = document.getElementById("clk");
    if (!clk) return;

    const now = new Date();
    const ilDate = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jerusalem" }));
    const nyDate = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));

    const dayName = DAYS_HE[ilDate.getDay()];
    const dd = String(ilDate.getDate()).padStart(2, "0");
    const mm = String(ilDate.getMonth() + 1).padStart(2, "0");
    const yyyy = ilDate.getFullYear();
    const ilTime = ilDate.toTimeString().slice(0, 8);
    const nyTime = nyDate.toTimeString().slice(0, 8);

    // חישוב סטטוס המסחר בוול סטריט (שעון ניו יורק)
    const nyDay = nyDate.getDay();
    const nyMins = nyDate.getHours() * 60 + nyDate.getMinutes();
    let mktBadge = "";
    if (nyDay === 0 || nyDay === 6) {
      mktBadge = `<span style="color:#fb7185">🔴 סגור (סופ״ש)</span>`;
    } else if (nyMins >= 570 && nyMins < 960) {
      mktBadge = `<span style="color:#30d158">🟢 מסחר רגיל</span>`;
    } else if (nyMins >= 240 && nyMins < 570) {
      mktBadge = `<span style="color:#facc15">🌅 טרום-מסחר</span>`;
    } else if (nyMins >= 960 && nyMins < 1200) {
      mktBadge = `<span style="color:#38bdf8">🌙 מסחר מאוחר</span>`;
    } else {
      mktBadge = `<span style="color:#a855f7">🌐 מסחר לילה 24H</span>`;
    }

    clk.style.cssText = "display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;background:#111622;border:1px solid #263044;padding:6px 11px;border-radius:12px;font-size:.76rem;font-weight:800;color:#ffffff";
    clk.innerHTML = `
      <span>🇮🇱 ${dayName}, ${dd}/${mm}/${yyyy} • <b style="font-family:monospace;color:#30d158;direction:ltr">${ilTime}</b></span>
      <span style="color:#475569">|</span>
      <span>🇺🇸 Wall St: <b style="font-family:monospace;color:#38bdf8;direction:ltr">${nyTime}</b> (${mktBadge})</span>
    `;
  }

  updateClocks();
  setInterval(updateClocks, 1000);
})();
