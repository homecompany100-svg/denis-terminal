(function () {
  const header = document.querySelector("header");
  if (!header) return;

  header.style.position = "relative";
  header.style.overflow = "hidden";
  header.style.setProperty(
    "background",
    "linear-gradient(125deg, #0b1938 0%, #10234d 42%, #131726 65%, #3b121e 100%)",
    "important"
  );
  header.style.setProperty("border", "1.5px solid rgba(96, 165, 250, 0.45)", "important");
  header.style.setProperty("box-shadow", "0 10px 30px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.18)", "important");

  // שכבת כוכבים ופסים עדינים ברקע הכותרת (ללא הפרעה ללחיצות)
  let artLayer = document.getElementById("usa-art-bg");
  if (!artLayer) {
    artLayer = document.createElement("div");
    artLayer.id = "usa-art-bg";
    artLayer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden";
    artLayer.innerHTML = `
      <div style="position:absolute;top:0;right:0;width:44%;height:100%;background:radial-gradient(circle at 20% 30%, rgba(59,130,246,0.22), transparent 70%);display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:8px 14px;opacity:0.26;color:#ffffff;font-size:10px;line-height:1">
        <span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span>
        <span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span>
        <span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span>
        <span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span>
      </div>
      <div style="position:absolute;top:-20%;left:-5%;width:45%;height:140%;transform:rotate(-14deg);background:repeating-linear-gradient(180deg, rgba(239,68,68,0.11) 0px, rgba(239,68,68,0.11) 7px, rgba(255,255,255,0.05) 7px, rgba(255,255,255,0.05) 14px)"></div>
    `;
    header.insertBefore(artLayer, header.firstChild);
  }

  Array.from(header.children).forEach(ch => {
    if (ch.id !== "usa-art-bg") ch.style.position = "relative", ch.style.zIndex = "1";
  });

  // עיצוב הלוגו מימין ("דניס הבית הפיננסי")
  const brandBox = Array.from(header.children).find(el => el.id !== "usa-art-bg");
  if (brandBox) {
    const textWrap = brandBox.querySelector("div");
    if (textWrap) {
      textWrap.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px">
          <b style="color:#ffffff;font-size:1.15rem;letter-spacing:.3px;text-shadow:0 2px 8px rgba(0,0,0,.7)">דניס</b>
          <span style="font-size:1.15rem">🇺🇸</span>
        </div>
        <div style="display:flex;align-items:center;gap:5px;margin-top:2px">
          <span style="display:inline-block;width:16px;height:3px;border-radius:2px;background:linear-gradient(90deg,#ef4444,#ffffff,#3b82f6)"></span>
          <small style="color:#93c5fd;font-weight:800;font-size:.75rem;letter-spacing:.4px">הבית הפיננסי • WALL ST</small>
        </div>
      `;
    }
  }

  // עיצוב הכותרת המרכזית עם כוכביות עדינות מעל ומתחת
  const hCenter = header.querySelector(".h-center");
  if (hCenter) {
    const h1 = hCenter.querySelector("h1");
    const p = hCenter.querySelector("p");
    if (h1) {
      h1.innerHTML = `<div style="font-size:.65rem;letter-spacing:5px;color:rgba(191,219,254,0.75);margin-bottom:2px">★ ✦ ★ ✦ ★</div>
        <span style="background:linear-gradient(90deg,#ffffff 0%,#dbeafe 50%,#fecaca 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-shadow:0 4px 18px rgba(30,58,138,.5)">דניס • הבית הפיננסי</span>`;
    }
    if (p) {
      p.style.cssText = "color:#f8fafc;letter-spacing:1.6px;font-weight:900;font-size:.7rem;background:linear-gradient(90deg,rgba(30,58,138,.65),rgba(153,27,27,.45));border:1px solid rgba(147,197,253,0.4);padding:3px 12px;border-radius:99px;display:inline-block;margin-top:4px;box-shadow:0 2px 8px rgba(0,0,0,.4)";
      p.textContent = "🇺🇸 ★ US MARKETS PRO TERMINAL ★ 🇺🇸";
    }
  }
})();
