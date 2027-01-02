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
        <!-- סרט דגל גלי שמאלי עליון -->
        <svg viewBox="0 0 360 180" style="position:absolute;top:-10px;left:-15px;width:300px;height:150px;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.85))">
          <defs><linearGradient id="ilR1" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0%" stop-color="#dbeafe"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#93c5fd"/></linearGradient></defs>
          <path d="M-20,65 Q70,10 165,45 T350,20 L350,105 Q255,130 165,95 T-20,145 Z" fill="url(#ilR1)" opacity="0.94"/>
          <path d="M-20,76 Q70,21 165,56 T350,31" fill="none" stroke="#0038b8" stroke-width="9"/>
          <path d="M-20,126 Q70,71 165,106 T350,81" fill="none" stroke="#0038b8" stroke-width="9"/>
          <g transform="translate(105,72) rotate(-14)" stroke="#0038b8" stroke-width="2.4" fill="none">
            <polygon points="0,-16 14,9 -14,9"/><polygon points="0,16 14,-9 -14,-9"/>
          </g>
        </svg>

        <!-- סרט דגל גלי ימני מרכזי -->
        <svg viewBox="0 0 260 220" style="position:absolute;top:24%;right:-20px;width:230px;height:195px;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.85))">
          <path d="M280,25 Q160,65 85,40 T-10,95 L-10,175 Q85,125 160,150 T280,105 Z" fill="#e2e8f0" opacity="0.88"/>
          <path d="M280,38 Q160,78 85,53 T-10,108" fill="none" stroke="#0038b8" stroke-width="8"/>
          <path d="M280,88 Q160,128 85,103 T-10,158" fill="none" stroke="#0038b8" stroke-width="8"/>
          <g transform="translate(145,86) rotate(12)" stroke="#0038b8" stroke-width="2.2" fill="none">
            <polygon points="0,-15 13,8 -13,8"/><polygon points="0,15 13,-8 -13,-8"/>
          </g>
        </svg>

        <!-- סרט דגל גלי שמאלי תחתון -->
        <svg viewBox="0 0 260 180" style="position:absolute;bottom:4%;left:-15px;width:240px;height:165px;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.85))">
          <path d="M-15,90 Q85,35 175,65 T275,30 L275,115 Q175,150 85,120 T-15,170 Z" fill="#dbeafe" opacity="0.82"/>
          <path d="M-15,102 Q85,47 175,77 T275,42" fill="none" stroke="#0038b8" stroke-width="7"/>
          <path d="M-15,148 Q85,93 175,123 T275,88" fill="none" stroke="#0038b8" stroke-width="7"/>
          <g transform="translate(75,105) rotate(-12)" stroke="#0038b8" stroke-width="2" fill="none">
            <polygon points="0,-13 11,7 -11,7"/><polygon points="0,13 11,-7 -11,-7"/>
          </g>
        </svg>
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(syncRibbons, 250);
})();
