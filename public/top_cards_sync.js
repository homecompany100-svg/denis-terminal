(function () {
  const KEY = "denis_custom_stocks_v1";
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };

  async function syncTopCards() {
    const cardsBox = document.getElementById("cards");
    if (!cardsBox) return;

    const activeSym = window._curSym || "NVDA";
    const list = getSaved();

    // הוספת המניות שבחרת לשורת הכרטיסיות העליונה
    for (const sym of list) {
      if (cardsBox.querySelector(`[data-top-sym="${sym}"]`)) continue;
      try {
        const d = await (await fetch("/api/live?symbol=" + sym + "&t=" + Date.now())).json();
        if (!d || !d.price) continue;
        const p = Number(d.price) || 0;
        const c = d.prev ? ((p / d.prev - 1) * 100) : 0;
        const up = c >= 0;

        const card = document.createElement("div");
        card.className = "card";
        card.dataset.topSym = sym;
        card.style.cursor = "pointer";
        card.onclick = () => {
          if (typeof window.openStockChart === "function") window.openStockChart(sym);
          else if (typeof window.live === "function") window.live(sym);
          setTimeout(highlightActiveCard, 100);
        };

        const badgeHtml = typeof window.getTickerBadge === "function"
          ? window.getTickerBadge(sym).replace("width:28px;height:28px", "width:34px;height:34px;margin:6px auto;display:flex")
          : `<div style="width:34px;height:34px;margin:6px auto;border-radius:10px;background:#1c1d22;color:#facc15;display:grid;place-items:center;font-family:monospace;font-weight:900;font-size:.75rem">${sym}</div>`;

        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:.68rem">
            <span class="pct ${up ? "up" : "dn"}">${up ? "+" : ""}${c.toFixed(2)}%</span>
            <span>${sym}</span>
          </div>
          ${badgeHtml}
          <div style="font-size:1.1rem;font-weight:900;font-family:monospace;color:#ffffff">$${p.toFixed(2)}</div>
        `;
        cardsBox.appendChild(card);
      } catch {}
    }
    highlightActiveCard();
  }

  function highlightActiveCard() {
    const cardsBox = document.getElementById("cards");
    if (!cardsBox) return;
    const activeSym = window._curSym || "NVDA";
    Array.from(cardsBox.children).forEach(c => {
      const txt = c.textContent || "";
      const isMatch = c.dataset.topSym === activeSym || txt.includes(activeSym);
      c.classList.toggle("sel", isMatch);
    });
  }

  const prevLive = window.live;
  if (typeof prevLive === "function") {
    window.live = function (sym) {
      const res = prevLive.apply(this, arguments);
      setTimeout(highlightActiveCard, 150);
      return res;
    };
  }

  syncTopCards();
  setInterval(syncTopCards, 8000);
})();
