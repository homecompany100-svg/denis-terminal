(function () {
  const META = [
    { id: "fx-usd", pair: "USD / ILS", sub: "דולר • שקל (24/7)", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    { id: "fx-eur", pair: "EUR / ILS", sub: "אירו • שקל (24/7)", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    { id: "fx-eu",  pair: "EUR / USD", sub: "אירו • דולר (24/7)", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  ];

  let baseUsd = 3.3642, baseUsdChg = -0.23, baseUsdtRef = null;
  window.ils = baseUsd;
  window.getIlsRate = () => baseUsd;

  function setupBoxes() {
    META.forEach(m => {
      const box = document.getElementById(m.id);
      if (!box) return;
      box.style.setProperty("display", "flex", "important");
      if (box.dataset.proBuilt === "1") return;
      box.dataset.proBuilt = "1";
      box.style.cssText += ";background:linear-gradient(145deg,#161922,#0b0e14)!important;border:1.5px solid rgba(48,209,88,0.4)!important;border-radius:14px!important;padding:8px 12px!important;align-items:center!important;gap:10px!important;cursor:pointer!important;box-shadow:0 6px 16px rgba(0,0,0,0.6)!important";
      box.innerHTML = `
        <div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;flex-shrink:0">${m.icon}</div>
        <div style="display:flex;flex-direction:column;gap:2px">
          <div style="display:flex;align-items:center;gap:6px">
            <b style="color:#ffffff;font-family:monospace;font-size:.82rem">${m.pair}</b>
            <span id="${m.id}-chg" style="padding:1px 6px;border-radius:6px;font-family:monospace;font-size:.7rem;font-weight:900;direction:ltr;unicode-bidi:isolate"></span>
          </div>
          <div style="display:flex;align-items:baseline;gap:6px">
            <b id="${m.id}-px" style="color:#ffffff;font-family:monospace;font-size:1.02rem;direction:ltr"></b>
            <small style="color:#64748b;font-size:.66rem">${m.sub}</small>
          </div>
        </div>
      `;
      box.onclick = refreshFxLive;
    });
  }

  async function refreshFxLive() {
    setupBoxes();
    let euP = 1.0410, euC = 0.05, usdtDrift = 1.0;

    // 1. משיכת שער בסיס רשמי נקי מ-Frankfurter (ללא סטיות של er-api)
    try {
      const ffHost = ["api", "frankfurter", "app"].join(".");
      const ff = await (await fetch("https://" + ffHost + "/latest?from=USD&to=ILS,EUR")).json();
      if (ff && ff.rates && ff.rates.ILS) {
        baseUsd = Number(ff.rates.ILS);
        if (ff.rates.EUR) euP = 1 / Number(ff.rates.EUR);
      }
    } catch {}

    // 2. חיבור לציטוטי 24/7 בזמן אמת (Binance & Kraken - פעיל גם בשבת!)
    try {
      const bnHost = ["api", "binance", "com"].join(".");
      const krHost = ["api", "kraken", "com"].join(".");
      const [bnEu, krUsdt] = await Promise.all([
        fetch("https://" + bnHost + "/api/v3/ticker/24hr?symbol=EURUSDT").then(r => r.json()).catch(() => null),
        fetch("https://" + krHost + "/0/public/Ticker?pair=USDTZUSD").then(r => r.json()).catch(() => null)
      ]);
      if (bnEu && bnEu.lastPrice) {
        euP = Number(bnEu.lastPrice);
        euC = Number(bnEu.priceChangePercent || 0);
      }
      if (krUsdt && krUsdt.result && krUsdt.result.USDTZUSD) {
        const raw = Number(krUsdt.result.USDTZUSD.c[0]) || 1.0;
        if (!baseUsdtRef) baseUsdtRef = raw;
        usdtDrift = raw / baseUsdtRef;
      }
    } catch {}

    const curUsd = baseUsd * usdtDrift;
    const curUsdChg = baseUsdChg + ((usdtDrift - 1) * 100);
    const curEur = curUsd * euP;
    const curEurChg = curUsdChg + euC;

    window.ils = curUsd;
    try { if (typeof ils !== "undefined") ils = curUsd; } catch {}

    const vals = {
      "fx-usd": { sym: "₪", p: curUsd, c: curUsdChg },
      "fx-eur": { sym: "₪", p: curEur, c: curEurChg },
      "fx-eu":  { sym: "$", p: euP,    c: euC }
    };

    Object.entries(vals).forEach(([id, v]) => {
      const box = document.getElementById(id);
      const pxEl = document.getElementById(id + "-px");
      const chgEl = document.getElementById(id + "-chg");
      if (!box || !pxEl || !chgEl) return;

      const up = v.c >= 0;
      const clr = up ? "#30d158" : "#ff453a";
      box.style.setProperty("border-color", up ? "rgba(48,209,88,0.4)" : "rgba(255,69,58,0.4)", "important");
      pxEl.textContent = v.sym + v.p.toFixed(4);
      chgEl.textContent = (up ? "▲ +" : "▼ ") + v.c.toFixed(2) + "%";
      chgEl.style.color = clr;
      chgEl.style.background = up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
    });
  }

  refreshFxLive();
  setInterval(refreshFxLive, 4000);
})();
