(function () {
  const POPULAR = [
    ["NVDA","NVIDIA Corp","שבבים ו-AI"],["AAPL","Apple Inc.","טכנולוגיה"],["MSFT","Microsoft","תוכנה וענן"],
    ["TSLA","Tesla Inc.","רכב ואנרגיה"],["AMZN","Amazon.com","מסחר וענן"],["META","Meta Platforms","מדיה ו-AI"],
    ["GOOGL","Alphabet Inc.","חיפוש ו-AI"],["AVGO","Broadcom Inc.","שבבים"],["AMD","Advanced Micro","שבבים"],
    ["PLTR","Palantir Tech","ביג דאטה ו-AI"],["SMCI","Super Micro","שרתי AI"],["ARM","Arm Holdings","ארכיטקטורת שבבים"],
    ["NFLX","Netflix Inc.","סטרימינג"],["CRM","Salesforce","תוכנה ארגונית"],["ORCL","Oracle Corp","ענן ומסדי נתונים"],
    ["JPM","JPMorgan Chase","בנקאות"],["V","Visa Inc.","תשלומים"],["MA","Mastercard","תשלומים"],
    ["KO","Coca-Cola Co.","דיבידנד וצריכה"],["O","Realty Income","דיבידנד חודשי"],["SCHD","Schwab Dividend ETF","תעודת דיבידנד"],
    ["SPY","SPDR S&P 500","מדד S&P 500"],["QQQ","Invesco QQQ","מדד נאסד״ק 100"],["SOXX","iShares Semiconductor","מדד השבבים"]
  ];

  function openBullSearchModal() {
    let modal = document.getElementById("bull-search-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "bull-search-modal";
      modal.style.cssText = "display:none;position:fixed;inset:0;z-index:999999;background:rgba(4,8,18,0.88);backdrop-filter:blur(14px);align-items:flex-start;justify-content:center;padding:54px 14px 20px 14px;box-sizing:border-box;direction:rtl";
      modal.innerHTML = `
        <div style="width:100%;max-width:520px;background:linear-gradient(180deg,#1a2336 0%,#0b101d 100%);border:1.5px solid #fde047;border-radius:22px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,0.95),0 0 35px rgba(250,204,21,0.25)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:8px">
              <img src="/good_bull.png?v=good" style="width:32px;height:32px;border-radius:9px;border:1px solid #facc15">
              <b style="color:#ffffff;font-size:1.05rem">חיפוש מניות ומדדים בוול סטריט</b>
            </div>
            <button id="bs-close" style="background:#1e293b;border:1px solid #475569;color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-weight:900">✕</button>
          </div>
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <input id="bs-input" type="text" placeholder="הקלד סימול או שם חברה (למשל PLTR, NVDA, KO)..." style="flex:1;background:#0f172a;border:1.5px solid #38bdf8;color:#ffffff;padding:11px 14px;border-radius:12px;font-size:.95rem;font-weight:700;outline:none">
          </div>
          <div id="bs-results" style="display:flex;flex-direction:column;gap:7px;max-height:58vh;overflow-y:auto"></div>
        </div>
      `;
      document.body.appendChild(modal);
      document.getElementById("bs-close").onclick = () => { modal.style.display = "none"; };
      modal.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };
      document.getElementById("bs-input").oninput = (e) => renderResults(e.target.value);
    }
    modal.style.display = "flex";
    const inp = document.getElementById("bs-input");
    inp.value = "";
    renderResults("");
    setTimeout(() => inp.focus(), 80);
  }

  function addSymbolToWatchlist(sym) {
    const s = sym.toUpperCase().trim();
    if (!s) return;
    const wInp = document.getElementById("w-add-inp") || document.querySelector("#v-watch input[type='text']");
    const wBtn = document.getElementById("w-add-btn") || document.querySelector("#v-watch button");
    if (wInp && wBtn) {
      wInp.value = s;
      wBtn.click();
    } else {
      const list = JSON.parse(localStorage.getItem("denis_watchlist") || "[]");
      if (!list.includes(s)) {
        list.unshift(s);
        localStorage.setItem("denis_watchlist", JSON.stringify(list));
      }
    }
  }

  function renderResults(q) {
    const box = document.getElementById("bs-results");
    if (!box) return;
    const term = (q || "").trim().toUpperCase();
    let matches = POPULAR.filter(([s, n, sec]) => s.includes(term) || n.toUpperCase().includes(term) || sec.includes(term));

    if (term && !matches.some(([s]) => s === term)) {
      matches.unshift([term, "חיפוש ישיר בבורסת ארה״ב", "סימול מותאם אישית"]);
    }

    box.innerHTML = matches.slice(0, 12).map(([sym, name, sec]) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#131b2e;border:1px solid rgba(147,197,253,0.22);padding:9px 12px;border-radius:13px">
        <div style="cursor:pointer;flex:1" onclick="document.getElementById('bull-search-modal').style.display='none'; if(window.openLeumiChart && (window.innerWidth<=1024 || 'ontouchstart' in window)){window.openLeumiChart('${sym}');}else if(window.openStockChart){window.openStockChart('${sym}');}">
          <div style="display:flex;align-items:center;gap:6px">
            <b style="color:#ffffff;font-family:monospace;font-size:.98rem">${sym}</b>
            <span style="color:#94a3b8;font-size:.78rem">${name}</span>
          </div>
          <small style="color:#38bdf8;font-size:.7rem">${sec}</small>
        </div>
        <div style="display:flex;gap:6px">
          <button onclick="document.getElementById('bull-search-modal').style.display='none'; if(window.openLeumiChart && (window.innerWidth<=1024 || 'ontouchstart' in window)){window.openLeumiChart('${sym}');}else if(window.openStockChart){window.openStockChart('${sym}');}" style="background:#1e293b;border:1px solid #475569;color:#e2e8f0;padding:6px 10px;border-radius:9px;font-size:.75rem;font-weight:800;cursor:pointer">📈 גרף</button>
          <button data-add="${sym}" style="background:linear-gradient(135deg,#facc15,#eab308);border:none;color:#090d16;padding:6px 11px;border-radius:9px;font-size:.75rem;font-weight:900;cursor:pointer">⭐ + לרשימה</button>
        </div>
      </div>
    `).join("");

    box.querySelectorAll("button[data-add]").forEach(btn => {
      btn.onclick = () => {
        const s = btn.dataset.add;
        addSymbolToWatchlist(s);
        btn.textContent = "✓ נוסף!";
        btn.style.background = "#30d158";
        btn.style.color = "#fff";
      };
    });
  }

  // הגדלת סמל השור המוזהב ל-68px וחיבור הלחיצה לחיפוש המקצועי
  setInterval(() => {
    const bull = document.getElementById("master-bull-logo");
    if (bull && bull.dataset.proSearch !== "2") {
      bull.dataset.proSearch = "2";
      bull.style.width = "78px";
      bull.style.height = "78px";
      bull.style.flexShrink = "0";
      bull.style.cursor = "pointer";
      bull.title = "לחץ לחיפוש מניות והוספה לרשימת המעקב";
      const oldBadge = bull.querySelector("span");
      if (oldBadge) oldBadge.remove();
      const badge = document.createElement("span");
      badge.style.cssText = "position:absolute;bottom:-5px;left:-6px;padding:2px 7px;border-radius:99px;background:linear-gradient(135deg,#fef08a,#eab308);color:#090d16;font-size:11px;font-weight:900;display:inline-flex;align-items:center;gap:2px;box-shadow:0 3px 10px rgba(0,0,0,.85);border:1.5px solid #0f172a;pointer-events:none";
      badge.innerHTML = "🔍<span>חיפוש</span>";
      bull.appendChild(badge);
      bull.onclick = openBullSearchModal;
    }
  }, 400);
})();

// הבטחת הגדלה ל-78px והצמדת תג החיפוש על השור בשורה העליונה
setInterval(function () {
  var el = document.getElementById("master-bull-logo");
  if (!el || el.dataset.v3 === "1") return;
  el.dataset.v3 = "1";

  var wrap = document.createElement("div");
  wrap.id = "bull-search-wrap";
  wrap.style.cssText = "position:relative;width:78px;height:78px;flex-shrink:0;cursor:pointer;display:inline-block";

  var img = el.tagName === "IMG" ? el : el.querySelector("img");
  if (img) {
    img.style.cssText = "width:78px;height:78px;border-radius:18px;border:2px solid #fde047;box-shadow:0 8px 24px rgba(250,204,21,0.55);object-fit:cover;display:block";
    wrap.appendChild(img);
  }

  var tag = document.createElement("span");
  tag.style.cssText = "position:absolute;bottom:-6px;left:-6px;padding:3px 8px;border-radius:99px;background:linear-gradient(135deg,#fef08a,#eab308);color:#090d16;font-size:11px;font-weight:900;display:inline-flex;align-items:center;gap:3px;box-shadow:0 4px 12px rgba(0,0,0,0.9);border:1.5px solid #0f172a;z-index:10";
  tag.innerHTML = "🔍<span>חיפוש</span>";
  wrap.appendChild(tag);

  wrap.onclick = function () {
    var m = document.getElementById("bull-search-modal");
    if (m) { m.style.display = "flex"; }
    else { el.click(); }
  };

  el.parentNode.replaceChild(wrap, el);
}, 300);
