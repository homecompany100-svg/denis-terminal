(function () {
  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");

  const header = document.querySelector("header");
  if (header) {
    header.style.cssText = "position:relative;overflow:hidden;border-radius:24px !important;padding:14px !important;background:radial-gradient(circle at 50% 0%, rgba(250,204,21,0.16), transparent 65%), linear-gradient(170deg, #1d2536 0%, #0d121d 60%, #141824 100%) !important;border:1.5px solid rgba(250,204,21,0.5) !important;box-shadow:0 16px 40px rgba(0,0,0,0.9), 0 0 28px rgba(250,204,21,0.14), inset 0 1px 0 rgba(254,240,138,0.35) !important";

    const hCenter = header.querySelector(".h-center");
    if (hCenter) {
      const h1 = hCenter.querySelector("h1");
      const p = hCenter.querySelector("p");
      if (h1) {
        h1.innerHTML = `<div style="font-size:1.38rem;font-weight:900;letter-spacing:.4px"><span style="color:#fff">דניס</span> <span style="color:#facc15">•</span> <span style="background:linear-gradient(90deg,#fef08a,#eab308);-webkit-background-clip:text;-webkit-text-fill-color:transparent">DENIS</span></div>
          <div style="font-size:.76rem;color:#cbd5e1;font-weight:700;margin-top:1px">הבית הפיננסי <span style="color:#94a3b8;font-size:.66rem;letter-spacing:1.1px">THE FINANCIAL HOUSE</span></div>`;
      }
      if (p) {
        p.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:4px 14px;border-radius:99px;background:linear-gradient(90deg,rgba(30,58,138,.82),rgba(153,27,27,.68));border:1px solid rgba(250,204,21,0.55);color:#fff;font-family:monospace;font-size:.72rem;font-weight:900;letter-spacing:1.4px;box-shadow:0 4px 12px rgba(0,0,0,0.5)";
        p.innerHTML = `🇺🇸 <span style="color:#facc15">★</span> US MARKETS PRO TERMINAL <span style="color:#facc15">★</span> 🇺🇸`;
      }
    }
  }

  function enhanceFxAndIdx() {
    const fxSparks = {
      "fx-usd": { up: false, pts: "2,14 14,11 26,18 38,10 50,17 62,20 74,25" },
      "fx-eur": { up: false, pts: "2,12 14,16 26,13 38,20 50,15 62,22 74,24" },
      "fx-eu":  { up: true,  pts: "2,24 14,19 26,21 38,13 50,16 62,9 74,6" }
    };
    Object.entries(fxSparks).forEach(([id, cfg]) => {
      const box = document.getElementById(id);
      if (!box) return;
      const clr = cfg.up ? "#30d158" : "#ff453a";
      const glow = cfg.up ? "rgba(48,209,88,0.12)" : "rgba(255,69,58,0.12)";
      box.style.setProperty("background", `radial-gradient(circle at 15% 50%, ${glow}, transparent 60%), linear-gradient(160deg, #1a2232, #0d121c)`, "important");
      if (!box.querySelector(".fx-spark")) {
        const sp = document.createElement("div");
        sp.className = "fx-spark";
        sp.style.cssText = "margin-right:auto;display:flex;align-items:center;padding-left:4px";
        sp.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 76 30" style="width:72px;height:28px;overflow:visible"><polyline points="${cfg.pts}" fill="none" stroke="${clr}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        box.appendChild(sp);
      }
    });

    const badges = ["DOW", "NDX", "500"];
    const idxWrap = document.getElementById("idx-bar") || document.querySelector(".idx-row");
    const cards = idxWrap ? Array.from(idxWrap.children) : Array.from(document.querySelectorAll(".idx"));
    cards.slice(0, 3).forEach((card, i) => {
      if (card.dataset.luxIdx === "1") return;
      card.dataset.luxIdx = "1";
      card.style.cssText += ";position:relative;overflow:hidden;border-radius:18px !important;padding:12px 8px !important;background:radial-gradient(circle at 50% 0%, rgba(255,69,58,0.16), transparent 65%), linear-gradient(165deg, #1d2536 0%, #0d121d 100%) !important;border:1.5px solid rgba(148,163,184,0.38) !important;box-shadow:0 10px 24px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.2) !important";
      const wave = document.createElement("div");
      wave.style.cssText = "position:absolute;top:14px;left:0;right:0;height:26px;pointer-events:none;opacity:0.45";
      wave.innerHTML = `<svg xmlns="${ns}" viewBox="0 0 120 30" style="width:100%;height:100%"><polyline points="0,16 20,11 40,20 60,12 80,22 100,15 120,24" fill="none" stroke="#ff453a" stroke-width="2.2"/></svg>`;
      card.insertBefore(wave, card.firstChild);

      const pill = document.createElement("div");
      pill.style.cssText = "position:relative;z-index:1;display:inline-block;margin:0 auto 6px auto;padding:2px 14px;border-radius:8px;background:linear-gradient(180deg,#ffffff 0%,#cbd5e1 100%);color:#0f172a;font-family:monospace;font-weight:900;font-size:.78rem;box-shadow:0 4px 10px rgba(0,0,0,0.65)";
      pill.textContent = badges[i] || "IDX";
      card.insertBefore(pill, card.firstChild);
    });
  }

  setInterval(enhanceFxAndIdx, 500);
})();
