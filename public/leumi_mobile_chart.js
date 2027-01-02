(function () {
  const TFS = [{lbl:"יומי",r:"1d",i:"5m"},{lbl:"שבוע",r:"5d",i:"15m"},{lbl:"חודש",r:"1mo",i:"1h"},{lbl:"3 חוד׳",r:"3mo",i:"1d"},{lbl:"שנה",r:"1y",i:"1d"},{lbl:"5 שנים",r:"5y",i:"1wk"},{lbl:"הכל",r:"max",i:"1mo"}];
  let curSym = "NVDA", curR = "1d", curI = "5m", curStyle = "area";
  function createModal() {
    if (document.getElementById("leumi-chart-modal")) return;
    const modal = document.createElement("div");
    modal.id = "leumi-chart-modal";
    modal.style.cssText = "display:none;position:fixed;inset:0;z-index:99999;background:#060c1a;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;direction:rtl;padding:12px 14px 28px 14px;box-sizing:border-box";
    modal.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(96,165,250,0.25);padding-bottom:10px;margin-bottom:10px"><div style="display:flex;align-items:center;gap:10px"><span id="lm-logo"></span><div><div style="display:flex;align-items:center;gap:8px"><b id="lm-sym" style="color:#fff;font-size:1.35rem;font-family:monospace">NVDA</b><span id="lm-badge" style="padding:2px 8px;border-radius:7px;font-family:monospace;font-size:.82rem;font-weight:900;direction:ltr;unicode-bidi:isolate"></span></div></div></div><button id="lm-close" style="background:#1e293b;border:1px solid #475569;color:#fff;padding:8px 14px;border-radius:12px;font-weight:900;font-size:.9rem;cursor:pointer">✕ סגור</button></div><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;flex-wrap:wrap;gap:6px"><div><span id="lm-price" style="color:#fff;font-size:2.05rem;font-weight:900;font-family:monospace;direction:ltr">$0.00</span><span id="lm-ils" style="color:#34d399;font-size:1.05rem;font-weight:800;font-family:monospace;margin-right:10px">₪0.00</span></div><div style="display:flex;gap:6px"><button id="lm-mode-area" style="background:#1d4ed8;border:1px solid #60a5fa;color:#fff;padding:6px 12px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">📈 גרף קו</button><button id="lm-mode-candles" style="background:#111827;border:1px solid #374151;color:#9ca3af;padding:6px 12px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">🕯️ נרות</button></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:#0d162c;border:1px solid rgba(96,165,250,0.22);border-radius:12px;padding:8px;margin-bottom:10px;text-align:center;font-family:monospace"><div><small style="color:#94a3b8;display:block;font-size:.68rem">סגירה</small><b id="lm-prev" style="color:#fff;font-size:.86rem">-</b></div><div><small style="color:#94a3b8;display:block;font-size:.68rem">גבוה</small><b id="lm-high" style="color:#30d158;font-size:.86rem">-</b></div><div><small style="color:#94a3b8;display:block;font-size:.68rem">נמוך</small><b id="lm-low" style="color:#ff453a;font-size:.86rem">-</b></div><div><small style="color:#94a3b8;display:block;font-size:.68rem">נבחרת</small><b id="lm-scrub" style="color:#facc15;font-size:.86rem">גע בגרף</b></div></div><div style="position:relative;width:100%;background:#040812;border:1px solid #1e293b;border-radius:16px;padding:6px 2px;margin-bottom:12px"><svg id="lm-svg" viewBox="0 0 420 310" style="width:100%;height:330px;display:block;touch-action:none"></svg></div><div id="lm-tf-bar" style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-bottom:14px"></div><div id="lm-extra-slot"></div>`;
    document.body.appendChild(modal);
    document.getElementById("lm-close").onclick = () => { modal.style.display = "none"; };
    const tfBar = document.getElementById("lm-tf-bar");
    TFS.forEach(t => {
      const b = document.createElement("button"); b.textContent = t.lbl; b.dataset.r = t.r;
      b.style.cssText = "padding:9px 2px;border-radius:10px;font-size:.76rem;font-weight:900;cursor:pointer;border:1px solid " + (t.r === curR ? "#facc15" : "#1e293b") + ";background:" + (t.r === curR ? "#1e3a8a" : "#0f172a") + ";color:" + (t.r === curR ? "#fff" : "#94a3b8");
      b.onclick = () => { curR = t.r; curI = t.i; tfBar.querySelectorAll("button").forEach(x => { const act = x.dataset.r === curR; x.style.borderColor = act ? "#facc15" : "#1e293b"; x.style.background = act ? "#1e3a8a" : "#0f172a"; x.style.color = act ? "#fff" : "#94a3b8"; }); drawLeumiChart(); };
      tfBar.appendChild(b);
    });
    const bA = document.getElementById("lm-mode-area"), bC = document.getElementById("lm-mode-candles");
    bA.onclick = () => { curStyle = "area"; bA.style.background = "#1d4ed8"; bA.style.borderColor = "#60a5fa"; bA.style.color = "#fff"; bC.style.background = "#111827"; bC.style.borderColor = "#374151"; bC.style.color = "#9ca3af"; drawLeumiChart(); };
    bC.onclick = () => { curStyle = "candles"; bC.style.background = "#1d4ed8"; bC.style.borderColor = "#60a5fa"; bC.style.color = "#fff"; bA.style.background = "#111827"; bA.style.borderColor = "#374151"; bA.style.color = "#9ca3af"; drawLeumiChart(); };
  }
  async function drawLeumiChart() {
    const svg = document.getElementById("lm-svg"); if (!svg) return;
    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
    try {
      const d = await (await fetch(`/api/live?symbol=${encodeURIComponent(curSym)}&range=${curR}&interval=${curI}&t=${Date.now()}`)).json();
      if (!d || !d.pts || d.pts.length < 2) return;
      const pts = d.pts.slice(-75).map(p => ({ o: p.o || p.c, h: p.h || p.c, l: p.l || p.c, c: p.c }));
      const p = Number(d.price) || pts.at(-1).c, basePx = curR === "1d" ? (d.prev || pts[0].o) : pts[0].o;
      const chg = basePx ? ((p / basePx - 1) * 100) : 0, up = chg >= 0, clr = up ? "#30d158" : "#ff453a";
      document.getElementById("lm-logo").innerHTML = typeof window.getTickerBadge === "function" ? window.getTickerBadge(curSym) : "";
      document.getElementById("lm-sym").textContent = curSym;
      document.getElementById("lm-price").textContent = "$" + p.toFixed(2);
      document.getElementById("lm-ils").textContent = "₪" + (p * fx).toFixed(2);
      const bdg = document.getElementById("lm-badge"); bdg.textContent = (up ? "▲ +" : "▼ ") + chg.toFixed(2) + "%"; bdg.style.color = clr; bdg.style.background = up ? "rgba(48,209,88,0.18)" : "rgba(255,69,58,0.18)";
      document.getElementById("lm-prev").textContent = "$" + (d.prev || basePx || 0).toFixed(2);
      document.getElementById("lm-high").textContent = "$" + (d.high || Math.max(...pts.map(x => x.h))).toFixed(2);
      document.getElementById("lm-low").textContent = "$" + (d.low || Math.min(...pts.map(x => x.l))).toFixed(2);
      const all = pts.flatMap(x => [x.h, x.l]), mn = Math.min(...all), mx = Math.max(...all) || mn + 1, toY = v => 280 - ((v - mn) / (mx - mn)) * 245, lp = 54, rp = 412, step = (rp - lp) / pts.length;
      const grid = [0, 0.25, 0.5, 0.75, 1].map(r => { const val = mx - r * (mx - mn), y = 35 + r * 245; return `<line x1="${lp}" y1="${y}" x2="${rp}" y2="${y}" stroke="#13203b" stroke-dasharray="3,3"/><text x="${lp - 5}" y="${y + 4}" fill="#94a3b8" font-size="11" font-family="monospace" text-anchor="end">$${val.toFixed(2)}</text>`; }).join("");
      let body = curStyle === "area"
        ? `<defs><linearGradient id="lmGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${clr}" stop-opacity="0.38"/><stop offset="100%" stop-color="${clr}" stop-opacity="0"/></linearGradient></defs><polygon points="${(lp + step / 2).toFixed(1)},280 ${pts.map((pt, i) => `${(lp + i * step + step / 2).toFixed(1)},${toY(pt.c).toFixed(1)}`).join(" ")} ${(lp + (pts.length - 1) * step + step / 2).toFixed(1)},280" fill="url(#lmGrad)"/><polyline points="${pts.map((pt, i) => `${(lp + i * step + step / 2).toFixed(1)},${toY(pt.c).toFixed(1)}`).join(" ")}" fill="none" stroke="${clr}" stroke-width="3" stroke-linecap="round"/>`
        : pts.map((pt, i) => { const x = lp + i * step + step / 2, col = pt.c >= pt.o ? "#30d158" : "#ff453a", yT = toY(Math.max(pt.o, pt.c)), yB = Math.max(yT + 3, toY(Math.min(pt.o, pt.c))); return `<line x1="${x}" y1="${toY(pt.h)}" x2="${x}" y2="${toY(pt.l)}" stroke="${col}" stroke-width="1.5"/><rect x="${x - step * 0.36}" y="${yT}" width="${Math.max(2.5, step * 0.72)}" height="${yB - yT}" rx="1" fill="${col}"/>`; }).join("");
      const ly = toY(pts.at(-1).c);
      const ll = `<line x1="${lp}" y1="${ly}" x2="${rp}" y2="${ly}" stroke="${clr}" stroke-dasharray="4"/><rect x="2" y="${ly - 10}" width="49" height="20" rx="5" fill="${clr}"/><text x="26.5" y="${ly + 4}" fill="#040812" font-size="11" font-weight="900" font-family="monospace" text-anchor="middle">$${pts.at(-1).c.toFixed(1)}</text>`;
      const ch = `<g id="lm-ch" style="display:none"><line id="lm-cx" y1="25" y2="285" stroke="#facc15" stroke-width="1.5" stroke-dasharray="3"/><circle id="lm-dot" r="5" fill="#facc15" stroke="#040812" stroke-width="2"/></g>`;
      if (curStyle === "area" && typeof window.renderLeumiStyleSvg === "function") { window.renderLeumiStyleSvg(svg, pts, basePx, up, true); } else { if(curStyle==="area"&&window.renderLeumiStyleSvg){window.renderLeumiStyleSvg(svg,pts,basePx,up,true);}else{svg.innerHTML=grid+body+ll+ch;} }
      svg.ontouchmove = svg.onmousemove = function (ev) { const rc = svg.getBoundingClientRect(), cx0 = ev.touches ? ev.touches[0].clientX : ev.clientX, rx = ((cx0 - rc.left) / rc.width) * 420, idx = Math.max(0, Math.min(pts.length - 1, Math.round((rx - lp - step / 2) / step))), pt = pts[idx]; if (!pt) return; const x = lp + idx * step + step / 2, y = toY(pt.c), g = document.getElementById("lm-ch"); if (g) { g.style.display = "block"; document.getElementById("lm-cx").setAttribute("x1", x); document.getElementById("lm-cx").setAttribute("x2", x); document.getElementById("lm-dot").setAttribute("cx", x); document.getElementById("lm-dot").setAttribute("cy", y); } document.getElementById("lm-scrub").textContent = "$" + pt.c.toFixed(2); };
    } catch {}
  }
  window.openLeumiChart = async function (sym) {
    createModal(); curSym = (sym || "NVDA").toUpperCase(); document.getElementById("leumi-chart-modal").style.display = "flex"; await drawLeumiChart();
    setTimeout(() => { const slot = document.getElementById("lm-extra-slot"), divH = document.getElementById("div-10y-history-box"), arbH = document.getElementById("universal-arb-box"); if (slot) { slot.innerHTML = ""; if (arbH && arbH.innerHTML) slot.innerHTML += `<div style="margin-bottom:14px">${arbH.innerHTML}</div>`; if (divH && divH.style.display !== "none" && divH.innerHTML) slot.innerHTML += `<div>${divH.innerHTML}</div>`; } }, 650);
  };
  const prevOpen = window.openStockChart;
  if (typeof prevOpen === "function") { window.openStockChart = async function (sym) { await prevOpen.apply(this, arguments); if (window.innerWidth <= 1024 || "ontouchstart" in window || navigator.maxTouchPoints > 0) window.openLeumiChart(sym); }; }
})();
