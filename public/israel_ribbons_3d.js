(function () {
  const CACHE = {};

  function renderPhotorealisticFlag(type, w, h, freq, amp) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    const src = document.createElement("canvas");
    src.width = w; src.height = h;
    const sctx = src.getContext("2d");

    if (type === "IL") {
      sctx.fillStyle = "#f4f6f9";
      sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = "#0038b8";
      sctx.fillRect(0, h * 0.145, w, h * 0.13);
      sctx.fillRect(0, h * 0.725, w, h * 0.13);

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
    } else {
      // דגל ארצות הברית (13 פסים + קנטון כחול וכוכבים)
      const stripeH = h / 13;
      for (let i = 0; i < 13; i++) {
        sctx.fillStyle = (i % 2 === 0) ? "#b91c1c" : "#f4f6f9";
        sctx.fillRect(0, i * stripeH, w, stripeH + 0.5);
      }
      const cantW = w * 0.42, cantH = stripeH * 7;
      sctx.fillStyle = "#172554";
      sctx.fillRect(0, 0, cantW, cantH);

      sctx.fillStyle = "#ffffff";
      const rows = 5, cols = 6;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const sx = (col + 0.6) * (cantW / cols);
          const sy = (r + 0.6) * (cantH / rows);
          sctx.beginPath();
          sctx.arc(sx, sy, Math.max(1.5, h * 0.015), 0, Math.PI * 2);
          sctx.fill();
        }
      }
    }

    // עיוות קפלי בד 3D + טקסטורת אריגה + תאורה פוטו-ריאליסטית קבועה
    const imgData = ctx.createImageData(w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;
    const out = imgData.data;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const wave = Math.sin(nx * freq * Math.PI) * amp + Math.sin(nx * (freq * 1.9) * Math.PI + 0.8) * (amp * 0.28);
      const slope = Math.cos(nx * freq * Math.PI) * freq * 0.55 + Math.cos(nx * (freq * 1.9) * Math.PI + 0.8) * (freq * 0.3);

      const shade = Math.max(0.45, Math.min(1.18, 0.85 + slope * 0.28));
      const sheen = slope > 0.4 ? Math.pow(slope - 0.4, 1.5) * 38 : 0;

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

        const weave = ((x + y) % 2 === 0 ? 1.015 : 0.985) * (Math.sin(y * 0.9) * 0.012 + 1);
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

  function getFlagSet(mode) {
    if (!CACHE[mode]) {
      CACHE[mode] = {
        top: renderPhotorealisticFlag(mode, 640, 280, 2.8, 22),
        side: renderPhotorealisticFlag(mode, 520, 250, 2.5, 20),
        hdr: renderPhotorealisticFlag(mode, 460, 200, 2.6, 16)
      };
    }
    return CACHE[mode];
  }

  function syncDualCountryFlags() {
    const mode = document.body.classList.contains("il-market-active") ? "IL" : "US";
    const set = getFlagSet(mode);

    // 1. דגל בד ריאליסטי קבוע ליד הלוגו בראש הכרטיס
    const header = document.getElementById("exact-header");
    if (header) {
      header.style.position = "relative";
      header.style.overflow = "hidden";
      Array.from(header.children).forEach(ch => {
        if (ch.id !== "dual-header-logo-flag") { ch.style.position = "relative"; ch.style.zIndex = "2"; }
      });
      let hdrFlag = document.getElementById("dual-header-logo-flag");
      if (!hdrFlag) {
        hdrFlag = document.createElement("img");
        hdrFlag.id = "dual-header-logo-flag";
        hdrFlag.style.cssText = "position:absolute;top:-12px;left:-24px;width:300px;height:145px;object-fit:contain;pointer-events:none;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 14px 22px rgba(0,0,0,0.92));opacity:0.95";
        header.insertBefore(hdrFlag, header.firstChild);
      }
      if (hdrFlag.dataset.mode !== mode) {
        hdrFlag.dataset.mode = mode;
        hdrFlag.src = set.hdr;
      }
    }

    // 2. 3 דגלי בד ריאליסטיים קבועים ברקע (מתחלפים בין ארה"ב לישראל)
    let wrap = document.getElementById("dual-3d-ribbons-layer");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "dual-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <img id="dr-img-1" style="position:absolute;top:-14px;left:-28px;width:430px;height:195px;transform:rotate(-13deg);filter:drop-shadow(0 22px 32px rgba(0,0,0,0.96))">
        <img id="dr-img-2" style="position:absolute;top:24%;right:-40px;width:360px;height:180px;transform:rotate(14deg) scaleX(-1);filter:drop-shadow(-16px 22px 30px rgba(0,0,0,0.95));opacity:0.94">
        <img id="dr-img-3" style="position:absolute;bottom:2%;left:-30px;width:370px;height:175px;transform:rotate(-11deg);filter:drop-shadow(14px 18px 28px rgba(0,0,0,0.95));opacity:0.9">
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    if (wrap.dataset.mode !== mode) {
      wrap.dataset.mode = mode;
      document.getElementById("dr-img-1").src = set.top;
      document.getElementById("dr-img-2").src = set.side;
      document.getElementById("dr-img-3").src = set.top;
    }
  }

  setInterval(syncDualCountryFlags, 250);
})();
