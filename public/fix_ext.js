(function () {
  const MEM_KEY = "denis_24h_last_quotes";
  const loadMem = () => { try { return JSON.parse(localStorage.getItem(MEM_KEY) || "{}"); } catch { return {}; } };
  const saveMem = obj => localStorage.setItem(MEM_KEY, JSON.stringify(obj));

  window.ext = async function () {
    const tbody = document.getElementById("ebody");
    const mst = document.getElementById("mst");
    if (!tbody) return;

    let fxRate = 3.38;
    try {
      const fxEl = document.getElementById("fx-usd");
      const mFx = fxEl && fxEl.textContent.match(/(\d+\.\d+)/);
      if (mFx) fxRate = parseFloat(mFx[1]);
    } catch {}

    let list = [];
    try {
      const raw = await (await fetch("/api/extended?t=" + Date.now())).json();
      list = Array.isArray(raw) ? raw : (raw.items || raw.stocks || raw.data || []);
    } catch {}

    if (!list.length) {
      try {
        const b = await (await fetch("/api/board?t=" + Date.now())).json();
        const custom = JSON.parse(localStorage.getItem("denis_custom_stocks_v1") || "[]");
        const syms = [...new Set(["NVDA", ...(b.pairs || []).map(x => x.symbol), ...custom])];
        const results = await Promise.all(syms.map(async s => {
          try {
            const q = await (await fetch("/api/live?symbol=" + s + "&t=" + Date.now())).json();
            return q && q.price ? {
              symbol: s, price: q.price, prev: q.prev, low: q.low, high: q.high,
              vol: q.vol, post: q.post || q.postMarketPrice, postChg: q.postChg || q.postMarketChangePercent || 0,
              pre: q.pre || q.preMarketPrice, preChg: q.preChg || q.preMarketChangePercent || 0, state: q.state || "24H"
            } : null;
          } catch { return null; }
        }));
        list = results.filter(Boolean);
      } catch {}
    }

    if (!list.length) return;
    const mem = loadMem();

    if (mst) {
      mst.textContent = "🌐 מסחר 24H פעיל • עודכן " + new Date().toLocaleTimeString("he-IL");
    }

    tbody.innerHTML = list.map(m => {
      const p = Number(m.price) || 0;
      const c = m.prev ? ((p / m.prev - 1) * 100) : 0;
      if (!mem[m.symbol]) mem[m.symbol] = {};
      if (m.post) { mem[m.symbol].post = Number(m.post); mem[m.symbol].postChg = Number(m.postChg) || 0; }
      if (m.pre) { mem[m.symbol].pre = Number(m.pre); mem[m.symbol].preChg = Number(m.preChg) || 0; }

      const postPx = mem[m.symbol].post || p;
      const postChg = mem[m.symbol].post ? mem[m.symbol].postChg : c;
      const prePx = mem[m.symbol].pre || p;
      const preChg = mem[m.symbol].pre ? mem[m.symbol].preChg : c;

      const clr = c >= 0 ? "#30d158" : "#ff453a";
      const pClr = postChg >= 0 ? "#30d158" : "#ff453a";
      const prClr = preChg >= 0 ? "#30d158" : "#ff453a";

      return `<tr style="cursor:pointer" onclick="window.openStockChart('${m.symbol}')">
        <td><div style="display:inline-flex;align-items:center;gap:8px">${window.getTickerBadge ? window.getTickerBadge(m.symbol) : ""}<b style="color:#ffffff;font-size:.95rem;font-family:monospace">${m.symbol}</b></div></td>
        <td><b>$${p.toFixed(2)}</b></td>
        <td style="color:#fff;font-weight:800">₪${(p * fxRate).toFixed(2)}</td>
        <td style="color:${clr};direction:ltr;unicode-bidi:isolate;font-weight:800">${c >= 0 ? "+" : ""}${c.toFixed(2)}%</td>
        <td style="direction:ltr;unicode-bidi:isolate;color:${pClr};font-weight:800">$${postPx.toFixed(2)} (${postChg >= 0 ? "+" : ""}${postChg.toFixed(2)}%)</td>
        <td style="direction:ltr;unicode-bidi:isolate;color:${prClr};font-weight:800">$${prePx.toFixed(2)} (${preChg >= 0 ? "+" : ""}${preChg.toFixed(2)}%)</td>
        <td style="direction:ltr;unicode-bidi:isolate">$${(Number(m.low) || 0).toFixed(2)} - $${(Number(m.high) || 0).toFixed(2)}</td>
        <td>${m.vol ? (m.vol / 1e6).toFixed(2) + "M" : "—"}</td>
        <td style="color:#38bdf8">${m.vol ? Math.round(m.vol / 23400).toLocaleString() + "/שנ׳" : "—"}</td>
      </tr>`;
    }).join("");

    saveMem(mem);
  };

  setInterval(() => {
    const vExt = document.getElementById("view-ext");
    if (vExt && vExt.style.display === "block") window.ext();
  }, 5000);
})();
