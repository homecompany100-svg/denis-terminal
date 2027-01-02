(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};

  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    const res = await origFetch.apply(this, arguments);
    try {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.includes("/api/live")) {
        const clone = res.clone();
        const data = await clone.json();
        if (data && data.symbol && Array.isArray(data.pts) && data.pts.length > 1) {
          const uObj = new URL(url, location.origin);
          window._chartSeriesCache[data.symbol.toUpperCase()] = {
            pts: data.pts,
            range: uObj.searchParams.get("range") || "1d"
          };
        }
      }
    } catch {}
    return res;
  };

  function fmtDate(ts, range) {
    if (!ts) return "";
    const d = new Date(ts > 1e11 ? ts : ts * 1000);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return (range === "1d" || range === "5d") ? (dd + "/" + mm + "/" + yyyy + " • " + hh + ":" + mi) : (dd + "/" + mm + "/" + yyyy);
  }

  function bindFingerChart(svgId) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.style.touchAction = "none";

    // יצירת בר תאריך ומחיר עליון קבוע מעל הגרף
    let topBar = svg.parentNode.querySelector(".finger-date-banner");
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.className = "finger-date-banner";
      topBar.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#0d162c;border:1px solid rgba(250,204,21,0.35);border-radius:10px;padding:6px 10px;margin-bottom:6px;font-family:monospace;font-size:.78rem;color:#cbd5e1;direction:rtl";
      topBar.innerHTML = "<span>👆 גע והזז אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#facc15\">-</b>";
      svg.parentNode.insertBefore(topBar, svg);
    }

    if (svg.dataset.fingerBound === "1") return;
    svg.dataset.fingerBound = "1";

    function scrub(ev) {
      if (ev.cancelable) ev.preventDefault();
      const touch = ev.touches ? ev.touches[0] : ev;
      if (!touch) return;

      const sym = (svgId === "lm-svg" ? document.getElementById("lm-sym")?.textContent : (window._curSym || "NVDA")).trim().toUpperCase();
      const entry = window._chartSeriesCache[sym];
      const pts = entry && entry.pts ? entry.pts.slice(-75) : null;
      if (!pts || pts.length < 2) return;

      const rc = svg.getBoundingClientRect();
      const vb = (svg.getAttribute("viewBox") || "0 0 420 310").split(" ").map(Number);
      const W = vb[2] || 420, H = vb[3] || 310;
      const isMob = svgId === "lm-svg";
      const padL = isMob ? 12 : 65, padR = isMob ? 58 : 15, padT = 22, padB = 26;
      const plotW = W - padL - padR, plotH = H - padT - padB;

      const relX = ((touch.clientX - rc.left) / rc.width) * W;
      const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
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
      const dtStr = fmtDate(pt.t, entry.range);
      const baseC = pts[0].c || pt.c;
      const pct = baseC ? ((pt.c / baseC - 1) * 100) : 0;
      const up = pct >= 0;

      // עדכון הבר העליון מעל הגרף עם התאריך, המחיר בדולר ובשקלים ואחוז השינוי
      topBar.innerHTML = `
        <span style="color:#38bdf8;font-weight:900">📅 ${dtStr || "נקודה " + (idx + 1)}</span>
        <span style="direction:ltr;unicode-bidi:isolate">
          <b style="color:#ffffff;font-size:.88rem">$${pt.c.toFixed(2)}</b>
          <small style="color:#34d399">(₪${(pt.c * fx).toFixed(2)})</small>
          <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b>
        </span>
      `;

      // הצמדת קו ונקודת זהב על הגרף
      const ns = ["http://www.", "w3", ".org/2000/svg"].join("");
      let g = svg.querySelector(".finger-cursor-g");
      if (!g) {
        g = document.createElementNS(ns, "g");
        g.setAttribute("class", "finger-cursor-g");
        g.innerHTML = "<line class=\"fc-l\" y1=\"" + padT + "\" y2=\"" + (padT + plotH) + "\" stroke=\"#facc15\" stroke-width=\"1.8\" stroke-dasharray=\"3,3\"/><circle class=\"fc-c\" r=\"6\" fill=\"#facc15\" stroke=\"#040812\" stroke-width=\"2\"/>";
        svg.appendChild(g);
      }
      g.style.display = "block";
      g.querySelector(".fc-l").setAttribute("x1", x);
      g.querySelector(".fc-l").setAttribute("x2", x);
      g.querySelector(".fc-c").setAttribute("cx", x);
      g.querySelector(".fc-c").setAttribute("cy", y);
    }

    svg.addEventListener("touchstart", scrub, { passive: false });
    svg.addEventListener("touchmove", scrub, { passive: false });
    svg.addEventListener("mousemove", scrub);
  }

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(bindFingerChart);
  }, 450);
})();