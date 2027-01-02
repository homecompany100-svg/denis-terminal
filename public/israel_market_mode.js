(function () {
  const IL_STOCKS = [
    { sym: "TA35.TA", name: "מדד ת״א 35", sec: "מדדים", div: 2.4 },
    { sym: "TA125.TA", name: "מדד ת״א 125", sec: "מדדים", div: 2.2 },
    { sym: "LUMI.TA", name: "בנק לאומי", sec: "בנקים", div: 4.8 },
    { sym: "POLI.TA", name: "בנק הפועלים", sec: "בנקים", div: 4.6 },
    { sym: "DSCT.TA", name: "בנק דיסקונט", sec: "בנקים", div: 3.9 },
    { sym: "MZTF.TA", name: "מזרחי טפחות", sec: "בנקים", div: 4.2 },
    { sym: "FIBI.TA", name: "הבינלאומי", sec: "בנקים", div: 5.1 },
    { sym: "TEVA.TA", name: "טבע", sec: "פארמה", div: 0.0 },
    { sym: "ESLT.TA", name: "אלביט מערכות", sec: "ביטחון", div: 1.1 },
    { sym: "NICE.TA", name: "נייס", sec: "טכנולוגיה", div: 0.0 },
    { sym: "ICL.TA", name: "איי.סי.אל", sec: "כימיקלים", div: 5.4 },
    { sym: "BEZQ.TA", name: "בזק", sec: "תקשורת", div: 5.8 },
    { sym: "AZRG.TA", name: "קבוצת עזריאלי", sec: "נדל״ן", div: 3.2 },
    { sym: "MLSR.TA", name: "מליסרון", sec: "נדל״ן", div: 3.6 },
    { sym: "DLEKG.TA", name: "קבוצת דלק", sec: "אנרגיה", div: 7.2 },
    { sym: "NWMD.TA", name: "ניו-מד אנרג׳י", sec: "אנרגיה", div: 6.5 },
    { sym: "ORA.TA", name: "אורמת", sec: "אנרגיה ירוקה", div: 0.8 },
    { sym: "NVMI.TA", name: "נובה", sec: "שבבים", div: 0.0 },
    { sym: "CAMT.TA", name: "קמטק", sec: "שבבים", div: 0.0 },
    { sym: "TSEM.TA", name: "טאואר", sec: "שבבים", div: 0.0 },
    { sym: "PHOE.TA", name: "הפניקס", sec: "ביטוח", div: 4.9 },
    { sym: "HARL.TA", name: "הראל השקעות", sec: "ביטוח", div: 4.5 }
  ];

  let isIsraelMode = false;

  const IL_FLAG_SVG = `<svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.6);flex-shrink:0"><rect width="36" height="24" fill="#ffffff"/><rect y="3" width="36" height="3" fill="#0038b8"/><rect y="18" width="36" height="3" fill="#0038b8"/><polygon points="18,7.2 21.8,14 14.2,14" fill="none" stroke="#0038b8" stroke-width="1.4"/><polygon points="18,16.8 21.8,10 14.2,10" fill="none" stroke="#0038b8" stroke-width="1.4"/></svg>`;

  function mountFlagSwitcher() {
    const header = document.getElementById("exact-header");
    if (!header || document.getElementById("il-us-market-toggle")) return;

    const btn = document.createElement("button");
    btn.id = "il-us-market-toggle";
    btn.style.cssText = "display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;background:linear-gradient(135deg,#0038b8 0%,#1e40af 60%,#ffffff 140%);border:1.5px solid #fde047;color:#ffffff;font-weight:900;font-size:.78rem;cursor:pointer;box-shadow:0 6px 18px rgba(0,56,184,0.55);margin-top:2px";
    btn.innerHTML = `${IL_FLAG_SVG}<span>עבור לבורסת תל אביב (TASE)</span>`;
    btn.onclick = toggleIsraelMode;

    const pill = header.children[1];
    if (pill) header.insertBefore(btn, pill.nextSibling);
    else header.appendChild(btn);
  }

  async function renderIsraelDashboard(filterType) {
    let panel = document.getElementById("israel-tase-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "israel-tase-panel";
      panel.style.cssText = "background:rgba(9,19,43,0.92);border:1.5px solid rgba(56,189,248,0.45);border-radius:20px;padding:14px;margin-top:10px;direction:rtl";
      const tabs = document.querySelector(".tabs");
      if (tabs) tabs.parentNode.insertBefore(panel, tabs.nextSibling);
    }
    panel.style.display = "block";

    let list = IL_STOCKS;
    let title = "🇮🇱 הבורסה לניירות ערך בתל אביב (TASE) • זמן אמת";
    if (filterType === "div") {
      list = IL_STOCKS.filter(x => x.div > 0).sort((a, b) => b.div - a.div);
      title = "💰 מניות דיבידנד בבורסת תל אביב (תשואה שנתית)";
    } else if (filterType === "mag7") {
      list = IL_STOCKS.slice(2, 10);
      title = "👑 המניות הגדולות והמובילות בתל אביב";
    } else if (filterType === "sec") {
      title = "🌐 סקטורים בבורסת תל אביב (בנקים, נדל״ן, שבבים, אנרגיה)";
    } else if (filterType === "arb") {
      title = "📊 סורק ארביטראז׳ ת״א • השוואה חיה מול מדד ת״א 35";
    }

    panel.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="color:#38bdf8;font-size:.98rem">${title}</b><span style="color:#94a3b8;font-size:.75rem">לחץ על מניה לגרף + נקודה אדומה</span></div><div id="il-rows-box" style="display:flex;flex-direction:column;gap:7px">טוען נתוני אמת מתל אביב...</div>`;

    const quotes = await Promise.all(list.map(async item => {
      try {
        const r = await (await fetch("/api/live?symbol=" + encodeURIComponent(item.sym) + "&range=1d&interval=5m")).json();
        const raw = Number(r.price) || 0;
        const prev = Number(r.prev) || raw;
        const nis = raw > 500 ? raw / 100 : raw;
        const pct = prev ? ((raw / prev - 1) * 100) : 0;
        return { ...item, nis, pct };
      } catch {
        return { ...item, nis: 0, pct: 0 };
      }
    }));

    const ta35Pct = quotes.find(q => q.sym === "TA35.TA")?.pct || 0;
    const rowsBox = document.getElementById("il-rows-box");
    if (!rowsBox) return;

    rowsBox.innerHTML = quotes.map(q => {
      const up = q.pct >= 0;
      const col = up ? "#30d158" : "#ff453a";
      const gap = (q.pct - ta35Pct).toFixed(2);
      const extraTag = filterType === "div"
        ? `<span style="background:rgba(250,204,21,0.16);color:#facc15;padding:2px 7px;border-radius:6px;font-size:.72rem;font-weight:900">דיבידנד: ${q.div}%</span>`
        : filterType === "arb"
        ? `<span style="background:rgba(56,189,248,0.16);color:#38bdf8;padding:2px 7px;border-radius:6px;font-size:.72rem;font-weight:900">פער מת״א 35: ${gap > 0 ? "+" : ""}${gap}%</span>`
        : `<span style="color:#94a3b8;font-size:.72rem">${q.sec}</span>`;

      return `
        <div onclick="window.openUnifiedProChart('${q.sym}')" style="display:flex;align-items:center;justify-content:space-between;background:#111c36;border:1px solid rgba(56,189,248,0.25);padding:10px 12px;border-radius:13px;cursor:pointer">
          <div>
            <b style="color:#ffffff;font-size:.94rem">${q.name}</b> <small style="color:#38bdf8;font-family:monospace">(${q.sym})</small>
            <div style="margin-top:2px">${extraTag}</div>
          </div>
          <div style="text-align:left;direction:ltr">
            <b style="color:#ffffff;font-family:monospace;font-size:.98rem">₪${q.nis.toFixed(2)}</b>
            <div style="color:${col};font-family:monospace;font-size:.78rem;font-weight:900">${up ? "▲ +" : "▼ "}${q.pct.toFixed(2)}%</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function toggleIsraelMode() {
    isIsraelMode = !isIsraelMode;
    const btn = document.getElementById("il-us-market-toggle");
    const panel = document.getElementById("israel-tase-panel");

    if (isIsraelMode) {
      document.body.style.setProperty("background", "radial-gradient(circle at 85% 15%, rgba(0,56,184,0.48) 0%, #07132b 55%, #040917 100%)", "important");
      if (btn) btn.innerHTML = `<span>🇺🇸 חזור לוול סטריט (US Markets)</span>`;
      renderIsraelDashboard("watch");
    } else {
      document.body.style.removeProperty("background");
      if (btn) btn.innerHTML = `${IL_FLAG_SVG}<span>עבור לבורסת תל אביב (TASE)</span>`;
      if (panel) panel.style.display = "none";
    }
  }

  // חיבור כל הלשוניות הקיימות כך שכשמצב ישראל פעיל הן מציגות מיד את הנתונים של תל אביב
  document.addEventListener("click", function (ev) {
    if (!isIsraelMode) return;
    const tab = ev.target.closest(".tab-btn");
    if (!tab) return;
    const id = tab.id || "";
    if (id === "tab-div") renderIsraelDashboard("div");
    else if (id === "tab-mag7") renderIsraelDashboard("mag7");
    else if (id === "tab-sec") renderIsraelDashboard("sec");
    else if (id === "tab-arb") renderIsraelDashboard("arb");
    else renderIsraelDashboard("watch");
  }, true);

  mountFlagSwitcher();
  setInterval(mountFlagSwitcher, 450);
})();
