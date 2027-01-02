(function () {
  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  window.getIlsRate = () => window.ils || 3.3642;

  async function renderProFx() {
    try {
      const [uRes, eRes, euRes] = await Promise.all([
        fetch("/api/live?symbol=ILS%3DX&t=" + Date.now()).then(r => r.json()),
        fetch("/api/live?symbol=EURILS%3DX&t=" + Date.now()).then(r => r.json()),
        fetch("/api/live?symbol=EURUSD%3DX&t=" + Date.now()).then(r => r.json())
      ]);

      const usdP = Number(uRes?.price) || 3.3642;
      const usdC = uRes?.prev ? ((usdP / uRes.prev - 1) * 100) : 0;

      const eurP = Number(eRes?.price) || (usdP * 1.04);
      const eurC = eRes?.prev ? ((eurP / eRes.prev - 1) * 100) : 0;

      const euP = Number(euRes?.price) || 1.04;
      const euC = euRes?.prev ? ((euP / euRes.prev - 1) * 100) : 0;

      window.ils = usdP;
      try { if (typeof ils !== "undefined") ils = usdP; } catch {}

      const mapData = {
        "fx-usd": { price: usdP, changePct: usdC },
        "fx-eur": { price: eurP, changePct: eurC },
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
    } catch {}
  }

  renderProFx();
  setInterval(renderProFx, 10000);
})();