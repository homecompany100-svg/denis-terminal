window.act="NVDA",pair="AMD",ils=3.65;
const TH={NVDA:["#76b900","#050810"],AMD:["#ef4444","#fff"],AVGO:["#f59e0b","#050810"],TSM:["#0284c7","#fff"],ASML:["#3b82f6","#fff"],MSFT:["#10b981","#050810"],META:["#6366f1","#fff"],GOOGL:["#eab308","#050810"],QQQ:["#a855f7","#fff"],SOXX:["#14b8a6","#050810"],SMH:["#f43f5e","#fff"]};
window.sw=t=>{document.getElementById("view-arb").style.display=t==="arb"?"flex":"none";document.getElementById("view-ext").style.display=t==="ext"?"block":"none";document.getElementById("t-arb").classList.toggle("active",t==="arb");document.getElementById("t-ext").classList.toggle("active",t==="ext");if(t==="ext")ext();};
window.pick=s=>{act=s;if(s!=="NVDA")pair=s;live(s);run();};
async function fx(){return;try{const f=await(await fetch("/api/fx")).json();if(f.usd&&f.usd.price){ils=f.usd.price;document.getElementById("fx-usd").textContent="USD/ILS ₪"+ils.toFixed(4);}if(f.eur&&f.eur.price)document.getElementById("fx-eur").textContent="EUR/ILS ₪"+f.eur.price.toFixed(4);if(f.eu&&f.eu.price)document.getElementById("fx-eu").textContent="EUR/USD $"+f.eu.price.toFixed(4);}catch(e){}}
window._curSym="NVDA";async function live(s){if(s)window._curSym=s;s=window._curSym;try{const srtEl=document.getElementById("srt");if(srtEl)srtEl.textContent="רמות תמיכה והתנגדות (Support & Resistance): "+s;const d=await(await fetch("/api/live?symbol="+s)).json(),p=d.price||0,c=d.prev?((p/d.prev-1)*100):0,clr=c>=0?"#34d399":"#fb7185";const ltEl=document.getElementById("lt");ltEl.style.color="#ffffff";ltEl.innerHTML="מחיר חי: <span style=color:#ffffff>"+s+" $"+p.toFixed(2)+"</span> <span style=color:"+clr+";direction:ltr;unicode-bidi:isolate>("+(c>=0?"+":"")+c.toFixed(2)+"%)</span>";document.getElementById("ieq").textContent="שווי בשקלים: ₪"+(p*ils).toFixed(2);document.getElementById("lst").innerHTML='<div class="st"><small>אחרון</small><br><b style="color:'+clr+'">$'+p.toFixed(2)+' / <span style=color:#ffffff>₪'+(p*ils).toFixed(2)+'</span></b></div><div class="st"><small>סגירה</small><br><b>$'+(d.prev||0).toFixed(2)+'</b></div><div class="st"><small>גבוה</small><br><b style="color:#34d399">$'+(d.high||0).toFixed(2)+'</b></div><div class="st"><small>נמוך</small><br><b style="color:#fb7185">$'+(d.low||0).toFixed(2)+'</b></div>';if(d.pts&&d.pts.length>2){const pts=d.pts.slice(-60),all=pts.flatMap(x=>[x.h||x.c,x.l||x.c]),mn=Math.min(...all),mx=Math.max(...all)||mn+1,toY=v=>188-((v-mn)/(mx-mn))*162,w=635/pts.length;const gr=[0,0.5,1].map(r=>{const val=mx-r*(mx-mn),y=26+r*162;return '<line x1="65" y1="'+y+'" x2="705" y2="'+y+'" stroke="#162033"/><text x="60" y="'+(y+4)+'" fill="#94a3b8" font-size="11" font-family="monospace" text-anchor="end">$'+val.toFixed(2)+'</text>';}).join("");const ly=toY(pts.at(-1).c),ll='<line x1="65" y1="'+ly+'" x2="705" y2="'+ly+'" stroke="'+clr+'" stroke-dasharray="4"/><rect x="4" y="'+(ly-9)+'" width="58" height="18" rx="4" fill="'+clr+'"/><text x="33" y="'+(ly+4)+'" fill="#040812" font-size="10.5" font-weight="900" font-family="monospace" text-anchor="middle">$'+pts.at(-1).c.toFixed(2)+'</text>';const cs=pts.map((pt,i)=>{const x=68+i*w+w/2,o=pt.o||pt.c,cl=pt.c,col=cl>=o?"#10b981":"#f43f5e",yT=toY(Math.max(o,cl)),yB=Math.max(yT+2.5,toY(Math.min(o,cl)));return '<line x1="'+x+'" y1="'+toY(pt.h||cl)+'" x2="'+x+'" y2="'+toY(pt.l||cl)+'" stroke="'+col+'"/><rect x="'+(x-w*0.34)+'" y="'+yT+'" width="'+(w*0.68)+'" height="'+(yB-yT)+'" fill="'+col+'"/>';}).join("");document.getElementById("csvg").innerHTML=gr+cs+ll;}}catch(e){}}
async function run(){try{const d=await(await fetch("/api/board")).json(),all=[{symbol:"NVDA",price:d.nvda.price,changePct:d.nvda.changePct},...(d.pairs||[])];document.getElementById("cards").innerHTML=all.map(x=>{const up=(x.changePct||0)>=0,[bg,fg]=TH[x.symbol]||["#38bdf8","#050810"];return '<div class="card '+(x.symbol===act?'sel':'')+'" onclick="pick(\''+x.symbol+'\')"><div style="display:flex;justify-content:space-between;font-size:.68rem"><span class="pct '+(up?'up':'dn')+'">'+(up?'+':'')+(x.changePct||0).toFixed(2)+'%</span><span>'+x.symbol+'</span></div><div class="medal" style="background:'+bg+';color:'+fg+'">'+x.symbol+'</div><div style="font-size:1.1rem;font-weight:900;font-family:monospace">$'+(x.price||0).toFixed(2)+'</div></div>';}).join("");const srt=[...(d.pairs||[])].sort((a,b)=>Math.abs(b.z||0)-Math.abs(a.z||0));document.getElementById("sigs").innerHTML=srt.map(p=>{const z=p.z||0,pct=Math.min(100,Math.max(10,(Math.abs(z)/2.2)*100)),b=z<=-1.49?'<span class="long">▲ LONG</span>':z>=1.49?'<span class="short">▼ SHORT</span>':'<span class="wait">ניטרלי</span>';return '<div class="sig" onclick="pick(\''+p.symbol+'\')"><span><b>NVDA/'+p.symbol+'</b> (Z:'+z.toFixed(2)+')</span><div class="bar-w"><div class="bar-f" style="width:'+pct+'%;background:'+(z<=0?"#10b981":"#f43f5e")+'"></div></div>'+b+'</div>';}).join("");const p=srt.find(x=>x.symbol===pair)||srt[0];if(p&&p.history){document.getElementById("zt").textContent="עקומת Z-Score: NVDA / "+p.symbol;document.getElementById("zval").textContent="Z: "+p.z.toFixed(2)+" | GAP: "+p.gapPct.toFixed(2)+"%";const zs=p.history.slice(-75).map(i=>i.z||0),mn=Math.min(-2.2,...zs),mx=Math.max(2.2,...zs),toY=y=>120-((y-mn)/(mx-mn))*105;let seg="";for(let i=1;i<zs.length;i++)seg+='<line x1="'+(15+((i-1)/(zs.length-1))*690)+'" y1="'+toY(zs[i-1])+'" x2="'+(15+(i/(zs.length-1))*690)+'" y2="'+toY(zs[i])+'" stroke="'+((zs[i]+zs[i-1])/2<=0?"#10b981":"#f43f5e")+'" stroke-width="2.5"/>';document.getElementById("zsvg").innerHTML='<line x1="15" y1="'+toY(0)+'" x2="705" y2="'+toY(0)+'" stroke="#334155"/>'+seg;}document.getElementById("clk").textContent="LIVE • "+new Date().toLocaleTimeString("he-IL");}catch(e){}}
async function ext(){try{const raw=await(await fetch("/api/extended")).json();let list=Array.isArray(raw)?raw:(raw.items||raw.stocks||raw.data||[]);if(!list.length){const b=await(await fetch("/api/board")).json();const syms=["NVDA",...(b.pairs||[]).map(x=>x.symbol)];for(const s of syms){const q=await(await fetch("/api/live?symbol="+s)).json();list.push({symbol:s,price:q.price,prev:q.prev,low:q.low,high:q.high,vol:q.vol,post:q.post,postChg:q.postChg,pre:q.pre,preChg:q.preChg,state:q.state});}}const sm={REGULAR:"🟢 מסחר רגיל פעיל",POST:"🌙 מסחר מאוחר",PRE:"🌅 טרום-מסחר",CLOSED:"🔴 סגור"};if(list[0]&&list[0].state)document.getElementById("mst").textContent=sm[list[0].state]||list[0].state;document.getElementById("ebody").innerHTML=list.map(m=>{const p=m.price||0,c=m.prev?((p/m.prev-1)*100):0,pc=m.postChg||0,prc=m.preChg||0;return "<tr style=cursor:pointer onclick=\"sw('arb');pick('"+m.symbol+"')\"><td><b>"+m.symbol+"</b></td><td><b>$"+p.toFixed(2)+"</b></td><td style=color:#ffffff;font-weight:800>₪"+(p*ils).toFixed(2)+"</td><td style=color:"+(c>=0?"#34d399":"#fb7185")+";direction:ltr>"+(c>=0?"+":"")+c.toFixed(2)+"%</td><td style=direction:ltr>"+(m.post?"$"+m.post.toFixed(2)+" ("+(pc>=0?"+":"")+pc.toFixed(2)+"%)":"—")+"</td><td style=direction:ltr>"+(m.pre?"$"+m.pre.toFixed(2)+" ("+(prc>=0?"+":"")+prc.toFixed(2)+"%)":"—")+"</td><td style=direction:ltr>$"+(m.low||0).toFixed(2)+"-$"+(m.high||0).toFixed(2)+"</td><td>"+(m.vol?(m.vol/1e6).toFixed(2)+"M":"—")+"</td><td style=color:#38bdf8>"+(m.vol?Math.round(m.vol/23400).toLocaleString()+"/שנ׳":"—")+"</td></tr>";}).join("");}catch(e){console.error(e);}}
fx();live("NVDA");run();setInterval(()=>{fx();live(window._curSym);run();if(document.getElementById("view-ext").style.display==="block")ext();},10000);

