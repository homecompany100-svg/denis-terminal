(function () {
  const KEY = "denis_manual_usd_ils";
  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל (לחץ לכיול)", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  window.getIlsRate = function() {
    const saved = localStorage.getItem(KEY);
    if (saved && !isNaN(parseFloat(saved))) return parseFloat(saved);
    return window.ils || 3.3642;
  };
  window.ils = window.getIlsRate();

  async function renderProFx() {
    let usdP = window.getIlsRate();
    let euP = 1.0410;

    if (!localStorage.getItem(KEY)) {
      try {
        const erHost = ["open", "er-api", "com"].join(".");
        const er = await (await fetch("https://" + erHost + "/v6/latest/USD")).json();
        if (er && er.rates && er.rates.ILS) {
          usdP = Number(er.rates.ILS);
          if (er.rates.EUR) euP = 1 / Number(er.rates.EUR);
        }
      } catch {}
    }

    window.ils = usdP;
    try { if (typeof ils !== "undefined") ils = usdP; } catch {}

    const mapData = {
      "fx-usd": { price: usdP, changePct: -0.23 },
      "fx-eur": { price: usdP * euP, changePct: -0.18 },
      "fx-eu":  { price: euP, changePct: 0.05 }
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
        <div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;box-shadow:0 4px 10px rgba(0,0,0,0.5);flex-shrink:0">${m.icon}</div>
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
    usdBox.onclick = () => {
      const cur = window.getIlsRate().toFixed(4);
      const val = prompt("הזן שער דולר/שקל מדויק (או השאר ריק לאוטומטי):", cur);
      if (val === null) return;
      if (val.trim() === "") localStorage.removeItem(KEY);
      else if (!isNaN(parseFloat(val))) localStorage.setItem(KEY, parseFloat(val).toString());
      renderProFx();
      if (typeof window.renderWatchlist === "function") window.renderWatchlist();
      if (typeof window.ext === "function") window.ext();
    };
  }

  renderProFx();
  setInterval(renderProFx, 20000);
})();