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

  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • לחץ על מניה וטווח זמן"), badge);

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:7px;margin-bottom:12px");

  const cBox = el("div", "background:#040811;border:1px solid rgba(250,204,21,.4);border-radius:12px;padding:10px;margin-bottom:12px");
  const cTop = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px");
  const cTitle = el("b", "color:#facc15;font-size:.95rem;font-family:monospace", "AAPL");
  const cStats = el("div", "display:flex;gap:8px;font-family:monospace;font-size:.82rem");
  cTop.append(cTitle, cStats);

  // סרגל טווחי זמן: יום, שבוע, חודש, 3 חודשים, שנה, 5 שנים
  const tfBar = el("div", "display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px");
  const TFS = [
    { lbl: "יום", r: "1d", i: "5m" },
    { lbl: "שבוע", r: "5d", i: "15m" },
    { lbl: "חודש", r: "1mo", i: "1h" },
    { lbl: "3 חודשים", r: "3mo", i: "1d" },
    { lbl: "שנה", r: "1y", i: "1d" },
    { lbl: "5 שנים", r: "5y", i: "1wk" }
  ];
  TFS.forEach(tf => {
    const b = el("button", "background:#0a121e;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:3px 9px;border-radius:6px;font-size:.74rem;font-weight:800;cursor:pointer", tf.lbl);
    if (tf.r === curRng) { b.style.borderColor = "#facc15"; b.style.color = "#facc15"; }
    b.onclick = () => {
      curRng = tf.r; curItv = tf.i;
      tfBar.querySelectorAll("button").forEach(x => { x.style.borderColor = "rgba(255,255,255,.15)"; x.style.color = "#cbd5e1"; });
      b.style.borderColor = "#facc15"; b.style.color = "#facc15";
      drawChart(curSym, curCo, curCap);
    };
    tfBar.appendChild(b);
  });

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 720 175");
  svg.style.cssText = "width:100%;height:175px;background:#03070f;border-radius:8px;border:1px solid #132234;display:block";
  cBox.append(cTop, tfBar, svg);

  const wrap = el("div", "overflow-x:auto");
  const tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.84rem");
  const tbody = el("tbody"); tbl.appendChild(tbody); wrap.appendChild(tbl);
  panel.append(head, grid, cBox, wrap);

  async function drawChart(sym, co, cap) {
    curSym = sym; curCo = co; curCap = cap;
    tbody.querySelectorAll("tr").forEach(r => r.style.background = r.dataset.s === sym ? "rgba(250,204,21,.12)" : "");
    cTitle.textContent = sym + " • " + co + " (" + cap + ")";
    cStats.textContent = "טוען..."; svg.textContent = "";
    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + sym + "&range=" + curRng + "&interval=" + curItv)).json();
      const px = Number(d.price || 0), pts = (d.pts || []).slice(-75);
      const prev = Number(d.prev || (pts[0] && pts[0].c) || px);
      const ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0;
      const col = up ? "#34d399" : "#fb7185";
      cStats.textContent = "";
      cStats.append(
        el("b", "color:#fff", "$" + px.toFixed(2)),
        el("span", "color:" + col + ";font-weight:800", (up ? "+" : "") + ch.toFixed(2) + "%"),
        el("span", "color:#6ee7b7", "₪" + (px * rate).toFixed(2))
      );
      if (pts.length < 3) return;
      const highs = pts.map(p => p.h || p.c), lows = pts.map(p => p.l || p.c);
      const mx = Math.max(...highs), mn = Math.min(...lows) || mx - 1;
      const toY = v => 160 - ((v - mn) / (mx - mn)) * 142;
      const step = 690 / pts.length;
      pts.forEach((p, i) => {
        const o = p.o || p.c, c = p.c, h = p.h || Math.max(o, c), l = p.l || Math.min(o, c);
        const cCol = c >= o ? "#10b981" : "#f43f5e";
        const x = 15 + i * step + step / 2;
        const wk = document.createElementNS(NS, "line");
        wk.setAttribute("x1", x); wk.setAttribute("y1", toY(h)); wk.setAttribute("x2", x); wk.setAttribute("y2", toY(l));
        wk.setAttribute("stroke", cCol); wk.setAttribute("stroke-width", "1.2");
        const bd = document.createElementNS(NS, "rect");
        const y1 = toY(Math.max(o, c)), y2 = toY(Math.min(o, c));
        bd.setAttribute("x", x - step * 0.32); bd.setAttribute("y", y1);
        bd.setAttribute("width", Math.max(2.5, step * 0.64)); bd.setAttribute("height", Math.max(2, y2 - y1));
        bd.setAttribute("fill", cCol); bd.setAttribute("rx", "1");
        svg.append(wk, bd);
      });
    } catch {}
  }

  function openSec(k) {
    cur = k; grid.textContent = ""; tbody.textContent = "";
    Object.entries(window.SEC_DATA).forEach(([key, [name, icon]]) => {
      const sel = key === cur, c = el("div", "padding:8px 4px;text-align:center;cursor:pointer;border-radius:10px");
      c.className = "card" + (sel ? " sel" : "");
      c.onclick = () => openSec(key);
      c.append(el("div", "font-size:1.15rem", icon), el("div", "font-size:.74rem;font-weight:800;color:" + (sel ? "#facc15" : "#fff"), name), el("div", "font-size:.64rem;color:#94a3b8", key));
      grid.appendChild(c);
    });
    const [name, , list] = window.SEC_DATA[cur];
    badge.textContent = cur + " • " + name;
    const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
    list.forEach(([sym, co, cap], i) => {
      const tr = el("tr", "border-bottom:1px solid #0f172a;cursor:pointer");
      tr.dataset.s = sym;
      tr.onclick = () => drawChart(sym, co, cap);
      const td1 = el("td", "padding:8px;color:#facc15;font-weight:900", String(i + 1));
      const td2 = el("td", "padding:8px");
      const bx = el("div", "display:flex;align-items:center;gap:8px");
      const im = document.createElement("img"); im.src = "/logos/" + sym + ".svg";
      im.style.cssText = "width:22px;height:22px;border-radius:6px;background:#0a121e;padding:2px;object-fit:contain";
      im.onerror = () => { im.style.display = "none"; };
      bx.append(im, el("b", "color:#fff;font-family:monospace", sym), el("span", "color:#94a3b8;font-size:.72rem", co));
      td2.appendChild(bx);
      const td3 = el("td", "padding:8px;font-family:monospace;font-weight:800", cap);
      const td4 = el("td", "padding:8px;font-family:monospace;color:#94a3b8", "...");
      const td5 = el("td", "padding:8px;font-family:monospace", "—");
      const td6 = el("td", "padding:8px;font-family:monospace;color:#6ee7b7", "—");
      tr.append(td1, td2, td3, td4, td5, td6); tbody.appendChild(tr);
      fetch("/api/live?symbol=" + sym).then(r => r.json()).then(d => {
        if (!d || !d.price) return;
        const px = Number(d.price), pts = d.pts || [], prev = Number(d.prev || (pts[0] && pts[0].c) || px);
        const ch = prev ? ((px - prev) / prev) * 100 : 0, up = ch >= 0;
        td4.textContent = "$" + px.toFixed(2); td4.style.color = "#fff";
        td5.textContent = (up ? "+" : "") + ch.toFixed(2) + "%"; td5.style.color = up ? "#34d399" : "#fb7185";
        td6.textContent = "₪" + (px * rate).toFixed(2);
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
