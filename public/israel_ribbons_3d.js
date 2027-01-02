(function () {
  function syncRibbons() {
    const isIL = document.body.classList.contains("il-market-active");
    let wrap = document.getElementById("il-3d-ribbons-layer");
    let hdrFlag = document.getElementById("il-header-logo-flag");

    if (!isIL) {
      if (wrap) wrap.style.display = "none";
      if (hdrFlag) hdrFlag.style.display = "none";
      return;
    }

    // 1. הזרקת דגל משי תלת-ממדי יוקרתי בתוך כרטיס הלוגו והכותרת העליונה
    const header = document.getElementById("exact-header");
    if (header) {
      header.style.position = "relative";
      header.style.overflow = "hidden";
      Array.from(header.children).forEach(ch => {
        if (ch.id !== "il-header-logo-flag") {
          ch.style.position = "relative";
          ch.style.zIndex = "2";
        }
      });

      if (!hdrFlag) {
        hdrFlag = document.createElement("div");
        hdrFlag.id = "il-header-logo-flag";
        hdrFlag.style.cssText = "position:absolute;top:-12px;left:-18px;width:270px;height:155px;pointer-events:none;z-index:1;opacity:0.92";
        hdrFlag.innerHTML = `
          <svg viewBox="0 0 360 200" style="width:100%;height:100%;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.85)) drop-shadow(0 0 18px rgba(56,189,248,0.35))">
            <defs>
              <linearGradient id="hdrSilk" x1="0%" y1="0%" x2="100%" y2="40%">
                <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.35"/>
                <stop offset="28%" stop-color="#ffffff" stop-opacity="0.92"/>
                <stop offset="52%" stop-color="#cbd5e1" stop-opacity="0.72"/>
                <stop offset="78%" stop-color="#f8fafc" stop-opacity="0.88"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.12"/>
              </linearGradient>
              <linearGradient id="hdrBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#001f5c"/>
                <stop offset="35%" stop-color="#0044cc"/>
                <stop offset="70%" stop-color="#0284c7"/>
                <stop offset="100%" stop-color="#002884" stop-opacity="0.2"/>
              </linearGradient>
            </defs>
            <path d="M-25,45 C45,5 110,22 175,48 C240,74 295,30 360,15 L360,115 C295,130 240,174 175,148 C110,122 45,105 -25,145 Z" fill="url(#hdrSilk)"/>
            <path d="M-25,58 C45,18 110,35 175,61 C240,87 295,43 360,28" fill="none" stroke="url(#hdrBlue)" stroke-width="10"/>
            <path d="M-25,118 C45,78 110,95 175,121 C240,147 295,103 360,88" fill="none" stroke="url(#hdrBlue)" stroke-width="10"/>
            <g transform="translate(112,76) rotate(-10) skewX(-5)" stroke="url(#hdrBlue)" stroke-width="3" fill="none">
              <polygon points="0,-18 15,10 -15,10"/>
              <polygon points="0,18 15,-10 -15,-10"/>
            </g>
          </svg>
        `;
        header.insertBefore(hdrFlag, header.firstChild);
      }
      hdrFlag.style.display = "block";
    }

    // 2. שדרוג דגלי המשי התלת-ממדיים ברקע החיצוני לרמת סטודיו
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "il-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <svg viewBox="0 0 460 240" style="position:absolute;top:-22px;left:-30px;width:410px;height:215px;filter:drop-shadow(0 22px 34px rgba(0,0,0,0.95)) drop-shadow(0 0 28px rgba(56,189,248,0.35))">
          <defs>
            <linearGradient id="proSilk1" x1="0%" y1="0%" x2="100%" y2="35%">
              <stop offset="0%" stop-color="#64748b"/>
              <stop offset="20%" stop-color="#ffffff"/>
              <stop offset="42%" stop-color="#94a3b8"/>
              <stop offset="65%" stop-color="#f8fafc"/>
              <stop offset="85%" stop-color="#475569"/>
              <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.1"/>
            </linearGradient>
            <linearGradient id="proBlue1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#001a4d"/>
              <stop offset="28%" stop-color="#0044cc"/>
              <stop offset="52%" stop-color="#002366"/>
              <stop offset="78%" stop-color="#0ea5e9"/>
              <stop offset="100%" stop-color="#002366" stop-opacity="0.1"/>
            </linearGradient>
          </defs>
          <path d="M-35,82 C55,10 130,28 205,64 C280,100 345,35 450,14 L450,128 C345,149 280,214 205,178 C130,142 55,124 -35,196 Z" fill="url(#proSilk1)"/>
          <path d="M-35,98 C55,26 130,44 205,80 C280,116 345,51 450,30" fill="none" stroke="url(#proBlue1)" stroke-width="12"/>
          <path d="M-35,164 C55,92 130,110 205,146 C280,182 345,117 450,96" fill="none" stroke="url(#proBlue1)" stroke-width="12"/>
          <g transform="translate(148,96) rotate(-11) skewX(-6)" stroke="url(#proBlue1)" stroke-width="3.4" fill="none">
            <polygon points="0,-22 19,12 -19,12"/>
            <polygon points="0,22 19,-12 -19,-12"/>
          </g>
        </svg>

        <svg viewBox="0 0 360 280" style="position:absolute;top:24%;right:-35px;width:320px;height:250px;filter:drop-shadow(-18px 22px 32px rgba(0,0,0,0.94))">
          <defs>
            <linearGradient id="proSilk2" x1="100%" y1="0%" x2="0%" y2="45%">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="32%" stop-color="#ffffff"/>
              <stop offset="62%" stop-color="#475569"/>
              <stop offset="88%" stop-color="#e0f2fe"/>
              <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path d="M380,26 C255,92 170,46 82,84 C38,103 12,124 -15,142 L-15,240 C12,222 38,201 82,182 C170,144 255,190 380,124 Z" fill="url(#proSilk2)" opacity="0.94"/>
          <path d="M380,44 C255,110 170,64 82,102 C38,121 12,142 -15,160" fill="none" stroke="#0038b8" stroke-width="11"/>
          <path d="M380,108 C255,174 170,128 82,166 C38,185 12,206 -15,224" fill="none" stroke="#0038b8" stroke-width="11"/>
          <g transform="translate(195,118) rotate(14) skewY(6)" stroke="#0038b8" stroke-width="3.2" fill="none">
            <polygon points="0,-20 17,11 -17,11"/>
            <polygon points="0,20 17,-11 -17,-11"/>
          </g>
        </svg>
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(syncRibbons, 250);
})();