const _origRun = run;
run = async function() {
  await _origRun();
  try {
    const d = await (await fetch("/api/board")).json();
    const p = (d.pairs || []).find(x => x.symbol === pair) || d.pairs?.[0];
    if (!p || !p.history) return;
    const h = p.history.slice(-75);
    const n0 = h[0].nvda || h[0].x || 1, p0 = h[0].pair || h[0].y || 1;
    const nNorm = h.map(i => ((i.nvda || i.x || n0) / n0 - 1) * 100);
    const pNorm = h.map(i => ((i.pair || i.y || p0) / p0 - 1) * 100);
    const all = [...nNorm, ...pNorm], mn = Math.min(...all), mx = Math.max(...all) || mn + 1;
    const toY = v => 135 - ((v - mn) / (mx - mn)) * 112;
    const nPts = nNorm.map((v, i) => (15 + (i / (h.length - 1)) * 690) + "," + toY(v)).join(" ");
    const pPts = pNorm.map((v, i) => (15 + (i / (h.length - 1)) * 690) + "," + toY(v)).join(" ");
    const nLast = nNorm.at(-1), pLast = pNorm.at(-1);
    document.getElementById("cmpt").textContent = "השוואת ביצועים: NVDA מול " + p.symbol + " (75 ימי מסחר)";
    document.getElementById("cmpleg").innerHTML = '<span style="color:#76b900">● NVDA (' + (nLast >= 0 ? '+' : '') + nLast.toFixed(1) + '%)</span> &nbsp; <span style="color:#38bdf8">● ' + p.symbol + ' (' + (pLast >= 0 ? '+' : '') + pLast.toFixed(1) + '%)</span>';
    document.getElementById("cmp-svg").innerHTML =
      '<line x1="15" y1="' + toY(0) + '" x2="705" y2="' + toY(0) + '" stroke="#1e293b" stroke-dasharray="3"/>' +
      '<polyline fill="none" stroke="#38bdf8" stroke-width="2.4" points="' + pPts + '"/>' +
      '<polyline fill="none" stroke="#76b900" stroke-width="2.6" points="' + nPts + '"/>' +
      '<circle cx="705" cy="' + toY(nLast) + '" r="4" fill="#76b900"/>' +
      '<circle cx="705" cy="' + toY(pLast) + '" r="4" fill="#38bdf8"/>';
  } catch (e) {}
};
run();

