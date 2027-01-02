(function(){
  const tabs=document.querySelector(".tabs");if(!tabs)return;
  const DIV_50=[["AWR","American States Water",72,2.35,1.86,"תשתיות מים"],["DOV","Dover Corp",71,1.15,2.08,"תעשייה"],["GPC","Genuine Parts",70,3.35,4.12,"חלפי רכב"],["PG","Procter & Gamble",70,2.45,4.1,"צריכה בסיסית"],["PH","Parker-Hannifin",70,1.05,6.6,"תעשייה"],["NWN","Northwest Natural",70,4.85,1.96,"אנרגיה וגז"],["EMR","Emerson Electric",69,1.75,2.12,"אוטומציה"],["MMM","3M Company",68,2.15,2.92,"תעשייה"],["CINF","Cincinnati Financial",66,2.4,3.36,"ביטוח"],["KO","Coca-Cola",64,3.1,2.04,"משקאות"],["JNJ","Johnson & Johnson",64,3.25,5.04,"בריאות"],["CL","Colgate-Palmolive",63,2.25,2.04,"צריכה בסיסית"],["NDSN","Nordson Corp",63,1.3,3.12,"תעשייה"],["LOW","Lowe's Companies",62,1.95,4.68,"קמעונאות"],["HRL","Hormel Foods",60,3.65,1.16,"מזון"],["TR","Tootsie Roll",60,1.15,0.36,"מזון"],["FRT","Federal Realty",59,4.15,4.44,"נדל\"ן מניב"],["SWK","Stanley Black & Decker",59,3.85,3.28,"כלים ותעשייה"],["SJW","SJW Group",59,3.05,1.64,"תשתיות מים"],["CBSH","Commerce Bancshares",58,1.85,1.12,"בנקאות"],["ABM","ABM Industries",58,1.9,1.02,"שירותים"],["CWT","California Water",58,2.35,1.16,"תשתיות מים"],["FUL","H.B. Fuller",57,1.35,0.92,"כימיקלים"],["MO","Altria Group",56,7.45,4.16,"צריכה"],["SYY","Sysco Corp",56,2.85,2.12,"הפצת מזון"],["BKH","Black Hills Corp",56,4.45,2.64,"תשתיות"],["MSA","MSA Safety",55,1.25,2.08,"בטיחות"],["GWW","W.W. Grainger",55,0.85,8.4,"אספקה לתעשייה"],["TGT","Target Corp",55,3.35,4.52,"קמעונאות"],["ABBV","AbbVie Inc.",54,3.45,6.56,"ביופארמה"],["PEP","PepsiCo",54,3.55,5.48,"מזון ומשקאות"],["KMB","Kimberly-Clark",54,3.75,4.96,"צריכה בסיסית"],["BDX","Becton Dickinson",54,1.85,4.16,"ציוד רפואי"],["PPG","PPG Industries",54,2.25,2.76,"חומרי גלם"],["WMT","Walmart",53,0.95,0.94,"קמעונאות"],["LEG","Leggett & Platt",53,2.1,0.24,"תעשייה"],["NUE","Nucor Corp",53,1.65,2.2,"פלדה ומתכות"],["SPGI","S&P Global",53,0.78,3.76,"פיננסים ודירוג"],["ADM","Archer-Daniels-Midland",53,3.95,2.04,"חקלאות ומזון"],["ITW","Illinois Tool Works",52,2.35,6.08,"תעשייה"],["ADP","Automatic Data Proc.",51,2.15,6.16,"טכנולוגיה ושכר"],["MCD","McDonald's",49,2.4,7.08,"מסעדנות"],["MDT","Medtronic",48,3.3,2.84,"ציוד רפואי"],["BEN","Franklin Resources",45,5.85,1.28,"ניהול השקעות"],["AFL","Aflac Inc.",43,2.25,2.32,"ביטוח"],["XOM","Exxon Mobil",43,3.4,3.96,"אנרגיה"],["TROW","T. Rowe Price",39,4.55,5.04,"ניהול השקעות"],["CVX","Chevron Corp",39,4.35,6.84,"אנרגיה"],["CAT","Caterpillar Inc.",32,1.55,5.64,"ציוד כבד"],["O","Realty Income",31,5.65,3.22,"נדל\"ן מניב"],["NEE","NextEra Energy",29,3.15,2.26,"אנרגיה מתחדשת"],["ROP","Roper Technologies",29,0.62,3.3,"תוכנה ותעשייה"],["LIN","Linde plc",29,1.35,6,"גזים תעשייתיים"],["FAST","Fastenal",28,2.25,1.76,"תעשייה"],["CBOE","Cboe Global Markets",15,1.3,2.52,"בורסות"],["HD","Home Depot",16,2.35,9.2,"קמעונאות"],["UNH","UnitedHealth Group",15,1.65,8.4,"ביטוח בריאות"],["TXN","Texas Instruments",21,2.85,5.44,"שבבים"],["LMT","Lockheed Martin",22,2.75,13.2,"ביטחון ותעופה"],["BLK","BlackRock",16,2.15,20.4,"ניהול נכסים"],["COST","Costco Wholesale",20,0.55,5.2,"קמעונאות"],["AMGN","Amgen Inc.",14,3.1,9.52,"ביוטכנולוגיה"],["QCOM","Qualcomm",22,2.1,3.4,"שבבים ותקשורת"],["MSFT","Microsoft",23,0.75,3.32,"טכנולוגיה"],["V","Visa Inc.",16,0.75,2.36,"תשלומים"],["MA","Mastercard",13,0.58,3.04,"תשלומים"],["AAPL","Apple Inc.",13,0.45,1,"טכנולוגיה"],["AVGO","Broadcom Inc.",14,1.25,2.36,"שבבים ו-AI"],["JPM","JPMorgan Chase",14,2.15,5,"בנקאות"],["UPS","United Parcel Service",16,4.95,6.56,"לוגיסטיקה"],["META","Meta Platforms",2,0.35,2.08,"טכנולוגיה ו-AI"],["GOOGL","Alphabet Inc.",2,0.45,0.8,"טכנולוגיה ו-AI"],["NVDA","NVIDIA Corp",9,0.03,0.04,"שבבים ו-AI"],["CRM","Salesforce",2,0.55,1.64,"תוכנה וענן"],["T","AT&T Inc.",4,5.15,1.11,"תקשורת"],["VZ","Verizon",9,6.25,2.71,"תקשורת"],["SCHD","Schwab US Dividend ETF",9,3.55,1.02,"תעודת דיבידנד"],["JEPI","JPMorgan Equity Premium",5,7.45,4.35,"הכנסה חודשית"],["JEPQ","JPMorgan Nasdaq Equity",4,9.15,5.12,"הכנסה חודשית נאסד\"ק"],["MAIN","Main Street Capital",5,5.85,2.94,"השקעות והכנסה"]].map(([sym,name,years,yld,ann,sec])=>({sym,name,years,yld,ann,sec}));
  let btn=document.getElementById("tab-div")||document.createElement("button");
  btn.id="tab-div";btn.className="tab-btn";btn.textContent="💰 מניות דיבידנד (80)";
  if(!btn.parentNode)tabs.appendChild(btn);
  let panel=document.getElementById("v-div")||document.createElement("div");
  panel.id="v-div";panel.className="panel";panel.style.display="none";
  if(!panel.parentNode)tabs.parentNode.insertBefore(panel,document.getElementById("view-arb"));
  panel.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
    <div><h2 style="color:#fff;margin:0;font-size:1.05rem">💰 80 מניות וקרנות הדיבידנד המובילות (1 עד 72 שנות חלוקה) (Dividend Kings & Aristocrats)</h2><small style="color:#8e8e93">לחץ על חברה לפתיחת הגרף החי</small></div>
    <div style="display:flex;align-items:center;gap:8px"><input id="div-search" placeholder="🔍 סנן שם / סימול / סקטור..." style="background:#1c1d22;border:1px solid #3f3f46;color:#fff;padding:6px 10px;border-radius:9px;font-size:.8rem;outline:none;width:190px"><span id="div-clk" style="color:#30d158;font-family:monospace;font-size:.76rem;font-weight:800">● חי</span></div>
  </div>
  <div id="div-year-tabs" style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px 0"><button data-min="0" data-max="999" style="background:#2c2c2e;border:1.5px solid #facc15;color:#fff;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">📋 הכל (80)</button><button data-min="50" data-max="999" style="background:#16181d;border:1.5px solid #2c2c2e;color:#facc15;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">👑 50+ שנים</button><button data-min="40" data-max="49" style="background:#16181d;border:1.5px solid #2c2c2e;color:#38bdf8;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">🏆 40–49 שנים</button><button data-min="30" data-max="39" style="background:#16181d;border:1.5px solid #2c2c2e;color:#30d158;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">⭐ 30–39 שנים</button><button data-min="20" data-max="29" style="background:#16181d;border:1.5px solid #2c2c2e;color:#a855f7;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">💎 20–29 שנים</button><button data-min="10" data-max="19" style="background:#16181d;border:1.5px solid #2c2c2e;color:#fb7185;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">🚀 10–19 שנים</button><button data-min="1" data-max="9" style="background:#16181d;border:1.5px solid #2c2c2e;color:#2dd4bf;padding:6px 11px;border-radius:9px;font-size:.78rem;font-weight:900;cursor:pointer">🌱 1–9 שנים</button></div><div style="overflow-x:auto;-webkit-overflow-scrolling:touch;max-height:620px"><table class="ext-tbl"><thead><tr><th>#</th><th>חברה</th><th>רצף העלאות</th><th>תשואה</th><th>שנתי</th><th>שער ($)</th><th>שווי (₪)</th><th>שינוי</th><th>סקטור</th></tr></thead><tbody id="div-body"></tbody></table></div>`;
  const cache={};let minYears=0,maxYears=999;
  function draw(qStr){
    const tb=document.getElementById("div-body");if(!tb)return;
    const fx=typeof window.getIlsRate==="function"?window.getIlsRate():(window.ils||3.3642);
    const q=(qStr||"").trim().toLowerCase();
    tb.innerHTML=DIV_50.map((m,i)=>({...m,idx:i+1})).filter(m=>m.years>=minYears&&m.years<=maxYears&&(!q||m.sym.toLowerCase().includes(q)||m.name.toLowerCase().includes(q)||m.sec.toLowerCase().includes(q))).map(m=>{
      const l=cache[m.sym]||{p:0,prev:0},c=(l.p&&l.prev)?((l.p/l.prev-1)*100):0,clr=c>=0?"#30d158":"#ff453a";
      const bg=typeof window.getTickerBadge==="function"?window.getTickerBadge(m.sym):"";
      return `<tr style="cursor:pointer" onclick="window.openStockChart('${m.sym}')">
        <td style="color:#8e8e93;font-family:monospace">${m.idx}</td>
        <td><div style="display:inline-flex;align-items:center;gap:8px">${bg}<div><b style="color:#fff;font-family:monospace;display:block">${m.sym}</b><small style="color:#94a3b8;font-size:.7rem">${m.name}</small></div></div></td>
        <td><span style="background:rgba(250,204,21,.16);border:1px solid rgba(250,204,21,.5);color:#facc15;padding:2px 7px;border-radius:7px;font-weight:900;font-size:.76rem">📈 מעלה ${m.years} שנים ברצף</span></td>
        <td style="color:${m.yld>=4?"#facc15":"#30d158"};font-family:monospace;font-weight:900;direction:ltr">${m.yld.toFixed(2)}%</td>
        <td style="color:#fff;font-family:monospace;direction:ltr">$${m.ann.toFixed(2)}</td>
        <td><b style="color:#fff;font-family:monospace">${l.p?"$"+l.p.toFixed(2):"⏳"}</b></td>
        <td style="color:#fff;font-weight:800;font-family:monospace">${l.p?"₪"+(l.p*fx).toFixed(2):"—"}</td>
        <td style="color:${clr};font-family:monospace;font-weight:900;direction:ltr;unicode-bidi:isolate">${l.p?((c>=0?"+":"")+c.toFixed(2)+"%"):"—"}</td>
        <td style="color:#cbd5e1;font-size:.76rem">${m.sec}</td>
      </tr>`;
    }).join("");
  }
  window.renderDividends=async function(){
    const inp=document.getElementById("div-search");draw(inp?inp.value:"");
    for(let i=0;i<DIV_50.length;i+=10){
      await Promise.all(DIV_50.slice(i,i+10).map(async item=>{
        try{const q=await(await fetch("/api/live?symbol="+item.sym+"&t="+Date.now())).json();if(q&&q.price)cache[item.sym]={p:Number(q.price),prev:Number(q.prev)||0};}catch{}
      }));
      draw(inp?inp.value:"");
    }
    const clk=document.getElementById("div-clk");if(clk)clk.textContent="● "+new Date().toLocaleTimeString("he-IL");
  };
  
      document.querySelectorAll("#div-year-tabs button").forEach(yb=>{
        yb.onclick=()=>{
          minYears=Number(yb.dataset.min)||0;maxYears=Number(yb.dataset.max)||999;
          document.querySelectorAll("#div-year-tabs button").forEach(x=>{
            const act=Number(x.dataset.min)===minYears&&Number(x.dataset.max)===maxYears;
            x.style.background=act?"#2c2c2e":"#16181d";
            x.style.borderColor=act?"#facc15":"#2c2c2e";
          });
          draw(document.getElementById("div-search")?.value||"");
        };
      });
      const sInp=document.getElementById("div-search");
    if(sInp)sInp.oninput=()=>draw(sInp.value);
  btn.onclick=()=>{
    document.querySelectorAll(".tab-btn").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
    ["view-arb","view-ext","v-sec","v-ai","v-gem","v-mag7","v-watch","v-div"].forEach(id=>{const p=document.getElementById(id);if(p)p.style.display="none";});
    panel.style.display="block";window.renderDividends();
  };
  document.querySelectorAll(".tab-btn").forEach(b=>{if(b.id!=="tab-div")b.addEventListener("click",()=>{panel.style.display="none";});});
})();