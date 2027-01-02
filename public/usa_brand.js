(function () {
  const header = document.querySelector("header");
  if (!header || document.getElementById("usa-flag-badge")) return;

  // 1. רקע אלגנטי בהשראת דגל ארה"ב לכותרת העליונה
  header.style.setProperty(
    "background",
    "linear-gradient(135deg, rgba(15, 29, 64, 0.96) 0%, rgba(12, 16, 28, 0.96) 55%, rgba(110, 22, 38, 0.45) 100%)",
    "important"
  );
  header.style.setProperty("border", "1.5px solid rgba(59, 130, 246, 0.45)", "important");
  header.style.setProperty("box-shadow", "0 8px 28px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.15)", "important");

  // 2. שדרוג הלוגו מימין ("דניס הבית הפיננסי") עם דגל ארה"ב מעוצב
  const brandBox = header.firstElementChild;
  if (brandBox) {
    const textWrap = brandBox.querySelector("div");
    if (textWrap) {
      textWrap.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px">
          <b style="color:#ffffff;font-size:1.12rem;letter-spacing:.3px">דניס</b>
          <span id="usa-flag-badge" style="font-size:1.15rem;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))">🇺🇸</span>
        </div>
        <div style="display:flex;align-items:center;gap:5px;margin-top:1px">
          <span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:linear-gradient(90deg,#ef4444,#ffffff,#3b82f6)"></span>
          <small style="color:#93c5fd;font-weight:800;font-size:.76rem">הבית הפיננסי • WALL STREET</small>
        </div>
      `;
    }
  }

  // 3. עיצוב הכותרת המרכזית בצבעי הדגל (אדום-לבן-כחול)
  const hCenter = header.querySelector(".h-center");
  if (hCenter) {
    const h1 = hCenter.querySelector("h1");
    const p = hCenter.querySelector("p");
    if (h1) {
      h1.innerHTML = `🇺🇸 <span style="background:linear-gradient(90deg,#ffffff 0%,#bfdbfe 50%,#fca5a5 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent">דניס • הבית הפיננסי</span> 🇺🇸`;
    }
    if (p) {
      p.style.cssText = "color:#e2e8f0;letter-spacing:1.8px;font-weight:900;font-size:.72rem;background:rgba(30,58,138,0.45);border:1px solid rgba(96,165,250,0.35);padding:2px 10px;border-radius:99px;display:inline-block;margin-top:3px";
      p.textContent = "★ US MARKETS PRO TERMINAL ★";
    }
  }
})();