fx = async function() {
  try {
    const f = await (await fetch("/api/fx")).json();
    const card = (id, sym, pairName, coinTxt, grad, o) => {
      if (!o || !o.price) return;
      const c = Number(o.changePct || 0), up = c >= 0;
      const badge = '<span style="font-size:.7rem;font-weight:800;padding:2px 6px;border-radius:5px;background:' + (up ? 'rgba(16,185,129,.18);color:#34d399' : 'rgba(244,63,94,.18);color:#fb7185') + '">' + (up ? '▲ +' : '▼ ') + c.toFixed(2) + '%</span>';
      document.getElementById(id).innerHTML =
        '<div class="fx-coin" style="background:' + grad + ';color:#040812">' + coinTxt + '</div>' +
        '<div style="text-align:right;line-height:1.25">' +
          '<div style="font-size:.68rem;color:#94a3b8;font-weight:700;letter-spacing:.3px">' + pairName + '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;margin-top:2px">' +
            '<b style="color:#ffffff;font-size:1.05rem;font-family:monospace">' + sym + Number(o.price).toFixed(4) + '</b>' + badge +
          '</div>' +
        '</div>';
    };
    if (f.usd && f.usd.price) { ils = f.usd.price; card("fx-usd", "₪", "דולר / שקל", "$/₪", "linear-gradient(135deg,#34d399,#059669)", f.usd); }
    if (f.eur && f.eur.price) card("fx-eur", "₪", "אירו / שקל", "€/₪", "linear-gradient(135deg,#38bdf8,#0284c7)", f.eur);
    if (f.eu && f.eu.price) card("fx-eu", "$", "אירו / דולר", "€/$", "linear-gradient(135deg,#fbbf24,#d97706)", f.eu);
  } catch (e) {}
};
fx();

