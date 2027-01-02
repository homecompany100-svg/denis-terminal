(function () {
  const DAYS_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "יום שבת"];
  let built = false;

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

    const nyDay = nyDate.getDay();
    const nyMins = nyDate.getHours() * 60 + nyDate.getMinutes();
    let mktTxt = "🌐 מסחר לילה 24H", mktCol = "#a855f7";
    if (nyDay === 0 || nyDay === 6) { mktTxt = "🔴 סגור (סופ״ש)"; mktCol = "#fb7185"; }
    else if (nyMins >= 570 && nyMins < 960) { mktTxt = "🟢 מסחר רגיל"; mktCol = "#30d158"; }
    else if (nyMins >= 240 && nyMins < 570) { mktTxt = "🌅 טרום-מסחר"; mktCol = "#facc15"; }
    else if (nyMins >= 960 && nyMins < 1200) { mktTxt = "🌙 מסחר מאוחר"; mktCol = "#38bdf8"; }

    if (!built || !document.getElementById("clk-il-t")) {
      clk.style.cssText = "display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;background:#111622;border:1px solid #263044;padding:6px 11px;border-radius:12px;font-size:.76rem;font-weight:800;color:#ffffff";
      clk.innerHTML = `
        <span>🇮🇱 <span id="clk-il-d"></span> • <b id="clk-il-t" style="font-family:monospace;color:#30d158;direction:ltr;display:inline-block;min-width:62px"></b></span>
        <span style="color:#475569">|</span>
        <span>🇺🇸 Wall St: <b id="clk-ny-t" style="font-family:monospace;color:#38bdf8;direction:ltr;display:inline-block;min-width:62px"></b> (<span id="clk-mkt"></span>)</span>
      `;
      built = true;
    }

    document.getElementById("clk-il-d").textContent = dayName + ", " + dd + "/" + mm + "/" + yyyy;
    document.getElementById("clk-il-t").textContent = ilTime;
    document.getElementById("clk-ny-t").textContent = nyTime;
    const mEl = document.getElementById("clk-mkt");
    mEl.textContent = mktTxt;
    mEl.style.color = mktCol;
  }

  updateClocks();
  setInterval(updateClocks, 1000);
})();