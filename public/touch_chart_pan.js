(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};
  const SVG_NS = ["http://www.", "w3", ".org/2000/svg"].join("");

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
          window._chartSeriesCache[sym] = { pts: data.pts, range: uObj.searchParams.get("range") || "1d" };
        }
      }
    } catch {}
    return res;
  };

  function getActiveSym(svgId) {
    if (svgId === "lm-svg") return (document.getElementById("lm-sym")?.textContent || "").trim().toUpperCase();
    const t = document.getElementById("ic-title")?.textContent || document.getElementById("chart-sym")?.textContent || "";
    const m = t.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    return (m ? m[1] : (window._curSym || "NVDA")).toUpperCase();
  }

  function fmtDate(ts, range) {
    if (!ts) return "";
    const d = new Date(ts > 1e11 ? ts : ts * 1000);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"), yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0"), mi = String(d.getMinutes()).padStart(2, "0");
    return (range === "1d" || range === "5d") ? `${dd}/${mm}/${yyyy} • ${hh}:${mi}` : `${dd}/${mm}/${yyyy}`;
  }

  function findMainPriceShape(svg) {
    const shapes = Array.from(svg.querySelectorAll("path, polyline"));
    let best = null, maxLen = 0;
    for (const el of shapes) {
      if (el.closest(".pro-red-cursor")) continue;
      const fill = el.getAttribute("fill") || "";
      const stroke = el.getAttribute("stroke") || "";
      if (fill && fill !== "none") continue;
      if (!stroke || stroke.includes("rgba") || stroke === "#facc15" || stroke === "#fde047") continue;
      try {
        const len = el.getTotalLength();
        if (len > maxLen) { maxLen = len; best = el; }
      } catch {}
    }
    return best;
  }

  function updateMobileRedCursor(svg, clientX) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
    const W = vb[2] || 720, H = vb[3] || 215;
    const targetX = Math.max(0, Math.min(W, ((clientX - rect.left) / rect.width) * W));

    const shapeEl = findMainPriceShape(svg);
    if (!shapeEl) return;

    const totalLen = shapeEl.getTotalLength();
    let lo = 0, hi = totalLen, ptOnLine = shapeEl.getPointAtLength(0);
    const startX = shapeEl.getPointAtLength(0).x;
    const endX = shapeEl.getPointAtLength(totalLen).x;
    const clampedX = Math.max(Math.min(startX, endX), Math.min(Math.max(startX, endX), targetX));

    for (let step = 0; step < 18; step++) {
      const mid = (lo + hi) / 2;
      ptOnLine = shapeEl.getPointAtLength(mid);
      if ((endX >= startX && ptOnLine.x < clampedX) || (endX < startX && ptOnLine.x > clampedX)) lo = mid;
      else hi = mid;
    }

    let g = svg.querySelector(".pro-red-cursor");
    if (!g) {
      g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "pro-red-cursor");
      g.setAttribute("pointer-events", "none");

      const vLine = document.createElementNS(SVG_NS, "line");
      vLine.setAttribute("class", "prc-line");
      vLine.setAttribute("y1", "16");
      vLine.setAttribute("y2", String(H - 22));
      vLine.setAttribute("stroke", "rgba(255, 59, 48, 0.75)");
      vLine.setAttribute("stroke-width", "1.8");
      vLine.setAttribute("stroke-dasharray", "3,3");

      const halo = document.createElementNS(SVG_NS, "circle");
      halo.setAttribute("class", "prc-halo");
      halo.setAttribute("r", "12");
      halo.setAttribute("fill", "rgba(255, 59, 48, 0.3)");

      const dot = document.createElementNS(SVG_NS, "circle");
      dot.setAttribute("class", "prc-dot");
      dot.setAttribute("r", "6");
      dot.setAttribute("fill", "#ff3b30");
      dot.setAttribute("stroke", "#ffffff");
      dot.setAttribute("stroke-width", "2");

      g.appendChild(vLine);
      g.appendChild(halo);
      g.appendChild(dot);
    }
    ["lm-svg-ch","ic-svg-ch","csvg-ch"].forEach(cid => { const old = document.getElementById(cid); if (old) old.style.display = "none"; }); svg.appendChild(g);
    g.querySelector(".prc-line").setAttribute("x1", ptOnLine.x);
    g.querySelector(".prc-line").setAttribute("x2", ptOnLine.x);
    g.querySelector(".prc-halo").setAttribute("cx", ptOnLine.x);
    g.querySelector(".prc-halo").setAttribute("cy", ptOnLine.y);
    g.querySelector(".prc-dot").setAttribute("cx", ptOnLine.x);
    g.querySelector(".prc-dot").setAttribute("cy", ptOnLine.y);

    const sym = getActiveSym(svg.id);
    const entry = window._chartSeriesCache[sym];
    const topBar = svg.parentNode?.querySelector(".finger-date-banner");
    if (topBar && entry && entry.pts && entry.pts.length > 1) {
      const spanX = Math.abs(endX - startX) || 1;
      const ratio = Math.max(0, Math.min(1, Math.abs(ptOnLine.x - startX) / spanX));
      const idx = Math.round(ratio * (entry.pts.length - 1));
      const pt = entry.pts[idx] || entry.pts.at(-1);
      const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
      const isIL = /\.(TA|TASE)$/i.test(sym);
      const dispPx = isIL ? (pt.c > 500 ? pt.c / 100 : pt.c) : pt.c;
      const dtStr = fmtDate(pt.t, entry.range);
      const baseC = entry.pts[0].c || pt.c;
      const pct = baseC ? ((pt.c / baseC - 1) * 100) : 0;
      const up = pct >= 0;

      const pHtml = isIL
        ? `<b style="color:#fff">₪${dispPx.toFixed(2)}</b> <small style="color:#38bdf8">($${(dispPx / fx).toFixed(2)})</small>`
        : `<b style="color:#fff">$${dispPx.toFixed(2)}</b> <small style="color:#34d399">(₪${(dispPx * fx).toFixed(2)})</small>`;
      topBar.innerHTML = `<span style="color:#fde047;font-weight:900">📅 ${dtStr || ("נקודה " + (idx + 1))}</span><span style="direction:ltr;unicode-bidi:isolate">${pHtml} <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b></span>`;
    }
  }

  function handleTouchOrMouse(ev) {
    const t = ev.touches ? ev.touches[0] : ev;
    if (!t) return;
    for (const id of ["lm-svg", "ic-svg", "csvg"]) {
      const svg = document.getElementById(id);
      if (!svg) continue;
      const r = svg.getBoundingClientRect();
      if (r.width > 0 && t.clientX >= r.left - 8 && t.clientX <= r.right + 8 && t.clientY >= r.top - 8 && t.clientY <= r.bottom + 8) {
        if (ev.cancelable) ev.preventDefault();
        updateMobileRedCursor(svg, t.clientX);
        break;
      }
    }
  }

  window.addEventListener("touchstart", handleTouchOrMouse, { capture: true, passive: false });
  window.addEventListener("touchmove", handleTouchOrMouse, { capture: true, passive: false });
  window.addEventListener("mousemove", handleTouchOrMouse, { capture: true });

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(id => {
      const svg = document.getElementById(id);
      if (!svg || !svg.parentNode) return;
      svg.style.touchAction = "none";
      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#101930;border:1px solid rgba(255,59,48,0.45);border-radius:10px;padding:7px 10px;margin-bottom:6px;font-family:monospace;font-size:.84rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 החלק אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#ff3b30\">●</b>";
        svg.parentNode.insertBefore(b, svg);
      }
    });
  }, 450);
})();
