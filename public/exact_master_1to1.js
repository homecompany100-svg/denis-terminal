(function () {
  function mount() {
    const header = document.querySelector("header");
    if (header && header.id !== "exact-header") {
      header.id = "exact-header";
      const fxs = ["fx-usd", "fx-eur", "fx-eu"].map(id => document.getElementById(id));
      header.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;gap:14px;width:100%"><div style="text-align:right"><div style="font-size:1.58rem;font-weight:900;line-height:1.1"><span style="color:#fff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span></div><div style="font-size:.8rem;color:#cbd5e1;font-weight:700;margin-top:3px">הבית הפיננסי <span style="color:#94a3b8;font-size:.66rem;letter-spacing:1.1px">THE FINANCIAL HOUSE</span></div></div><img id="master-bull-logo" src="/good_bull.png?v=good" style="width:56px;height:56px;border-radius:15px;border:1.5px solid #fde047;box-shadow:0 8px 22px rgba(250,204,21,.55);object-fit:cover;cursor:pointer"></div><div style="display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.75);color:#fff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px"><svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px;box-shadow:0 2px 5px rgba(0,0,0,.65);flex-shrink:0"><rect width="36" height="24" fill="#b91c1c"/><path d="M0 3.4h36M0 7.1h36M0 10.8h36M0 14.5h36M0 18.2h36M0 21.9h36" stroke="#f8fafc" stroke-width="1.85"/><rect width="15.5" height="13" fill="#1e3a8a"/><g fill="#fff"><circle cx="3.2" cy="2.8" r=".7"/><circle cx="7.7" cy="2.8" r=".7"/><circle cx="12.2" cy="2.8" r=".7"/><circle cx="5.4" cy="6.4" r=".7"/><circle cx="10" cy="6.4" r=".7"/><circle cx="3.2" cy="10" r=".7"/><circle cx="7.7" cy="10" r=".7"/><circle cx="12.2" cy="10" r=".7"/></g></svg><span style="color:#facc15">★</span><span>US MARKETS PRO TERMINAL</span><span style="color:#facc15">★</span><svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px;box-shadow:0 2px 5px rgba(0,0,0,.65);flex-shrink:0"><rect width="36" height="24" fill="#b91c1c"/><path d="M0 3.4h36M0 7.1h36M0 10.8h36M0 14.5h36M0 18.2h36M0 21.9h36" stroke="#f8fafc" stroke-width="1.85"/><rect width="15.5" height="13" fill="#1e3a8a"/><g fill="#fff"><circle cx="3.2" cy="2.8" r=".7"/><circle cx="7.7" cy="2.8" r=".7"/><circle cx="12.2" cy="2.8" r=".7"/><circle cx="5.4" cy="6.4" r=".7"/><circle cx="10" cy="6.4" r=".7"/><circle cx="3.2" cy="10" r=".7"/><circle cx="7.7" cy="10" r=".7"/><circle cx="12.2" cy="10" r=".7"/></g></svg></div><div style="color:#facc15;font-size:.7rem;letter-spacing:2px;font-weight:800">✦ <span style="color:#e2e8f0">הבית הפיננסי • WALL ST</span> ✦</div><div id="master-fx-list" style="display:flex;flex-direction:column;gap:8px;width:100%"></div>`;
      const bull = document.getElementById("master-bull-logo");
      if (bull) bull.onclick = () => { document.getElementById("tab-watch")?.click(); window.scrollTo({ top: 0, behavior: "smooth" }); };
      const list = document.getElementById("master-fx-list");
      fxs.forEach(el => { if (el) list.appendChild(el); });
    }
    const curves = { "fx-usd": "M 2,16 C 14,16 18,10 28,10 C 38,10 42,19 52,15 C 62,11 72,21 86,25", "fx-eur": "M 2,12 C 14,12 18,18 28,14 C 38,10 42,21 52,17 C 62,13 72,22 86,24", "fx-eu": "M 2,24 C 14,24 18,18 28,20 C 38,22 42,12 52,15 C 62,18 72,8 86,5" };
    Object.entries(curves).forEach(([id, d]) => {
      const svg = document.getElementById(id + "-line")?.closest("svg");
      if (svg && !svg.dataset.ok) {
        const c = document.getElementById(id + "-line")?.getAttribute("stroke") || "#30d158";
        svg.dataset.ok = "1";
        svg.innerHTML = `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}" stop-opacity="0.38"/><stop offset="100%" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${d} L 86,30 L 2,30 Z" fill="url(#g-${id})"/><path id="${id}-line" d="${d}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${c})"/>`;
      }
    });
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      const txt = card.textContent || "";
      const isUp = txt.includes("+") && !txt.includes("-0.") && !txt.includes("-1.") && !txt.includes("-2.");
      const col = isUp ? "#30d158" : "#fb7185";
      const glow = isUp ? "rgba(48,209,88,0.28)" : "rgba(225,29,72,0.32)";
      const dPath = isUp
        ? "M 0,24 C 18,22 26,18 42,15 C 58,12 68,14 86,8 C 102,4 112,6 120,3"
        : "M 0,6 C 18,8 26,13 42,11 C 58,9 68,18 86,16 C 102,15 112,23 120,26";

      if (card.dataset.mIdx !== "1") {
        card.dataset.mIdx = "1";
        card.style.cssText += ";position:relative;overflow:hidden;border-radius:18px !important;padding:12px 4px !important;border:1.5px solid rgba(147,197,253,0.4) !important;box-shadow:0 12px 28px rgba(0,0,0,0.88), inset 0 1px 0 rgba(255,255,255,0.28) !important;text-align:center !important";
        const oldWave = card.querySelector("div");
        if (oldWave && oldWave.querySelector("svg")) oldWave.remove();
        const wave = document.createElement("div");
        wave.className = "idx-dyn-wave";
        wave.style.cssText = "position:absolute;top:14px;left:0;right:0;height:30px;pointer-events:none;opacity:0.88";
        card.insertBefore(wave, card.firstChild);
      }

      card.style.setProperty("background", `radial-gradient(circle at 50% 0%, ${glow}, transparent 68%), linear-gradient(175deg, rgba(32,45,74,0.95) 0%, rgba(11,16,28,0.99) 100%)`, "important");
      const wEl = card.querySelector(".idx-dyn-wave");
      if (wEl && wEl.dataset.dir !== (isUp ? "up" : "dn")) {
        wEl.dataset.dir = isUp ? "up" : "dn";
        wEl.innerHTML = `<svg viewBox="0 0 120 30" style="width:100%;height:100%"><defs><linearGradient id="ig-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${col}" stop-opacity="0.38"/><stop offset="100%" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${dPath} L 120,30 L 0,30 Z" fill="url(#ig-${i})"/><path d="${dPath}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${col})"/></svg>`;
      }
    });
  }
  const arbBtn = document.getElementById("tab-arb"); if (arbBtn) arbBtn.innerHTML = "📊 מסוף ארביטראז׳ <span dir=\"ltr\">(Z-Score)</span>"; function fixZ(){ const b=document.getElementById("tab-arb"); if(b && !b.dataset.zOk){ b.dataset.zOk="1"; b.innerHTML="📊 מסוף ארביטראז׳ <bdi dir=ltr>(Z-Score)</bdi>"; } } 
  function upgradeTabIcons() {
    const map = {
      "tab-watch": "⭐ רשימת המעקב שלי",
      "tab-arb":   "📊 מסוף ארביטראז׳ <bdi dir=ltr>(Z-Score)</bdi>",
      "tab-ext":   "🌙 שווי מניות ומסחר מאוחר",
      "tab-sec":   "🌐 11 הסקטורים (הגדולות)",
      "tab-gem":   "🦈 Don Fin • כריש וול סטריט",
      "tab-ai":    "🦁 אריה אלפא AI",
      "tab-mag7":  "👑 7 הגדולות",
      "tab-div":   "💰 מניות דיבידנד (80)"
    };
    Object.entries(map).forEach(([id, html]) => {
      const btn = document.getElementById(id);
      if (btn && !btn.dataset.iconStyled) {
        btn.dataset.iconStyled = "1";
        btn.innerHTML = html;
      }
    });
  }

  upgradeTabIcons();
  mount(); fixZ(); setInterval(()=>{ mount(); fixZ(); }, 350);
})();
