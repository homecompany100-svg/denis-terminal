(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || !window.SEC_DATA) return;
  const btn = document.createElement("button");
  btn.id = "tab-sec"; btn.className = "tab-btn";
  btn.textContent = "🌐 11 הסקטורים (10 הגדולות)";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-sec"; panel.className = "panel"; panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  let cur = "XLK", curSym = "AAPL", curCo = "Apple", curCap = "$3.45T", curRng = "5d", curItv = "15m", tv = null, area = null;
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • גרור וגע בגרף למחיר חי"), badge);

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:7px;margin-bottom:12px");
  const cBox = el("div", "background:linear-gradient(180deg,#081220,#040811);border:1.5px solid rgba(250,204,21,.45);border-radius:14px;padding:12px;margin-bottom:12px;box-shadow:0 10px 28px rgba(0,0,0,.65)");
  const cTop = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px");
  const cTitle = el("b", "color:#facc15;font-size:1rem;font-family:monospace", "AAPL");
  const cStats = el("div", "display:flex;gap:8px;font-family:monospace;font-size:.85rem");
  cTop.append(cTitle, cStats);

  const tfBar = el("div", "display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px");
  [{ lbl: "יום", r: "1d", i: "5m" }, { lbl: "שבוע", r: "5d", i: "15m" }, { lbl: "חודש", r: "1mo", i: "1h" }, { lbl: "3 חודשים", r: "3mo", i: "1d" }, { lbl: "שנה", r: "1y", i: "1d" }, { lbl: "5 שנים", r: "5y", i: "1wk" }].forEach(tf => {
    const b = el("button", "background:#0a121e;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:4px 10px;border-radius:7px;font-size:.75rem;font-weight:800;cursor:pointer", tf.lbl);
    if (tf.r === curRng) { b.style.borderColor = "#facc15"; b.style.color = "#facc15"; }
    b.onclick = () => { curRng = tf.r; curItv = tf.i; tfBar.querySelectorAll("button").forEach(x => { x.style.borderColor = "rgba(255,255,255,.15)"; x.style.color = "#cbd5e1"; }); b.style.borderColor = "#facc15"; b.style.color = "#facc15"; drawChart(curSym, curCo, curCap); };
    tfBar.appendChild(b);
  });

  const hoverLbl = el("div", "font-family:monospace;font-size:.78rem;color:#94a3b8;margin-bottom:6px;min-height:18px", "הזז אצבע או עכבר על הגרף לבדיקת מחיר מדויק");
  const chartDiv = el("div", "width:100%;height:250px;border-radius:10px;overflow:hidden;border:1px solid #132234");
  cBox.append(cTop, tfBar, hoverLbl, chartDiv);

  const wrap = el("div", "overflow-x:auto");
  const tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.84rem");
  const tbody = el("tbody"); tbl.appendChild(tbody); wrap.appendChild(tbl);
  panel.append(head, grid, cBox, wrap);

  function initChart() {
    if (tv || !window.LightweightCharts) return;
    tv = window.LightweightCharts.createChart(chartDiv, {
      layout: { background: { color: "#03070f" }, textColor: "#94a3b8" },
      grid: { vertLines: { color: "rgba(255,255,255,.04)" }, horzLines: { color: "rgba(255,255,255,.04)" } },
      crosshair: { mode: 1, vertLine: { color: "#facc15", width: 1, style: 2 }, horzLine: { color: "#facc15", width: 1, style: 2 } },
      rightPriceScale: { borderColor: "#1e293b" },
      timeScale: { borderColor: "#1e293b", timeVisible: true },
      handleScroll: true, handleScale: true
    });
    area = tv.addAreaSeries({ lineWidth: 2.5, priceLineVisible: true, lastValueVisible: true });
    tv.subscribeCrosshairMove(p => {
      if (!p || !p.seriesData || !p.seriesData.get(area)) return;
      const val = p.seriesData.get(area).value;
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const dt = new Date(p.time * 1000).toLocaleString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
      hoverLbl.textContent = "מחיר בנקודה: $" + val.toFixed(2) + " (₪" + (val * rate).toFixed(2) + ") • " + dt;
      hoverLbl.style.color = "#facc15";
    });
    new ResizeObserver(() => tv.applyOptions({ width: chartDiv.clientWidth })).observe(chartDiv);
  }

  async function drawChart(sym, co, cap) {
    curSym = sym; curCo = co; curCap = cap;
    tbody.querySelectorAll("tr").forEach(r => r.style.background = r.dataset.s === sym ? "rgba(250,204,21,.12)" : "");
    cTitle.textContent = sym + " • " + co + " (" + cap + ")"; cStats.textContent = "טוען...";
    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + sym + "&range=" + curRng + "&interval=" + curItv)).json();
      const px = Number(d.price || 0), pts = (d.pts || []).filter(p => p && typeof p.c === "number" && p.c > 0);
      const prev = Number(d.prev || (pts[0] && pts[0].c) || px), ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0;
      cStats.textContent = "";
      cStats.append(el("b", "color:#fff", "$" + px.toFixed(2)), el("span", "color:" + (up ? "#34d399" : "#fb7185") + ";font-weight:800", (up ? "+" : "") + ch.toFixed(2) + "%"), el("span", "color:#6ee7b7", "₪" + (px * rate).toFixed(2)));
      initChart();
      const seen = new Set(), lineData = [];
      pts.forEach((p, idx) => {
        const t = Math.floor((p.t || (Date.now() - (pts.length - idx) * 300000)) / 1000);
        if (seen.has(t)) return; seen.add(t);
        lineData.push({ time: t, value: Number(p.c) });
      });
      if (lineData.length && area) {
        area.applyOptions({
    lineColor: up ? "#34d399" : "#fb7185",
    topColor: up ? "rgba(52, 211, 153, 0.28)" : "rgba(251, 113, 133, 0.28)",
    bottomColor: "rgba(3, 7, 15, 0.0)",
    priceLineColor: "#facc15",
    crosshairMarkerRadius: 5,
    crosshairMarkerBackgroundColor: "#facc15"
  });
        area.setData(lineData);
        tv.timeScale().fitContent();
      }
    } catch {}
  }

  function openSec(k) {
    cur = k; grid.textContent = ""; tbody.textContent = "";
    Object.entries(window.SEC_DATA).forEach(([key, [name, icon]]) => {
      const sel = key === cur, c = el("div", "padding:8px 4px;text-align:center;cursor:pointer;border-radius:10px");
      c.className = "card" + (sel ? " sel" : ""); c.onclick = () => openSec(key);
      c.append(el("div", "font-size:1.15rem", icon), el("div", "font-size:.74rem;font-weight:800;color:" + (sel ? "#facc15" : "#fff"), name), el("div", "font-size:.64rem;color:#94a3b8", key)); grid.appendChild(c);
    });
    const [name, , list] = window.SEC_DATA[cur]; badge.textContent = cur + " • " + name;
    const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
    list.forEach(([sym, co, cap], i) => {
      const tr = el("tr", "border-bottom:1px solid #0f172a;cursor:pointer"); tr.dataset.s = sym; tr.onclick = () => drawChart(sym, co, cap);
      const td1 = el("td", "padding:8px;color:#facc15;font-weight:900", String(i + 1)), td2 = el("td", "padding:8px"), bx = el("div", "display:flex;align-items:center;gap:8px");
      const im = document.createElement("img"); im.src = "/logos/" + sym + ".svg"; im.style.cssText = "width:22px;height:22px;border-radius:6px;background:#0a121e;padding:2px;object-fit:contain"; im.onerror = () => { im.style.display = "none"; };
      bx.append(im, el("b", "color:#fff;font-family:monospace", sym), el("span", "color:#94a3b8;font-size:.72rem", co)); td2.appendChild(bx);
      const td3 = el("td", "padding:8px;font-family:monospace;font-weight:800", cap), td4 = el("td", "padding:8px;font-family:monospace;color:#94a3b8", "..."), td5 = el("td", "padding:8px;font-family:monospace", "—"), td6 = el("td", "padding:8px;font-family:monospace;color:#6ee7b7", "—");
      tr.append(td1, td2, td3, td4, td5, td6); tbody.appendChild(tr);
      fetch("/api/live?symbol=" + sym).then(r => r.json()).then(d => {
        if (!d || !d.price) return;
        const px = Number(d.price), pts = d.pts || [], prev = Number(d.prev || (pts[0] && pts[0].c) || px), ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0;
        td4.textContent = "$" + px.toFixed(2); td4.style.color = "#fff"; td5.textContent = (up ? "+" : "") + ch.toFixed(2) + "%"; td5.style.color = up ? "#34d399" : "#fb7185"; td6.textContent = "₪" + (px * rate).toFixed(2);
      }).catch(() => {});
    });
    if (list[0]) drawChart(list[0][0], list[0][1], list[0][2]);
  }

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active");
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext");
    if (b.id === "tab-sec") { if (va) va.style.display = "none"; if (ve) ve.style.display = "none"; panel.style.display = "block"; openSec(cur); }
    else { panel.style.display = "none"; }
  }));
})();
