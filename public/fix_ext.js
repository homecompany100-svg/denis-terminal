(function () {
  window.ext = async function () {
    const tbody = document.getElementById("ebody");
    const mst = document.getElementById("mst");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:16px;color:#38bdf8">⏳ טוען נתוני מסחר בזמן אמת...</td></tr>';

    try {
      let fxRate = 3.38;
      const fxEl = document.getElementById("fx-usd");
      const mFx = fxEl && fxEl.textContent.match(/(\d+\.\d+)/);
      if (mFx) fxRate = parseFloat(mFx[1]);

      let list = [];
      try {
        const raw = await (await fetch("/api/extended")).json();
        list = Array.isArray(raw) ? raw : (raw.items || raw.stocks || raw.data || []);
      } catch {}

      if (!list.length) {
        const b = await (await fetch("/api/board")).json();
        const custom = JSON.parse(localStorage.getItem("denis_custom_stocks_v1") || "[]");
        const syms = [...new Set(["NVDA", ...(b.pairs || []).map(x => x.symbol), ...custom])];
        for (const s of syms) {
          try {
            const q = await (await fetch("/api/live?symbol=" + s)).json();
            if (q && q.price) {
              list.push({
                symbol: s, price: q.price, prev: q.prev, low: q.low, high: q.high,
                vol: q.vol, post: q.post, postChg: q.postChg, pre: q.pre, preChg: q.preChg, state: q.state
              });
            }
          } catch {}
        }
      }

      const sm = { REGULAR: "🟢 מסחר רגיל פעיל", POST: "🌙 מסחר מאוחר", PRE: "🌅 טרום-מסחר", CLOSED: "🔴 שוק סגור" };
      if (mst && list[0] && list[0].state) mst.textContent = sm[list[0].state] || list[0].state;

      tbody.innerHTML = list.map(m => {
        const p = m.price || 0;
        const c = m.prev ? ((p / m.prev - 1) * 100) : 0;
        const pc = m.postChg || 0;
        const prc = m.preChg || 0;
        const clr = c >= 0 ? "#30d158" : "#ff453a";
        return `<tr style="cursor:pointer" onclick="sw('arb');pick('${m.symbol}')">
          <td><b style="color:#facc15">${m.symbol}</b></td>
          <td><b>$${p.toFixed(2)}</b></td>
          <td style="color:#fff;font-weight:800">₪${(p * fxRate).toFixed(2)}</td>
          <td style="color:${clr};direction:ltr;unicode-bidi:isolate;font-weight:800">${c >= 0 ? "+" : ""}${c.toFixed(2)}%</td>
          <td style="direction:ltr;unicode-bidi:isolate">${m.post ? "$" + m.post.toFixed(2) + " (" + (pc >= 0 ? "+" : "") + pc.toFixed(2) + "%)" : "—"}</td>
          <td style="direction:ltr;unicode-bidi:isolate">${m.pre ? "$" + m.pre.toFixed(2) + " (" + (prc >= 0 ? "+" : "") + prc.toFixed(2) + "%)" : "—"}</td>
          <td style="direction:ltr;unicode-bidi:isolate">$${(m.low || 0).toFixed(2)} - $${(m.high || 0).toFixed(2)}</td>
          <td>${m.vol ? (m.vol / 1e6).toFixed(2) + "M" : "—"}</td>
          <td style="color:#38bdf8">${m.vol ? Math.round(m.vol / 23400).toLocaleString() + "/שנ׳" : "—"}</td>
        </tr>`;
      }).join("");
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#ff453a">שגיאה בטעינת הנתונים</td></tr>';
    }
  };

  const tabExt = document.getElementById("t-ext");
  if (tabExt) {
    tabExt.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      tabExt.classList.add("active");
      ["view-arb", "v-sec", "v-ai", "v-gem", "v-mag7"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      const vExt = document.getElementById("view-ext");
      if (vExt) vExt.style.display = "block";
      window.ext();
    });
  }
})();
