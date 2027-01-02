const HE_TO_TASE = {"לאומי":"LUMI.TA","פועלים":"POLI.TA","דיסקונט":"DSCT.TA","מזרחי":"MZTF.TA","טבע":"TEVA.TA","אלביט":"ESLT.TA","נייס":"NICE.TA","אייסיקל":"ICL.TA","בזק":"BEZQ.TA","עזריאלי":"AZRG.TA","דלק":"DLEKG.TA","נובה":"NVMI.TA","קמטק":"CAMT.TA","תא 35":"TA35.TA","תא 125":"TA125.TA"};
(function () {
  const IL_ALL = Object.entries(IL_META = {
    "TA35.TA": { name: "מדד ת״א 35", sec: "מדדים", div: 2.4 },
    "TA125.TA": { name: "מדד ת״א 125", sec: "מדדים", div: 2.2 },
    "LUMI.TA": { name: "בנק לאומי", sec: "בנקים", div: 4.8 },
    "POLI.TA": { name: "בנק הפועלים", sec: "בנקים", div: 4.6 },
    "DSCT.TA": { name: "בנק דיסקונט", sec: "בנקים", div: 3.9 },
    "MZTF.TA": { name: "מזרחי טפחות", sec: "בנקים", div: 4.2 },
    "TEVA.TA": { name: "טבע", sec: "פארמה", div: 0.0 },
    "ESLT.TA": { name: "אלביט מערכות", sec: "ביטחון", div: 1.1 },
    "NICE.TA": { name: "נייס", sec: "טכנולוגיה", div: 0.0 },
    "ICL.TA": { name: "איי.סי.אל", sec: "כימיקלים", div: 5.4 },
    "BEZQ.TA": { name: "בזק", sec: "תקשורת", div: 5.8 },
    "AZRG.TA": { name: "קבוצת עזריאלי", sec: "נדל״ן", div: 3.2 },
    "DLEKG.TA": { name: "קבוצת דלק", sec: "אנרגיה", div: 7.2 },
    "NVMI.TA": { name: "נובה", sec: "שבבים", div: 0.0 },
    "CAMT.TA": { name: "קמטק", sec: "שבבים", div: 0.0 }
  }).map(([sym, v]) => ({ sym, ...v }));
  let isIL = false, origPill = "";
  const FLAG = `<svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px"><rect width="36" height="24" fill="#fff"/><rect y="3" width="36" height="3.2" fill="#0038b8"/><rect y="17.8" width="36" height="3.2" fill="#0038b8"/><polygon points="18,7.2 21.8,14 14.2,14" fill="none" stroke="#0038b8" stroke-width="1.4"/><polygon points="18,16.8 21.8,10 14.2,10" fill="none" stroke="#0038b8" stroke-width="1.4"/></svg>`;

  function getILList() {
    try { const r = localStorage.getItem("denis_watchlist_il"); if (r !== null) { const arr = (JSON.parse(r) || []).filter(x => /^[A-Z0-9.-]+\.TA$/.test(x)); return arr; } } catch {}
    localStorage.setItem("denis_watchlist_il", "[]");
    return [];
  }
  function saveILList(arr) { localStorage.setItem("denis_watchlist_il", JSON.stringify(Array.from(new Set(arr)))); }
  async function renderIL(type) {
    let p = document.getElementById("israel-tase-panel");
    if (!p) {
      p = document.createElement("div"); p.id = "israel-tase-panel";
      p.style.cssText = "background:rgba(7,18,42,0.94);border:1.5px solid #38bdf8;border-radius:20px;padding:14px;margin-top:10px;direction:rtl";
      const tabs = document.querySelector(".tabs");
      if (tabs) tabs.parentNode.insertBefore(p, tabs.nextSibling);
    }
    p.style.display = "block";
    const isWatch = !type || type === "watch";
    const list = isWatch ? getILList().map(s => ({ sym: s, ...(IL_META[s] || { name: s.replace(".TA", ""), sec: "בורסת ת״א", div: 0 }) })) : (type === "div" ? IL_ALL.filter(x => x.div > 0).sort((a,b) => b.div - a.div) : type === "mag7" ? IL_ALL.slice(2, 10) : IL_ALL);
    const titles = { watch: "⭐ רשימת המעקב שלי • 🇮🇱 תל אביב", div: "💰 דיבידנדים • המניות שלי בת״א", mag7: "👑 המובילות שלי בת״א", arb: "📊 ארביטראז׳ מול ת״א 35", sec: "🌐 סקטורים • המניות שלי בת״א" };
    p.innerHTML = `<b style="color:#38bdf8;display:block;margin-bottom:8px">${titles[type] || titles.watch}</b>
      ${isWatch ? `<div style="display:flex;gap:8px;margin-bottom:10px">
        <input id="il-w-in" type="text" placeholder="הוסף מניה מת״א (למשל LUMI, TEVA, ESLT, AZRG)..." style="flex:1;background:#081229;border:1.5px solid #38bdf8;color:#fff;padding:9px 12px;border-radius:10px;font-size:.86rem;outline:none">
        <button id="il-w-btn" style="background:linear-gradient(135deg,#0038b8,#0284c7);border:1px solid #7dd3fc;color:#fff;padding:0 14px;border-radius:10px;font-weight:900;font-size:.84rem;cursor:pointer">+ הוסף</button>
      </div>
      </div>` : ""}
      <div id="il-rows" style="display:flex;flex-direction:column;gap:7px"></div>`;
    const addFn = () => {
      let rawIn = (document.getElementById("il-w-in")?.value || "").trim(); let v = HE_TO_TASE[rawIn] || rawIn.toUpperCase();
      if (!v) return; if (!v.endsWith(".TA")) v += ".TA";
      const cur = getILList(); cur.unshift(v); saveILList(cur); renderIL(type);
    };
    document.getElementById("il-w-btn").onclick = addFn;
    document.getElementById("il-w-in").onkeydown = e => { if (e.key === "Enter") addFn(); };

    const box = document.getElementById("il-rows");
    if (isWatch && !list.length) {
      box.innerHTML = `<div style="text-align:center;color:#94a3b8;padding:18px;font-size:.86rem">הרשימה ריקה כרגע — הקלד סימול למעלה או לחץ על השור המוזהב כדי להוסיף מניות מתל אביב.</div>`;
      return;
    }
    box.innerHTML = "טוען נתונים...";
    const qs = await Promise.all(list.map(async item => {
      const s = item.sym, meta = item;
      try {
        const r = await (await fetch("/api/live?symbol=" + encodeURIComponent(s) + "&range=1d&interval=5m")).json();
        const ptsArr = Array.isArray(r.pts) ? r.pts : []; const raw = Number(r.price) || (ptsArr.length ? Number(ptsArr[ptsArr.length-1].c) : 0); const prev = Number(r.prev) || (ptsArr.length > 1 ? Number(ptsArr[0].c) : raw);
        return { sym: s, ...meta, nis: raw > 500 ? raw / 100 : raw, pct: prev ? ((raw / prev - 1) * 100) : 0 };
      } catch { return { sym: s, ...meta, nis: 0, pct: 0 }; }
    }));
    box.innerHTML = qs.map(q => `<div style="display:flex;justify-content:space-between;align-items:center;background:#0e1d3d;border:1px solid rgba(56,189,248,0.3);padding:10px 12px;border-radius:12px">
      <div style="display:flex;align-items:center;flex:1;cursor:pointer" onclick="window.openUnifiedProChart('${q.sym}')">
        ${isWatch ? `<button data-del="${q.sym}" style="background:rgba(239,68,68,.2);border:1px solid rgba(239,68,68,.5);color:#fca5a5;width:26px;height:26px;border-radius:8px;cursor:pointer;margin-left:8px">✕</button>` : ""}
        <div><b style="color:#fff">${q.name}</b> <small style="color:#38bdf8">(${q.sym})</small><br><small style="color:#94a3b8">${type === "div" ? "דיבידנד: " + q.div + "%" : q.sec}</small></div>
      </div>
      <div style="text-align:left;direction:ltr;cursor:pointer" onclick="window.openUnifiedProChart('${q.sym}')"><b style="color:#fff">₪${q.nis.toFixed(2)}</b><div style="color:${q.pct >= 0 ? "#30d158" : "#ff453a"};font-size:.78rem">${q.pct >= 0 ? "▲ +" : "▼ "}${q.pct.toFixed(2)}%</div></div>
    </div>`).join("");
    box.querySelectorAll("button[data-del]").forEach(b => b.onclick = e => { e.stopPropagation(); saveILList(getILList().filter(x => x !== b.dataset.del)); renderIL(type); });
  }

  function toggleIL() {
    isIL = !isIL;
    const p = document.getElementById("israel-tase-panel");
    const pill = Array.from(document.querySelectorAll("#exact-header div")).find(d => d.textContent.includes("US MARKETS") || d.textContent.includes("TEL AVIV"));
    const sub = Array.from(document.querySelectorAll("#exact-header div")).find(d => d.textContent.includes("WALL ST") || d.textContent.includes("בורסת תל אביב"));
    document.body.classList.toggle("il-market-active", isIL);
    const bUs = document.getElementById("sw-us"), bIl = document.getElementById("sw-il");
    if (bUs && bIl) {
      bUs.style.background = !isIL ? "linear-gradient(135deg,#1e3a8a,#7f1d1d)" : "transparent"; bUs.style.borderColor = !isIL ? "#fde047" : "transparent"; bUs.style.color = !isIL ? "#fff" : "#94a3b8";
      bIl.style.background = isIL ? "linear-gradient(135deg,#0038b8,#0369a1)" : "transparent"; bIl.style.borderColor = isIL ? "#7dd3fc" : "transparent"; bIl.style.color = isIL ? "#fff" : "#94a3b8";
    }
    if (isIL) {
      if (pill) { if (!origPill) origPill = pill.innerHTML; pill.style.background = "linear-gradient(90deg,#0038b8,#1e40af,#0038b8)"; pill.style.borderColor = "#fff"; pill.innerHTML = FLAG + " <span>TEL AVIV STOCK EXCHANGE (TASE)</span> " + FLAG; }
      if (sub) sub.innerHTML = "✦ <span style=\"color:#e2e8f0\">הבית הפיננסי • בורסת תל אביב</span> ✦";
      renderIL("watch");
    } else {
      if (pill && origPill) { pill.style.background = "linear-gradient(90deg,#1e3a8a,#7f1d1d)"; pill.style.borderColor = "rgba(250,204,21,0.75)"; pill.innerHTML = origPill; }
      if (sub) sub.innerHTML = "✦ <span style=\"color:#e2e8f0\">הבית הפיננסי • WALL ST</span> ✦";
      if (p) p.style.display = "none";
    }
  }

  setInterval(() => {
    const h = document.getElementById("exact-header");
    if (!h || document.getElementById("top-market-switch")) return;
    const US_F = `<svg viewBox="0 0 36 24" width="18" height="12" style="border-radius:2px"><rect width="36" height="24" fill="#b91c1c"/><path d="M0 4h36M0 9h36M0 14h36M0 19h36" stroke="#fff" stroke-width="2"/><rect width="15" height="13" fill="#1e3a8a"/></svg>`;
    const bar = document.createElement("div"); bar.id = "top-market-switch";
    bar.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;max-width:340px;background:rgba(7,12,24,0.85);padding:4px;border-radius:99px;border:1px solid rgba(250,204,21,0.45);margin-bottom:4px;position:relative;z-index:3";
    bar.innerHTML = `<button id="sw-us" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:99px;border:1px solid #fde047;background:linear-gradient(135deg,#1e3a8a,#7f1d1d);color:#fff;font-weight:900;font-size:.78rem;cursor:pointer">${US_F}<span>וול סטריט</span></button><button id="sw-il" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:99px;border:1px solid transparent;background:transparent;color:#94a3b8;font-weight:900;font-size:.78rem;cursor:pointer">${FLAG}<span>תל אביב</span></button>`;
    h.insertBefore(bar, h.firstChild);
    document.getElementById("sw-us").onclick = () => { if (isIL) toggleIL(); };
    document.getElementById("sw-il").onclick = () => { if (!isIL) toggleIL(); };
  }, 400);

  document.addEventListener("click", e => {
    if (!isIL) return;
    const t = e.target.closest(".tab-btn"); if (!t) return;
    const m = { "tab-div": "div", "tab-mag7": "mag7", "tab-sec": "sec", "tab-arb": "arb" };
    renderIL(m[t.id] || "watch");
  }, true);
})();
