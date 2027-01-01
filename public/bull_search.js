(function () {
  const bullImg = document.querySelector("header img[src*='good_bull']");
  if (!bullImg || bullImg.dataset.searchBound) return;
  bullImg.dataset.searchBound = "1";

  const KEY = "denis_custom_stocks_v1";
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const setSaved = list => localStorage.setItem(KEY, JSON.stringify([...new Set(list)]));

  const wrap = bullImg.parentElement;
  wrap.style.cursor = "pointer";
  wrap.style.position = "relative";
  wrap.title = "לחץ על השור לחיפוש והוספת מניות 🔍";

  const badge = document.createElement("span");
  badge.textContent = "🔍";
  badge.style.cssText = "position:absolute;bottom:-4px;right:-4px;background:#facc15;color:#000;font-size:10px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.8)";
  wrap.appendChild(badge);

  // חלונית חיפוש והוספה
  const modal = document.createElement("div");
  modal.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,0.82);backdrop-filter:blur(6px);z-index:99999;align-items:flex-start;justify-content:center;padding-top:70px";
  const box = document.createElement("div");
  box.style.cssText = "background:#121316;border:1.5px solid #facc15;border-radius:20px;padding:18px;width:92%;max-width:430px;box-shadow:0 20px 50px rgba(0,0,0,.95);direction:rtl";

  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:12px";
  const title = document.createElement("b");
  title.style.cssText = "color:#facc15;font-size:1.05rem";
  title.textContent = "🐂 חיפוש והוספת מניה למסוף";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = "background:#2c2c2e;border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900";
  top.append(title, closeBtn);

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-bottom:12px";
  const inp = document.createElement("input");
  inp.placeholder = "הקלד סימול (TSLA, AAPL, PLTR)...";
  inp.style.cssText = "flex:1;background:#1c1d22;border:1px solid #3f3f46;color:#fff;padding:11px 14px;border-radius:12px;font-size:0.95rem;outline:none;direction:ltr;text-transform:uppercase";
  const addBtn = document.createElement("button");
  addBtn.textContent = "➕ הוסף והצג";
  addBtn.style.cssText = "background:linear-gradient(135deg,#30d158,#059669);color:#000;border:none;padding:0 14px;border-radius:12px;font-weight:900;cursor:pointer;white-space:nowrap";
  row.append(inp, addBtn);

  const quick = document.createElement("div");
  quick.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
  ["AAPL", "TSLA", "PLTR", "AMZN", "NFLX", "COIN", "MSTR", "ARM", "INTC", "SPY"].forEach(sym => {
    const chip = document.createElement("button");
    chip.textContent = "+ " + sym;
    chip.style.cssText = "background:#1c1d22;border:1px solid #2c2c2e;color:#e2e8f0;padding:6px 10px;border-radius:9px;font-family:monospace;font-weight:800;font-size:0.8rem;cursor:pointer";
    chip.onclick = () => addAndOpen(sym);
    quick.appendChild(chip);
  });

  box.append(top, row, quick);
  modal.appendChild(box);
  document.body.appendChild(modal);

  async function renderCustomCards() { return;
    const cardsBox = document.getElementById("cards");
    if (!cardsBox) return;
    const list = getSaved();
    for (const sym of list) {
      if (cardsBox.querySelector(`[data-custom-sym="${sym}"]`)) continue;
      try {
        const d = await (await fetch("/api/live?symbol=" + sym)).json();
        const p = d.price || 0, c = d.prev ? ((p / d.prev - 1) * 100) : 0, up = c >= 0;
        const card = document.createElement("div");
        card.className = "card";
        card.dataset.customSym = sym;
        card.style.position = "relative";
        card.onclick = () => { if (typeof pick === "function") pick(sym); else if (typeof live === "function") live(sym); };

        const del = document.createElement("span");
        del.textContent = "✕";
        del.title = "הסר מניה";
        del.style.cssText = "position:absolute;top:4px;left:5px;font-size:10px;color:#8e8e93;cursor:pointer;padding:2px 4px";
        del.onclick = e => { e.stopPropagation(); setSaved(getSaved().filter(x => x !== sym)); card.remove(); };

        const topRow = document.createElement("div");
        topRow.style.cssText = "display:flex;justify-content:space-between;font-size:.68rem";
        const pct = document.createElement("span");
        pct.className = "pct " + (up ? "up" : "dn");
        pct.textContent = (up ? "+" : "") + c.toFixed(2) + "%";
        const lbl = document.createElement("span");
        lbl.textContent = sym;
        topRow.append(pct, lbl);

        const badgeBox = document.createElement("div");
        badgeBox.style.cssText = "width:36px;height:36px;margin:6px auto;border-radius:10px;background:linear-gradient(145deg,#1e293b,#0f172a);border:1px solid rgba(250,204,21,.45);display:grid;place-items:center;font-family:monospace;font-weight:900;font-size:.75rem;color:#facc15";
        badgeBox.textContent = sym;

        const px = document.createElement("div");
        px.style.cssText = "font-size:1.1rem;font-weight:900;font-family:monospace";
        px.textContent = "$" + p.toFixed(2);

        card.append(del, topRow, badgeBox, px);
        cardsBox.appendChild(card);
      } catch {}
    }
  }

  function addAndOpen(sym) {
    const clean = (sym || "").trim().toUpperCase();
    if (!clean) return;
    modal.style.display = "none";
    const list = getSaved();
    if (!list.includes(clean)) setSaved([...list, clean]);
    if (typeof sw === "function") sw("arb");
    if (typeof live === "function") live(clean);
    renderCustomCards();
  }

  wrap.addEventListener("click", () => { modal.style.display = "flex"; inp.value = ""; setTimeout(() => inp.focus(), 50); });
  closeBtn.onclick = () => { modal.style.display = "none"; };
  modal.onclick = e => { if (e.target === modal) modal.style.display = "none"; };
  addBtn.onclick = () => addAndOpen(inp.value);
  inp.onkeydown = e => { if (e.key === "Enter") addAndOpen(inp.value); };

  renderCustomCards();
  setInterval(renderCustomCards, 10000);
})();
