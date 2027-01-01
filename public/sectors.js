(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || !window.SEC_DATA) return;
  let btn = document.getElementById("tab-sec");
  if (!btn) { btn = document.createElement("button"); btn.id = "tab-sec"; btn.className = "tab-btn"; btn.textContent = "🌐 11 הסקטורים (10 הגדולות)"; tabs.appendChild(btn); }
  let panel = document.getElementById("v-sec");
  if (!panel) { panel = document.createElement("div"); panel.id = "v-sec"; panel.className = "panel"; panel.style.display = "none"; tabs.parentNode.insertBefore(panel, document.getElementById("view-arb")); }
  panel.textContent = "";

  let cur = "XLK", curSym = "AAPL", curCo = "Apple", curCap = "$3.45T", curRng = "5d", curItv = "15m", tv = null, area = null;
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • לחץ על מניה וטווח זמן"), badge);

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:6px;margin-bottom:12px");
  const cBox = el("div", "background:#040811;border:1.5px solid rgba(250,204,21,.45);border-radius:12px;padding:10px;margin-bottom:12px;overflow:hidden");
  const cTop = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px");
  const cTitle = el("b", "color:#facc15;font-size:.95rem;font-family:monospace", "AAPL");
  const cStats = el("div", "display:flex;gap:8px;font-family:monospace;font-size:.82rem");
  cTop.append(cTitle, cStats);
  const tfBar = el("div", "display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px");
  [{ lbl: "יום", r: "1d", i: "5m" }, { lbl: "שבוע", r: "5d", i: "15m" }, { lbl: "חודש", r: "1mo", i: "1h" }, { lbl: "3 חודשים", r: "3mo", i: "1d" }, { lbl: "שנה", r: "1y", i: "1d" }, { lbl: "5 שנים", r: "5y", i: "1wk" }].forEach(tf => {
    const b = el("button", "background:#0a121e;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:4px 9px;border-radius:6px;font-size:.74rem;font-weight:800;cursor:pointer", tf.lbl);
    if (tf.r === curRng) { b.style.borderColor = "#facc15"; b.style.color = "#facc15"; }
    b.onclick = () => { curRng = tf.r; curItv = tf.i; tfBar.querySelectorAll("button").forEach(x => { x.style.borderColor = "rgba(255,255,255,.15)"; x.style.color = "#cbd5e1"; }); b.style.borderColor = "#facc15"; b.style.color = "#facc15"; drawChart(curSym, curCo, curCap); };
    tfBar.appendChild(b);
  });
  const hoverLbl = el("div", "font-family:monospace;font-size:.75rem;color:#94a3b8;margin-bottom:6px;min-height:18px", "גע או הזז עכבר על הגרף לבדיקת מחיר");
  const chartDiv = el("div", "width:100%;height:235px;border-radius:8px;overflow:hidden;border:1px solid #132234");
  cBox.append(cTop, tfBar, hoverLbl, chartDiv);
  const wrap = el("div", "overflow-x:auto"), tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.82rem"), tbody = el("tbody");
  tbl.appendChild(tbody); wrap.appendChild(tbl); panel.append(head, grid, cBox, wrap);

  function ensureTV() {
    if (!window.LightweightCharts) return false;
    const w = Math.max(chartDiv.clientWidth || 300, 280);
    if (!tv) {
      tv = window.LightweightCharts.createChart(chartDiv, { width: w, height: 235, layout: { background: { color: "#03070f" }, textColor: "#94a3b8" }, grid: { vertLines: { color: "rgba(255,255,255,.04)" }, horzLines: { color: "rgba(255,255,255,.04)" } }, crosshair: { mode: 1 }, rightPriceScale: { borderColor: "#1e293b", autoScale: true }, timeScale: { borderColor: "#1e293b", timeVisible: true, fixLeftEdge: true, fixRightEdge: true } });
      area = tv.addAreaSeries({ lineWidth: 3.5, priceLineVisible: true, lastValueVisible: true });
      tv.subscribeCrosshairMove(p => { if (!p || !p.time || !p.seriesData || !p.seriesData.get(area)) return; const val = p.seriesData.get(area).value, rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65; hoverLbl.textContent = "$" + val.toFixed(2) + " (₪" + (val * rate).toFixed(2) + ")"; hoverLbl.style.color = "#facc15"; });
      new ResizeObserver(() => { if (tv && chartDiv.clientWidth > 50) tv.resize(chartDiv.clientWidth, 235); }).observe(chartDiv);
    } else tv.resize(w, 235);
    return true;
  }

  async function drawChart(sym, co, cap) {
    curSym = sym; curCo = co; curCap = cap;
    tbody.querySelectorAll("tr").forEach(r => r.style.background = r.dataset.s === sym ? "rgba(250,204,21,.14)" : "");
    cTitle.textContent = sym + " • " + co + " (" + cap + ")"; cStats.textContent = "טוען...";
    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + sym + "&range=" + curRng + "&interval=" + curItv)).json();
      const px = Number(d.price || 0), rawPts = (d.pts || []).filter(p => p && typeof p.c === "number" && isFinite(p.c) && p.c > 0);
      const ch = d.changePct !== undefined ? Number(d.changePct) : ((px - Number(d.prev || px)) / Number(d.prev || px)) * 100, up = ch >= 0;
      cStats.textContent = ""; cStats.append(el("b", "color:#fff", "$" + px.toFixed(2)), el("span", "color:" + (up ? "#34d399" : "#fb7185") + ";font-weight:800", (up ? "+" : "") + ch.toFixed(2) + "%"), el("span", "color:#6ee7b7", "₪" + (px * rate).toFixed(2)));
      if (!ensureTV()) return;
      const map = new Map(); rawPts.forEach((p, idx) => { const t = Math.floor((p.t || (Date.now() - (rawPts.length - idx) * 300000)) / 1000); if (t > 0) map.set(t, Number(p.c)); });
      const clean = Array.from(map.entries()).sort((a, b) => a[0] - b[0]).map(([time, value]) => ({ time, value }));
      if (clean.length >= 2 && area) { area.applyOptions({ lineColor: up ? "#34d399" : "#fb7185", topColor: up ? "rgba(52,211,153,0.52)" : "rgba(251,113,133,0.52)", bottomColor: "rgba(3,7,15,0)", priceLineColor: "#facc15" }); area.setData(clean); tv.timeScale().fitContent(); }
    } catch {}
  }

  function openSec(k) {
    cur = k; grid.textContent = ""; tbody.textContent = "";
    Object.entries(window.SEC_DATA).forEach(([key, [name, icon]]) => { const sel = key === cur, c = el("div", "padding:8px 4px;text-align:center;cursor:pointer;border-radius:10px"); c.className = "card" + (sel ? " sel" : ""); c.onclick = () => openSec(key); c.append(el("div", "font-size:1.1rem", icon), el("div", "font-size:.72rem;font-weight:800;color:" + (sel ? "#facc15" : "#fff"), name), el("div", "font-size:.62rem;color:#94a3b8", key)); grid.appendChild(c); });
    const [name, , list] = window.SEC_DATA[cur]; badge.textContent = cur + " • " + name; const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
    list.forEach(([sym, co, cap], i) => {
      const tr = el("tr", "border-bottom:1px solid #0f172a;cursor:pointer"); tr.dataset.s = sym; tr.onclick = () => drawChart(sym, co, cap);
      const td1 = el("td", "padding:7px;color:#facc15;font-weight:900", String(i + 1)), td2 = el("td", "padding:7px"), bx = el("div", "display:flex;align-items:center;gap:7px");
      const im = document.createElement("img"); im.src = "/logos/" + sym + ".svg"; im.style.cssText = "width:22px;height:22px;border-radius:6px;background:#0a121e;padding:2px;object-fit:contain"; im.onerror = () => { im.style.display = "none"; };
      bx.append(im, el("b", "color:#fff;font-family:monospace", sym), el("span", "color:#94a3b8;font-size:.7rem", co)); td2.appendChild(bx);
      const td3 = el("td", "padding:7px;font-family:monospace;font-weight:800", cap), td4 = el("td", "padding:7px;font-family:monospace;color:#94a3b8", "..."), td5 = el("td", "padding:7px;font-family:monospace", "—"), td6 = el("td", "padding:7px;font-family:monospace;color:#6ee7b7", "—");
      tr.append(td1, td2, td3, td4, td5, td6); tbody.appendChild(tr);
      fetch("/api/live?symbol=" + sym).then(r => r.json()).then(d => { if (!d || !d.price) return; const px = Number(d.price), pts = d.pts || [], prev = Number(d.prev || (pts[0] && pts[0].c) || px), ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0; td4.textContent = "$" + px.toFixed(2); td4.style.color = "#fff"; td5.textContent = (up ? "+" : "") + ch.toFixed(2) + "%"; td5.style.color = up ? "#34d399" : "#fb7185"; td6.textContent = "₪" + (px * rate).toFixed(2); }).catch(() => {});
    });
    if (list[0]) setTimeout(() => drawChart(list[0][0], list[0][1], list[0][2]), 60);
  }

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      if (b.id === "t-arb") document.getElementById("view-arb").style.display = "flex";
      if (b.id === "t-ext") document.getElementById("view-ext").style.display = "block";
      if (b.id === "tab-sec") { document.getElementById("v-sec").style.display = "block"; if (typeof openSec === "function") openSec(cur); }
      if (b.id === "tab-ai") document.getElementById("v-ai").style.display = "block";
      if (b.id === "tab-gem") document.getElementById("v-gem").style.display = "block";
    }));
})();
