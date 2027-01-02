(function () {
  const CACHE = {};

  async function fetchExtendedQuote(sym) {
    const s = (sym || "").toUpperCase().trim();
    if (!s) return null;
    try {
      const r = await (await fetch("/api/live?symbol=" + encodeURIComponent(s) + "&range=1d&interval=1m&t=" + Date.now())).json();
      if (!r || !r.pts || !r.pts.length) return r;
      const lastLive = Number(r.price) || Number(r.pts.at(-1).c);
      const regClose = Number(r.price) || lastLive;
      const prevClose = Number(r.prev) || regClose;
      const isExt = Math.abs(lastLive - regClose) / regClose > 0.0005;
      const out = {
        symbol: s,
        livePrice: lastLive,
        regPrice: regClose,
        prevClose: prevClose,
        extChgPct: regClose ? ((lastLive / regClose - 1) * 100) : 0,
        dayChgPct: prevClose ? ((lastLive / prevClose - 1) * 100) : 0,
        isExtendedActive: isExt
      };
      CACHE[s] = out;
      return out;
    } catch { return CACHE[s] || null; }
  }

  window.getRealExtendedQuote = fetchExtendedQuote;

  async function syncAllRealtimePrices() {
    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);

    // 1. עדכון כרטיסיות המניות העליונות (#cards)
    const cards = document.querySelectorAll("#cards .card");
    for (const card of cards) {
      const sym = (card.querySelector("b")?.textContent || "").trim().match(/^[A-Z]{1,5}/)?.[0];
      if (!sym) continue;
      const q = await fetchExtendedQuote(sym);
      if (!q || !q.livePrice) continue;
      const up = q.dayChgPct >= 0;
      const col = up ? "#30d158" : "#ff453a";
      let liveLine = card.querySelector(".rt-ext-line");
      if (!liveLine) {
        liveLine = document.createElement("div");
        liveLine.className = "rt-ext-line";
        liveLine.style.cssText = "margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.08);font-family:monospace;font-size:.74rem;display:flex;justify-content:space-between;align-items:center";
        card.appendChild(liveLine);
      }
      liveLine.innerHTML = `<span style="color:#38bdf8;font-weight:800">${q.isExtendedActive ? "🌙 מורחב:" : "⚡ חי:"}</span><b style="color:${col};direction:ltr">$${q.livePrice.toFixed(2)} (${up ? "+" : ""}${q.dayChgPct.toFixed(2)}%)</b>`;
    }

    // 2. עדכון טבלת המסחר המאוחר/מוקדם (#view-ext / #ext-tbl) ורשימת המעקב (#v-watch)
    const rows = document.querySelectorAll("#view-ext tbody tr, #ext-tbl tbody tr, #v-watch tbody tr");
    for (const tr of rows) {
      const sym = (tr.querySelector("b, td:first-child")?.textContent || "").trim().match(/^[A-Z]{1,5}/)?.[0];
      if (!sym) continue;
      const q = CACHE[sym] || await fetchExtendedQuote(sym);
      if (!q || !q.livePrice) continue;
      const tds = tr.querySelectorAll("td");
      if (tds.length >= 3) {
        const up = q.extChgPct >= 0;
        const col = up ? "#30d158" : "#ff453a";
        const badge = q.isExtendedActive ? `<span style="background:rgba(56,189,248,.18);color:#38bdf8;padding:1px 6px;border-radius:5px;font-size:.66rem;font-weight:900">🌙 חי</span>` : "";
        tds[1].innerHTML = `<b style="color:#fff;font-family:monospace">$${q.livePrice.toFixed(2)}</b> <small style="color:#34d399;font-family:monospace">(₪${(q.livePrice * fx).toFixed(2)})</small>`;
        tds[2].innerHTML = `<span style="color:${col};font-family:monospace;font-weight:900;direction:ltr;unicode-bidi:isolate">${up ? "▲ +" : "▼ "}${q.extChgPct.toFixed(2)}%</span> ${badge}`;
      }
    }

    // 3. עדכון כותרת הגרף הפתוח באייפון (#lm-price)
    const lmSym = (document.getElementById("lm-sym")?.textContent || "").trim();
    if (lmSym && CACHE[lmSym]) {
      const q = CACHE[lmSym];
      const lp = document.getElementById("lm-price");
      const li = document.getElementById("lm-ils");
      if (lp) lp.textContent = "$" + q.livePrice.toFixed(2);
      if (li) li.textContent = "₪" + (q.livePrice * fx).toFixed(2);
    }
  }

  syncAllRealtimePrices();
  setInterval(syncAllRealtimePrices, 5000);
})();