const BRAND_LOGOS = {
  NVDA: '<svg viewBox="0 0 32 32" width="24" height="24"><path d="M4 16c5-6 13-7 20-2-5 6-12 7-20 2zm6 0c3-3 7-4 11-1-3 3-7 4-11 1z" fill="#76b900"/><circle cx="15" cy="15.5" r="2" fill="#a3e635"/></svg>',
  AMD: '<svg viewBox="0 0 32 32" width="22" height="22"><path d="M7 6h18v18l-5-5v-8h-8L7 6zm0 11l5 5v5h5l5 5H7V17z" fill="#f8fafc"/></svg>',
  AVGO: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="12" fill="none" stroke="#ef4444" stroke-width="2.5"/><path d="M7 17h4l3-7 4 11 3-6h4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  TSM: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="11" fill="none" stroke="#38bdf8" stroke-width="2.4"/><path d="M10 16h12M16 10v12" stroke="#f8fafc" stroke-width="2"/></svg>',
  ASML: '<svg viewBox="0 0 32 32" width="24" height="24"><circle cx="16" cy="16" r="10" fill="none" stroke="#60a5fa" stroke-width="2.5"/><circle cx="16" cy="16" r="4" fill="#38bdf8"/></svg>',
  MSFT: '<svg viewBox="0 0 32 32" width="20" height="20"><rect x="4" y="4" width="11" height="11" rx="1.5" fill="#f25022"/><rect x="17" y="4" width="11" height="11" rx="1.5" fill="#7fba00"/><rect x="4" y="17" width="11" height="11" rx="1.5" fill="#00a4ef"/><rect x="17" y="17" width="11" height="11" rx="1.5" fill="#ffb900"/></svg>',
  META: '<svg viewBox="0 0 32 32" width="24" height="24"><path d="M9 21c-3.5 0-5.5-2.2-5.5-5.2 0-4 3-7 6.2-7 3 0 4.8 3 6.3 5.2 1.5-2.2 3.3-5.2 6.3-5.2 3.2 0 6.2 3 6.2 7 0 3-2 5.2-5.5 5.2-2.2 0-4-2.2-7-6.2-3 4-4.8 6.2-7 6.2z" fill="none" stroke="#38bdf8" stroke-width="2.8"/></svg>',
  GOOGL: '<svg viewBox="0 0 32 32" width="22" height="22"><path d="M26 16.3c0-.7-.1-1.4-.2-2H16v3.8h5.6c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3.1-4.5 3.1-7.5z" fill="#4285F4"/><path d="M16 26.5c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H6.7v2.7c1.7 3.4 5.2 5.7 9.3 5.7z" fill="#34A853"/><path d="M10.2 18.1c-.2-.6-.3-1.3-.3-2.1s.1-1.5.3-2.1v-2.7H6.7C6 12.6 5.5 14.2 5.5 16s.5 3.4 1.2 4.8l3.5-2.7z" fill="#FBBC05"/><path d="M16 9.6c1.5 0 2.9.5 4 1.6l3-3C21.2 6.5 18.8 5.5 16 5.5c-4.1 0-7.6 2.3-9.3 5.7l3.5 2.7c.8-2.5 3.1-4.3 5.8-4.3z" fill="#EA4335"/></svg>',
  QQQ: '<svg viewBox="0 0 32 32" width="22" height="22"><polygon points="16,4 28,26 4,26" fill="none" stroke="#a855f7" stroke-width="2.6"/><circle cx="16" cy="19" r="3" fill="#c084fc"/></svg>',
  SOXX: '<svg viewBox="0 0 32 32" width="22" height="22"><rect x="7" y="7" width="18" height="18" rx="3" fill="none" stroke="#2dd4bf" stroke-width="2.4"/><path d="M12 12h8v8h-8z" fill="#2dd4bf"/></svg>',
  SMH: '<svg viewBox="0 0 32 32" width="22" height="22"><path d="M7 22l6-7 4 4 8-10" fill="none" stroke="#fb7185" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="9" r="2.5" fill="#fb7185"/></svg>'
};

