(function () {
  function render3DFlagDataUrl(w, h, freq, amp, angleDeg) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    // 1. ציור דגל ישראל חד על קנבס מקור
    const src = document.createElement("canvas");
    src.width = w;
    src.height = h;
    const sctx = src.getContext("2d");

    sctx.fillStyle = "#f8fafc";
    sctx.fillRect(0, 0, w, h);

    const stripeY1 = h * 0.14;
    const stripeY2 = h * 0.74;
    const stripeH = h * 0.12;
    sctx.fillStyle = "#0038b8";
    sctx.fillRect(0, stripeY1, w, stripeH);
    sctx.fillRect(0, stripeY2, w, stripeH);

    // מגן דוד מדויק במרכז
    const cx = w * 0.48, cy = h * 0.5, r = h * 0.21;
    sctx.strokeStyle = "#0038b8";
    sctx.lineWidth = Math.max(3, h * 0.032);
    sctx.lineJoin = "miter";
    for (let t = 0; t < 2; t++) {
      sctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * 120 + (t === 0 ? -90 : 90)) * Math.PI / 180;
        const px = cx + r * Math.cos(a);
        const py = cy + r * Math.sin(a);
        if (i === 0) sctx.moveTo(px, py);
        else sctx.lineTo(px, py);
      }
      sctx.closePath();
      sctx.stroke();
    }

    // 2. עיוות גלי 3D + הצללת קפלי משי פוטו-ריאליסטית
    const imgData = ctx.createImageData(w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;
    const out = imgData.data;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const wave = Math.sin(nx * freq * Math.PI) * amp + Math.cos(nx * (freq * 0.55) * Math.PI) * (amp * 0.45);
      const slope = Math.cos(nx * freq * Math.PI) * freq * 0.42;
      // תאורת סטודיו: הברקת משי ברכסים והצללה עמוקה בשקעים
      const light = Math.max(0.42, Math.min(1.22, 0.88 + slope * 0.34));
      const specular = slope > 0.35 ? (slope - 0.35) * 55 : 0;

      // התעגלות שולי הסרט
      const topEdge = amp * 1.4 + wave;
      const botEdge = h - amp * 1.4 + wave;
      const ribbonH = botEdge - topEdge;

      // דעיכת שקיפות רכה בקצוות הסרט
      const edgeFade = Math.min(1, Math.min(nx * 5.5, (1 - nx) * 4.5));

      for (let y = 0; y < h; y++) {
        const idx = (y * w + x) * 4;
        if (y < topEdge || y > botEdge) {
          out[idx + 3] = 0;
          continue;
        }
        const vRatio = (y - topEdge) / ribbonH;
        const sy = Math.min(h - 1, Math.max(0, Math.floor(vRatio * h)));
        const sIdx = (sy * w + x) * 4;

        // הצללה תלת-ממדית בשולי הסרט העליונים והתחתונים
        const rimShade = 1 - Math.pow(Math.abs(vRatio - 0.5) * 1.85, 3) * 0.24;

        out[idx]     = Math.min(255, srcData[sIdx] * light * rimShade + specular);
        out[idx + 1] = Math.min(255, srcData[sIdx + 1] * light * rimShade + specular);
        out[idx + 2] = Math.min(255, srcData[sIdx + 2] * light * rimShade + specular * 1.1);
        out[idx + 3] = Math.round(245 * edgeFade);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return c.toDataURL("image/png");
  }

  let cachedTop = "", cachedSide = "", cachedHdr = "";

  function sync3DPhotoFlags() {
    const isIL = document.body.classList.contains("il-market-active");
    let wrap = document.getElementById("il-3d-ribbons-layer");
    let hdrFlag = document.getElementById("il-header-logo-flag");

    if (!isIL) {
      if (wrap) wrap.style.display = "none";
      if (hdrFlag) hdrFlag.style.display = "none";
      return;
    }

    if (!cachedTop) {
      cachedTop = render3DFlagDataUrl(460, 210, 2.6, 18, -12);
      cachedSide = render3DFlagDataUrl(380, 190, 2.3, 16, 14);
      cachedHdr = render3DFlagDataUrl(340, 150, 2.4, 13, -8);
    }

    // 1. דגל משי 3D בתוך כרטיס הלוגו והכותרת העליונה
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
        hdrFlag = document.createElement("img");
        hdrFlag.id = "il-header-logo-flag";
        hdrFlag.src = cachedHdr;
        hdrFlag.style.cssText = "position:absolute;top:-8px;left:-20px;width:275px;height:135px;object-fit:contain;pointer-events:none;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 14px 22px rgba(0,0,0,0.88)) drop-shadow(0 0 18px rgba(56,189,248,0.35));opacity:0.95";
        header.insertBefore(hdrFlag, header.firstChild);
      }
      hdrFlag.style.display = "block";
    }

    // 2. דגלי משי 3D פוטו-ריאליסטיים ברקע המסך
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "il-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <img src="${cachedTop}" style="position:absolute;top:-16px;left:-32px;width:390px;height:185px;transform:rotate(-13deg);filter:drop-shadow(0 22px 32px rgba(0,0,0,0.95)) drop-shadow(0 0 26px rgba(56,189,248,0.35))">
        <img src="${cachedSide}" style="position:absolute;top:24%;right:-45px;width:330px;height:170px;transform:rotate(14deg) scaleX(-1);filter:drop-shadow(-16px 22px 30px rgba(0,0,0,0.94));opacity:0.92">
        <img src="${cachedTop}" style="position:absolute;bottom:2%;left:-35px;width:340px;height:165px;transform:rotate(-11deg);filter:drop-shadow(14px 18px 28px rgba(0,0,0,0.94));opacity:0.86">
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(sync3DPhotoFlags, 250);
})();
