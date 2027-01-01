(function () {
  const header = document.querySelector("header");
  if (!header || document.getElementById("idx-bar")) return;

  const bar = document.createElement("div");
  bar.id = "idx-bar";
  bar.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0;width:100%";

  const INDICES = [
    { sym: "%5EGSPC", name: "S&P 500" },
    { sym: "%5ENDX", name: "NASDAQ 100" },
    { sym: "%5EDJI", name: "DOW JONES" }
  ];

  const cards = INDICES.map(idx => {
    const box = document.createElement("div");
    box.style.cssText = "background:linear-gradient(145deg,#0c1625,#060b14);border:1px solid rgba(250,204,21,.35);border-radius:10px;padding:7px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-width:0";
    const title = document.createElement("div");
    title.textContent = idx.name;
    title.style.cssText = "font-size:.7rem;font-weight:900;color:#facc15;letter-spacing:.3px;margin-bottom:2px;white-space:nowrap";
    const valRow = document.createElement("div");
    valRow.style.cssText = "display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;font-family:monospace;font-size:.78rem";
    const pxEl = document.createElement("b");
    pxEl.textContent = "...";
    pxEl.style.color = "#fff";
    const chEl = document.createElement("span");
    chEl.textContent = "—";
    chEl.style.fontWeight = "800";
    valRow.append(pxEl, chEl);
    box.append(title, valRow);
    bar.appendChild(box);
    return { sym: idx.sym, pxEl, chEl };
  });

  header.parentNode.insertBefore(bar, header.nextSibling);

  async function refreshIndices() {
    for (const item of cards) {
      try {
        const d = await (await fetch("/api/live?symbol=" + item.sym)).json();
        const px = Number(d.price || 0);
        if (!px) continue;
        const pts = d.pts || [];
        const prev = Number(d.prev || (pts[0] && pts[0].c) || px);
        const ch = d.changePct !== undefined ? Number(d.changePct) : (prev ? ((px - prev) / prev) * 100 : 0);
        const up = ch >= 0;
        item.pxEl.textContent = px.toLocaleString("en-US", { maximumFractionDigits: 1 });
        item.chEl.textContent = (up ? "+" : "") + ch.toFixed(2) + "%";
        item.chEl.style.color = up ? "#34d399" : "#fb7185";
      } catch {}
    }
  }

  refreshIndices();
  setInterval(refreshIndices, 20000);
})();
