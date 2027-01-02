(function () {
  function mount() {
    const header = document.querySelector("header");
    if (header && header.id !== "exact-header") {
      header.id = "exact-header";
      const fxs = ["fx-usd", "fx-eur", "fx-eu"].map(id => document.getElementById(id));
      const flagSvg = `<svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px;box-shadow:0 2px 5px rgba(0,0,0,.65);flex-shrink:0"><rect width="36" height="24" fill="#b91c1c"/><path d="M0 3.4h36M0 7.1h36M0 10.8h36M0 14.5h36M0 18.2h36M0 21.9h36" stroke="#f8fafc" stroke-width="1.85"/><rect width="15.5" height="13" fill="#1e3a8a"/><g fill="#fff"><circle cx="3.2" cy="2.8" r=".7"/><circle cx="7.7" cy="2.8" r=".7"/><circle cx="12.2" cy="2.8" r=".7"/><circle cx="5.4" cy="6.4" r=".7"/><circle cx="10" cy="6.4" r=".7"/><circle cx="3.2" cy="10" r=".7"/><circle cx="7.7" cy="10" r=".7"/><circle cx="12.2" cy="10" r=".7"/></g></svg>`;

      header.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;width:100%">
          <div style="text-align:right">
            <div style="font-size:1.58rem;font-weight:900;line-height:1.1">
              <span style="color:#fff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span>
            </div>
            <div style="font-size:.8rem;color:#cbd5e1;font-weight:700;margin-top:3px">
              הבית הפיננסי <span style="color:#94a3b8;font-size:.66rem;letter-spacing:1.1px">THE FINANCIAL HOUSE</span>
            </div>
          </div>
          <div id="master-bull-logo" style="position:relative;width:78px;height:78px;flex-shrink:0;cursor:pointer;display:inline-block">
            <img src="/good_bull.png?v=good" alt="דניס" style="width:78px;height:78px;border-radius:18px;border:2px solid #fde047;box-shadow:0 8px 24px rgba(250,204,21,0.55);object-fit:cover;display:block">
            <span style="position:absolute;bottom:-6px;left:-6px;padding:3px 8px;border-radius:99px;background:linear-gradient(135deg,#fef08a,#eab308);color:#090d16;font-size:11px;font-weight:900;display:inline-flex;align-items:center;gap:3px;box-shadow:0 4px 12px rgba(0,0,0,0.9);border:1.5px solid #0f172a;pointer-events:none">🔍<span>חיפוש</span></span>
          </div>
        </div>
        <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.75);color:#fff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px">
          ${flagSvg}<span style="color:#facc15">★</span><span>US MARKETS PRO TERMINAL</span><span style="color:#facc15">★</span>${flagSvg}
        </div>
        <div style="color:#facc15;font-size:.7rem;letter-spacing:2px;font-weight:800">✦ <span style="color:#e2e8f0">הבית הפיננסי • WALL ST</span> ✦</div>
        <div id="master-fx-list" style="display:flex;flex-direction:column;gap:8px;width:100%"></div>
      `;

      const list = document.getElementById("master-fx-list");
      fxs.forEach(el => { if (el) list.appendChild(el); });
    }

    const curves = {
      "fx-usd": "M 2,16 C 14,16 18,10 28,10 C 38,10 42,19 52,15 C 62,11 72,21 86,25",
      "fx-eur": "M 2,12 C 14,12 18,18 28,14 C 38,10 42,21 52,17 C 62,13 72,22 86,24",
      "fx-eu":  "M 2,24 C 14,24 18,18 28,20 C 38,22 42,12 52,15 C 62,18 72,8 86,5"
    };
    Object.entries(curves).forEach(([id, d]) => {
      const svg = document.getElementById(id + "-line")?.closest("svg");
      if (svg && !svg.dataset.ok) {
        const c = document.getElementById(id + "-line")?.getAttribute("stroke") || "#30d158";
        svg.dataset.ok = "1";
        svg.innerHTML = `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}" stop-opacity="0.38"/><stop offset="100%" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L 86,30 L 2,30 Z" fill="url(#g-${id})"/><path id="${id}-line" d="${d}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${c})"/>`;
      }
    });
  }

  mount();
  setInterval(mount, 400);
})();
