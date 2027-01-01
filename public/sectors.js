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

  let cur = "XLK";
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };
  const head = el("div"); head.className = "p-head";
  const badge = el("span", "color:#facc15;font-weight:800", "XLK • טכנולוגיה");
  head.append(el("h2", "", "🌐 11 הסקטורים • 10 הגדולות לפי שווי שוק"), badge);
  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:7px;margin-bottom:12px");
  const wrap = el("div", "overflow-x:auto");
  const tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.84rem");
  const tbody = el("tbody"); tbl.appendChild(tbody); wrap.appendChild(tbl); panel.append(head, grid, wrap);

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
      const tr = el("tr", "border-bottom:1px solid #0f172a");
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
        const px = Number(d.price), ch = Number(d.changePct || 0), up = ch >= 0;
        td4.textContent = "$" + px.toFixed(2); td4.style.color = "#fff";
        td5.textContent = (up ? "+" : "") + ch.toFixed(2) + "%"; td5.style.color = up ? "#34d399" : "#fb7185";
        td6.textContent = "₪" + (px * rate).toFixed(2);
      }).catch(() => {});
    });
  }

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active");
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext");
    if (b.id === "tab-sec") { if (va) va.style.display = "none"; if (ve) ve.style.display = "none"; panel.style.display = "block"; openSec(cur); }
    else { panel.style.display = "none"; }
  }));
})();
