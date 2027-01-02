(function () {
  const CACHE = {};

  function renderSubtleFlag(type, w, h, freq, amp) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");

    const src = document.createElement("canvas");
    src.width = w; src.height = h;
    const sctx = src.getContext("2d");

    if (type === "IL") {
      sctx.fillStyle = "#e2e8f0";
      sctx.fillRect(0, 0, w, h);
      sctx.fillStyle = "#0038b8";
      sctx.fillRect(0, h * 0.15, w, h * 0.12);
      sctx.fillRect(0, h * 0.73, w, h * 0.12);

      const cx = w * 0.5, cy = h * 0.5, r = h * 0.2;
      sctx.strokeStyle = "#0038b8";
      sctx.lineWidth = Math.max(3.5, h * 0.032);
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
      const stripeH = h / 13;
      for (let i = 0; i < 13; i++) {
        sctx.fillStyle = (i % 2 === 0) ? "#b91c1c" : "#e2e8f0";
        sctx.fillRect(0, i * stripeH, w, stripeH + 0.5);
      }
      const cantW = w * 0.42, cantH = stripeH * 7;
      sctx.fillStyle = "#172554";
      sctx.fillRect(0, 0, cantW, cantH);
      sctx.fillStyle = "#ffffff";
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 6; col++) {
          sctx.beginPath();
          sctx.arc((col + 0.6) * (cantW / 6), (r + 0.6) * (cantH / 5), Math.max(1.4, h * 0.014), 0, Math.PI * 2);
          sctx.fill();
        }
      }
    }

    const imgData = ctx.createImageData(w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;
    const out = imgData.data;

    for (let x = 0; x < w; x++) {
      const nx = x / w;
      const wave = Math.sin(nx * freq * Math.PI) * amp;
      const slope = Math.cos(nx * freq * Math.PI) * freq * 0.45;
      const shade = Math.max(0.55, Math.min(1.12, 0.88 + slope * 0.22));
      const topEdge = amp * 1.3 + wave;
      const botEdge = h - amp * 1.3 + wave;
      const ribbonH = botEdge - topEdge;
      const edgeFade = Math.pow(Math.sin(nx * Math.PI), 0.65);

      for (let y = 0; y < h; y++) {
        const idx = (y * w + x) * 4;
        if (y < topEdge || y > botEdge) { out[idx + 3] = 0; continue; }
        const vRatio = (y - topEdge) / ribbonH;
        const sy = Math.min(h - 1, Math.max(0, Math.floor(vRatio * h)));
        const sIdx = (sy * w + x) * 4;
        const vFade = Math.pow(Math.sin(vRatio * Math.PI), 0.35);

        out[idx]     = Math.min(255, srcData[sIdx] * shade);
        out[idx + 1] = Math.min(255, srcData[sIdx + 1] * shade);
        out[idx + 2] = Math.min(255, srcData[sIdx + 2] * shade);
        out[idx + 3] = Math.round(255 * edgeFade * vFade);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return c.toDataURL("image/png");
  }

  function getSet(mode) {
    if (!CACHE[mode]) {
      CACHE[mode] = {
        corner: renderSubtleFlag(mode, 540, 240, 2.2, 18),
        hdr: renderSubtleFlag(mode, 420, 180, 2.4, 14)
      };
    }
    return CACHE[mode];
  }

  function syncSubtleFlags() {
    const mode = document.body.classList.contains("il-market-active") ? "IL" : "US";
    const set = getSet(mode);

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
        hdrFlag.style.cssText = "position:absolute;top:-10px;left:-18px;width:270px;height:130px;object-fit:contain;pointer-events:none;z-index:1;transform:rotate(-7deg);opacity:0.22";
        header.insertBefore(hdrFlag, header.firstChild);
      }
      if (hdrFlag.dataset.mode !== mode) { hdrFlag.dataset.mode = mode; hdrFlag.src = set.hdr; }
    }

    let wrap = document.getElementById("dual-3d-ribbons-layer");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "dual-3d-ribbons-layer";
      wrap.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden";
      wrap.innerHTML = `
        <img id="dr-c1" style="position:absolute;top:-25px;left:-55px;width:340px;height:155px;transform:rotate(-24deg);opacity:0.13;filter:blur(0.5px)">
        <img id="dr-c2" style="position:absolute;bottom:-20px;right:-55px;width:360px;height:165px;transform:rotate(-22deg);opacity:0.12;filter:blur(0.5px)">
      `;
      document.body.insertBefore(wrap, document.body.firstChild);
    }
    if (wrap.dataset.mode !== mode) {
      wrap.dataset.mode = mode;
      document.getElementById("dr-c1").src = set.corner;
      document.getElementById("dr-c2").src = set.corner;
    }
  }

  setInterval(syncSubtleFlags, 300);
})();