const _prevRun = run;
run = async function() {
  await _prevRun();
  document.querySelectorAll("#cards .card").forEach(card => {
    const sym = card.querySelector("span:last-child")?.textContent?.trim();
    const medal = card.querySelector(".medal");
    if (sym && medal && BRAND_LOGOS[sym]) {
      medal.style.background = "linear-gradient(145deg,#1a2740,#090f1d)";
      medal.innerHTML = BRAND_LOGOS[sym];
    }
  });
};
run();

const REAL_ICONS = {
  NVDA: "https://simpleicons.org",
  AMD: "https://simpleicons.org",
  AVGO: "https://simpleicons.org",
  TSM: "https://simpleicons.org",
  ASML: "https://simpleicons.org",
  MSFT: "https://simpleicons.org",
  META: "https://simpleicons.org",
  GOOGL: "https://simpleicons.org",
  QQQ: "https://simpleicons.org",
  SOXX: "https://simpleicons.org",
  SMH: "https://simpleicons.org"
};

const _officialRun = run;
run = async function() {
  await _officialRun();
  document.querySelectorAll("#cards .card").forEach(card => {
    const sym = card.querySelector("span:last-child")?.textContent?.trim();
    const medal = card.querySelector(".medal");
    if (sym && medal && REAL_ICONS[sym]) {
      medal.style.background = "linear-gradient(145deg,#18243c,#080e1a)";
      medal.innerHTML = '<img src="' + REAL_ICONS[sym] + '" alt="' + sym + '" style="width:24px;height:24px;object-fit:contain;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.8))" >';
    }
  });
};
run();

