(function () {
  const STOCKS = [
    ["TA35.TA","מדד ת״א 35","🇮🇱 תל אביב","IL"],["TA125.TA","מדד ת״א 125","🇮🇱 תל אביב","IL"],
    ["LUMI.TA","בנק לאומי","🇮🇱 בנקאות • ת״א","IL"],["POLI.TA","בנק הפועלים","🇮🇱 בנקאות • ת״א","IL"],
    ["DSCT.TA","בנק דיסקונט","🇮🇱 בנקאות • ת״א","IL"],["MZTF.TA","מזרחי טפחות","🇮🇱 בנקאות • ת״א","IL"],
    ["TEVA.TA","טבע (Teva)","🇮🇱 פארמה • ת״א","IL"],["ESLT.TA","אלביט מערכות","🇮🇱 ביטחון • ת״א","IL"],
    ["NICE.TA","נייס (NICE)","🇮🇱 תוכנה • ת״א","IL"],["ICL.TA","איי.סי.אל (ICL)","🇮🇱 כימיקלים • ת״א","IL"],
    ["BEZQ.TA","בזק","🇮🇱 תקשורת • ת״א","IL"],["AZRG.TA","עזריאלי","🇮🇱 נדל״ן • ת״א","IL"],
    ["DLEKG.TA","קבוצת דלק","🇮🇱 אנרגיה • ת״א","IL"],["NVMI.TA","נובה (Nova)","🇮🇱 שבבים • ת״א","IL"],
    ["CAMT.TA","קמטק (Camtek)","🇮🇱 שבבים • ת״א","IL"],
    ["NVDA","NVIDIA (אנבידיה)","🇺🇸 שבבים ו-AI","US"],["AAPL","Apple (אפל)","🇺🇸 טכנולוגיה","US"],
    ["MSFT","Microsoft (מיקרוסופט)","🇺🇸 תוכנה וענן","US"],["TSLA","Tesla (טסלה)","🇺🇸 רכב ואנרגיה","US"],
    ["AMZN","Amazon (אמזון)","🇺🇸 מסחר וענן","US"],["META","Meta (מטא)","🇺🇸 מדיה ו-AI","US"],
    ["GOOGL","Alphabet (גוגל)","🇺🇸 חיפוש ו-AI","US"],["AVGO","Broadcom (ברודקום)","🇺🇸 שבבים","US"],
    ["PLTR","Palantir (פלנטיר)","🇺🇸 ביג דאטה","US"],["KO","Coca-Cola (קוקה קולה)","🇺🇸 דיבידנד","US"],
    ["O","Realty Income","🇺🇸 דיבידנד חודשי","US"],["SCHD","Schwab Dividend ETF","🇺🇸 תעודת דיבידנד","US"]
  ];
  let mFlt = "ALL";

  function addSymToActiveMarket(rawSym) {
    const sym = (rawSym || "").toUpperCase().trim();
    if (!sym) return;
    const isUSKnown = STOCKS.some(([s, , , mk]) => s === sym && mk === "US");
    const isILMarket = !isUSKnown && (/\.TA$/i.test(sym) || document.body.classList.contains("il-market-active"));

    if (isILMarket) {
      const ilSym = sym.endsWith(".TA") ? sym : (sym + ".TA");
      const l = JSON.parse(localStorage.getItem("denis_watchlist_il") || "[]");
      if (!l.includes(ilSym)) { l.unshift(ilSym); localStorage.setItem("denis_watchlist_il", JSON.stringify(l)); }
      if (!document.body.classList.contains("il-market-active")) {
        document.getElementById("sw-il")?.click();
      } else {
        document.getElementById("tab-watch")?.click();
      }
    } else {
      if (document.body.classList.contains("il-market-active")) {
        document.getElementById("sw-us")?.click();
      }
      const inp = document.getElementById("w-add-inp") || document.querySelector("#v-watch input[type='text']");
      const btn = document.getElementById("w-add-btn") || document.querySelector("#v-watch button");
      if (inp && btn) {
        inp.value = sym;
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        btn.click();
      }
      const l = JSON.parse(localStorage.getItem("denis_watchlist") || "[]");
      if (!l.includes(sym)) { l.unshift(sym); localStorage.setItem("denis_watchlist", JSON.stringify(l)); }
    }
  }

  function renderRes(q) {
    const box = document.getElementById("bs-results"); if (!box) return;
    const raw = (q || "").trim(), term = raw.toUpperCase();
    let m = STOCKS.filter(([s, n, sec, mk]) => (mFlt === "ALL" || mk === mFlt) && (!raw || s.includes(term) || n.toUpperCase().includes(term) || sec.includes(raw)));
    if (term && !m.some(([s]) => s === term || s === term + ".TA")) {
      const customSym = mFlt === "IL" && !term.endsWith(".TA") ? (term + ".TA") : term;
      m.unshift([customSym, "הוסף או פתח גרף ישירות", mFlt === "IL" ? "🇮🇱 בורסת תל אביב" : "🇺🇸 וול סטריט", mFlt]);
    }
    box.innerHTML = m.slice(0, 15).map(([s, n, sec, mk]) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#131b2e;border:1px solid rgba(147,197,253,.25);padding:9px 11px;border-radius:12px">
        <div style="cursor:pointer;flex:1" onclick="document.getElementById('bull-search-modal').style.display='none';if(window.openUnifiedProChart)window.openUnifiedProChart('${s}');">
          <b style="color:#fff;font-family:monospace;direction:ltr">${s}</b> <span style="color:#e2e8f0;font-size:.82rem">${n}</span><br>
          <small style="color:${mk==="IL"?"#38bdf8":"#facc15"};font-size:.68rem">${sec}</small>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button type="button" onclick="document.getElementById('bull-search-modal').style.display='none';if(window.openUnifiedProChart)window.openUnifiedProChart('${s}');" style="background:#1e293b;border:1px solid #475569;color:#e2e8f0;padding:6px 9px;border-radius:8px;font-size:.74rem;font-weight:800;cursor:pointer">📈 גרף</button>
          <button type="button" data-add-sym="${s}" style="background:linear-gradient(135deg,#facc15,#eab308);border:none;color:#090d16;padding:6px 10px;border-radius:8px;font-size:.75rem;font-weight:900;cursor:pointer">⭐ + לרשימה</button>
        </div>
      </div>
    `).join("");

    box.querySelectorAll("button[data-add-sym]").forEach(b => {
      b.onclick = (e) => {
        e.stopPropagation();
        addSymToActiveMarket(b.dataset.addSym);
        b.textContent = "✓ נוסף!";
        b.style.background = "#30d158";
        b.style.color = "#ffffff";
      };
    });
  }

  window.openBullSearchModal = function () {
    let md = document.getElementById("bull-search-modal");
    if (!md) {
      md = document.createElement("div"); md.id = "bull-search-modal";
      md.style.cssText = "display:none;position:fixed;inset:0;z-index:999999;background:rgba(4,8,18,.92);backdrop-filter:blur(12px);align-items:flex-start;justify-content:center;padding:48px 14px;box-sizing:border-box;direction:rtl";
      md.innerHTML = `<div style="width:100%;max-width:520px;background:#141c2e;border:1.5px solid #fde047;border-radius:20px;padding:15px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="color:#fff">חיפוש והוספת מניות • 🇺🇸 וול סטריט ו-🇮🇱 תל אביב</b><button id="bs-x" style="background:#1e293b;border:none;color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer">✕</button></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px"><button class="bf" data-m="ALL" style="padding:6px;border-radius:8px;border:1px solid #fde047;background:#1e3a8a;color:#fff;font-weight:800">🌐 הכול</button><button class="bf" data-m="IL" style="padding:6px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#cbd5e1">🇮🇱 ת״א</button><button class="bf" data-m="US" style="padding:6px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#cbd5e1">🇺🇸 ארה״ב</button></div><input id="bs-in" type="text" placeholder="הקלד שם או סימול (לאומי, טבע, NVDA, TSLA)..." style="width:100%;box-sizing:border-box;background:#0f172a;border:1.5px solid #38bdf8;color:#fff;padding:10px;border-radius:10px;margin-bottom:10px"><div id="bs-results" style="display:flex;flex-direction:column;gap:6px;max-height:55vh;overflow-y:auto"></div></div>`;
      document.body.appendChild(md);
      document.getElementById("bs-x").onclick = () => md.style.display = "none";
      md.onclick = e => { if (e.target === md) md.style.display = "none"; };
      document.getElementById("bs-in").oninput = e => renderRes(e.target.value);
      md.querySelectorAll(".bf").forEach(b => b.onclick = () => { mFlt = b.dataset.m; md.querySelectorAll(".bf").forEach(x => { const a = x.dataset.m === mFlt; x.style.borderColor = a ? "#fde047" : "#334155"; x.style.background = a ? "#1e3a8a" : "#0f172a"; }); renderRes(document.getElementById("bs-in").value); });
    }
    const isILNow = document.body.classList.contains("il-market-active");
    mFlt = isILNow ? "IL" : "US";
    md.querySelectorAll(".bf").forEach(x => { const a = x.dataset.m === mFlt; x.style.borderColor = a ? "#fde047" : "#334155"; x.style.background = a ? "#1e3a8a" : "#0f172a"; });
    md.style.display = "flex"; document.getElementById("bs-in").value = ""; renderRes(""); setTimeout(() => document.getElementById("bs-in").focus(), 60);
  };

  setInterval(() => {
    const el = document.getElementById("master-bull-logo");
    if (el && !el.dataset.ok) {
      el.dataset.ok = "1";
      el.style.cursor = "pointer";
      el.onclick = e => { e.preventDefault(); e.stopPropagation(); window.openBullSearchModal(); };
    }
  }, 350);
})();
