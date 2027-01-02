(function () {
  async function updateLiveFx() {
    try {
      const res = await fetch("/api/fx?t=" + Date.now(), { cache: "no-store" });
      const f = await res.json();
      if (!f) return;

      const renderBox = (id, label, sym, obj) => {
        const el = document.getElementById(id);
        if (!el || !obj || !obj.price) return;
        const p = Number(obj.price);
        const c = Number(obj.changePct || 0);
        const clr = c >= 0 ? "#30d158" : "#ff453a";
        const sign = (c >= 0 ? "+" : "") + c.toFixed(2) + "%";
        el.style.cursor = "pointer";
        el.title = "לחץ לרענון שער " + label;
        el.innerHTML = `<span style="color:#94a3b8;font-size:.72rem">${label}</span> <b style="color:#ffffff;font-family:monospace">${sym}${p.toFixed(4)}</b> <span style="color:${clr};font-size:.75rem;font-weight:900;direction:ltr;unicode-bidi:isolate">(${sign})</span>`;
      };

      renderBox("fx-usd", "USD/ILS", "₪", f.usd);
      renderBox("fx-eur", "EUR/ILS", "₪", f.eur);
      renderBox("fx-eu", "EUR/USD", "$", f.eu);
    } catch {}
  }

  ["fx-usd", "fx-eur", "fx-eu"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", updateLiveFx);
  });

  updateLiveFx();
  setInterval(updateLiveFx, 5000);
})();
