(function () {
  localStorage.removeItem("denis_fx_base");
  localStorage.removeItem("denis_manual_usd_ils");

  const META = [
    { oldId: "fx-usd", newId: "pro-fx-usd", pair: "USD / ILS", sub: "דולר • שקל", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    { oldId: "fx-eur", newId: "pro-fx-eur", pair: "EUR / ILS", sub: "אירו • שקל", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    { oldId: "fx-eu",  newId: "pro-fx-eu",  pair: "EUR / USD", sub: "אירו • דולר", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  ];

  let liveUsd = 3.3642, liveUsdChg = -0.23, baseUsdtRef = null;
  window.ils = liveUsd;
  window.getIlsRate = () => liveUsd;

  function ensureCards() {
    META.forEach(m => {
      const oldEl = document.getElementById(m.oldId);
      if (!oldEl) return;
      oldEl.style.display = "none";

      if (!document.getElementById(m.newId)) {
        const card = document.createElement("div");
        card.id = m.newId;
        card.style.cssText = "background:linear-gradient(145deg,#161922,#0b0e14);border:1.5px solid rgba(48,209,88,0.4);border-radius:14px;padding:8px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,0.6)";
        card.innerHTML = `
          <div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;flex-shrink:0">${m.icon}</div>
          <div style="display:flex;flex-direction:column;gap:2px">
            <div style="display:flex;align-items:center;gap:6px">
              <b style="color:#ffffff;font-family:monospace;font-size:.82rem">${m.pair}</b>
              <span id="${m.newId}-chg" style="padding:1px 6px;border-radius:6px;font-family:monospace;font-size:.7rem;font-weight:900;direction:ltr;unicode-bidi:isolate"></span>
            </div>
            <div style="display:flex;align-items:baseline;gap:6px">
              <b id="${m.newId}-px" style="color:#ffffff;font-family:monospace;font-size:1.02rem;direction:ltr"></b>
              <small style="color:#64748b;font-size:.66rem">${m.sub}</small>
            </div>
          </div>
        `;
        card.onclick = refreshFxLive;
        oldEl.parentNode.insertBefore(card, oldEl);
      }
    });
  }

  async function refreshFxLive() {
    ensureCards();
    let euP = 1.0410, euC = 0.05, usdtDrift = 1.0;

    try {
      const erHost = ["open", "er-api", "com"].join(".");
      const er = await (await fetch("https://" + erHost + "/v6/latest/USD")).json();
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

    const vals = {
      "pro-fx-usd": { sym: "₪", p: curUsd, c: curUsdChg },
      "pro-fx-eur": { sym: "₪", p: curEur, c: curEurChg },
      "pro-fx-eu":  { sym: "$", p: euP,    c: euC }
    };

    Object.entries(vals).forEach(([id, v]) => {
      const card = document.getElementById(id);
      const pxEl = document.getElementById(id + "-px");
      const chgEl = document.getElementById(id + "-chg");
      if (!card || !pxEl || !chgEl) return;

      const up = v.c >= 0;
      const clr = up ? "#30d158" : "#ff453a";
      card.style.borderColor = up ? "rgba(48,209,88,0.4)" : "rgba(255,69,58,0.4)";
      pxEl.textContent = v.sym + v.p.toFixed(4);
      chgEl.textContent = (up ? "▲ +" : "▼ ") + v.c.toFixed(2) + "%";
      chgEl.style.color = clr;
      chgEl.style.background = up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
    });
  }

  refreshFxLive();
  setInterval(refreshFxLive, 5000);
})();
