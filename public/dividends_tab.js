(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;
  const DIV_50 = [
    ["AWR","American States Water",72,2.35,1.86,"תשתיות מים"],["DOV","Dover Corp",71,1.15,2.08,"תעשייה"],
    ["GPC","Genuine Parts",70,3.35,4.12,"חלפי רכב"],["PG","Procter & Gamble",70,2.45,4.10,"צריכה בסיסית"],
    ["PH","Parker-Hannifin",70,1.05,6.60,"תעשייה"],["NWN","Northwest Natural",70,4.85,1.96,"אנרגיה וגז"],
    ["EMR","Emerson Electric",69,1.75,2.12,"אוטומציה"],["MMM","3M Company",68,2.15,2.92,"תעשייה"],
    ["CINF","Cincinnati Financial",66,2.40,3.36,"ביטוח"],["KO","Coca-Cola",64,3.10,2.04,"משקאות"],
    ["JNJ","Johnson & Johnson",64,3.25,5.04,"בריאות"],["CL","Colgate-Palmolive",63,2.25,2.04,"צריכה בסיסית"],
    ["NDSN","Nordson Corp",63,1.30,3.12,"תעשייה"],["LOW","Lowe's Companies",62,1.95,4.68,"קמעונאות"],
    ["HRL","Hormel Foods",60,3.65,1.16,"מזון"],["TR","Tootsie Roll",60,1.15,0.36,"מזון"],
    ["FRT","Federal Realty",59,4.15,4.44,"נדל\"ן מניב"],["SWK","Stanley Black & Decker",59,3.85,3.28,"כלים ותעשייה"],
    ["SJW","SJW Group",59,3.05,1.64,"תשתיות מים"],["CBSH","Commerce Bancshares",58,1.85,1.12,"בנקאות"],
    ["ABM","ABM Industries",58,1.90,1.02,"שירותים"],["CWT","California Water",58,2.35,1.16,"תשתיות מים"],
    ["FUL","H.B. Fuller",57,1.35,0.92,"כימיקלים"],["MO","Altria Group",56,7.45,4.16,"צריכה"],
    ["SYY","Sysco Corp",56,2.85,2.12,"הפצת מזון"],["BKH","Black Hills Corp",56,4.45,2.64,"תשתיות"],
    ["MSA","MSA Safety",55,1.25,2.08,"בטיחות"],["GWW","W.W. Grainger",55,0.85,8.40,"אספקה לתעשייה"],
    ["TGT","Target Corp",55,3.35,4.52,"קמעונאות"],["ABBV","AbbVie Inc.",54,3.45,6.56,"ביופארמה"],
    ["PEP","PepsiCo",54,3.55,5.48,"מזון ומשקאות"],["KMB","Kimberly-Clark",54,3.75,4.96,"צריכה בסיסית"],
    ["BDX","Becton Dickinson",54,1.85,4.16,"ציוד רפואי"],["PPG","PPG Industries",54,2.25,2.76,"חומרי גלם"],
    ["WMT","Walmart",53,0.95,0.94,"קמעונאות"],["LEG","Leggett & Platt",53,2.10,0.24,"תעשייה"],
    ["NUE","Nucor Corp",53,1.65,2.20,"פלדה ומתכות"],["SPGI","S&P Global",53,0.78,3.76,"פיננסים ודירוג"],
    ["ADM","Archer-Daniels-Midland",53,3.95,2.04,"חקלאות ומזון"],["ITW","Illinois Tool Works",52,2.35,6.08,"תעשייה"],
    ["ADP","Automatic Data Proc.",51,2.15,6.16,"טכנולוגיה ושכר"],["MCD","McDonald's",49,2.40,7.08,"מסעדנות"],
    ["MDT","Medtronic",48,3.30,2.84,"ציוד רפואי"],["BEN","Franklin Resources",45,5.85,1.28,"ניהול השקעות"],
    ["AFL","Aflac Inc.",43,2.25,2.32,"ביטוח"],["XOM","Exxon Mobil",43,3.40,3.96,"אנרגיה"],
    ["TROW","T. Rowe Price",39,4.55,5.04,"ניהול השקעות"],["CVX","Chevron Corp",39,4.35,6.84,"אנרגיה"],
    ["CAT","Caterpillar Inc.",32,1.55,5.64,"ציוד כבד"],["O","Realty Income",31,5.65,3.22,"נדל\"ן מניב"]
  let btn = document.getElementById("tab-div") || document.createElement("button");
  btn.id = "tab-div"; btn.className = "tab-btn"; btn.textContent = "💰 מניות דיבידנד (50)";
  if (!btn.parentNode) tabs.appendChild(btn);

  let panel = document.getElementById("v-div") || document.createElement("div");
  panel.id = "v-div"; panel.className = "panel"; panel.style.display = "none";
  if (!panel.parentNode) tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  panel.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
    <div><h2 style="color:#fff;margin:0;font-size:1.05rem">💰 50 מניות הדיבידנד הוותיקות (Dividend Kings & Aristocrats)</h2><small style="color:#8e8e93">לחץ על חברה לפתיחת הגרף החי</small></div>
    <div style="display:flex;align-items:center;gap:8px"><input id="div-search" placeholder="🔍 סנן שם / סימול / סקטור..." style="background:#1c1d22;border:1px solid #3f3f46;color:#fff;padding:6px 10px;border-radius:9px;font-size:.8rem;outline:none;width:190px"><span id="div-clk" style="color:#30d158;font-family:monospace;font-size:.76rem;font-weight:800">● חי</span></div>
  </div>
  <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;max-height:620px"><table class="ext-tbl"><thead><tr><th>#</th><th>חברה</th><th>ותק</th><th>תשואה</th><th>שנתי</th><th>שער ($)</th><th>שווי (₪)</th><th>שינוי</th><th>סקטור</th></tr></thead><tbody id="div-body"></tbody></table></div>`;

  const cache = {};
  function draw(qStr) {
    const tb = document.getElementById("div-body"); if (!tb) return;
    const fx = typeof window.getIlsRate === "function" ? window.getIlsRate() : (window.ils || 3.3642);
    const q = (qStr || "").trim().toLowerCase();
    tb.innerHTML = DIV_50.map((m, i) => ({ ...m, idx: i + 1 })).filter(m => !q || m.sym.toLowerCase().includes(q) || m.name.toLowerCase().includes(q) || m.sec.toLowerCase().includes(q)).map(m => {
      const l = cache[m.sym] || { p: 0, prev: 0 };
      const c = (l.p && l.prev) ? ((l.p / l.prev - 1) * 100) : 0;
      const clr = c >= 0 ? "#30d158" : "#ff453a";
      const bg = typeof window.getTickerBadge === "function" ? window.getTickerBadge(m.sym) : "";
      return `<tr style="cursor:pointer" onclick="window.openStockChart('${m.sym}')">
        <td style="color:#8e8e93;font-family:monospace">${m.idx}</td>
        <td><div style="display:inline-flex;align-items:center;gap:8px">${bg}<div><b style="color:#fff;font-family:monospace;display:block">${m.sym}</b><small style="color:#94a3b8;font-size:.7rem">${m.name}</small></div></div></td>
        <td><span style="background:rgba(250,204,21,.16);border:1px solid rgba(250,204,21,.5);color:#facc15;padding:2px 7px;border-radius:7px;font-weight:900;font-size:.76rem">🏆 ${m.years} שנ׳</span></td>
        <td style="color:${m.yld >= 4 ? "#facc15" : "#30d158"};font-family:monospace;font-weight:900;direction:ltr">${m.yld.toFixed(2)}%</td>
        <td style="color:#fff;font-family:monospace;direction:ltr">$${m.ann.toFixed(2)}</td>
        <td><b style="color:#fff;font-family:monospace">${l.p ? "$" + l.p.toFixed(2) : "⏳"}</b></td>
        <td style="color:#fff;font-weight:800;font-family:monospace">${l.p ? "₪" + (l.p * fx).toFixed(2) : "—"}</td>
        <td style="color:${clr};font-family:monospace;font-weight:900;direction:ltr;unicode-bidi:isolate">${l.p ? ((c >= 0 ? "+" : "") + c.toFixed(2) + "%") : "—"}</td>
        <td style="color:#cbd5e1;font-size:.76rem">${m.sec}</td>
      </tr>`;
    }).join("");
  }

  window.renderDividends = async function () {
    const inp = document.getElementById("div-search");
    draw(inp ? inp.value : "");
    for (let i = 0; i < DIV_50.length; i += 10) {
      await Promise.all(DIV_50.slice(i, i + 10).map(async item => {
        try {
          const q = await (await fetch("/api/live?symbol=" + item.sym + "&t=" + Date.now())).json();
          if (q && q.price) cache[item.sym] = { p: Number(q.price), prev: Number(q.prev) || 0 };
        } catch {}
      }));
      draw(inp ? inp.value : "");
    }
    const clk = document.getElementById("div-clk");
    if (clk) clk.textContent = "● " + new Date().toLocaleTimeString("he-IL");
  };

  const sInp = document.getElementById("div-search");
  if (sInp) sInp.oninput = () => draw(sInp.value);

  btn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem", "v-mag7", "v-watch", "v-div"].forEach(id => { const p = document.getElementById(id); if (p) p.style.display = "none"; });
    panel.style.display = "block";
    window.renderDividends();
  };
  document.querySelectorAll(".tab-btn").forEach(b => { if (b.id !== "tab-div") b.addEventListener("click", () => { panel.style.display = "none"; }); });
})();
