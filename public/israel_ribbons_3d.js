(function () {
  let cachedTop = "", cachedSide = "", cachedHdr = "";

  function renderPhotorealisticFlag(w, h, freq, amp) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    const src = document.createElement("canvas");
    src.width = w; src.height = h;
    const sctx = src.getContext("2d");

    // 1. רקע בד משי-כותנה אמיתי עם גוון לבן חם וטבעי
    sctx.fillStyle = "#f4f6f9";
    sctx.fillRect(0, 0, w, h);

    // 2. פסי תכלת-כחול דגל ישראל אמיתי (#0038b8)
    sctx.fillStyle = "#0038b8";
    sctx.fillRect(0, h * 0.145, w, h * 0.13);
    sctx.fillRect(0, h * 0.725, w, h * 0.13);

    // 3. מגן דוד חד ומדויק במרכז
    const cx = w * 0.48, cy = h * 0.5, r = h * 0.21;
    sctx.strokeStyle = "#0038b8";
    sctx.lineWidth = Math.max(4, h * 0.036);
    sctx.lineJoin = "miter";
    for (let t = 0; t < 2; t++) {
      sctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * 120 + (t === 0 ? -90 : 90)) * Math.PI / 180;
        const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
        if (i === 0) sctx.moveTo(px, py); else sctx.lineTo(px, py);
      }
      sctx.closePath();
      sctx.stroke();
    }

    // 4. עיוות קפלי בד 3D + טקסטורת אריגה + תאורה פוטו-ריאליסטית
    const imgData = ctx.createImageData(w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;
    const out = imgData.data;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      // גל ראשי + גל משני לקפלים טבעיים של בד מתנופף
      const wave = Math.sin(nx * freq * Math.PI) * amp + Math.sin(nx * (freq * 1.9) * Math.PI + 0.8) * (amp * 0.28);
      const slope = Math.cos(nx * freq * Math.PI) * freq * 0.55 + Math.cos(nx * (freq * 1.9) * Math.PI + 0.8) * (freq * 0.3);

      // תאורת סטודיו ריאליסטית (צל עמוק בשקעים + אור טבעי על קפלי הבד)
      const shade = Math.max(0.45, Math.min(1.18, 0.85 + slope * 0.28));
      const sheen = slope > 0.4 ? Math.pow(slope - 0.4, 1.5) * 42 : 0;

      const topEdge = amp * 1.45 + wave;
      const botEdge = h - amp * 1.45 + wave;
      const ribbonH = botEdge - topEdge;
      const edgeFade = Math.min(1, Math.min(nx * 10, (1 - nx) * 8));

      for (let y = 0; y < h; y++) {
        const idx = (y * w + x) * 4;
        if (y < topEdge || y > botEdge) { out[idx + 3] = 0; continue; }

        const vRatio = (y - topEdge) / ribbonH;
        const sy = Math.min(h - 1, Math.max(0, Math.floor(vRatio * h)));
        const sIdx = (sy * w + x) * 4;

        // טקסטורת אריגת בד מיקרוסקופית (שתי וערב)
        const weave = ((x + y) % 2 === 0 ? 1.015 : 0.985) * (Math.sin(y * 0.9) * 0.012 + 1);
        // הצללה טבעית בקצה העליון והתחתון של סרט הבד
        const borderAo = 1 - Math.pow(Math.abs(vRatio - 0.5) * 1.95, 4) * 0.22;

        const mult = shade * weave * borderAo;
        out[idx]     = Math.min(255, srcData[sIdx] * mult + sheen);
        out[idx + 1] = Math.min(255, srcData[sIdx + 1] * mult + sheen);
        out[idx + 2] = Math.min(255, srcData[sIdx + 2] * mult + sheen * 1.05);
        out[idx + 3] = Math.round(255 * edgeFade);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return c.toDataURL("image/png");
  }

  function syncStaticRealisticFlags() {
    const isIL = document.body.classList.contains("il-market-active");
    let wrap = document.getElementById("il-3d-ribbons-layer");
    let hdrFlag = document.getElementById("il-header-logo-flag");

    if (!isIL) {
      if (wrap) wrap.style.display = "none";
      if (hdrFlag) hdrFlag.style.display = "none";
      return;
    }

    if (!cachedTop) {
      cachedTop = renderPhotorealisticFlag(640, 280, 2.8, 22);
      cachedSide = renderPhotorealisticFlag(520, 250, 2.5, 20);
      cachedHdr = renderPhotorealisticFlag(460, 200, 2.6, 16);
    }

    // 1. דגל בד ריאליסטי קבוע ליד הלוגו בראש הכרטיס
    const header = document.getElementById("exact-header");
    if (header) {
      header.style.position = "relative";
      header.style.overflow = "hidden";
      Array.from(header.children).forEach(ch => {
        if (ch.id !== "il-header-logo-flag") { ch.style.position = "relative"; ch.style.zIndex = "2"; }
      });
      if (!hdrFlag) {
        hdrFlag = document.createElement("img");
        hdrFlag.id = "il-header-logo-flag";
        hdrFlag.src = cachedHdr;
        hdrFlag.style.cssText = "position:absolute;top:-12px;left:-24px;width:300px;height:145px;object-fit:contain;pointer-events:none;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 14px 22px rgba(0,0,0,0.92));opacity:0.96";
        header.insertBefore(hdrFlag, header.firstChild);
      }
      hdrFlag.style.display = "block";
    }

    // 2. דגלי בד ריאליסטיים קבועים ברקע (ללא תזוזה)
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "il-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <img src="${cachedTop}" style="position:absolute;top:-14px;left:-28px;width:430px;height:195px;transform:rotate(-13deg);filter:drop-shadow(0 22px 32px rgba(0,0,0,0.96))">
        <img src="${cachedSide}" style="position:absolute;top:24%;right:-40px;width:360px;height:180px;transform:rotate(14deg) scaleX(-1);filter:drop-shadow(-16px 22px 30px rgba(0,0,0,0.95));opacity:0.94">
        <img src="${cachedTop}" style="position:absolute;bottom:2%;left:-30px;width:370px;height:175px;transform:rotate(-11deg);filter:drop-shadow(14px 18px 28px rgba(0,0,0,0.95));opacity:0.9">
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(syncStaticRealisticFlags, 250);
})();

