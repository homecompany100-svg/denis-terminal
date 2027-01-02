(function () {
  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");

  // 1. הזרקת CSS ייעודי בעדיפות עליונה (ברמת !important) לכל המסך
  if (!document.getElementById("exact-ref-css")) {
    const st = document.createElement("style");
    st.id = "exact-ref-css";
    st.textContent = `
      body {
        background: radial-gradient(circle at 50% 10%, #162238 0%, #090d16 55%, #05080f 100%) !important;
        color: #ffffff !important;
      }
      header {
        background: radial-gradient(circle at 50% 0%, rgba(250, 204, 21, 0.22), transparent 60%), linear-gradient(175deg, #1f2738 0%, #101522 100%) !important;
        border: 1.5px solid rgba(250, 204, 21, 0.65) !important;
        border-radius: 26px !important;
        padding: 16px 14px !important;
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.9), 0 0 32px rgba(250, 204, 21, 0.18), inset 0 1px 0 rgba(254, 240, 138, 0.45) !important;
      }
      .fx-bar {
        display: flex !important;
        flex-direction: column !important;
        gap: 9px !important;
        width: 100% !important;
        margin-top: 10px !important;
      }
      .fx-box {
        width: 100% !important;
        box-sizing: border-box !important;
        border-radius: 16px !important;
        padding: 10px 14px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
      }
      .tabs {
        display: grid !important;
        grid-template-columns: repeat(2, 1fr) !important;
        gap: 10px !important;
        background: rgba(13, 18, 29, 0.9) !important;
        padding: 12px !important;
        border-radius: 22px !important;
        border: 1px solid rgba(148, 163, 184, 0.25) !important;
      }
      .tabs .tab-btn {
        border-radius: 15px !important;
        padding: 13px 10px !important;
        background: linear-gradient(165deg, #1c2434 0%, #0f1420 100%) !important;
        border: 1.5px solid rgba(148, 163, 184, 0.28) !important;
        color: #f8fafc !important;
        font-weight: 800 !important;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15) !important;
      }
      .tabs .tab-btn.active {
        background: linear-gradient(165deg, #3b3116 0%, #1c1914 100%) !important;
        border: 2px solid #facc15 !important;
        color: #ffffff !important;
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.55), inset 0 1px 0 rgba(254, 240, 138, 0.6) !important;
      }
    `;
    document.head.appendChild(st);
  }

  function applyExactLayout() {
    // 2. כותרת ראשית בדיוק כמו בתמונה: דניס • DENIS + תג דגל ארה"ב + כוכביות
    const header = document.querySelector("header");
    if (header && !header.dataset.exactDone) {
      header.dataset.exactDone = "1";
      const hCenter = header.querySelector(".h-center");
      if (hCenter) {
        hCenter.innerHTML = `
          <div style="font-size:1.55rem;font-weight:900;letter-spacing:.4px;line-height:1.2">
            <span style="color:#ffffff">דניס</span> <span style="color:#facc15">•</span> <span style="color:#eab308">DENIS</span>
          </div>
          <div style="font-size:.82rem;color:#cbd5e1;font-weight:700;margin-top:2px">
            הבית הפיננסי <span style="color:#94a3b8;font-size:.7rem;letter-spacing:1.2px">THE FINANCIAL HOUSE</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:4px 14px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.6);color:#ffffff;font-family:monospace;font-size:.74rem;font-weight:900;letter-spacing:1.3px;box-shadow:0 4px 12px rgba(0,0,0,0.5)">
            🇺🇸 <span style="color:#facc15">★</span> US MARKETS PRO TERMINAL <span style="color:#facc15">★</span> 🇺🇸
          </div>
          <div style="font-size:.72rem;color:#cbd5e1;margin-top:6px;letter-spacing:1.5px">
            <span style="color:#facc15">✦</span> הבית הפיננסי • WALL ST <span style="color:#facc15">✦</span>
          </div>
        `;
      }
    }

    // 3. עיצוב כרטיסיות המטבעות עם גרף קו בצד שמאל וסמל עגול בצד ימין
    const fxConfigs = [
      { id: "fx-usd", up: false, pts: "2,12 16,9 30,17 44,9 58,16 72,19 86,25", circleBg: "#0d9488", symChar: "$" },
      { id: "fx-eur", up: false, pts: "2,10 16,15 30,12 44,19 58,14 72,21 86,24", circleBg: "#2563eb", symChar: "€" },
      { id: "fx-eu",  up: true,  pts: "2,24 16,19 30,21 44,12 58,15 72,8 86,5",   circleBg: "#ca8a04", symChar: "⇄" }
    ];
    fxConfigs.forEach(cfg => {
      const box = document.getElementById(cfg.id);
      if (!box) return;
      const clr = cfg.up ? "#30d158" : "#ff453a";
      const glow = cfg.up ? "rgba(48,209,88,0.16)" : "rgba(255,69,58,0.16)";
      box.style.setProperty("background", `radial-gradient(circle at 18% 50%, ${glow}, transparent 60%), linear-gradient(165deg, #1b2333, #0e131e)`, "important");
      box.style.setProperty("border", `1.5px solid ${cfg.up ? "rgba(48,209,88,0.45)" : "rgba(255,69,58,0.45)"}`, "important");

      const firstIcon = box.firstElementChild;
      if (firstIcon) {
        firstIcon.style.borderRadius = "50%";
        firstIcon.style.background = cfg.circleBg;
      }

      if (!box.querySelector(".exact-spark")) {
        const sp = document.createElement("div");
        sp.className = "exact-spark";
        sp.style.cssText = "margin-right:auto;padding-left:6px;display:flex;align-items:center";
        sp.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 90 30" style="width:86px;height:28px;overflow:visible"><polyline points="${cfg.pts}" fill="none" stroke="${clr}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        box.appendChild(sp);
      }
    });

    // 4. עיצוב 3 כרטיסיות המדדים (DOW, NDX, 500) בדיוק כמו בתמונה
    const idxBadges = ["DOW", "NDX", "500"];
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      if (card.dataset.exactIdx === "1") return;
      card.dataset.exactIdx = "1";
      card.style.cssText += ";position:relative;overflow:hidden;border-radius:20px !important;padding:12px 6px !important;background:radial-gradient(circle at 50% 0%, rgba(255,69,58,0.22), transparent 65%), linear-gradient(170deg, #1f2738 0%, #0d121d 100%) !important;border:1.5px solid rgba(148,163,184,0.4) !important;box-shadow:0 10px 26px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.25) !important;text-align:center !important";

      const wave = document.createElement("div");
      wave.style.cssText = "position:absolute;top:16px;left:0;right:0;height:28px;pointer-events:none;opacity:0.55";
      wave.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 120 30" style="width:100%;height:100%"><polyline points="0,15 22,9 44,21 66,11 88,23 110,14 120,24" fill="none" stroke="#ff453a" stroke-width="2.4"/></svg>`;
      card.insertBefore(wave, card.firstChild);

      const pill = document.createElement("div");
      pill.style.cssText = "position:relative;z-index:2;display:inline-block;margin:0 auto 8px auto;padding:3px 16px;border-radius:9px;background:linear-gradient(180deg,#ffffff 0%,#cbd5e1 100%);color:#0f172a;font-family:monospace;font-weight:900;font-size:.82rem;box-shadow:0 4px 12px rgba(0,0,0,0.75)";
      pill.textContent = idxBadges[i] || "IDX";
      card.insertBefore(pill, card.firstChild);
    });
  }

  applyExactLayout();
  setInterval(applyExactLayout, 400);
})();
