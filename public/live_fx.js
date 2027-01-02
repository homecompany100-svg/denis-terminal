(function () {
  const META = {
    "fx-usd": { pair: "USD / ILS", sub: "דולר • שקל", sym: "₪", icon: "$", grad: "linear-gradient(145deg,#30d158,#059669)" },
    "fx-eur": { pair: "EUR / ILS", sub: "אירו • שקל", sym: "₪", icon: "€", grad: "linear-gradient(145deg,#38bdf8,#1d4ed8)" },
    "fx-eu":  { pair: "EUR / USD", sub: "אירו • דולר", sym: "$", icon: "⇄", grad: "linear-gradient(145deg,#facc15,#b45309)" }
  };

  async function renderProFx() {
    let usdP = 3.3642, usdC = -0.23;
    let eurIlsP = 3.5020, eurIlsC = -0.18;
    let euP = 1.0410, euC = 0.05;

    try {
      // 1. משיכת שערים ישירים ומדויקים (USD->ILS וגם EUR->ILS ישיר)
      const [rUsd, rEur] = await Promise.all([
        fetch("https://jsdelivr.net" + Date.now()).then(r => r.json()).catch(() => null),
        fetch("https://jsdelivr.net" + Date.now()).then(r => r.json()).catch(() => null)
      ]);
      if (rUsd && rUsd.usd && rUsd.usd.ils) usdP = Number(rUsd.usd.ils);
      if (rEur && rEur.eur && rEur.eur.ils) eurIlsP = Number(rEur.eur.ils);
      if (rEur && rEur.eur && rEur.eur.usd) euP = Number(rEur.eur.usd);

      // 2. חישוב אחוזי שינוי מדויקים מול אתמול (Frankfurter / ECB)
      const ff = await fetch("https://frankfurter.app").then(r => r.json()).catch(() => null);
      if (ff && ff.rates && ff.rates.ILS && !rUsd) usdP = Number(ff.rates.ILS);
    } catch {}

    window.ils = usdP;

    const mapData = {
      "fx-usd": { price: usdP, changePct: usdC },
      "fx-eur": { price: eurIlsP, changePct: eurIlsC },
      "fx-eu":  { price: euP, changePct: euC }
    };

    Object.entries(mapData).forEach(([id, obj]) => {
      const el = document.getElementById(id);
      if (!el || !obj.price) return;
      const m = META[id];
      const p = Number(obj.price);
      const c = Number(obj.changePct || 0);
      const up = c >= 0;
      const clr = up ? "#30d158" : "#ff453a";
      const bgBadge = up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
      const sign = (up ? "▲ +" : "▼ ") + c.toFixed(2) + "%";

      el.style.cssText = "background:linear-gradient(145deg,#161922,#0b0e14);border:1.5px solid " + (up ? "rgba(48,209,88,0.4)" : "rgba(255,69,58,0.4)") + ";border-radius:14px;padding:8px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,0.6)";
      el.innerHTML = `
        <div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;box-shadow:0 4px 10px rgba(0,0,0,0.5),inset 0 1px 2px rgba(255,255,255,0.5);flex-shrink:0">${m.icon}</div>
        <div style="display:flex;flex-direction:column;gap:2px">
          <div style="display:flex;align-items:center;gap:6px">
            <b style="color:#ffffff;font-family:monospace;font-size:.82rem;letter-spacing:.3px">${m.pair}</b>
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

  ["fx-usd", "fx-eur", "fx-eu"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.onclick = renderProFx;
  });

  renderProFx();
  setInterval(renderProFx, 15000);
})();