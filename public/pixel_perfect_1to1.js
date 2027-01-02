(function () {
  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");

  function apply1to1() {
    

    // 1. כותרת זהב 1:1 עם השור מצד שמאל של "דניס • DENIS"
    const header = document.querySelector("header");
    if (header && !header.dataset.p1to1) {
      header.dataset.p1to1 = "1";
      const fxUsd = document.getElementById("fx-usd");
      const fxEur = document.getElementById("fx-eur");
      const fxEu  = document.getElementById("fx-eu");

      header.style.cssText = "display:flex !important;flex-direction:column !important;align-items:center !important;gap:10px !important;width:100% !important;box-sizing:border-box !important;border-radius:26px !important;padding:16px 14px !important;background:radial-gradient(circle at 50% 0%, rgba(250,204,21,0.22), transparent 60%), linear-gradient(175deg, #20283a 0%, #0e131e 100%) !important;border:1.5px solid rgba(250,204,21,0.68) !important;box-shadow:0 18px 45px rgba(0,0,0,0.92), 0 0 36px rgba(250,204,21,0.22), inset 0 1px 0 rgba(254,240,138,0.5) !important";

      header.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:12px">
          <div style="text-align:right">
            <div style="font-size:1.52rem;font-weight:900;letter-spacing:.3px;line-height:1.1">
              <span style="color:#ffffff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span>
            </div>
            <div style="font-size:.8rem;color:#cbd5e1;font-weight:700;margin-top:3px">
              הבית הפיננסי <span style="color:#94a3b8;font-size:.66rem;letter-spacing:1.1px">THE FINANCIAL HOUSE</span>
            </div>
          </div>
          <img id="golden-bull-btn" src="/good_bull.png?v=good" title="דניס • הבית הפיננסי" onclick="document.getElementById('tab-watch')?.click();window.scrollTo({top:0,behavior:'smooth'});" style="width:54px;height:54px;border-radius:14px;border:1.5px solid #facc15;box-shadow:0 6px 16px rgba(250,204,21,.4);object-fit:cover;cursor:pointer;position:relative;z-index:20">
        </div>

        <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.65);color:#ffffff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px;box-shadow:0 4px 14px rgba(0,0,0,0.55)">
          <span>🇺🇸</span><span style="color:#facc15">★</span><span>US MARKETS PRO TERMINAL</span><span style="color:#facc15">★</span><span>🇺🇸</span>
        </div>

        <div style="color:#facc15;font-size:.7rem;letter-spacing:2px;font-weight:800;opacity:.92">
          ✦ <span style="color:#e2e8f0">הבית הפיננסי • WALL ST</span> ✦
        </div>

        <div id="p1-fx-wrap" style="display:flex;flex-direction:column;gap:8px;width:100%"></div>
      `;

      const wrap = document.getElementById("p1-fx-wrap");
      [fxUsd, fxEur, fxEu].forEach(el => { if (el) wrap.appendChild(el); });
    }

    // 2. החלפת קווי הזיגזג במטבעות לעקומות SVG חלקות וזוהרות כמו בתמונה הראשונה
    const smoothCurves = {
      "fx-usd": "M 2,16 C 14,16 18,10 28,10 C 38,10 42,19 52,15 C 62,11 72,21 86,25",
      "fx-eur": "M 2,12 C 14,12 18,18 28,14 C 38,10 42,21 52,17 C 62,13 72,22 86,24",
      "fx-eu":  "M 2,24 C 14,24 18,18 28,20 C 38,22 42,12 52,15 C 62,18 72,8 86,5"
    };
    Object.entries(smoothCurves).forEach(([id, dPath]) => {
      const poly = document.getElementById(id + "-line");
      if (poly && poly.parentNode) {
        const stroke = poly.getAttribute("stroke") || "#30d158";
        poly.parentNode.innerHTML = `<path id="${id}-line" d="${dPath}" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${stroke})"/>`;
      }
    });

    // 3. שדרוג 3 המדדים (DOW, NDX, 500) עם גלולה אדומה ועקומה חלקה מאחוריה בדיוק כמו בתמונה הראשונה
    const idxNames = ["DOW", "NDX", "500"];
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      if (card.dataset.p1Idx === "1") return;
      card.dataset.p1Idx = "1";
      card.style.cssText += ";position:relative;overflow:hidden;border-radius:18px !important;padding:12px 4px !important;background:radial-gradient(circle at 50% 0%, rgba(225,29,72,0.24), transparent 68%), linear-gradient(170deg, #1f2738 0%, #0d121d 100%) !important;border:1.5px solid rgba(148,163,184,0.38) !important;box-shadow:0 10px 24px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.22) !important;text-align:center !important";

      const wave = document.createElement("div");
      wave.style.cssText = "position:absolute;top:14px;left:0;right:0;height:28px;pointer-events:none;opacity:0.65";
      wave.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 120 30" style="width:100%;height:100%"><path d="M 0,16 C 18,16 24,8 40,14 C 56,20 66,10 84,18 C 102,26 110,16 120,24" fill="none" stroke="#fb7185" stroke-width="2.2"/></svg>`;
      card.insertBefore(wave, card.firstChild);

      const pill = document.createElement("div");
      pill.style.cssText = "position:relative;z-index:2;display:inline-block;margin:0 auto 7px auto;padding:2px 15px;border-radius:8px;background:linear-gradient(180deg,#e11d48 0%,#9f1239 100%);color:#ffffff;font-family:monospace;font-weight:900;font-size:.78rem;box-shadow:0 4px 10px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.35)";
      pill.textContent = idxNames[i] || "IDX";
      card.insertBefore(pill, card.firstChild);
    });
  }

  apply1to1();
  setInterval(apply1to1, 350);
})();
