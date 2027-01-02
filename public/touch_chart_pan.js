(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};
  const SVG_NS = "http://w3.org";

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
          window._chartSeriesCache[sym] = {
            pts: data.pts,
            range: uObj.searchParams.get("range") || "1d"
          };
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

  function scrubSvg(svg, clientX) {
    const sym = getActiveSym(svg.id);
    const entry = window._chartSeriesCache[sym];
    if (!entry || !entry.pts || entry.pts.length < 2) return;

    // שימוש בכל נקודות ההיסטוריה המדויקות של הטווח הנבחר (ימים / חודשים / שנים)
    const pts = entry.pts;
    const rect = svg.getBoundingClientRect();
    const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
    const W = vb[2] || 720, H = vb[3] || 215;
    const isMob = svg.id === "lm-svg";
    const padL = 12, padR = isMob ? 58 : 66, padT = 22, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;

    const svgX = ((clientX - rect.left) / rect.width) * W;
    const ratio = Math.max(0, Math.min(1, (svgX - padL) / plotW));
    const idx = Math.round(ratio * (pts.length - 1));
    const pt = pts[idx];
    if (!pt) return;

    const vals = pts.map(p => p.c);
    const mn = Math.min(...vals), mx = Math.max(...vals) || mn + 1;
    const margin = (mx - mn) * 0.08 || 0.5;
    const minV = mn - margin, maxV = mx + margin;

    const x = padL + (idx / (pts.length - 1)) * plotW;
    const y = padT + plotH - ((pt.c - minV) / (maxV - minV)) * plotH;
    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
    const isIL = /\.(TA|TASE)$/i.test(sym);
    const dispPx = isIL ? (pt.c > 500 ? pt.c / 100 : pt.c) : pt.c;
    const dtStr = fmtDate(pt.t, entry.range);
    const baseC = pts[0].c || pt.c;
    const pct = baseC ? ((pt.c / baseC - 1) * 100) : 0;
    const up = pct >= 0;

    const topBar = svg.parentNode?.querySelector(".finger-date-banner");
    if (topBar) {
      const pHtml = isIL
        ? `<b style="color:#fff">₪${dispPx.toFixed(2)}</b> <small style="color:#38bdf8">($${(dispPx / fx).toFixed(2)})</small>`
        : `<b style="color:#fff">$${dispPx.toFixed(2)}</b> <small style="color:#34d399">(₪${(dispPx * fx).toFixed(2)})</small>`;
      topBar.innerHTML = `<span style="color:#fde047;font-weight:900">📅 ${dtStr || ("נקודה " + (idx + 1))}</span><span style="direction:ltr;unicode-bidi:isolate">${pHtml} <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b></span>`;
    }

    let g = svg.querySelector(".finger-cursor-g");
    if (!g) {
      g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "finger-cursor-g");
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("class", "fc-l");
      line.setAttribute("y1", padT);
      line.setAttribute("y2", padT + plotH);
      line.setAttribute("stroke", "#fde047");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("stroke-dasharray", "3,3");

      const circle = document.createElementNS(SVG_NS, "circle");
      circle.setAttribute("class", "fc-c");
      circle.setAttribute("r", "7");
      circle.setAttribute("fill", "#fde047");
      circle.setAttribute("stroke", "#040812");
      circle.setAttribute("stroke-width", "2");

      g.appendChild(line);
      g.appendChild(circle);
      svg.appendChild(g);
    }
    g.style.display = "block";
    g.querySelector(".fc-l").setAttribute("x1", x);
    g.querySelector(".fc-l").setAttribute("x2", x);
    g.querySelector(".fc-c").setAttribute("cx", x);
    g.querySelector(".fc-c").setAttribute("cy", y);
  }

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(id => {
      const svg = document.getElementById(id);
      if (!svg || !svg.parentNode) return;
      svg.style.touchAction = "none";
      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#101930;border:1px solid rgba(250,204,21,0.5);border-radius:10px;padding:7px 10px;margin-bottom:6px;font-family:monospace;font-size:.84rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 החלק אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
        svg.parentNode.insertBefore(b, svg);
      }
      if (svg.dataset.cleanTouch !== "1") {
        svg.dataset.cleanTouch = "1";
        svg.addEventListener("touchstart", e => { if (e.cancelable) e.preventDefault(); scrubSvg(svg, e.touches[0].clientX); }, { passive: false });
        svg.addEventListener("touchmove", e => { if (e.cancelable) e.preventDefault(); scrubSvg(svg, e.touches[0].clientX); }, { passive: false });
        svg.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") scrubSvg(svg, e.clientX); });
        svg.addEventListener("mousemove", e => scrubSvg(svg, e.clientX));
      }
    });
  }, 500);
})();
