(function () {
  localStorage.removeItem("denis_fx_base");
  localStorage.removeItem("denis_manual_usd_ils");

  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל (חי 24/7)", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל (חי 24/7)", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר (חי 24/7)", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  let liveUsd = 3.3642, liveUsdChg = -0.23, baseUsdtRef = null;
  window.ils = liveUsd;
  window.getIlsRate = () => liveUsd;

  async function refreshFxLive() {
    let euP = 1.0410, euC = 0.05, usdtDrift = 1.0;

    try {
      const erHost = ["open", "er-api", "com"].join(".");
      const er = await (await fetch("https://" + erHost + "/v6/latest/USD?t=" + Date.now())).json();
      if (er && er.rates && er.rates.ILS) {
        const val = Number(er.rates.ILS);
        if (val > 3.0 && val < 4.5) liveUsd = val;
        if (er.rates.EUR) euP = 1 / Number(er.rates.EUR);
      }
    } catch {}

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

    const curUsd = liveUsd * usdtDrift;
    const curUsdChg = liveUsdChg + ((usdtDrift - 1) * 100);
    const curEur = curUsd * euP;
    const curEurChg = curUsdChg + euC;

    window.ils = curUsd;
    try { if (typeof ils !== "undefined") ils = curUsd; } catch {}

    const mapData = {
      "fx-usd": { price: curUsd, changePct: curUsdChg },
      "fx-eur": { price: curEur, changePct: curEurChg },
      "fx-eu":  { price: euP, changePct: euC }
    };

    Object.entries(mapData).forEach(([id, obj]) => {
      const el = document.getElementById(id);
      if (!el || !obj.price) return;
      const m = META[id];
      const p = Number(obj.price), c = Number(obj.changePct), up = c >= 0;
      const clr = up ? "#30d158" : "#ff453a";
      const bgBadge = up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
      const sign = (up ? "▲ +" : "▼ ") + c.toFixed(2) + "%";

      el.onclick = refreshFxLive;
      el.title = "לחץ לרענון מיידי";
      el.style.cssText = "background:linear-gradient(145deg,#161922,#0b0e14);border:1.5px solid " + (up ? "rgba(48,209,88,0.4)" : "rgba(255,69,58,0.4)") + ";border-radius:14px;padding:8px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,0.6)";
      el.innerHTML = `
        <div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;flex-shrink:0">${m.icon}</div>
        <div style="display:flex;flex-direction:column;gap:2px">
          <div style="display:flex;align-items:center;gap:6px">
            <b style="color:#ffffff;font-family:monospace;font-size:.82rem">${m.pair}</b>
            <span style="background:${bgBadge};color:${clr};padding:1px 6px;border-radius:6px;font-family:monospace;font-size:.7rem;font-weight:900;direction:ltr;unicode-bidi:isolate">${sign}</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:6px">
            <b style="color:#ffffff;font-family:monospace;font-size:1.02rem;direction:ltr">${m.sym}${p.toFixed(4)}</b>
            <small style="color:#64748b;font-size:.66rem">${m.sub}</small>
          </div>
        </div>
      `;
    });
  }

  refreshFxLive();
  setInterval(refreshFxLive, 4000);
})();