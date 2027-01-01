
window.openStockChart = function(sym) {
  if (typeof window.sw === "function") window.sw("arb");
  ["view-ext", "v-sec", "v-ai", "v-gem", "v-mag7", "v-watch"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
  const arb = document.getElementById("view-arb");
  if (arb) arb.style.display = "flex";
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  const tArb = document.getElementById("t-arb");
  if (tArb) tArb.classList.add("active");

  if (typeof window.live === "function") window.live(sym);
  if (typeof window.pick === "function" && ["NVDA","AMD","AVGO","TSM","ASML","MSFT","META","GOOGL","QQQ","SOXX","SMH"].includes(sym)) {
    window.pick(sym);
  }
  const c = document.getElementById("csvg");
  if (c) setTimeout(() => c.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
};


window.getTickerBadge = function(sym) {
  const known = ["NVDA","AMD","AVGO","TSM","ASML","MSFT","META","GOOGL","QQQ","SOXX","SMH","AAPL","AMZN","TSLA"];
  if (known.includes(sym)) {
    return "<img src=\"/logos/" + sym + ".svg?v=2\" style=\"width:28px;height:28px;border-radius:8px;background:#090d16;padding:3px;object-fit:contain;border:1px solid rgba(255,255,255,.15);flex-shrink:0\">";
  }
  const cols = ["#38bdf8","#30d158","#f59e0b","#a855f7","#fb7185","#14b8a6"];
  const c = cols[sym.charCodeAt(0) % cols.length];
  return "<span style=\"width:28px;height:28px;border-radius:8px;background:linear-gradient(145deg,#1e293b,#090d16);border:1px solid " + c + ";color:" + c + ";display:inline-flex;align-items:center;justify-content:center;font-family:monospace;font-weight:900;font-size:10px;flex-shrink:0\">" + sym.slice(0,4) + "</span>";
};

(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;

  const KEY = "denis_custom_stocks_v1";
  const MEM_KEY = "denis_24h_last_quotes";
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const setSaved = list => localStorage.setItem(KEY, JSON.stringify([...new Set(list)]));
  const loadMem = () => { try { return JSON.parse(localStorage.getItem(MEM_KEY) || "{}"); } catch { return {}; } };
  const saveMem = obj => localStorage.setItem(MEM_KEY, JSON.stringify(obj));

  let btn = document.getElementById("tab-watch");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "tab-watch";
    btn.className = "tab-btn";
    btn.textContent = "⭐ רשימת המעקב שלי";
    tabs.appendChild(btn);
  }

  let panel = document.getElementById("v-watch");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "v-watch";
    panel.className = "panel";
    panel.style.display = "none";
    tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));
  }

  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
      <h2 style="color:#34d399;margin:0;font-size:1.05rem">⭐ לוח מעקב אישי בזמן אמת <span id="w-mst" style="font-size:.8rem;color:#38bdf8"></span></h2>
      <button id="w-add-btn" style="background:linear-gradient(135deg,#30d158,#059669);color:#000;border:none;padding:8px 14px;border-radius:10px;font-weight:900;font-size:.82rem;cursor:pointer">🐂 + הוסף מניה</button>
    </div>
    <div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
      <table class="ext-tbl">
        <thead>
          <tr>
            <th>מניה</th>
            <th>שער ($)</th>
            <th>שווי (₪)</th>
            <th>שינוי</th>
            <th>מסחר מאוחר</th>
            <th>טרום-מסחר</th>
            <th>טווח יומי</th>
            <th>מחזור</th>
            <th>ווליום/שנ'</th>
            <th>הסר</th>
          </tr>
        </thead>
        <tbody id="wbody"></tbody>
      </table>
    </div>
  `;

  document.getElementById("w-add-btn").onclick = () => {
    const bull = document.querySelector("header img[src*='good_bull']");
    if (bull && bull.parentElement) bull.parentElement.click();
  };

  window.renderWatchlist = async function () {
    const tbody = document.getElementById("wbody");
    const mst = document.getElementById("w-mst");
    if (!tbody) return;

    const list = getSaved();
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:24px;color:#8e8e93">
        עדיין לא הוספת מניות לרשימה. לחץ על <b>🐂 + הוסף מניה</b> למעלה או על <b>השור בכותרת</b> כדי להוסיף!
      </td></tr>`;
      return;
    }

    let fxRate = 3.38;
    try {
      const fxEl = document.getElementById("fx-usd");
      const mFx = fxEl && fxEl.textContent.match(/(\d+\.\d+)/);
      if (mFx) fxRate = parseFloat(mFx[1]);
    } catch {}

    const mem = loadMem();
    const results = await Promise.all(list.map(async s => {
      try {
        const q = await (await fetch("/api/live?symbol=" + s + "&t=" + Date.now())).json();
        return q && q.price ? {
          symbol: s, price: q.price, prev: q.prev, low: q.low, high: q.high,
          vol: q.vol, post: q.post || q.postMarketPrice, postChg: q.postChg || q.postMarketChangePercent || 0,
          pre: q.pre || q.preMarketPrice, preChg: q.preChg || q.preMarketChangePercent || 0
        } : null;
      } catch { return null; }
    }));

    const rows = results.filter(Boolean);
    if (!rows.length) return;

    if (mst) mst.textContent = "🌐 מסחר 24H פעיל • עודכן " + new Date().toLocaleTimeString("he-IL");

    tbody.innerHTML = rows.map(m => {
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
        <td><div style="display:inline-flex;align-items:center;gap:8px">${window.getTickerBadge(m.symbol)}<b style="color:#ffffff;font-size:.95rem;font-family:monospace">${m.symbol}</b></div></td>
        <td><b style="color:#ffffff">$${p.toFixed(2)}</b></td>
        <td style="color:#ffffff;font-weight:800">₪${(p * fxRate).toFixed(2)}</td>
        <td style="color:${clr};direction:ltr;unicode-bidi:isolate;font-weight:800">${c >= 0 ? "+" : ""}${c.toFixed(2)}%</td>
        <td style="direction:ltr;unicode-bidi:isolate;color:${pClr};font-weight:800">$${postPx.toFixed(2)} (${postChg >= 0 ? "+" : ""}${postChg.toFixed(2)}%)</td>
        <td style="direction:ltr;unicode-bidi:isolate;color:${prClr};font-weight:800">$${prePx.toFixed(2)} (${preChg >= 0 ? "+" : ""}${preChg.toFixed(2)}%)</td>
        <td style="direction:ltr;unicode-bidi:isolate;color:#ffffff">$${(Number(m.low) || 0).toFixed(2)} - $${(Number(m.high) || 0).toFixed(2)}</td>
        <td style="color:#ffffff">${m.vol ? (m.vol / 1e6).toFixed(2) + "M" : "—"}</td>
        <td style="color:#38bdf8">${m.vol ? Math.round(m.vol / 23400).toLocaleString() + "/שנ׳" : "—"}</td>
        <td><button onclick="event.stopPropagation();window.removeWatchSym('${m.symbol}')" style="background:rgba(255,69,58,.18);border:1px solid #ff453a;color:#ff453a;border-radius:6px;padding:2px 7px;cursor:pointer;font-weight:900">✕</button></td>
      </tr>`;
    }).join("");

    saveMem(mem);
  };

  window.removeWatchSym = function (sym) {
    setSaved(getSaved().filter(x => x !== sym));
    window.renderWatchlist();
  };

  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem", "v-mag7", "v-watch"].forEach(id => {
      const p = document.getElementById(id);
      if (p) p.style.display = "none";
    });
    panel.style.display = "block";
    window.renderWatchlist();
  });

  document.querySelectorAll(".tab-btn").forEach(b => {
    if (b.id !== "tab-watch") {
      b.addEventListener("click", () => { panel.style.display = "none"; });
    }
  });

  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (k, v) {
    origSetItem(k, v);
    if (k === KEY && typeof window.renderWatchlist === "function") {
      window.renderWatchlist();
    }
  };

  setInterval(() => { if (panel.style.display === "block") window.renderWatchlist(); }, 5000);
})();
