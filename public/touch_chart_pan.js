(function () {
  window._chartSeriesCache = window._chartSeriesCache || {};

  // 1. יירוט נתוני התאריכים והמחירים מכל טעינת גרף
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
    return (range === "1d" || range === "5d") ? `${dd}/${mm}/${yyyy} • ${hh}:${mi}` : `${dd}/${mm}/${yyyy}`;
  }

  // 2. הגדלה ועיצוב יוקרתי של השעה והתאריך בראש המסך
  function styleBigClocks() {
    const bar = document.getElementById("world-clock-bar");
    if (bar && !bar.dataset.bigStyled) {
      bar.dataset.bigStyled = "1";
      bar.style.cssText = "display:flex !important;justify-content:center !important;align-items:center !important;gap:10px !important;flex-wrap:wrap !important;background:linear-gradient(180deg, rgba(22,31,52,0.96) 0%, rgba(10,15,28,0.98) 100%) !important;border:1.5px solid rgba(250,204,21,0.48) !important;border-radius:16px !important;padding:10px 14px !important;margin-bottom:12px !important;box-shadow:0 8px 24px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.15) !important;font-size:0.92rem !important";
    }
    const ilD = document.getElementById("wc-il-d");
    const ilT = document.getElementById("wc-il-t");
    const nyT = document.getElementById("wc-ny-t");
    if (ilD) ilD.style.cssText = "color:#f8fafc;font-weight:900;font-size:0.94rem";
    if (ilT) ilT.style.cssText = "font-family:monospace;color:#30d158;font-weight:900;font-size:1.02rem;direction:ltr;background:rgba(48,209,88,0.14);padding:2px 7px;border-radius:7px";
    if (nyT) nyT.style.cssText = "font-family:monospace;color:#38bdf8;font-weight:900;font-size:0.95rem;direction:ltr";
  }

  // 3. שליטת אצבע מובטחת (Capture Mode) על כל גרף באייפון ובמק
  function handleChartTouch(ev) {
    const svg = ev.target && ev.target.closest ? ev.target.closest("#lm-svg, #ic-svg, #csvg") : null;
    if (!svg) return;
    if (ev.cancelable) ev.preventDefault();
    ev.stopPropagation();

    const touch = ev.touches ? ev.touches[0] : ev;
    if (!touch) return;

    const svgId = svg.id;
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

    let topBar = svg.parentNode.querySelector(".finger-date-banner");
    if (topBar) {
      topBar.innerHTML = `
        <span style="color:#fde047;font-weight:900;font-size:.92rem">📅 ${dtStr || "נקודה " + (idx + 1)}</span>
        <span style="direction:ltr;unicode-bidi:isolate">
          <b style="color:#ffffff;font-size:.98rem">$${pt.c.toFixed(2)}</b>
          <small style="color:#34d399;font-size:.82rem">(₪${(pt.c * fx).toFixed(2)})</small>
          <b style="color:${up ? "#30d158" : "#ff453a"};font-size:.86rem">(${up ? "+" : ""}${pct.toFixed(2)}%)</b>
        </span>
      `;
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

  document.addEventListener("touchstart", handleChartTouch, { capture: true, passive: false });
  document.addEventListener("touchmove", handleChartTouch, { capture: true, passive: false });
  document.addEventListener("mousemove", handleChartTouch, { capture: true });

  setInterval(() => {
    styleBigClocks();
    ["lm-svg", "ic-svg", "csvg"].forEach(id => {
      const svg = document.getElementById(id);
      if (!svg) return;
      svg.style.touchAction = "none";
      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:linear-gradient(90deg,#101930,#182442);border:1.5px solid rgba(250,204,21,0.45);border-radius:12px;padding:8px 12px;margin-bottom:8px;font-family:monospace;font-size:.86rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 גע והזז אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
        svg.parentNode.insertBefore(b, svg);
      }
    });
  }, 400);
})();
