(function () {
  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל (24/7)", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל (24/7)", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר (24/7)", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  window.getIlsRate = () => window.ils || 3.3642;

  async function renderProFx() {
    let usdP = 3.3642, usdC = 0, euP = 1.0410, euC = 0;
    try {
      const ffHost = ["api", "frankfurter", "app"].join(".");
      const ff = await (await fetch("https://" + ffHost + "/latest?from=USD&to=ILS,EUR&t=" + Date.now())).json();
      if (ff && ff.rates && ff.rates.ILS) {
        usdP = Number(ff.rates.ILS);
        if (ff.rates.EUR) euP = Number((1 / ff.rates.EUR).toFixed(5));
      }
      const bnHost = ["api", "binance", "com"].join(".");
      const bn = await (await fetch("https://" + bnHost + "/api/v3/ticker/24hr?symbol=EURUSDT")).json();
      if (bn && bn.lastPrice) {
        euP = Number(bn.lastPrice);
        euC = Number(bn.priceChangePercent || 0);
      }
    } catch {}

    window.ils = usdP;
    try { if (typeof ils !== "undefined") ils = usdP; } catch {}

    const mapData = {
      "fx-usd": { price: usdP, changePct: usdC },
      "fx-eur": { price: usdP * euP, changePct: usdC + euC },
      "fx-eu":  { price: euP, changePct: euC }
    };

    Object.entries(mapData).forEach(([id, obj]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const m = META[id];
      const p = obj.price, c = obj.changePct, up = c >= 0;
      const clr = up ? "#30d158" : "#ff453a";
      const bgBadge = up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
      const sign = (up ? "▲ +" : "▼ ") + c.toFixed(2) + "%";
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

  localStorage.removeItem("denis_manual_usd_ils");
  renderProFx();
  setInterval(renderProFx, 10000);
})();