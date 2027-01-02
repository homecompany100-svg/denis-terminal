(function () {
  const DAYS_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "יום שבת"];

  function updateClocks() {
    const oldClk = document.getElementById("clk");
    if (oldClk) oldClk.style.display = "none";

    const header = document.querySelector("header");
    if (!header) return;

    let box = document.getElementById("world-clock-bar");
    if (!box) {
      box = document.createElement("div");
      box.id = "world-clock-bar";
      box.style.cssText = "display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;background:linear-gradient(90deg,#091226,#0f1d3d,#091226);border:1px solid rgba(96,165,250,0.3);padding:6px 12px;border-radius:12px;margin-bottom:8px;font-size:.76rem;font-weight:800;color:#ffffff;width:100%;box-sizing:border-box";
      box.innerHTML = `
        <span>🇮🇱 <span id="wc-il-d"></span> • <b id="wc-il-t" style="font-family:monospace;color:#30d158;direction:ltr;display:inline-block;min-width:62px"></b></span>
        <span style="color:#475569">|</span>
        <span>🇺🇸 Wall St: <b id="wc-ny-t" style="font-family:monospace;color:#38bdf8;direction:ltr;display:inline-block;min-width:62px"></b> (<span id="wc-mkt"></span>)</span>
      `;
      header.parentNode.insertBefore(box, header);
    }

    const now = new Date();
    const ilDate = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jerusalem" }));
    const nyDate = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));

    const dayName = DAYS_HE[ilDate.getDay()];
    const dd = String(ilDate.getDate()).padStart(2, "0");
    const mm = String(ilDate.getMonth() + 1).padStart(2, "0");
    const yyyy = ilDate.getFullYear();

    const nyDay = nyDate.getDay();
    const nyMins = nyDate.getHours() * 60 + nyDate.getMinutes();
    let mktTxt = "🌐 מסחר לילה 24H", mktCol = "#a855f7";
    if (nyDay === 0 || nyDay === 6) { mktTxt = "🔴 סגור (סופ״ש)"; mktCol = "#fb7185"; }
    else if (nyMins >= 570 && nyMins < 960) { mktTxt = "🟢 מסחר רגיל"; mktCol = "#30d158"; }
    else if (nyMins >= 240 && nyMins < 570) { mktTxt = "🌅 טרום-מסחר"; mktCol = "#facc15"; }
    else if (nyMins >= 960 && nyMins < 1200) { mktTxt = "🌙 מסחר מאוחר"; mktCol = "#38bdf8"; }

    document.getElementById("wc-il-d").textContent = dayName + ", " + dd + "/" + mm + "/" + yyyy;
    document.getElementById("wc-il-t").textContent = ilDate.toTimeString().slice(0, 8);
    document.getElementById("wc-ny-t").textContent = nyDate.toTimeString().slice(0, 8);
    const mEl = document.getElementById("wc-mkt");
    mEl.textContent = mktTxt;
    mEl.style.color = mktCol;
  }

  updateClocks();
  setInterval(updateClocks, 1000);
})();