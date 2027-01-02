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
          window._chartSeriesCache[sym] = {
            pts: data.pts,
            prev: Number(data.prev) || 0,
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

  // חילוץ קואורדינטות ה-X וה-Y המדויקות מתוך הקו המשורטט ב-SVG
  function extractDrawnPoints(svg) {
    const paths = Array.from(svg.querySelectorAll("path, polyline"));
    let best = [];
    for (const el of paths) {
      if (el.getAttribute("fill") && el.getAttribute("fill") !== "none") continue;
      const stroke = el.getAttribute("stroke") || "";
      if (!stroke || stroke.includes("rgba") || stroke === "#facc15" || stroke === "#fde047") continue;
      const raw = el.getAttribute("d") || el.getAttribute("points") || "";
      const nums = raw.match(/-?\d+(\.\d+)?/g);
      if (nums && nums.length >= 6) {
        const coords = [];
        for (let i = 0; i < nums.length - 1; i += 2) {
          coords.push({ x: parseFloat(nums[i]), y: parseFloat(nums[i + 1]) });
        }
        if (coords.length > best.length) best = coords;
      }
    }
    return best;
  }

  function drawOverlayCursor(svg, clientX) {
    const box = svg.parentNode;
    if (!box) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    let cvs = box.querySelector(".touch-cursor-canvas");
    if (!cvs) {
      cvs = document.createElement("canvas");
      cvs.className = "touch-cursor-canvas";
      cvs.style.cssText = "position:absolute;pointer-events:none;z-index:50";
      box.appendChild(cvs);
    }
    cvs.style.left = svg.offsetLeft + "px";
    cvs.style.top = svg.offsetTop + "px";
    cvs.style.width = rect.width + "px";
    cvs.style.height = rect.height + "px";
    cvs.width = Math.round(rect.width * 2);
    cvs.height = Math.round(rect.height * 2);

    const sym = getActiveSym(svg.id);
    const entry = window._chartSeriesCache[sym];
    if (!entry || !entry.pts || entry.pts.length < 2) return;

    const vb = (svg.getAttribute("viewBox") || "0 0 720 215").split(" ").map(Number);
    const W = vb[2] || 720, H = vb[3] || 215;
    const svgX = ((clientX - rect.left) / rect.width) * W;

    // הצמדה מדויקת לקו המצויר בפועל ב-SVG
    const drawn = extractDrawnPoints(svg);
    let snapX = svgX, snapY = H / 2, ratio = 0;

    if (drawn.length >= 2) {
      let bestIdx = 0, minDist = Infinity;
      for (let i = 0; i < drawn.length; i++) {
        const d = Math.abs(drawn[i].x - svgX);
        if (d < minDist) { minDist = d; bestIdx = i; }
      }
      snapX = drawn[bestIdx].x;
      snapY = drawn[bestIdx].y;
      ratio = bestIdx / (drawn.length - 1);
    } else {
      const padL = 12, padR = svg.id === "lm-svg" ? 58 : 66;
      const plotW = W - padL - padR;
      ratio = Math.max(0, Math.min(1, (svgX - padL) / plotW));
      snapX = padL + ratio * plotW;
    }

    const pts = entry.pts;
    const idx = Math.round(ratio * (pts.length - 1));
    const pt = pts[idx] || pts.at(-1);

    const cx = (snapX / W) * cvs.width;
    const cy = (snapY / H) * cvs.height;

    const ctx = cvs.getContext("2d");
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.save();
    ctx.strokeStyle = "rgba(255,59,48,0.8)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(cx, (18 / H) * cvs.height);
    ctx.lineTo(cx, ((H - 22) / H) * cvs.height);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#ff3b30"; ctx.shadowColor = "rgba(255,59,48,0.85)"; ctx.shadowBlur = 12;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffff"; ctx.shadowBlur = 0;
    ctx.stroke();

    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
    const isIL = /\.(TA|TASE)$/i.test(sym);
    const dispPx = isIL ? (pt.c > 500 ? pt.c / 100 : pt.c) : pt.c;
    const dtStr = fmtDate(pt.t, entry.range);
    const baseC = pts[0].c || pt.c;
    const pct = baseC ? ((pt.c / baseC - 1) * 100) : 0;
    const up = pct >= 0;

    const topBar = box.querySelector(".finger-date-banner");
    if (topBar) {
      const pHtml = isIL
        ? `<b style="color:#fff">₪${dispPx.toFixed(2)}</b> <small style="color:#38bdf8">($${(dispPx / fx).toFixed(2)})</small>`
        : `<b style="color:#fff">$${dispPx.toFixed(2)}</b> <small style="color:#34d399">(₪${(dispPx * fx).toFixed(2)})</small>`;
      topBar.innerHTML = `<span style="color:#fde047;font-weight:900">📅 ${dtStr || ("נקודה " + (idx + 1))}</span><span style="direction:ltr;unicode-bidi:isolate">${pHtml} <b style="color:${up ? "#30d158" : "#ff453a"}">(${up ? "+" : ""}${pct.toFixed(2)}%)</b></span>`;
    }
  }

  function handleGlobalMove(ev) {
    const t = ev.touches ? ev.touches[0] : ev;
    if (!t) return;
    for (const id of ["lm-svg", "ic-svg", "csvg"]) {
      const svg = document.getElementById(id);
      if (!svg) continue;
      const r = svg.getBoundingClientRect();
      if (r.width > 0 && t.clientX >= r.left - 10 && t.clientX <= r.right + 10 && t.clientY >= r.top - 10 && t.clientY <= r.bottom + 10) {
        if (ev.cancelable) ev.preventDefault();
        drawOverlayCursor(svg, t.clientX);
        break;
      }
    }
  }

  window.addEventListener("touchstart", handleGlobalMove, { capture: true, passive: false });
  window.addEventListener("touchmove", handleGlobalMove, { capture: true, passive: false });
  window.addEventListener("mousemove", handleGlobalMove, { capture: true });

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(id => {
      const svg = document.getElementById(id);
      if (!svg || !svg.parentNode) return;
      svg.parentNode.style.position = "relative";
      svg.style.touchAction = "none";
      if (!svg.parentNode.querySelector(".finger-date-banner")) {
        const b = document.createElement("div");
        b.className = "finger-date-banner";
        b.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#101930;border:1px solid rgba(250,204,21,0.5);border-radius:10px;padding:7px 10px;margin-bottom:6px;font-family:monospace;font-size:.84rem;color:#e2e8f0;direction:rtl";
        b.innerHTML = "<span>👆 החלק אצבע על הגרף לתאריך ומחיר</span><b style=\"color:#fde047\">--</b>";
        svg.parentNode.insertBefore(b, svg);
      }
    });
  }, 400);
})();
