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

  let cur = "XLK", curSym = "AAPL", curCo = "Apple", curCap = "$3.45T", curRng = "5d", curItv = "15m";
  const NS = ["ht","tp","://www.w3.org/2000/svg"].join("");
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };
  const sEl = (t, attrs) => { const n = document.createElementNS(NS, t); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };

  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • לחץ על מניה וטווח זמן"), badge);

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:7px;margin-bottom:12px");
  const cBox = el("div", "background:#040811;border:1px solid rgba(250,204,21,.4);border-radius:12px;padding:10px;margin-bottom:12px");
  const cTop = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px");
  const cTitle = el("b", "color:#facc15;font-size:.95rem;font-family:monospace", "AAPL");
  const cStats = el("div", "display:flex;gap:8px;font-family:monospace;font-size:.82rem");
  cTop.append(cTitle, cStats);
  const tfBar = el("div", "display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px");
  [{ lbl: "יום", r: "1d", i: "5m" }, { lbl: "שבוע", r: "5d", i: "15m" }, { lbl: "חודש", r: "1mo", i: "1h" }, { lbl: "3 חודשים", r: "3mo", i: "1d" }, { lbl: "שנה", r: "1y", i: "1d" }, { lbl: "5 שנים", r: "5y", i: "1wk" }].forEach(tf => {
    const b = el("button", "background:#0a121e;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:3px 9px;border-radius:6px;font-size:.74rem;font-weight:800;cursor:pointer", tf.lbl);
    if (tf.r === curRng) { b.style.borderColor = "#facc15"; b.style.color = "#facc15"; }
    b.onclick = () => { curRng = tf.r; curItv = tf.i; tfBar.querySelectorAll("button").forEach(x => { x.style.borderColor = "rgba(255,255,255,.15)"; x.style.color = "#cbd5e1"; }); b.style.borderColor = "#facc15"; b.style.color = "#facc15"; drawChart(curSym, curCo, curCap); };
    tfBar.appendChild(b);
  });

  const svg = sEl("svg", { viewBox: "0 0 740 205", style: "width:100%;height:205px;background:#03070f;border-radius:8px;border:1px solid #132234;display:block" });
  cBox.append(cTop, tfBar, svg);
  const wrap = el("div", "overflow-x:auto");
  const tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.84rem");
  const tbody = el("tbody"); tbl.appendChild(tbody); wrap.appendChild(tbl); panel.append(head, grid, cBox, wrap);

  async function drawChart(sym, co, cap) {
    curSym = sym; curCo = co; curCap = cap;
    tbody.querySelectorAll("tr").forEach(r => r.style.background = r.dataset.s === sym ? "rgba(250,204,21,.12)" : "");
    cTitle.textContent = sym + " • " + co + " (" + cap + ")"; cStats.textContent = "טוען..."; svg.textContent = "";
    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + sym + "&range=" + curRng + "&interval=" + curItv)).json();
      const px = Number(d.price || 0), pts = (d.pts || []).filter(p => p && typeof p.c === "number" && p.c > 0).slice(-65);
      const prev = Number(d.prev || (pts[0] && pts[0].c) || px), ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0;
      cStats.textContent = "";
      cStats.append(el("b", "color:#fff", "$" + px.toFixed(2)), el("span", "color:" + (up ? "#34d399" : "#fb7185") + ";font-weight:800", (up ? "+" : "") + ch.toFixed(2) + "%"), el("span", "color:#6ee7b7", "₪" + (px * rate).toFixed(2)));
      if (pts.length < 2) return;
      const highs = pts.map(p => Number(p.h || p.c)), lows = pts.map(p => Number(p.l || p.c));
      const rawMax = Math.max(...highs), rawMin = Math.min(...lows), pad = (rawMax - rawMin) * 0.08 || rawMax * 0.01;
      const top = rawMax + pad, bot = rawMin - pad, W = 670, H = 165, X0 = 12, Y0 = 14, toY = v => Y0 + H - ((v - bot) / (top - bot)) * H;
      [0, 0.5, 1].forEach(f => {
        const val = bot + (top - bot) * f, y = toY(val);
        svg.appendChild(sEl("line", { x1: X0, y1: y, x2: X0 + W, y2: y, stroke: "#111c2e", "stroke-dasharray": "3" }));
        const lbl = sEl("text", { x: X0 + W + 6, y: y + 3, fill: "#94a3b8", "font-size": "10", "font-family": "monospace" }); lbl.textContent = "$" + val.toFixed(2); svg.appendChild(lbl);
      });
      const step = W / pts.length, emaPts = []; let ema = pts[0].c;
      pts.forEach((p, i) => {
        const c = Number(p.c), o = Number(p.o || c), h = Math.max(o, c, Number(p.h || c)), l = Math.min(o, c, Number(p.l || c)), cCol = c >= o ? "#10b981" : "#f43f5e", cx = X0 + i * step + step / 2;
        svg.appendChild(sEl("line", { x1: cx, y1: toY(h), x2: cx, y2: toY(l), stroke: cCol, "stroke-width": "1.3" }));
        const yTop = toY(Math.max(o, c)), yBot = toY(Math.min(o, c)), bw = Math.max(3, step * 0.62);
        svg.appendChild(sEl("rect", { x: cx - bw / 2, y: yTop, width: bw, height: Math.max(2.2, yBot - yTop), fill: cCol, rx: "1" }));
        ema = c * 0.25 + ema * 0.75; emaPts.push(cx.toFixed(1) + "," + toY(ema).toFixed(1));
      });
      svg.appendChild(sEl("polyline", { points: emaPts.join(" "), fill: "none", stroke: "#facc15", "stroke-width": "1.8" }));
      [0, Math.floor(pts.length / 2), pts.length - 1].forEach(idx => {
        if (!pts[idx] || !pts[idx].t) return;
        const dt = new Date(pts[idx].t), txt = curRng === "1d" ? dt.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }) : dt.toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: curRng === "5y" ? "2-digit" : undefined });
        const tl = sEl("text", { x: X0 + idx * step + step / 2, y: 198, fill: "#64748b", "font-size": "10", "font-family": "monospace", "text-anchor": idx === 0 ? "start" : idx === pts.length - 1 ? "end" : "middle" }); tl.textContent = txt; svg.appendChild(tl);
      });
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
