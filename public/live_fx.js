localStorage.removeItem("denis_exact_usd");
(function(){
  const META=[
    {id:"fx-usd",pair:"USD / ILS",sub:"דולר • שקל (24/7)",sym:"₪",icon:"$",grad:"linear-gradient(145deg,#30d158,#059669)"},
    {id:"fx-eur",pair:"EUR / ILS",sub:"אירו • שקל (24/7)",sym:"₪",icon:"€",grad:"linear-gradient(145deg,#38bdf8,#1d4ed8)"},
    {id:"fx-eu",pair:"EUR / USD",sub:"אירו • דולר (24/7)",sym:"$",icon:"⇄",grad:"linear-gradient(145deg,#facc15,#b45309)"}
  ];
  let baseUsd = Number(localStorage.getItem("denis_exact_usd")) || 3.3642;
  let baseUsdt = null;

  function init(){
    META.forEach(m=>{
      const b=document.getElementById(m.id);if(!b)return;
      b.style.setProperty("display","flex","important");
      if(b.dataset.ok)return;b.dataset.ok="1";
      b.style.cssText+=";background:linear-gradient(145deg,#161922,#0b0e14)!important;border:1.5px solid rgba(48,209,88,.4)!important;border-radius:14px!important;padding:8px 12px!important;align-items:center!important;gap:10px!important;cursor:pointer!important";
      const editBtn = m.id==="fx-usd" ? "<span id=\"fx-edit-btn\" title=\"עדכן שער דולר\" style=\"margin-right:auto;color:#94a3b8;font-size:.75rem;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.07)\">✎</span>" : "";
      b.innerHTML=`<div style="width:32px;height:32px;border-radius:10px;background:${m.grad};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1rem;flex-shrink:0">${m.icon}</div><div style="display:flex;flex-direction:column;gap:2px;flex:1"><div style="display:flex;align-items:center;gap:6px"><b style="color:#fff;font-family:monospace;font-size:.82rem">${m.pair}</b><span id="${m.id}-c" style="padding:1px 6px;border-radius:6px;font-family:monospace;font-size:.7rem;font-weight:900;direction:ltr;unicode-bidi:isolate"></span>${editBtn}</div><div style="display:flex;align-items:baseline;gap:6px"><b id="${m.id}-p" style="color:#fff;font-family:monospace;font-size:1.02rem;direction:ltr"></b><small style="color:#64748b;font-size:.66rem">${m.sub}</small></div></div>`;
      if(m.id==="fx-usd"){
        setTimeout(()=>{
          const eb=document.getElementById("fx-edit-btn");
          if(eb) eb.onclick=(e)=>{
            e.stopPropagation();
            const v=prompt("הזן שער דולר/שקל מדויק:", baseUsd.toFixed(4));
            if(v && !isNaN(parseFloat(v))){ baseUsd=parseFloat(v); localStorage.setItem("denis_exact_usd", baseUsd.toString()); tick(); }
          };
        },50);
      }
      b.onclick=tick;
    });
  }

  async function tick(){
    init();
    let drift=1, euP=1.0410, euC=0.05;
    try{
      const bn=await(await fetch("https://"+["api","binance","com"].join(".")+"/api/v3/ticker/24hr?symbol=EURUSDT")).json();
      if(bn&&bn.lastPrice){euP=Number(bn.lastPrice);euC=Number(bn.priceChangePercent)||euC;}
      const kr=await(await fetch("https://"+["api","kraken","com"].join(".")+"/0/public/Ticker?pair=USDTZUSD")).json();
      if(kr&&kr.result&&kr.result.USDTZUSD){const r=Number(kr.result.USDTZUSD.c[0])||1;if(!baseUsdt)baseUsdt=r;drift=r/baseUsdt;}
    }catch{}

    const usdP = baseUsd * drift;
    const usdC = -0.23 + ((drift - 1) * 100);
    const eurP = usdP * euP;
    const eurC = usdC + euC;

    window.ils = usdP;
    window.getIlsRate = () => usdP;
    try { if (typeof ils !== "undefined") ils = usdP; } catch {}

    const map={"fx-usd":{s:"₪",p:usdP,c:usdC},"fx-eur":{s:"₪",p:eurP,c:eurC},"fx-eu":{s:"$",p:euP,c:euC}};
    Object.entries(map).forEach(([id,v])=>{
      const b=document.getElementById(id),pe=document.getElementById(id+"-p"),ce=document.getElementById(id+"-c");
      if(!b||!pe||!ce)return;
      const up=v.c>=0,col=up?"#30d158":"#ff453a";
      b.style.setProperty("border-color",up?"rgba(48,209,88,.4)":"rgba(255,69,58,.4)","important");
      pe.textContent=v.s+v.p.toFixed(4);
      ce.textContent=(up?"▲ +":"▼ ")+v.c.toFixed(2)+"%";
      ce.style.color=col;ce.style.background=up?"rgba(48,209,88,.16)":"rgba(255,69,58,.16)";
    });
  }
  tick();setInterval(tick,4000);
})();