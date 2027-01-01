(function () {
  const TFS = [
    { lbl: "1D", r: "1d", i: "5m" },
    { lbl: "1W", r: "5d", i: "15m" },
    { lbl: "1M", r: "1mo", i: "1h" },
    { lbl: "3M", r: "3mo", i: "1d" },
    { lbl: "1Y", r: "1y", i: "1d" },
    { lbl: "5Y", r: "5y", i: "1wk" }
  ];

  let curRange = "1d", curInterval = "5m", chartMode = "candles", showSMA = true;

  function injectToolbar() {
    const mainSvg = document.getElementById("csvg");
    if (!mainSvg || document.getElementById("pro-chart-bar")) return;

    const bar = document.createElement("div");
    bar.id = "pro-chart-bar";
    bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;background:#0d131f;padding:6px 10px;border-radius:12px;border:1px solid #1e293b";

    const tfGroup = document.createElement("div");
    tfGroup.style.cssText = "display:flex;gap:4px;flex-wrap:wrap";
    TFS.forEach(t => {
      const b = document.createElement("button");
      b.textContent = t.lbl;
      b.dataset.tf = t.r;
      b.style.cssText = "background:" + (t.r === curRange ? "#2c2c2e" : "transparent") + ";color:" + (t.r === curRange ? "#ffffff" : "#8e8e93") + ";border:1px solid " + (t.r === curRange ? "#30d158" : "transparent") + ";padding:4px 9px;border-radius:8px;font-family:monospace;font-weight:800;font-size:.76rem;cursor:pointer";
      b.onclick = () => {
        curRange = t.r; curInterval = t.i;
        tfGroup.querySelectorAll("button").forEach(x => {
          const act = x.dataset.tf === curRange;
          x.style.background = act ? "#2c2c2e" : "transparent";
          x.style.color = act ? "#ffffff" : "#8e8e93";
          x.style.borderColor = act ? "#30d158" : "transparent";
        });
        renderProChart(window._curSym || "NVDA", "csvg");
      };
      tfGroup.appendChild(b);
    });

    const tools = document.createElement("div");
    tools.style.cssText = "display:flex;gap:5px";

    const modeBtn = document.createElement("button");
    modeBtn.textContent = "🕯️ נרות";
    modeBtn.style.cssText = "background:#1c1d22;border:1px solid #3f3f46;color:#facc15;padding:4px 10px;border-radius:8px;font-size:.74rem;font-weight:800;cursor:pointer";
    modeBtn.onclick = () => {
      chartMode = chartMode === "candles" ? "area" : "candles";
      modeBtn.textContent = chartMode === "candles" ? "🕯️ נרות" : "📈 קו זוהר";
      renderProChart(window._curSym || "NVDA", "csvg");
    };

    const smaBtn = document.createElement("button");
    smaBtn.textContent = "〰️ SMA 20";
    smaBtn.style.cssText = "background:rgba(56,189,248,.16);border:1px solid #38bdf8;color:#38bdf8;padding:4px 10px;border-radius:8px;font-size:.74rem;font-weight:800;cursor:pointer";
    smaBtn.onclick = () => {
      showSMA = !showSMA;
      smaBtn.style.opacity = showSMA ? "1" : "0.45";
      renderProChart(window._curSym || "NVDA", "csvg");
    };

    tools.append(modeBtn, smaBtn);
    bar.append(tfGroup, tools);
    mainSvg.parentNode.insertBefore(bar, mainSvg);
  }

  window.renderProChart = async function (sym, svgId) {
    const svg = document.getElementById(svgId || "csvg");
    if (!svg) return;
    try {
      const url = `/api/live?symbol=${sym}&range=${curRange}&interval=${curInterval}&t=${Date.now()}`;
      const d = await (await fetch(url)).json();
      if (!d || !d.pts || d.pts.length < 2) return;

      const pts = d.pts.slice(-85);
      const p = Number(d.price) || pts.at(-1).c;
      const c = d.prev ? ((p / d.prev - 1) * 100) : 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";

      const all = pts.flatMap(x => [x.h || x.c, x.l || x.c]);
      const mn = Math.min(...all), mx = Math.max(...all) || mn + 1;
      const toY = v => 186 - ((v - mn) / (mx - mn)) * 160;
      const w = 635 / pts.length;

      // רשת רקע ומחירים בציר Y
      const grid = [0, 0.25, 0.5, 0.75, 1].map(r => {
        const val = mx - r * (mx - mn), y = 26 + r * 160;
        return `<line x1="65" y1="${y}" x2="705" y2="${y}" stroke="#131c2e" stroke-dasharray="2,3"/><text x="60" y="${y + 3.5}" fill="#64748b" font-size="10" font-family="monospace" text-anchor="end">$${val.toFixed(2)}</text>`;
      }).join("");

      // גרף נרות או קו זוהר (Area)
      let bodySvg = "";
      if (chartMode === "area") {
        const coords = pts.map((pt, i) => `${(68 + i * w + w / 2).toFixed(1)},${toY(pt.c).toFixed(1)}`);
        const firstX = (68 + w / 2).toFixed(1), lastX = (68 + (pts.length - 1) * w + w / 2).toFixed(1);
        bodySvg = `
          <defs><linearGradient id="proAreaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${clr}" stop-opacity="0.34"/><stop offset="100%" stop-color="${clr}" stop-opacity="0"/></linearGradient></defs>
          <polygon points="${firstX},186 ${coords.join(" ")} ${lastX},186" fill="url(#proAreaGrad)"/>
          <polyline points="${coords.join(" ")}" fill="none" stroke="${clr}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        `;
      } else {
        bodySvg = pts.map((pt, i) => {
          const x = 68 + i * w + w / 2, o = pt.o || pt.c, cl = pt.c;
          const col = cl >= o ? "#30d158" : "#ff453a";
          const yT = toY(Math.max(o, cl)), yB = Math.max(yT + 2.5, toY(Math.min(o, cl)));
          return `<line x1="${x}" y1="${toY(pt.h || cl)}" x2="${x}" y2="${toY(pt.l || cl)}" stroke="${col}" stroke-width="1.2"/><rect x="${x - w * 0.35}" y="${yT}" width="${Math.max(2, w * 0.7)}" height="${yB - yT}" rx="1" fill="${col}"/>`;
        }).join("");
      }

      // ממוצע נע SMA 20
      let smaSvg = "";
      if (showSMA && pts.length >= 10) {
        const smaPts = [];
        for (let i = 0; i < pts.length; i++) {
          const slice = pts.slice(Math.max(0, i - 19), i + 1);
          const avg = slice.reduce((a, b) => a + b.c, 0) / slice.length;
          smaPts.push(`${(68 + i * w + w / 2).toFixed(1)},${toY(avg).toFixed(1)}`);
        }
        smaSvg = `<polyline points="${smaPts.join(" ")}" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity="0.85"/>`;
      }

      // קו מחיר נוכחי
      const ly = toY(pts.at(-1).c);
      const lastLine = `<line x1="65" y1="${ly}" x2="705" y2="${ly}" stroke="${clr}" stroke-dasharray="4"/><rect x="4" y="${ly - 9}" width="58" height="18" rx="4" fill="${clr}"/><text x="33" y="${ly + 4}" fill="#040812" font-size="10.5" font-weight="900" font-family="monospace" text-anchor="middle">$${pts.at(-1).c.toFixed(2)}</text>`;

      // שכבת צלב מדידה אינטראקטיבי (Crosshair)
      const chGroup = `<g id="${svgId}-ch" style="display:none"><line id="${svgId}-chx" y1="20" y2="190" stroke="#94a3b8" stroke-dasharray="3"/><line id="${svgId}-chy" x1="65" x2="705" stroke="#94a3b8" stroke-dasharray="3"/><rect id="${svgId}-chbg" x="72" y="6" width="215" height="22" rx="6" fill="#1e293b" stroke="#38bdf8"/><text id="${svgId}-chtxt" x="179" y="21" fill="#ffffff" font-size="11" font-family="monospace" font-weight="800" text-anchor="middle"></text></g>`;

      svg.innerHTML = grid + bodySvg + smaSvg + lastLine + chGroup;

      svg.onmousemove = svg.ontouchmove = function (ev) {
        const rect = svg.getBoundingClientRect();
        const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const relX = ((clientX - rect.left) / rect.width) * 720;
        const idx = Math.max(0, Math.min(pts.length - 1, Math.round((relX - 68 - w / 2) / w)));
        const pt = pts[idx];
        if (!pt) return;
        const cx = 68 + idx * w + w / 2, cy = toY(pt.c);
        const g = document.getElementById(svgId + "-ch");
        if (!g) return;
        g.style.display = "block";
        document.getElementById(svgId + "-chx").setAttribute("x1", cx);
        document.getElementById(svgId + "-chx").setAttribute("x2", cx);
        document.getElementById(svgId + "-chy").setAttribute("y1", cy);
        document.getElementById(svgId + "-chy").setAttribute("y2", cy);
        document.getElementById(svgId + "-chtxt").textContent = `C: $${pt.c.toFixed(2)} | H: $${(pt.h || pt.c).toFixed(2)} | L: $${(pt.l || pt.c).toFixed(2)}`;
      };
      svg.onmouseleave = () => { const g = document.getElementById(svgId + "-ch"); if (g) g.style.display = "none"; };
    } catch {}
  };

  injectToolbar();
  const prevLive = window.live;
  if (typeof prevLive === "function") {
    window.live = function (sym) {
      const res = prevLive.apply(this, arguments);
      injectToolbar();
      if (curRange !== "1d" || chartMode !== "candles" || showSMA) {
        setTimeout(() => window.renderProChart(window._curSym || sym || "NVDA", "csvg"), 120);
      }
      return res;
    };
  }
})();

