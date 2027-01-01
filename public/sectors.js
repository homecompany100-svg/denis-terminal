(function(){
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
  head.append(el("h2", "", "🌐 מפת 11 הסקטורים • לחץ על סקטור לצפייה ב-10 הגדולות לפי שווי שוק"), badge);
  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin-bottom:14px");
  const tbl = el("table", "width:100%;border-collapse:collapse;text-align:right;font-size:.86rem");
  const tbody = el("tbody"); tbl.appendChild(tbody); panel.append(head, grid, tbl);

  function openSec(k) {
    cur = k; grid.textContent = ""; tbody.textContent = "";
    Object.entries(window.SEC_DATA).forEach(([key, [name, icon]]) => {
      const sel = key === cur, c = el("div", "padding:10px 6px;text-align:center;cursor:pointer");
      c.className = "card" + (sel ? " sel" : "");
      c.onclick = () => openSec(key);
      c.append(el("div", "font-size:1.2rem", icon), el("div", "font-size:.76rem;font-weight:800;color:" + (sel ? "#facc15" : "#fff"), name), el("div", "font-size:.66rem;color:#94a3b8", key));
      grid.appendChild(c);
    });
    const [name, , list] = window.SEC_DATA[cur];
    badge.textContent = cur + " • " + name;
    const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
    list.forEach(([sym, co, cap], i) => {
      const tr = el("tr", "border-bottom:1px solid #0f172a");
      const td1 = el("td", "padding:9px;color:#facc15;font-weight:900", String(i + 1));
      const td2 = el("td", "padding:9px");
      const bx = el("div", "display:flex;align-items:center;gap:8px");
      const im = document.createElement("img"); im.src = "/logos/" + sym + ".svg";
      im.style.cssText = "width:24px;height:24px;border-radius:6px;background:#0a121e;padding:2px;object-fit:contain";
      im.onerror = () => { im.style.display = "none"; };
      bx.append(im, el("b", "color:#fff;font-family:monospace", sym), el("span", "color:#94a3b8;font-size:.75rem", co));
      td2.appendChild(bx);
      const td3 = el("td", "padding:9px;font-family:monospace;font-weight:800", cap);
      const td4 = el("td", "padding:9px;font-family:monospace;color:#94a3b8", "טוען...");
      const td5 = el("td", "padding:9px;font-family:monospace", "—");
      const td6 = el("td", "padding:9px;font-family:monospace;color:#6ee7b7", "—");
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
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext"), cd = document.getElementById("view-arb");
    if (b.id === "tab-sec") {
      if (va) va.style.display = "none"; if (ve) ve.style.display = "none"; if (cd) cd.style.display = "none";
      panel.style.display = "block"; openSec(cur);
    } else {
      if (cd) cd.style.display = ""; panel.style.display = "none";
    }
  }));
})();
