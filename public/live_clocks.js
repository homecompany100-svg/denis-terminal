(function () {
  const DAYS_HE = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "יום שבת"];

  function updateClocks() {
    const oldClk = document.getElementById("clk");
    if (!oldClk) return;
    oldClk.style.display = "none";

    let box = document.getElementById("world-clock-bar");
    if (!box) {
      box = document.createElement("div");
      box.id = "world-clock-bar";
      box.style.cssText = "display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;background:#111622;border:1px solid #263044;padding:6px 11px;border-radius:12px;font-size:.76rem;font-weight:800;color:#ffffff";
      box.innerHTML = `
        <span>🇮🇱 <span id="wc-il-d"></span> • <b id="wc-il-t" style="font-family:monospace;color:#30d158;direction:ltr;display:inline-block;min-width:62px"></b></span>
        <span style="color:#475569">|</span>
        <span>🇺🇸 Wall St: <b id="wc-ny-t" style="font-family:monospace;color:#38bdf8;direction:ltr;display:inline-block;min-width:62px"></b> (<span id="wc-mkt"></span>)</span>
      `;
      const fxBar = oldClk.parentNode;
   fxBar.style.flexDirection = "column";
   fxBar.style.alignItems = "flex-end";
   const cardsRow = document.createElement("div");
   cardsRow.id = "fx-cards-row";
   cardsRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;width:100%";
   ["fx-usd","fx-eur","fx-eu"].forEach(id => { const el = document.getElementById(id); if (el) cardsRow.appendChild(el); });
   box.style.marginBottom = "6px";
   fxBar.insertBefore(box, fxBar.firstChild);
   fxBar.appendChild(cardsRow);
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
