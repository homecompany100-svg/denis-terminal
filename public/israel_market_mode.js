(function () {
  const IL_STOCKS = [
    { sym: "TA35.TA", name: "מדד ת״א 35", sec: "מדדים", div: 2.4 },
    { sym: "TA125.TA", name: "מדד ת״א 125", sec: "מדדים", div: 2.2 },
    { sym: "LUMI.TA", name: "בנק לאומי", sec: "בנקים", div: 4.8 },
    { sym: "POLI.TA", name: "בנק הפועלים", sec: "בנקים", div: 4.6 },
    { sym: "DSCT.TA", name: "בנק דיסקונט", sec: "בנקים", div: 3.9 },
    { sym: "MZTF.TA", name: "מזרחי טפחות", sec: "בנקים", div: 4.2 },
    { sym: "TEVA.TA", name: "טבע", sec: "פארמה", div: 0.0 },
    { sym: "ESLT.TA", name: "אלביט מערכות", sec: "ביטחון", div: 1.1 },
    { sym: "NICE.TA", name: "נייס", sec: "טכנולוגיה", div: 0.0 },
    { sym: "ICL.TA", name: "איי.סי.אל", sec: "כימיקלים", div: 5.4 },
    { sym: "BEZQ.TA", name: "בזק", sec: "תקשורת", div: 5.8 },
    { sym: "AZRG.TA", name: "קבוצת עזריאלי", sec: "נדל״ן", div: 3.2 },
    { sym: "DLEKG.TA", name: "קבוצת דלק", sec: "אנרגיה", div: 7.2 },
    { sym: "NVMI.TA", name: "נובה", sec: "שבבים", div: 0.0 },
    { sym: "CAMT.TA", name: "קמטק", sec: "שבבים", div: 0.0 }
  ];
  let isIL = false, origPill = "";
  const FLAG = `<svg viewBox="0 0 36 24" width="22" height="15" style="border-radius:3px"><rect width="36" height="24" fill="#fff"/><rect y="3" width="36" height="3.2" fill="#0038b8"/><rect y="17.8" width="36" height="3.2" fill="#0038b8"/><polygon points="18,7.2 21.8,14 14.2,14" fill="none" stroke="#0038b8" stroke-width="1.4"/><polygon points="18,16.8 21.8,10 14.2,10" fill="none" stroke="#0038b8" stroke-width="1.4"/></svg>`;

  async function renderIL(type) {
    let p = document.getElementById("israel-tase-panel");
    if (!p) {
      p = document.createElement("div"); p.id = "israel-tase-panel";
      p.style.cssText = "background:rgba(7,18,42,0.94);border:1.5px solid #38bdf8;border-radius:20px;padding:14px;margin-top:10px;direction:rtl";
      const tabs = document.querySelector(".tabs");
      if (tabs) tabs.parentNode.insertBefore(p, tabs.nextSibling);
    }
    p.style.display = "block";
    let list = type === "div" ? IL_STOCKS.filter(x => x.div > 0).sort((a, b) => b.div - a.div) : type === "mag7" ? IL_STOCKS.slice(2, 10) : IL_STOCKS;
    p.innerHTML = `<b style="color:#38bdf8;display:block;margin-bottom:8px">🇮🇱 בורסת תל אביב (TASE) • זמן אמת</b><div id="il-rows" style="display:flex;flex-direction:column;gap:7px">טוען...</div>`;
    const qs = await Promise.all(list.map(async it => {
      try {
        const r = await (await fetch("/api/live?symbol=" + encodeURIComponent(it.sym) + "&range=1d&interval=5m")).json();
        const raw = Number(r.price) || 0, prev = Number(r.prev) || raw;
        return { ...it, nis: raw > 500 ? raw / 100 : raw, pct: prev ? ((raw / prev - 1) * 100) : 0 };
      } catch { return { ...it, nis: 0, pct: 0 }; }
    }));
    const ta35 = qs.find(x => x.sym === "TA35.TA")?.pct || 0;
    const box = document.getElementById("il-rows");
    if (box) box.innerHTML = qs.map(q => `<div onclick="window.openUnifiedProChart('${q.sym}')" style="display:flex;justify-content:space-between;align-items:center;background:#0e1d3d;border:1px solid rgba(56,189,248,0.3);padding:10px 12px;border-radius:12px;cursor:pointer"><div><b style="color:#fff">${q.name}</b> <small style="color:#38bdf8">(${q.sym})</small><br><small style="color:#94a3b8">${type === "div" ? "דיבידנד: " + q.div + "%" : type === "arb" ? "פער מת״א 35: " + (q.pct - ta35).toFixed(2) + "%" : q.sec}</small></div><div style="text-align:left;direction:ltr"><b style="color:#fff">₪${q.nis.toFixed(2)}</b><div style="color:${q.pct >= 0 ? "#30d158" : "#ff453a"};font-size:.78rem">${q.pct >= 0 ? "▲ +" : "▼ "}${q.pct.toFixed(2)}%</div></div></div>`).join("");
  }

  function toggleIL() {
    isIL = !isIL;
    const btn = document.getElementById("il-us-market-toggle");
    const p = document.getElementById("israel-tase-panel");
    const pill = Array.from(document.querySelectorAll("#exact-header div")).find(d => d.textContent.includes("US MARKETS") || d.textContent.includes("TEL AVIV"));
    const sub = Array.from(document.querySelectorAll("#exact-header div")).find(d => d.textContent.includes("WALL ST") || d.textContent.includes("בורסת תל אביב"));
    document.body.classList.toggle("il-market-active", isIL);

    const bUs = document.getElementById("sw-us"), bIl = document.getElementById("sw-il");
    if (bUs && bIl) {
      bUs.style.background = !isIL ? "linear-gradient(135deg,#1e3a8a,#7f1d1d)" : "transparent";
      bUs.style.borderColor = !isIL ? "#fde047" : "transparent";
      bUs.style.color = !isIL ? "#fff" : "#94a3b8";
      bIl.style.background = isIL ? "linear-gradient(135deg,#0038b8,#0369a1)" : "transparent";
      bIl.style.borderColor = isIL ? "#7dd3fc" : "transparent";
      bIl.style.color = isIL ? "#fff" : "#94a3b8";
    }
    if (isIL) {
      if (pill) {
        if (!origPill) origPill = pill.innerHTML;
        pill.style.cssText = "display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#0038b8,#1e40af,#0038b8);border:1.5px solid #ffffff;color:#ffffff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px;box-shadow:0 4px 16px rgba(0,56,184,0.8)";
        pill.innerHTML = FLAG + " <span style=\"color:#fde047\">✡</span> <span>TEL AVIV STOCK EXCHANGE (TASE)</span> <span style=\"color:#fde047\">✡</span> " + FLAG;
      }
      if (sub) sub.innerHTML = "✦ <span style=\"color:#e2e8f0\">הבית הפיננסי • בורסת תל אביב</span> ✦";
      if (btn) btn.innerHTML = "<span>🇺🇸 חזור לוול סטריט (US Markets)</span>";
      renderIL("watch");
    } else {
      if (pill && origPill) {
        pill.style.cssText = "display:inline-flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:linear-gradient(90deg,#1e3a8a,#7f1d1d);border:1px solid rgba(250,204,21,0.75);color:#fff;font-family:monospace;font-size:.73rem;font-weight:900;letter-spacing:1.3px";
        pill.innerHTML = origPill;
      }
      if (sub) sub.innerHTML = "✦ <span style=\"color:#e2e8f0\">הבית הפיננסי • WALL ST</span> ✦";
      if (btn) btn.innerHTML = FLAG + "<span>עבור לבורסת ישראל (TASE)</span>";
      if (p) p.style.display = "none";
    }
  }

  setInterval(() => {
    const h = document.getElementById("exact-header");
    if (!h || document.getElementById("top-market-switch")) return;
    const oldBtn = document.getElementById("il-us-market-toggle");
    if (oldBtn) oldBtn.remove();

    const US_F = `<svg viewBox="0 0 36 24" width="18" height="12" style="border-radius:2px"><rect width="36" height="24" fill="#b91c1c"/><path d="M0 4h36M0 9h36M0 14h36M0 19h36" stroke="#fff" stroke-width="2"/><rect width="15" height="13" fill="#1e3a8a"/></svg>`;
    const bar = document.createElement("div");
    bar.id = "top-market-switch";
    bar.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;max-width:340px;background:rgba(7,12,24,0.85);padding:4px;border-radius:99px;border:1px solid rgba(250,204,21,0.45);margin-bottom:4px";
    bar.innerHTML = `
      <button id="sw-us" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:99px;border:1px solid #fde047;background:linear-gradient(135deg,#1e3a8a,#7f1d1d);color:#fff;font-weight:900;font-size:.78rem;cursor:pointer">${US_F}<span>וול סטריט</span></button>
      <button id="sw-il" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:99px;border:1px solid transparent;background:transparent;color:#94a3b8;font-weight:900;font-size:.78rem;cursor:pointer">${FLAG}<span>תל אביב</span></button>
    `;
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

// סרגל 3 מדדי הדגל של בורסת תל אביב (ת"א 35, ת"א 125, ת"א 90) בראש המסך הישראלי
(function () {
  const IL_INDICES = [
    { sym: "TA35.TA", label: "TA-35 • ת״א 35" },
    { sym: "TA125.TA", label: "TA-125 • ת״א 125" },
    { sym: "TA90.TA", label: "TA-90 • ת״א 90" }
  ];

  async function syncTelAvivIndexBar() {
    const isIL = document.body.classList.contains("il-market-active");
    let bar = document.getElementById("il-idx-bar");

    if (!isIL) {
      if (bar) bar.style.display = "none";
      return;
    }

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "il-idx-bar";
      bar.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;position:relative;z-index:2;direction:rtl";
      bar.innerHTML = IL_INDICES.map(idx => `
        <div id="il-idx-${idx.sym.replace('.','_')}" onclick="window.openUnifiedProChart('${idx.sym}')" style="background:linear-gradient(180deg,rgba(16,38,84,0.95) 0%,rgba(8,19,44,0.98) 100%);border:1.5px solid rgba(125,211,252,0.45);border-radius:14px;padding:10px 8px;text-align:center;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,0.75),inset 0 1px 0 rgba(255,255,255,0.2)">
          <div style="color:#7dd3fc;font-size:.66rem;font-weight:900;letter-spacing:.3px;margin-bottom:3px">${idx.label}</div>
          <div class="il-idx-px" style="color:#ffffff;font-family:monospace;font-size:.92rem;font-weight:900;direction:ltr">--</div>
          <div class="il-idx-chg" style="color:#94a3b8;font-family:monospace;font-size:.72rem;font-weight:900;margin-top:2px;direction:ltr">--</div>
        </div>
      `).join("");

      const anchor = document.getElementById("idx-bar") || document.querySelector(".idx-row") || document.querySelector(".tabs");
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(bar, anchor);
      }
    }
    bar.style.display = "grid";

    if (bar.dataset.loading === "1" && Date.now() - Number(bar.dataset.at || 0) < 15000) return;
    bar.dataset.loading = "1";
    bar.dataset.at = String(Date.now());

    for (const idx of IL_INDICES) {
      try {
        const r = await (await fetch("/api/live?symbol=" + encodeURIComponent(idx.sym) + "&range=1d&interval=5m")).json();
        const px = Number(r.price) || 0;
        const prev = Number(r.prev) || px;
        const pct = prev ? ((px / prev - 1) * 100) : 0;
        const up = pct >= 0;
        const card = document.getElementById("il-idx-" + idx.sym.replace(".", "_"));
        if (card && px > 0) {
          card.querySelector(".il-idx-px").textContent = px.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          const chgEl = card.querySelector(".il-idx-chg");
          chgEl.textContent = (up ? "▲ +" : "▼ ") + pct.toFixed(2) + "%";
          chgEl.style.color = up ? "#30d158" : "#ff453a";
        }
      } catch {}
    }
  }

  setInterval(syncTelAvivIndexBar, 400);
})();
