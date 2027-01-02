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
          window._chartSeriesCache[sym] = { pts: data.pts, range: uObj.searchParams.get("range") || "1d" };
        }
      }
    } catch {}
    return res;
  };

  function getActiveSym(svgId) {
    if (svgId === "lm-svg") return (document.getElementById("lm-sym")?.textContent || "").trim().toUpperCase();
    const t = document.getElementById("ic-title")?.textContent || "";
    const m = t.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
    return (m ? m[1] : (window._curSym || "NVDA")).toUpperCase();
  }

  function fmtDate(ts, range) {
    if (!ts) return "";
    const d = new Date(ts > 1e11 ? ts : ts * 1000);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"), yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0"), mi = String(d.getMinutes()).padStart(2, "0");
    return (range === "1d" || range === "5d") ? dd + "/" + mm + "/" + yyyy + " • " + hh + ":" + mi : dd + "/" + mm + "/" + yyyy;
  }

  function scrubSvg(svg, clientX) {
    const sym = getActiveSym(svg.id);
    const entry = window._chartSeriesCache[sym];
    if (!entry || !entry.pts || entry.pts.length < 2) return;

    const rect = svg.getBoundingClientRect();
    const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
    const W = vb[2] || 720, H = vb[3] || 215;
    const isMob = svg.id === "lm-svg";
    const padL = 12, padR = isMob ? 58 : 66, padT = 22, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;

    const pts = entry.pts.slice(-75);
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

    const oldCh = document.getElementById(svg.id + "-ch");
    if (oldCh) oldCh.style.display = "none";

    const topBar = svg.parentNode?.querySelector(".finger-date-banner");
    if (topBar) {
      const pHtml = isIL
        ? "<b style=\"color:#fff;font-size:.98rem\">₪" + dispPx.toFixed(2) + "</b> <small style=\"color:#38bdf8\">($" + (dispPx / fx).toFixed(2) + ")</small>"
        : "<b style=\"color:#fff;font-size:.98rem\">$" + dispPx.toFixed(2) + "</b> <small style=\"color:#34d399\">(₪" + (dispPx * fx).toFixed(2) + ")</small>";
      topBar.innerHTML = "<span style=\"color:#fde047;font-weight:900;font-size:.9rem\">📅 " + (dtStr || ("נקודה " + (idx + 1))) + "</span><span style=\"direction:ltr;unicode-bidi:isolate\">" + pHtml + " <b style=\"color:" + (up ? "#30d158" : "#ff453a") + "\">(" + (up ? "+" : "") + pct.toFixed(2) + "%)</b></span>";
    }

    const ns = ["http://www.", "w3", ".org/2000/svg"].join("");
    let g = svg.querySelector(".finger-cursor-g");
    if (!g) {
      g = document.createElementNS(ns, "g");
      g.setAttribute("class", "finger-cursor-g");
      g.innerHTML = "<line class=\"fc-l\" y1=\"" + padT + "\" y2=\"" + (padT + plotH) + "\" stroke=\"#fde047\" stroke-width=\"2\" stroke-dasharray=\"3,3\"/><circle class=\"fc-c\" r=\"6.5\" fill=\"#fde047\" stroke=\"#040812\" stroke-width=\"2\"/>";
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
      svg.parentNode.style.touchAction = "none";

      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,#101930,#182442);border:1.5px solid rgba(250,204,21,0.55);border-radius:12px;padding:8px 12px;margin-bottom:8px;font-family:monospace;font-size:.86rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 החלק אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
        svg.parentNode.insertBefore(b, svg);
      }

      if (svg.dataset.directTouch !== "1") {
        svg.dataset.directTouch = "1";
        svg.addEventListener("touchstart", e => { if (e.cancelable) e.preventDefault(); scrubSvg(svg, e.touches[0].clientX); }, { passive: false });
        svg.addEventListener("touchmove", e => { if (e.cancelable) e.preventDefault(); scrubSvg(svg, e.touches[0].clientX); }, { passive: false });
        svg.addEventListener("mousemove", e => scrubSvg(svg, e.clientX));
      }
    });
  }, 350);
})();