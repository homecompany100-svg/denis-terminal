(function () {
  if (!document.getElementById("master-1to1-style")) {
    const st = document.createElement("style");
    st.id = "master-1to1-style";
    st.textContent = `
      body {
        background:
          radial-gradient(1.5px 1.5px at 14% 16%, rgba(255,255,255,0.65) 50%, transparent 100%),
          radial-gradient(2px 2px at 82% 11%, rgba(250,204,21,0.75) 50%, transparent 100%),
          radial-gradient(1.5px 1.5px at 38% 24%, rgba(147,197,253,0.6) 50%, transparent 100%),
          radial-gradient(1.5px 1.5px at 91% 38%, rgba(255,255,255,0.5) 50%, transparent 100%),
          radial-gradient(2px 2px at 20% 58%, rgba(147,197,253,0.55) 50%, transparent 100%),
          radial-gradient(1.5px 1.5px at 68% 72%, rgba(250,204,21,0.45) 50%, transparent 100%),
          radial-gradient(ellipse at 50% 10%, #1d3158 0%, #0d1629 45%, #050811 100%) !important;
        background-attachment: fixed !important;
        color: #ffffff !important;
      }
      #world-clock-bar {
        display: flex !important; justify-content: center !important; align-items: center !important; gap: 8px !important;
        background: rgba(11, 18, 34, 0.88) !important; backdrop-filter: blur(14px) !important;
        border: 1px solid rgba(147, 197, 253, 0.28) !important; border-radius: 14px !important;
        padding: 6px 12px !important; margin-bottom: 10px !important; font-size: 0.76rem !important;
        box-shadow: 0 4px 16px rgba(0,0,0,0.6) !important;
      }
      header#exact-header {
        display: flex !important; flex-direction: column !important; align-items: center !important; gap: 10px !important;
        width: 100% !important; box-sizing: border-box !important; border-radius: 26px !important; padding: 18px 14px !important;
        background: radial-gradient(circle at 50% 0%, rgba(250,204,21,0.26), transparent 60%), linear-gradient(175deg, rgba(30,42,68,0.94) 0%, rgba(11,16,28,0.98) 100%) !important;
        border: 1.5px solid rgba(250,204,21,0.75) !important;
        box-shadow: 0 20px 50px rgba(0,0,0,0.92), 0 0 40px rgba(250,204,21,0.24), inset 0 1px 1px rgba(254,240,138,0.55) !important;
        margin-bottom: 14px !important;
      }
      #idx-bar, .idx-row { display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 9px !important; width: 100% !important; margin: 10px 0 14px 0 !important; }
      .tabs {
        display: grid !important; grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important;
        background: rgba(11, 17, 30, 0.9) !important; backdrop-filter: blur(16px) !important;
        padding: 12px !important; border-radius: 22px !important;
        border: 1px solid rgba(147, 197, 253, 0.26) !important; width: 100% !important; box-sizing: border-box !important;
        box-shadow: 0 12px 30px rgba(0,0,0,0.75) !important;
      }
      @media (min-width: 768px) { .tabs { grid-template-columns: repeat(4, 1fr) !important; } }
      .tabs .tab-btn {
        display: flex !important; align-items: center !important; justify-content: center !important; gap: 6px !important;
        width: 100% !important; border-radius: 15px !important; padding: 13px 8px !important; font-size: 0.8rem !important;
        background: linear-gradient(165deg, rgba(30,41,64,0.96) 0%, rgba(13,19,33,0.98) 100%) !important;
        border: 1.5px solid rgba(147, 197, 253, 0.3) !important; color: #ffffff !important; font-weight: 800 !important;
        box-shadow: 0 6px 16px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.18) !important; unicode-bidi: plaintext !important;
      }
      .tabs .tab-btn.active {
        background: linear-gradient(165deg, #856418 0%, #362a11 100%) !important;
        border: 2px solid #fde047 !important;
        box-shadow: 0 0 30px rgba(250, 204, 21, 0.7), inset 0 1px 1px rgba(254, 240, 138, 0.75) !important;
      }
    `;
    document.head.appendChild(st);
  }

  function mountMasterUI() {
    const header = document.querySelector("header");
    if (header && header.id !== "exact-header") {
      header.id = "exact-header";
      const fxUsd = document.getElementById("fx-usd");
      const fxEur = document.getElementById("fx-eur");
      const fxEu  = document.getElementById("fx-eu");

      header.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:12px">
          <div style="text-align:right">
            <div style="font-size:1.55rem;font-weight:900;letter-spacing:.3px;line-height:1.1">
              <span style="color:#ffffff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span>
            </div>
            <div style="font-size:.8rem;color:#cbd5e1;font-weight:700;margin-top:3px">
              הבית הפיננסי <span style="color:#94a3b8;font-size:.66rem;letter-spacing:1.1px">THE FINANCIAL HOUSE</span>
            </div>
          </div>
          <img id="master-bull-logo" src="/good_bull.png?v=good" alt="דניס" style="width:54px;height:54px;border-radius:14px;border:1.5px solid #facc15;box-shadow:0 6px 20px rgba(250,204,21,.5);object-fit:cover;cursor:pointer">
        </div>

        <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.7);color:#ffffff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px;box-shadow:0 4px 14px rgba(0,0,0,0.6)">
          <span>🇺🇸</span><span style="color:#facc15">★</span><span>US MARKETS PRO TERMINAL</span><span style="color:#facc15">★</span><span>🇺🇸</span>
        </div>

        <div style="color:#facc15;font-size:.7rem;letter-spacing:2px;font-weight:800;opacity:.95">
          ✦ <span style="color:#e2e8f0">הבית הפיננסי • WALL ST</span> ✦
        </div>

        <div id="master-fx-list" style="display:flex;flex-direction:column;gap:8px;width:100%"></div>
      `;

      const bull = document.getElementById("master-bull-logo");
      if (bull) bull.onclick = () => { document.getElementById("tab-watch")?.click(); window.scrollTo({ top: 0, behavior: "smooth" }); };

      const list = document.getElementById("master-fx-list");
      [fxUsd, fxEur, fxEu].forEach(el => { if (el) list.appendChild(el); });
    }

    const curves = {
      "fx-usd": "M 2,16 C 14,16 18,10 28,10 C 38,10 42,19 52,15 C 62,11 72,21 86,25",
      "fx-eur": "M 2,12 C 14,12 18,18 28,14 C 38,10 42,21 52,17 C 62,13 72,22 86,24",
      "fx-eu":  "M 2,24 C 14,24 18,18 28,20 C 38,22 42,12 52,15 C 62,18 72,8 86,5"
    };
    Object.entries(curves).forEach(([id, dPath]) => {
      const poly = document.getElementById(id + "-line");
      if (poly && poly.tagName.toLowerCase() === "polyline") {
        const stroke = poly.getAttribute("stroke") || "#30d158";
        poly.outerHTML = `<path id="${id}-line" d="${dPath}" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" style="filter:drop-shadow(0 0 6px ${stroke})"/>`;
      }
    });

    const idxNames = ["DOW", "NDX", "500"];
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      if (card.dataset.mIdx === "1") return;
      card.dataset.mIdx = "1";
      card.style.cssText += ";position:relative;overflow:hidden;border-radius:18px !important;padding:12px 4px !important;background:radial-gradient(circle at 50% 0%, rgba(225,29,72,0.28), transparent 68%), linear-gradient(170deg, rgba(30,42,68,0.94) 0%, rgba(11,16,28,0.98) 100%) !important;border:1.5px solid rgba(147,197,253,0.38) !important;box-shadow:0 10px 26px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.25) !important;text-align:center !important";
      const wave = document.createElement("div");
      wave.style.cssText = "position:absolute;top:14px;left:0;right:0;height:28px;pointer-events:none;opacity:0.75";
      wave.innerHTML = `<svg viewBox="0 0 120 30" style="width:100%;height:100%"><path d="M 0,16 C 18,16 24,8 40,14 C 56,20 66,10 84,18 C 102,26 110,16 120,24" fill="none" stroke="#fb7185" stroke-width="2.4" style="filter:drop-shadow(0 0 5px #fb7185)"/></svg>`;
      card.insertBefore(wave, card.firstChild);

      const pill = document.createElement("div");
      pill.style.cssText = "position:relative;z-index:2;display:inline-block;margin:0 auto 7px auto;padding:2px 15px;border-radius:8px;background:linear-gradient(180deg,#e11d48 0%,#9f1239 100%);color:#ffffff;font-family:monospace;font-weight:900;font-size:.78rem;box-shadow:0 4px 10px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.35)";
      pill.textContent = idxNames[i] || "IDX";
      card.insertBefore(pill, card.firstChild);
    });
  }

  mountMasterUI();
  setInterval(mountMasterUI, 350);
})();