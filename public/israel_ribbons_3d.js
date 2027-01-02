(function () {
  function syncRibbons() {
    const isIL = document.body.classList.contains("il-market-active");
    let wrap = document.getElementById("il-3d-ribbons-layer");

    if (!isIL) {
      if (wrap) wrap.style.display = "none";
      return;
    }

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "il-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <!-- סרט משי 3D עליון שמאלי עם קפלי אור וצל -->
        <svg viewBox="0 0 420 220" style="position:absolute;top:-18px;left:-25px;width:360px;height:190px;filter:drop-shadow(0 18px 28px rgba(0,0,0,0.92)) drop-shadow(0 0 22px rgba(56,189,248,0.28))">
          <defs>
            <linearGradient id="silk3D_1" x1="0%" y1="0%" x2="100%" y2="35%">
              <stop offset="0%" stop-color="#94a3b8"/>
              <stop offset="22%" stop-color="#ffffff"/>
              <stop offset="44%" stop-color="#cbd5e1"/>
              <stop offset="68%" stop-color="#f8fafc"/>
              <stop offset="86%" stop-color="#64748b"/>
              <stop offset="100%" stop-color="#e2e8f0"/>
            </linearGradient>
            <linearGradient id="blue3D_1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#002366"/>
              <stop offset="30%" stop-color="#0044cc"/>
              <stop offset="55%" stop-color="#002b80"/>
              <stop offset="80%" stop-color="#0284c7"/>
              <stop offset="100%" stop-color="#002366"/>
            </linearGradient>
          </defs>
          <path d="M-30,78 C45,15 115,25 185,58 C255,91 315,35 410,18 L410,122 C315,139 255,195 185,162 C115,129 45,119 -30,182 Z" fill="url(#silk3D_1)"/>
          <path d="M-30,93 C45,30 115,40 185,73 C255,106 315,50 410,33" fill="none" stroke="url(#blue3D_1)" stroke-width="11"/>
          <path d="M-30,152 C45,89 115,99 185,132 C255,165 315,109 410,92" fill="none" stroke="url(#blue3D_1)" stroke-width="11"/>
          <g transform="translate(132,90) rotate(-12) skewX(-6)" stroke="url(#blue3D_1)" stroke-width="3.2" fill="none">
            <polygon points="0,-20 17,11 -17,11"/>
            <polygon points="0,20 17,-11 -17,-11"/>
          </g>
        </svg>

        <!-- סרט משי 3D ימני מרכזי מתעקל לעומק -->
        <svg viewBox="0 0 320 260" style="position:absolute;top:22%;right:-35px;width:280px;height:230px;filter:drop-shadow(-14px 18px 26px rgba(0,0,0,0.9))">
          <defs>
            <linearGradient id="silk3D_2" x1="100%" y1="0%" x2="0%" y2="50%">
              <stop offset="0%" stop-color="#cbd5e1"/>
              <stop offset="35%" stop-color="#ffffff"/>
              <stop offset="65%" stop-color="#64748b"/>
              <stop offset="100%" stop-color="#bae6fd"/>
            </linearGradient>
          </defs>
          <path d="M340,30 C230,85 155,45 75,78 C35,95 10,115 -10,130 L-10,220 C10,205 35,185 75,168 C155,135 230,175 340,120 Z" fill="url(#silk3D_2)" opacity="0.92"/>
          <path d="M340,46 C230,101 155,61 75,94 C35,111 10,131 -10,146" fill="none" stroke="#0038b8" stroke-width="10"/>
          <path d="M340,104 C230,159 155,119 75,152 C35,169 10,189 -10,204" fill="none" stroke="#0038b8" stroke-width="10"/>
          <g transform="translate(175,112) rotate(14) skewY(5)" stroke="#0038b8" stroke-width="2.8" fill="none">
            <polygon points="0,-18 15,10 -15,10"/>
            <polygon points="0,18 15,-10 -15,-10"/>
          </g>
        </svg>

        <!-- סרט משי 3D תחתון שמאלי רך -->
        <svg viewBox="0 0 320 200" style="position:absolute;bottom:2%;left:-25px;width:280px;height:175px;filter:drop-shadow(12px 14px 24px rgba(0,0,0,0.92))">
          <path d="M-20,105 C75,45 155,85 245,50 L245,142 C155,177 75,137 -20,197 Z" fill="url(#silk3D_1)" opacity="0.86"/>
          <path d="M-20,119 C75,59 155,99 245,64" fill="none" stroke="url(#blue3D_1)" stroke-width="9"/>
          <path d="M-20,172 C75,112 155,152 245,117" fill="none" stroke="url(#blue3D_1)" stroke-width="9"/>
          <g transform="translate(95,124) rotate(-10)" stroke="#0038b8" stroke-width="2.5" fill="none">
            <polygon points="0,-15 13,8 -13,8"/>
            <polygon points="0,15 13,-8 -13,-8"/>
          </g>
        </svg>
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(syncRibbons, 250);
})();
