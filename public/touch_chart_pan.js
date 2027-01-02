(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};

  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    const res = await origFetch.apply(this, arguments);
    try {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.includes("/api/live")) {
        const data = await res.clone().json();
        if (data && data.symbol && Array.isArray(data.pts) && data.pts.length > 1) {
          const sym = data.symbol.toUpperCase();
          const uObj = new URL(url, location.origin);
          window._curSym = sym;
          window._chartSeriesCache[sym] = { pts: data.pts, range: uObj.searchParams.get("range") || "1d" };
        }
      }
    } catch {}
    return res;
  };

  function fmtDate(ts, range) {
    if (!ts) return "";
    const d = new Date(ts > 1e11 ? ts : ts * 1000);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"), yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0"), mi = String(d.getMinutes()).padStart(2, "0");
    return (range === "1d" || range === "5d") ? `${dd}/${mm}/${yyyy} • ${hh}:${mi}` : `${dd}/${mm}/${yyyy}`;
  }

  function mountTouchPad(svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || !svg.parentNode) return;
    const box = svg.parentNode;
    box.style.position = "relative";

    let topBar = box.querySelector(".finger-date-banner");
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.className = "finger-date-banner";
      topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,#101930,#182442);border:1.5px solid rgba(250,204,21,0.55);border-radius:12px;padding:8px 12px;margin-bottom:8px;font-family:monospace;font-size:.86rem;color:#e2e8f0;direction:rtl;z-index:45;position:relative";
      topBar.innerHTML = "<span>👆 הזז אצבע או עכבר על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
      box.insertBefore(topBar, svg);
    }

    let pad = box.querySelector(".touch-glass-pad");
    if (!pad) {
      pad = document.createElement("div");
      pad.className = "touch-glass-pad";
      pad.style.cssText = "position:absolute;left:0;right:0;bottom:0;top:42px;z-index:40;touch-action:none;cursor:crosshair;background:transparent";
      box.appendChild(pad);

      const moveHandler = function (ev) {
        if (ev.cancelable) ev.preventDefault();
        const touch = ev.touches ? ev.touches[0] : ev;
        if (!touch) return;

        const sym = (svgId === "lm-svg" ? document.getElementById("lm-sym")?.textContent : (window._curSym || "NVDA")).trim().toUpperCase();
        const entry = window._chartSeriesCache[sym] || Object.values(window._chartSeriesCache).at(-1);
        const pts = entry && entry.pts ? entry.pts.slice(-75) : null;
        if (!pts || pts.length < 2) return;

        const rc = pad.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (touch.clientX - rc.left) / rc.width));
        const idx = Math.round(ratio * (pts.length - 1));
        const pt = pts[idx];
        if (!pt) return;

        const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
        const W = vb[2] || 720, H = vb[3] || 215;
        const isMob = svgId === "lm-svg";
        const padL = isMob ? 12 : 12, padR = isMob ? 58 : 66, padT = 22, padB = 26;
        const plotW = W - padL - padR, plotH = H - padT - padB;

        const vals = pts.map(p => p.c);
        const mn = Math.min(...vals), mx = Math.max(...vals) || mn + 1;
        const margin = (mx - mn) * 0.08 || 0.5;
        const minV = mn - margin, maxV = mx + margin;

        const x = padL + (idx / (pts.length - 1)) * plotW;
        const y = padT + plotH - ((pt.c - minV) / (maxV - minV)) * plotH;
        const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
        const isIL = /\.(TA|TASE)$/i.test(sym);
        const rawPx = pt.c;
        const dispPx = isIL ? (rawPx > 500 ? rawPx / 100 : rawPx) : rawPx;
        const dtStr = fmtDate(pt.t, entry.range);
        const baseC = pts[0].c || pt.c;
        const pct = baseC ? ((pt.c / baseC - 1) * 100) : 0;
        const up = pct >= 0;

        const priceHtml = isIL
          ? `<b style="color:#fff;font-size:.96rem">₪${dispPx.toFixed(2)}</b> <small style="color:#38bdf8">($${(dispPx / fx).toFixed(2)})</small>`
          : `<b style="color:#fff;font-size:.96rem">$${dispPx.toFixed(2)}</b> <small style="color:#34d399">(₪${(dispPx * fx).toFixed(2)})</small>`;

        topBar.innerHTML = `<span style="color:#fde047;font-weight:900;font-size:.9rem">📅 ${dtStr || ("נקודה " + (idx + 1))}</span><span style="direction:ltr;unicode-bidi:isolate">${priceHtml} <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b></span>`;

        const ns = ["http://www.", "w3", ".org/2000/svg"].join("");
        let g = svg.querySelector(".finger-cursor-g");
        if (!g) {
          g = document.createElementNS(ns, "g");
          g.setAttribute("class", "finger-cursor-g");
          g.innerHTML = `<line class="fc-l" y1="${padT}" y2="${padT + plotH}" stroke="#fde047" stroke-width="2" stroke-dasharray="3,3"/><circle class="fc-c" r="6.5" fill="#fde047" stroke="#040812" stroke-width="2"/>`;
          svg.appendChild(g);
        }
        g.style.display = "block";
        g.querySelector(".fc-l").setAttribute("x1", x);
        g.querySelector(".fc-l").setAttribute("x2", x);
        g.querySelector(".fc-c").setAttribute("cx", x);
        g.querySelector(".fc-c").setAttribute("cy", y);
      };

      pad.addEventListener("touchstart", moveHandler, { passive: false });
      pad.addEventListener("touchmove", moveHandler, { passive: false });
      pad.addEventListener("pointerdown", moveHandler, { passive: false });
      pad.addEventListener("pointermove", moveHandler, { passive: false });
      pad.addEventListener("mousemove", moveHandler);
    }
  }

  setInterval(() => ["lm-svg", "ic-svg", "csvg"].forEach(mountTouchPad), 350);
})();