(function () {
  const origOpenInline = window.openStockChart;
  if (typeof origOpenInline !== "function") return;

  let inlineRange = "1d", inlineInterval = "5m";

  window.openStockChart = async function (sym) {
    await origOpenInline.apply(this, arguments);

    const inlineSvg = document.getElementById("ic-svg");
    if (!inlineSvg) return;

    let bar = document.getElementById("inline-pro-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "inline-pro-bar";
      bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;background:#0d131f;padding:6px 10px;border-radius:10px;border:1px solid #1e293b";

      const tfWrap = document.createElement("div");
      tfWrap.style.cssText = "display:flex;gap:4px;flex-wrap:wrap";
      [
        { lbl: "1D", r: "1d", i: "5m" },
        { lbl: "1W", r: "5d", i: "15m" },
        { lbl: "1M", r: "1mo", i: "1h" },
        { lbl: "3M", r: "3mo", i: "1d" },
        { lbl: "1Y", r: "1y", i: "1d" },
        { lbl: "5Y", r: "5y", i: "1wk" }
      ].forEach(t => {
        const b = document.createElement("button");
        b.textContent = t.lbl;
        b.dataset.itf = t.r;
        b.style.cssText = "background:" + (t.r === inlineRange ? "#2c2c2e" : "transparent") + ";color:" + (t.r === inlineRange ? "#fff" : "#8e8e93") + ";border:1px solid " + (t.r === inlineRange ? "#30d158" : "transparent") + ";padding:3px 8px;border-radius:7px;font-family:monospace;font-weight:800;font-size:.74rem;cursor:pointer";
        b.onclick = () => {
          inlineRange = t.r; inlineInterval = t.i;
          tfWrap.querySelectorAll("button").forEach(x => {
            const act = x.dataset.itf === inlineRange;
            x.style.background = act ? "#2c2c2e" : "transparent";
            x.style.color = act ? "#fff" : "#8e8e93";
            x.style.borderColor = act ? "#30d158" : "transparent";
          });
          refreshInlinePro(window._curSym || sym);
        };
        tfWrap.appendChild(b);
      });

      const tools = document.createElement("div");
      tools.style.cssText = "display:flex;gap:5px";
      const mBtn = document.createElement("button");
      mBtn.textContent = "🕯️/📈 החלף תצוגה";
      mBtn.style.cssText = "background:#1c1d22;border:1px solid #3f3f46;color:#facc15;padding:3px 9px;border-radius:7px;font-size:.72rem;font-weight:800;cursor:pointer";
      mBtn.onclick = () => {
        const mainModeBtn = document.querySelector("#pro-chart-bar button:nth-child(1)");
        if (mainModeBtn) mainModeBtn.click();
        refreshInlinePro(window._curSym || sym);
      };
      tools.appendChild(mBtn);
      bar.append(tfWrap, tools);
      inlineSvg.parentNode.insertBefore(bar, inlineSvg);
    }

    async function refreshInlinePro(s) {
      try {
        const u = `/api/live?symbol=${s}&range=${inlineRange}&interval=${inlineInterval}&t=${Date.now()}`;
        const d = await (await fetch(u)).json();
        if (!d || !d.pts || d.pts.length < 2) return;
        const pts = d.pts.slice(-85);
        const p = Number(d.price) || pts.at(-1).c;
        const c = d.prev ? ((p / d.prev - 1) * 100) : 0;
        const clr = c >= 0 ? "#30d158" : "#ff453a";
        const all = pts.flatMap(x => [x.h || x.c, x.l || x.c]);
        const mn = Math.min(...all), mx = Math.max(...all) || mn + 1;
        const toY = v => 186 - ((v - mn) / (mx - mn)) * 160, w = 635 / pts.length;
        const grid = [0, 0.5, 1].map(r => {
          const val = mx - r * (mx - mn), y = 26 + r * 160;
          return `<line x1="65" y1="${y}" x2="705" y2="${y}" stroke="#131c2e"/><text x="60" y="${y + 4}" fill="#64748b" font-size="10" font-family="monospace" text-anchor="end">$${val.toFixed(2)}</text>`;
        }).join("");
        const cs = pts.map((pt, i) => {
          const x = 68 + i * w + w / 2, o = pt.o || pt.c, cl = pt.c, col = cl >= o ? "#30d158" : "#ff453a";
          const yT = toY(Math.max(o, cl)), yB = Math.max(yT + 2.5, toY(Math.min(o, cl)));
          return `<line x1="${x}" y1="${toY(pt.h || cl)}" x2="${x}" y2="${toY(pt.l || cl)}" stroke="${col}"/><rect x="${x - w * 0.35}" y="${yT}" width="${Math.max(2, w * 0.7)}" height="${yB - yT}" rx="1" fill="${col}"/>`;
        }).join("");
        const smaPts = pts.map((pt, i) => {
          const sl = pts.slice(Math.max(0, i - 19), i + 1);
          const avg = sl.reduce((a, b) => a + b.c, 0) / sl.length;
          return `${(68 + i * w + w / 2).toFixed(1)},${toY(avg).toFixed(1)}`;
        }).join(" ");
        const smaSvg = `<polyline points="${smaPts}" fill="none" stroke="#38bdf8" stroke-width="1.6" opacity="0.85"/>`;
        const ly = toY(pts.at(-1).c);
        const ll = `<line x1="65" y1="${ly}" x2="705" y2="${ly}" stroke="${clr}" stroke-dasharray="4"/><rect x="4" y="${ly - 9}" width="58" height="18" rx="4" fill="${clr}"/><text x="33" y="${ly + 4}" fill="#040812" font-size="10.5" font-weight="900" font-family="monospace" text-anchor="middle">$${pts.at(-1).c.toFixed(2)}</text>`;
        inlineSvg.innerHTML = grid + cs + smaSvg + ll;
      } catch {}
    }

    refreshInlinePro(sym);
  };
})();
