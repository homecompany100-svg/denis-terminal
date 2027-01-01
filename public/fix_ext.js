(function () {
  let firstLoad = true;
  window.ext = async function () {
    const tbody = document.getElementById("ebody");
    const mst = document.getElementById("mst");
    if (!tbody) return;
    if (firstLoad && !tbody.children.length) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:16px;color:#38bdf8;font-weight:800">⏳ טוען נתוני שוק בזמן אמת...</td></tr>';
    }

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
              vol: q.vol, post: q.post, postChg: q.postChg, pre: q.pre, preChg: q.preChg, state: q.state
            } : null;
          } catch { return null; }
        }));
        list = results.filter(Boolean);
      } catch {}
    }

    if (!list.length) return;
    firstLoad = false;

    const sm = { REGULAR: "🟢 מסחר רגיל פעיל", POST: "🌙 מסחר מאוחר", PRE: "🌅 טרום-מסחר", CLOSED: "🔴 שוק סגור" };
    const nowStr = new Date().toLocaleTimeString("he-IL");
    if (mst) {
      const stTxt = (list[0] && list[0].state) ? (sm[list[0].state] || list[0].state) : "● שידור חי";
      mst.textContent = stTxt + " • עודכן " + nowStr;
    }

    tbody.innerHTML = list.map(m => {
      const p = Number(m.price) || 0;
      const c = m.prev ? ((p / m.prev - 1) * 100) : 0;
      const pc = Number(m.postChg) || 0;
      const prc = Number(m.preChg) || 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";
      return `<tr style="cursor:pointer" onclick="sw('arb');pick('${m.symbol}')">
        <td><b style="color:#facc15">${m.symbol}</b></td>
        <td><b>$${p.toFixed(2)}</b></td>
        <td style="color:#fff;font-weight:800">₪${(p * fxRate).toFixed(2)}</td>
        <td style="color:${clr};direction:ltr;unicode-bidi:isolate;font-weight:800">${c >= 0 ? "+" : ""}${c.toFixed(2)}%</td>
        <td style="direction:ltr;unicode-bidi:isolate">${m.post ? "$" + Number(m.post).toFixed(2) + " (" + (pc >= 0 ? "+" : "") + pc.toFixed(2) + "%)" : "—"}</td>
        <td style="direction:ltr;unicode-bidi:isolate">${m.pre ? "$" + Number(m.pre).toFixed(2) + " (" + (prc >= 0 ? "+" : "") + prc.toFixed(2) + "%)" : "—"}</td>
        <td style="direction:ltr;unicode-bidi:isolate">$${(Number(m.low) || 0).toFixed(2)} - $${(Number(m.high) || 0).toFixed(2)}</td>
        <td>${m.vol ? (m.vol / 1e6).toFixed(2) + "M" : "—"}</td>
        <td style="color:#38bdf8">${m.vol ? Math.round(m.vol / 23400).toLocaleString() + "/שנ׳" : "—"}</td>
      </tr>`;
    }).join("");
  };

  const origSw = window.sw;
  window.sw = function (t) {
    if (typeof origSw === "function") origSw(t);
    if (t === "ext") {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      const btn = document.getElementById("t-ext");
      if (btn) btn.classList.add("active");
      ["view-arb", "v-sec", "v-ai", "v-gem", "v-mag7"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      const vExt = document.getElementById("view-ext");
      if (vExt) vExt.style.display = "block";
      window.ext();
    }
  };

  // רענון אוטומטי חלק כל 5 שניות כשהטבלה פתוחה (עוקף Cache עם t=Date.now())
  setInterval(() => {
    const vExt = document.getElementById("view-ext");
    if (vExt && vExt.style.display === "block") window.ext();
  }, 5000);
})();
