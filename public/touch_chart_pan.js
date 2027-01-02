(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};

  // 1. יירוט נתונים ושמירתם לפי סימול בלי לדרוס את המניה הפעילה עם מניות הארביטראז'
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

  function getActiveChartSymbol(svgId) {
    if (svgId === "lm-svg") {
      return (document.getElementById("lm-sym")?.textContent || "").trim().toUpperCase();
    }
    const titleTxt = document.getElementById("ic-title")?.textContent || document.getElementById("chart-sym")?.textContent || "";
    const m = titleTxt.match(/\b([A-Z]{1,6}(?:\.TA)?)\b/);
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

  function findActiveSvg(clientX, clientY) {
    for (const id of ["lm-svg", "ic-svg", "csvg"]) {
      const svg = document.getElementById(id);
      if (!svg) continue;
      const r = svg.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && clientX >= r.left - 12 && clientX <= r.right + 12 && clientY >= r.top - 12 && clientY <= r.bottom + 12) {
        return { svg, rect: r };
      }
    }
    return null;
  }

  function onChartInteract(ev) {
    const ptTouch = ev.touches ? ev.touches[0] : ev;
    if (!ptTouch) return;

    const hit = findActiveSvg(ptTouch.clientX, ptTouch.clientY);
    if (!hit) return;

    if (ev.cancelable) ev.preventDefault();
    ev.stopPropagation();

    const { svg, rect } = hit;
    const svgId = svg.id;
    const sym = getActiveChartSymbol(svgId);
    const entry = window._chartSeriesCache[sym];
    if (!entry || !entry.pts || entry.pts.length < 2) return;

    const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
    const W = vb[2] || 720, H = vb[3] || 215;
    const isMob = svgId === "lm-svg";
    const padL = 12, padR = isMob ? 58 : 66, padT = 22, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;

    // התאמה מדויקת לאורך המערך שמשורטט בפועל על הגרף
    const pts = entry.pts.slice(-75);
    const svgX = ((ptTouch.clientX - rect.left) / rect.width) * W;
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

    // הסתרת הסמן הישן כדי שלא יופיעו שני קווים
    const oldCh = document.getElementById(svgId + "-ch");
    if (oldCh) oldCh.style.display = "none";

    let topBar = svg.parentNode?.querySelector(".finger-date-banner");
    if (topBar) {
      const priceHtml = isIL
        ? `<b style="color:#fff;font-size:.98rem">₪${dispPx.toFixed(2)}</b> <small style="color:#38bdf8">($${(dispPx / fx).toFixed(2)})</small>`
        : `<b style="color:#fff;font-size:.98rem">$${dispPx.toFixed(2)}</b> <small style="color:#34d399">(₪${(dispPx * fx).toFixed(2)})</small>`;
      topBar.innerHTML = `<span style="color:#fde047;font-weight:900;font-size:.9rem">📅 ${dtStr || ("נקודה " + (idx + 1))}</span><span style="direction:ltr;unicode-bidi:isolate">${priceHtml} <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b></span>`;
    }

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
  }

  window.addEventListener("touchstart", onChartInteract, { capture: true, passive: false });
  window.addEventListener("touchmove", onChartInteract, { capture: true, passive: false });
  window.addEventListener("pointerdown", onChartInteract, { capture: true, passive: false });
  window.addEventListener("pointermove", onChartInteract, { capture: true, passive: false });
  window.addEventListener("mousemove", onChartInteract, { capture: true });

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(id => {
      const svg = document.getElementById(id);
      if (!svg || !svg.parentNode) return;
      svg.style.touchAction = "none";
      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,#101930,#182442);border:1.5px solid rgba(250,204,21,0.55);border-radius:12px;padding:8px 12px;margin-bottom:8px;font-family:monospace;font-size:.86rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 גע והזז אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
        svg.parentNode.insertBefore(b, svg);
      }
    });
  }, 400);
})();
