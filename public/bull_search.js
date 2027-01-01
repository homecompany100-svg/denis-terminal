(function () {
  const bullImg = document.querySelector("header img[src*='good_bull']");
  if (!bullImg || bullImg.dataset.searchBound) return;
  bullImg.dataset.searchBound = "1";

  const wrap = bullImg.parentElement;
  wrap.style.cursor = "pointer";
  wrap.title = "לחץ על השור לחיפוש כל מניה בעולם 🔍";

  // הוספת תג זכוכית מגדלת קטן על פינת השור
  wrap.style.position = "relative";
  const badge = document.createElement("span");
  badge.textContent = "🔍";
  badge.style.cssText = "position:absolute;bottom:-4px;right:-4px;background:#facc15;color:#000;font-size:10px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.8)";
  wrap.appendChild(badge);

  // יצירת חלונית החיפוש המעוצבת
  const modal = document.createElement("div");
  modal.id = "bull-search-modal";
  modal.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,0.82);backdrop-filter:blur(6px);z-index:99999;align-items:flex-start;justify-content:center;padding-top:70px";

  const box = document.createElement("div");
  box.style.cssText = "background:#121316;border:1.5px solid #facc15;border-radius:20px;padding:18px;width:92%;max-width:420px;box-shadow:0 20px 50px rgba(0,0,0,.95);direction:rtl";

  const top = document.createElement("div");
  top.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:12px";
  const title = document.createElement("b");
  title.style.cssText = "color:#facc15;font-size:1.05rem";
  title.textContent = "🐂 חיפוש מניה בזמן אמת";
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "✕";
  closeBtn.style.cssText = "background:#2c2c2e;border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-weight:900";
  top.append(title, closeBtn);

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-bottom:12px";
  const inp = document.createElement("input");
  inp.placeholder = "הקלד סימול (למשל: TSLA, AAPL, PLTR)...";
  inp.style.cssText = "flex:1;background:#1c1d22;border:1px solid #3f3f46;color:#fff;padding:11px 14px;border-radius:12px;font-size:0.95rem;outline:none;direction:ltr;text-transform:uppercase";
  const goBtn = document.createElement("button");
  goBtn.textContent = "הצג גרף";
  goBtn.style.cssText = "background:linear-gradient(135deg,#30d158,#059669);color:#000;border:none;padding:0 16px;border-radius:12px;font-weight:900;cursor:pointer;white-space:nowrap";
  row.append(inp, goBtn);

  const quick = document.createElement("div");
  quick.style.cssText = "display:flex;flex-wrap:wrap;gap:6px";
  ["AAPL", "TSLA", "PLTR", "AMZN", "NFLX", "COIN", "MSTR", "ARM", "INTC", "SPY"].forEach(sym => {
    const chip = document.createElement("button");
    chip.textContent = sym;
    chip.style.cssText = "background:#1c1d22;border:1px solid #2c2c2e;color:#e2e8f0;padding:6px 11px;border-radius:9px;font-family:monospace;font-weight:800;font-size:0.8rem;cursor:pointer";
    chip.onclick = () => selectStock(sym);
    quick.appendChild(chip);
  });

  box.append(top, row, quick);
  modal.appendChild(box);
  document.body.appendChild(modal);

  function selectStock(sym) {
    const clean = (sym || "").trim().toUpperCase();
    if (!clean) return;
    modal.style.display = "none";
    if (typeof sw === "function") sw("arb");
    if (typeof live === "function") live(clean);
    const chart = document.getElementById("csvg");
    if (chart) chart.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  wrap.addEventListener("click", () => {
    modal.style.display = "flex";
    inp.value = "";
    setTimeout(() => inp.focus(), 50);
  });
  closeBtn.onclick = () => { modal.style.display = "none"; };
  modal.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
  goBtn.onclick = () => selectStock(inp.value);
  inp.onkeydown = (e) => { if (e.key === "Enter") selectStock(inp.value); };
})();
