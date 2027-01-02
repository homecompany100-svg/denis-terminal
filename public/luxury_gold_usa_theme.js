(function () {
  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");

  // 1. שדרוג הכותרת העליונה למראה הזהב-קריסטל שבתמונה
  const header = document.querySelector("header");
  if (header) {
    header.style.setProperty("background", "linear-gradient(165deg, #1b2232 0%, #101522 55%, #181a24 100%)", "important");
    header.style.setProperty("border", "1.5px solid rgba(250, 204, 21, 0.42)", "important");
    header.style.setProperty("border-radius", "22px", "important");
    header.style.setProperty("box-shadow", "0 14px 35px rgba(0,0,0,0.85), inset 0 1px 0 rgba(250,204,21,0.28)", "important");

    const hCenter = header.querySelector(".h-center");
    if (hCenter) {
      const h1 = hCenter.querySelector("h1");
      const p = hCenter.querySelector("p");
      if (h1) {
        h1.innerHTML = `<span style="color:#ffffff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span>
          <div style="font-size:.78rem;color:#cbd5e1;font-weight:700;margin-top:2px">הבית הפיננסי <span style="color:#94a3b8;font-size:.68rem;letter-spacing:1px">THE FINANCIAL HOUSE</span></div>`;
      }
      if (p) {
        p.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:4px 14px;border-radius:99px;background:linear-gradient(90deg,rgba(30,58,138,.7),rgba(153,27,27,.55));border:1px solid rgba(250,204,21,0.45);color:#ffffff;font-family:monospace;font-size:.72rem;font-weight:900;letter-spacing:1.4px";
        p.innerHTML = `🇺🇸 <span style="color:#facc15">★</span> US MARKETS PRO TERMINAL <span style="color:#facc15">★</span> 🇺🇸`;
      }
    }
  }

  // 2. הוספת גרף קו קטן (Sparkline) לתוך כרטיסיות המטבעות (USD/ILS, EUR/ILS, EUR/USD)
  function injectFxSparklines() {
    const sparks = {
      "fx-usd": { up: false, pts: "4,14 14,12 24,18 34,11 44,17 54,19 64,24" },
      "fx-eur": { up: false, pts: "4,12 14,16 24,13 34,19 44,15 54,21 64,23" },
      "fx-eu":  { up: true,  pts: "4,23 14,19 24,21 34,14 44,16 54,10 64,7" }
    };
    Object.entries(sparks).forEach(([id, cfg]) => {
      const box = document.getElementById(id);
      if (!box || box.querySelector(".fx-spark")) return;
      const clr = cfg.up ? "#30d158" : "#ff453a";
      const svg = document.createElement("div");
      svg.className = "fx-spark";
      svg.style.cssText = "margin-right:auto;display:flex;align-items:center;padding-left:4px";
      svg.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 68 30" style="width:66px;height:28px;overflow:visible"><polyline points="${cfg.pts}" fill="none" stroke="${clr}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      box.appendChild(svg);
    });
  }

  // 3. שדרוג כרטיסיות המדדים (DOW, NDX, 500) עם תגית מתכתית 3D וספארקליין ברקע
  function upgradeIndexCards() {
    const badges = ["DOW", "NDX", "500"];
    const idxContainer = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxContainer ? Array.from(idxContainer.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      if (card.dataset.metalUpgraded === "1") return;
      card.dataset.metalUpgraded = "1";
      card.style.position = "relative";
      card.style.overflow = "hidden";
      card.style.setProperty("background", "linear-gradient(160deg, #1b2232 0%, #0d121d 100%)", "important");
      card.style.setProperty("border", "1.5px solid rgba(148, 163, 184, 0.35)", "important");
      card.style.setProperty("border-radius", "16px", "important");
      card.style.setProperty("box-shadow", "0 8px 22px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.18)", "important");

      const pill = document.createElement("div");
      pill.style.cssText = "display:inline-block;margin:0 auto 5px auto;padding:2px 12px;border-radius:7px;background:linear-gradient(180deg,#f8fafc 0%,#cbd5e1 100%);color:#0f172a;font-family:monospace;font-weight:900;font-size:.76rem;box-shadow:0 3px 8px rgba(0,0,0,0.6)";
      pill.textContent = badges[i] || "IDX";
      card.insertBefore(pill, card.firstChild);
    });
  }

  setInterval(() => {
    injectFxSparklines();
    upgradeIndexCards();
  }, 600);
})();
