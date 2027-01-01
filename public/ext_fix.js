(function () {
  async function loadExt() {
    const tbody = document.getElementById("ebody");
    const mst = document.getElementById("mst");
    if (!tbody) return;
    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/extended")).json();
      const list = d.items || d.data || d.stocks || (Array.isArray(d) ? d : []);
      if (mst) mst.textContent = d.open ? " • שוק פתוח" : " • מסחר מורחב (Pre/Post)";
      if (!list.length) return;
      tbody.textContent = "";
      list.forEach(st => {
        const sym = st.symbol || st.sym || "";
        const px = Number(st.price || st.regularMarketPrice || 0);
        const ch = Number(st.changePct || st.chg || 0);
        const post = Number(st.postPrice || st.postMarketPrice || px);
        const pre = Number(st.prePrice || st.preMarketPrice || px);
        const up = ch >= 0;
        const tr = document.createElement("tr");
        const cells = [
          sym,
          "$" + px.toFixed(2),
          "₪" + (px * rate).toFixed(2),
          (up ? "+" : "") + ch.toFixed(2) + "%",
          "$" + post.toFixed(2),
          "$" + pre.toFixed(2),
          (st.low && st.high) ? "$" + Number(st.low).toFixed(1) + "-$" + Number(st.high).toFixed(1) : "—",
          st.volume ? Number(st.volume).toLocaleString() : "—"
        ];
        cells.forEach((val, idx) => {
          const td = document.createElement("td");
          td.textContent = val;
          if (idx === 0) { td.style.fontWeight = "900"; td.style.color = "#facc15"; td.style.fontFamily = "monospace"; }
          if (idx === 3) { td.style.color = up ? "#34d399" : "#fb7185"; td.style.fontWeight = "800"; }
          if (idx === 4) { td.style.color = "#38bdf8"; }
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    } catch {}
  }
  const tExt = document.getElementById("t-ext");
  if (tExt) tExt.addEventListener("click", loadExt);
  setInterval(() => {
    const ve = document.getElementById("view-ext");
    if (ve && ve.style.display !== "none") loadExt();
  }, 15000);
})();