// הוספת קו הרקיע של תל אביב (מגדלי עזריאלי) וסמל המנורה במצב ישראל
(function () {
  setInterval(function () {
    const isIL = document.body.classList.contains("il-market-active");
    const wrap = document.getElementById("il-3d-ribbons-layer");
    if (!isIL || !wrap) return;

    if (!document.getElementById("il-tlv-skyline")) {
      const sky = document.createElement("div");
      sky.id = "il-tlv-skyline";
      sky.style.cssText = "position:absolute;bottom:0;left:0;right:0;height:185px;pointer-events:none;opacity:0.95";
      sky.innerHTML = `
        <svg viewBox="0 0 1200 220" preserveAspectRatio="none" style="width:100%;height:100%">
          <defs>
            <linearGradient id="azGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="#030816" stop-opacity="0.95"/>
            </linearGradient>
          </defs>
          <!-- קו רקיע תל אביב + מגדלי עזריאלי (משולש, עגול, מרובע) -->
          <path d="M0,220 L0,185 L80,185 L80,148 L135,148 L135,178 L210,178 L210,115 L255,95 L300,115 L300,172 L370,172 L370,62 L440,62 L440,165 L495,165 L495,38 L545,112 L595,112 L595,168 L655,168 L655,78 L725,78 L725,162 L800,162 L800,122 L870,122 L870,178 L950,178 L950,104 L1015,104 L1015,172 L1100,172 L1100,142 L1200,142 L1200,220 Z" fill="url(#azGrad)"/>
          <!-- קווי תאורה מוזהבים ותכולים על מגדלי עזריאלי -->
          <line x1="370" y1="62" x2="440" y2="62" stroke="#fde047" stroke-width="2.5"/>
          <polyline points="495,112 545,38 595,112" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="655" y1="78" x2="725" y2="78" stroke="#fde047" stroke-width="2.5"/>
          <polyline points="210,115 255,95 300,115" fill="none" stroke="#38bdf8" stroke-width="2"/>
          <!-- חלונות מוארים עדינים -->
          <g fill="#fde047" opacity="0.35">
            <rect x="385" y="75" width="4" height="75"/><rect x="403" y="75" width="4" height="75"/><rect x="421" y="75" width="4" height="75"/>
            <rect x="670" y="92" width="4" height="65"/><rect x="688" y="92" width="4" height="65"/><rect x="706" y="92" width="4" height="65"/>
          </g>
        </svg>
      `;
      wrap.appendChild(sky);
    }

    // סמל מנורת שבעת הקנים מוטמע בעדינות בפינת הכותרת
    const hdr = document.getElementById("exact-header");
    if (hdr && !document.getElementById("il-menorah-emblem")) {
      const men = document.createElement("div");
      men.id = "il-menorah-emblem";
      men.style.cssText = "position:absolute;bottom:10px;right:14px;width:46px;height:46px;pointer-events:none;z-index:1;opacity:0.28";
      men.innerHTML = `<svg viewBox="0 0 64 64" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"><line x1="32" y1="10" x2="32" y2="54"/><path d="M12,14 C12,30 52,30 52,14"/><path d="M18,14 C18,26 46,26 46,14"/><path d="M24,14 C24,22 40,22 40,14"/><path d="M22,54 L42,54 M26,50 L38,50"/></svg>`;
      hdr.appendChild(men);
    }
  }, 300);
})();
