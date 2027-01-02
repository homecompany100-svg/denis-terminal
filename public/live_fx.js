(function () {
  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל (24/7)", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל (24/7)", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר (24/7)", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  let baseUsdIls = Number(localStorage.getItem("denis_fx_base")) || 3.3642;
  let baseUsdChg = -0.23;
  let baseUsdtRef = null;

  async function syncBaseIls() { baseUsdIls = Number(localStorage.getItem("denis_fx_base")) || 3.3642; return;
    if (localStorage.getItem("denis_fx_base")) {
      baseUsdIls = Number(localStorage.getItem("denis_fx_base"));
      return;
    }
    try {
      const erHost = ["open", "er-api", "com"].join(".");
      const er = await (await fetch("https://" + erHost + "/v6/latest/USD")).json();
      if (er && er.rates && er.rates.ILS) {
        const val = Number(er.rates.ILS);
        if (val > 3.0 && val < 4.2) baseUsdIls = val;
      }
    } catch {}
  }

  async function renderProFx() {
    let euP = 1.0410, euC = 0.05;
    let usdtDrift = 1.0;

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
        const rawUsdt = Number(krUsdt.result.USDTZUSD.c[0]) || 1.0;
        if (!baseUsdtRef) baseUsdtRef = rawUsdt;
        usdtDrift = rawUsdt / baseUsdtRef;
      }
    } catch {}

    const liveUsdIls = baseUsdIls * usdtDrift;
    const liveUsdChg = baseUsdChg + ((usdtDrift - 1) * 100);
    const liveEurIls = liveUsdIls * euP;
    const liveEurChg = liveUsdChg + euC;

    window.ils = liveUsdIls;
    window.getIlsRate = () => liveUsdIls;
    try { if (typeof ils !== "undefined") ils = liveUsdIls; } catch {}

    const mapData = {
      "fx-usd": { price: liveUsdIls, changePct: liveUsdChg },
      "fx-eur": { price: liveEurIls, changePct: liveEurChg },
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

  const usdBox = document.getElementById("fx-usd");
  if (usdBox) {
    usdBox.title = "לחץ לכיול שער בסיס";
    usdBox.onclick = () => {
      const v = prompt("הזן שער דולר/שקל מדויק לכיול (או השאר ריק לאוטומטי):", baseUsdIls.toFixed(4));
      if (v === null) return;
      if (v.trim() === "") localStorage.removeItem("denis_fx_base");
      else if (!isNaN(parseFloat(v))) localStorage.setItem("denis_fx_base", parseFloat(v).toString());
      syncBaseIls().then(renderProFx);
    };
  }

  syncBaseIls().then(renderProFx);
  setInterval(syncBaseIls, 60000);
  setInterval(renderProFx, 3000);
})();