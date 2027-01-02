(function () {
  const header = document.querySelector("header");
  if (!header) return;

  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");

  // דגל ארה"ב וקטורי חד ויוקרתי (SVG)
  const usaFlagSvg = `<svg xmlns="${ns}" viewBox="0 0 36 24" style="width:24px;height:16px;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.18);flex-shrink:0">
    <rect width="36" height="24" fill="#b91c1c"/>
    <path d="M0 3.4h36M0 7.1h36M0 10.8h36M0 14.5h36M0 18.2h36M0 21.9h36" stroke="#f8fafc" stroke-width="1.85"/>
    <rect width="15.5" height="13" fill="#1e3a8a"/>
    <g fill="#ffffff">
      <circle cx="3" cy="2.6" r=".65"/><circle cx="6.2" cy="2.6" r=".65"/><circle cx="9.4" cy="2.6" r=".65"/><circle cx="12.6" cy="2.6" r=".65"/>
      <circle cx="4.6" cy="4.6" r=".65"/><circle cx="7.8" cy="4.6" r=".65"/><circle cx="11" cy="4.6" r=".65"/>
      <circle cx="3" cy="6.6" r=".65"/><circle cx="6.2" cy="6.6" r=".65"/><circle cx="9.4" cy="6.6" r=".65"/><circle cx="12.6" cy="6.6" r=".65"/>
      <circle cx="4.6" cy="8.6" r=".65"/><circle cx="7.8" cy="8.6" r=".65"/><circle cx="11" cy="8.6" r=".65"/>
      <circle cx="3" cy="10.6" r=".65"/><circle cx="6.2" cy="10.6" r=".65"/><circle cx="9.4" cy="10.6" r=".65"/><circle cx="12.6" cy="10.6" r=".65"/>
    </g>
  </svg>`;

  // עיצוב מעטפת הכותרת בסגנון בנק השקעות פרטי (Dark Navy & Carbon Glass)
  header.style.position = "relative";
  header.style.overflow = "hidden";
  header.style.setProperty("background", "linear-gradient(135deg, #091122 0%, #0b0f19 52%, #190d14 100%)", "important");
  header.style.setProperty("border", "1px solid rgba(148, 163, 184, 0.22)", "important");
  header.style.setProperty("box-shadow", "0 12px 32px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.1)", "important");

  // קו-אור דקיק (Hairline) בצבעי הדגל לאורך השפה העליונה + סימן מים עדין של כוכבים
  let artLayer = document.getElementById("usa-art-bg");
  if (!artLayer) {
    artLayer = document.createElement("div");
    artLayer.id = "usa-art-bg";
    header.insertBefore(artLayer, header.firstChild);
  }
  artLayer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden";
  artLayer.innerHTML = `
    <div style="position:absolute;top:0;left:0;right:0;height:2.5px;background:linear-gradient(90deg, #dc2626 0%, #f8fafc 50%, #2563eb 100%);opacity:0.9"></div>
    <svg xmlns="${ns}" viewBox="0 0 260 90" style="position:absolute;top:0;right:0;width:240px;height:85px;opacity:0.09">
      <g fill="#93c5fd">
        <polygon points="30,10 32,16 38,16 33,20 35,26 30,22 25,26 27,20 22,16 28,16"/>
        <polygon points="75,18 76.5,22.5 81,22.5 77.5,25.5 79,30 75,27 71,30 72.5,25.5 69,22.5 73.5,22.5"/>
        <polygon points="120,10 122,16 128,16 123,20 125,26 120,22 115,26 117,20 112,16 118,16"/>
        <polygon points="52,44 53.5,48.5 58,48.5 54.5,51.5 56,56 52,53 48,56 49.5,51.5 46,48.5 50.5,48.5"/>
        <polygon points="98,46 100,52 106,52 101,56 103,62 98,58 93,62 95,56 90,52 96,52"/>
        <polygon points="145,40 146.5,44.5 151,44.5 147.5,47.5 149,52 145,49 141,52 142.5,47.5 139,44.5 143.5,44.5"/>
      </g>
    </svg>
  `;

  Array.from(header.children).forEach(ch => {
    if (ch.id !== "usa-art-bg") { ch.style.position = "relative"; ch.style.zIndex = "1"; }
  });

  // לוגו צדדי מלוטש ("דניס | הבית הפיננסי" + דגל וקטורי)
  const brandBox = Array.from(header.children).find(el => el.id !== "usa-art-bg");
  if (brandBox) {
    const textWrap = brandBox.querySelector("div");
    if (textWrap) {
      textWrap.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px">
          <b style="color:#f8fafc;font-size:1.14rem;font-weight:900;letter-spacing:.2px">דניס</b>
          ${usaFlagSvg}
        </div>
        <small style="color:#94a3b8;font-weight:700;font-size:.74rem;letter-spacing:.6px;display:block;margin-top:2px">הבית הפיננסי • PRIVATE WEALTH</small>
      `;
    }
  }

  // כותרת מרכזית נקייה ויוקרתית ברמת מוסד פיננסי
  const hCenter = header.querySelector(".h-center");
  if (hCenter) {
    const h1 = hCenter.querySelector("h1");
    const p = hCenter.querySelector("p");
    if (h1) {
      h1.style.cssText = "margin:0;font-size:1.45rem;font-weight:900;letter-spacing:.3px;color:#ffffff";
      h1.innerHTML = `<span style="color:#ffffff">דניס</span> <span style="color:#3b82f6;margin:0 4px">•</span> <span style="color:#e2e8f0">הבית הפיננסי</span>`;
    }
    if (p) {
      p.style.cssText = "display:inline-flex;align-items:center;gap:8px;margin-top:5px;padding:3px 12px;border-radius:6px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);color:#cbd5e1;font-family:monospace;font-size:.7rem;font-weight:800;letter-spacing:1.8px";
      p.innerHTML = `${usaFlagSvg}<span>WALL STREET INSTITUTIONAL DESK</span>`;
    }
  }
})();