const _3dRun = run;
run = async function() {
  await _3dRun();
  document.querySelectorAll("#cards .card").forEach(card => {
    const sym = card.querySelector("span:last-child")?.textContent?.trim();
    const medal = card.querySelector(".medal");
    if (sym && medal) {
      medal.className = "coin-3d";
      medal.style.background = "";
      medal.innerHTML = '<img src="/logos/' + sym + '.svg" alt="' + sym + '" >';
    }
    card.onmousemove = e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 26;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -26;
      const coin = card.querySelector(".coin-3d");
      if (coin) coin.style.transform = "perspective(400px) rotateX(" + y + "deg) rotateY(" + x + "deg) scale(1.08)";
    };
    card.onmouseleave = () => {
      const coin = card.querySelector(".coin-3d");
      if (coin) coin.style.transform = "perspective(400px) rotateX(0deg) rotateY(0deg) scale(1)";
    };
  });
};
run();

const _3dFx = fx;
fx = async function() {
  await _3dFx();
  document.querySelectorAll(".fx-box").forEach(box => {
    const coin = box.querySelector(".fx-coin");
    if (coin && !coin.dataset.z) {
      coin.dataset.z = "1";
      coin.innerHTML = '<span style="transform:translateZ(12px);display:inline-block;text-shadow:0 3px 6px rgba(0,0,0,.6)">' + coin.textContent + '</span>';
    }
    box.onmousemove = e => {
      const r = box.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 28;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -28;
      if (coin) coin.style.transform = "perspective(350px) rotateX(" + y + "deg) rotateY(" + x + "deg) scale(1.1)";
    };
    box.onmouseleave = () => {
      if (coin) coin.style.transform = "perspective(350px) rotateX(0deg) rotateY(0deg) scale(1)";
    };
  });
};
fx();

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.innerHTML = '<span style="display:inline-block;transform:translateZ(14px);text-shadow:0 3px 8px rgba(0,0,0,.8)">' + btn.innerHTML + '</span>';
  btn.onmousemove = e => {
    const r = btn.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -18;
    btn.style.transform = "perspective(500px) rotateX(" + y + "deg) rotateY(" + x + "deg) translateY(-2px)";
  };
  btn.onmouseleave = () => {
    btn.style.transform = "perspective(500px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };
});

const clkEl = document.getElementById("clk");
if (clkEl) {
  const tickClock = () => {
    const t = new Date().toLocaleTimeString("he-IL");
    clkEl.innerHTML = '<span class="live-dot"></span><span style="transform:translateZ(12px);letter-spacing:.5px"><span style="color:#34d399">LIVE</span> • ' + t + '</span>';
  };
  tickClock();
  setInterval(tickClock, 1000);
  clkEl.onmousemove = e => {
    const r = clkEl.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 24;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -24;
    clkEl.style.transform = "perspective(350px) rotateX(" + y + "deg) rotateY(" + x + "deg) scale(1.06)";
  };
  clkEl.onmouseleave = () => {
    clkEl.style.transform = "perspective(350px) rotateX(0deg) rotateY(0deg) scale(1)";
  };
}
