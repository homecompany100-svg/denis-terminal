(function () {
  let cachedTop = "", cachedSide = "", cachedHdr = "";

  function renderStudioSilkFlag(w, h, freq, amp) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    const src = document.createElement("canvas");
    src.width = w; src.height = h;
    const sctx = src.getContext("2d");

    // רקע משי לבן-כסוף יוקרתי עם טקסטורת אריגה עדינה
    const bgGrad = sctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#f1f5f9");
    bgGrad.addColorStop(0.5, "#ffffff");
    bgGrad.addColorStop(1, "#e2e8f0");
    sctx.fillStyle = bgGrad;
    sctx.fillRect(0, 0, w, h);

    // פסי ספיר עמוקים בעלי גרדיאנט מתכתי
    const bGrad = sctx.createLinearGradient(0, 0, w, 0);
    bGrad.addColorStop(0, "#001f66");
    bGrad.addColorStop(0.5, "#0038b8");
    bGrad.addColorStop(1, "#026aa7");
    sctx.fillStyle = bGrad;
    sctx.fillRect(0, h * 0.14, w, h * 0.125);
    sctx.fillRect(0, h * 0.735, w, h * 0.125);

    // מגן דוד חד במרכז הדגל
    const cx = w * 0.48, cy = h * 0.5, r = h * 0.215;
    sctx.strokeStyle = bGrad;
    sctx.lineWidth = Math.max(3.5, h * 0.034);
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

    // רינדור קפלי משי 3D + תאורת סטודיו סאטן
    const imgData = ctx.createImageData(w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;
    const out = imgData.data;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const wave = Math.sin(nx * freq * Math.PI) * amp + Math.cos(nx * (freq * 0.6) * Math.PI) * (amp * 0.48);
      const slope = Math.cos(nx * freq * Math.PI) * freq * 0.48;
      const light = Math.max(0.38, Math.min(1.26, 0.86 + slope * 0.38));
      const satinHighlight = slope > 0.28 ? Math.pow(slope - 0.28, 1.4) * 78 : 0;

      const topEdge = amp * 1.45 + wave;
      const botEdge = h - amp * 1.45 + wave;
      const ribbonH = botEdge - topEdge;
      const edgeFade = Math.min(1, Math.min(nx * 6, (1 - nx) * 5));

      for (let y = 0; y < h; y++) {
        const idx = (y * w + x) * 4;
        if (y < topEdge || y > botEdge) { out[idx + 3] = 0; continue; }
        const vRatio = (y - topEdge) / ribbonH;
        const sy = Math.min(h - 1, Math.max(0, Math.floor(vRatio * h)));
        const sIdx = (sy * w + x) * 4;
        const rimShade = 1 - Math.pow(Math.abs(vRatio - 0.5) * 1.9, 3) * 0.28;

        out[idx]     = Math.min(255, srcData[sIdx] * light * rimShade + satinHighlight);
        out[idx + 1] = Math.min(255, srcData[sIdx + 1] * light * rimShade + satinHighlight);
        out[idx + 2] = Math.min(255, srcData[sIdx + 2] * light * rimShade + satinHighlight * 1.15);
        out[idx + 3] = Math.round(248 * edgeFade);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return c.toDataURL("image/png");
  }

  // פרלקסה תלת-ממדית עדינה בהטיית אייפון או תזוזת עכבר
  function applyParallax(dx, dy) {
    const wrap = document.getElementById("il-3d-ribbons-layer");
    if (wrap && wrap.style.display !== "none") {
      wrap.style.transform = `translate3d(${dx * 14}px, ${dy * 10}px, 0)`;
    }
  }
  window.addEventListener("mousemove", e => {
    const dx = (e.clientX / window.innerWidth - 0.5) * 2;
    const dy = (e.clientY / window.innerHeight - 0.5) * 2;
    applyParallax(dx, dy);
  });
  window.addEventListener("deviceorientation", e => {
    if (e.gamma !== null && e.beta !== null) {
      const dx = Math.max(-1, Math.min(1, e.gamma / 30));
      const dy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      applyParallax(dx, dy);
    }
  });

  function syncStudioFlags() {
    const isIL = document.body.classList.contains("il-market-active");
    let wrap = document.getElementById("il-3d-ribbons-layer");
    let hdrFlag = document.getElementById("il-header-logo-flag");

    if (!isIL) {
      if (wrap) wrap.style.display = "none";
      if (hdrFlag) hdrFlag.style.display = "none";
      return;
    }

    if (!cachedTop) {
      cachedTop = renderStudioSilkFlag(520, 230, 2.7, 20);
      cachedSide = renderStudioSilkFlag(420, 210, 2.4, 18);
      cachedHdr = renderStudioSilkFlag(380, 170, 2.5, 15);
    }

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
        hdrFlag.style.cssText = "position:absolute;top:-10px;left:-22px;width:290px;height:145px;object-fit:contain;pointer-events:none;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 16px 26px rgba(0,0,0,0.9)) drop-shadow(0 0 22px rgba(56,189,248,0.45));opacity:0.96;transition:transform .4s ease-out";
        header.insertBefore(hdrFlag, header.firstChild);
      }
      hdrFlag.style.display = "block";
    }

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "il-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:-20px;pointer-events:none;z-index:0;overflow:hidden;transition:transform 0.18s ease-out;will-change:transform";
      wrap.innerHTML = `
        <img src="${cachedTop}" style="position:absolute;top:0px;left:-18px;width:420px;height:195px;transform:rotate(-13deg);filter:drop-shadow(0 24px 36px rgba(0,0,0,0.96)) drop-shadow(0 0 30px rgba(56,189,248,0.42))">
        <img src="${cachedSide}" style="position:absolute;top:25%;right:-30px;width:350px;height:180px;transform:rotate(14deg) scaleX(-1);filter:drop-shadow(-18px 24px 34px rgba(0,0,0,0.95)) drop-shadow(0 0 24px rgba(14,165,233,0.3));opacity:0.94">
        <img src="${cachedTop}" style="position:absolute;bottom:3%;left:-20px;width:360px;height:175px;transform:rotate(-11deg);filter:drop-shadow(16px 20px 30px rgba(0,0,0,0.95));opacity:0.88">
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    wrap.style.display = "block";
  }

  setInterval(syncStudioFlags, 250);
})();
