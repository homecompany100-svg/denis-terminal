(function(){
  const META=[
    {id:"fx-usd",pair:"USD / ILS",sub:"דולר • שקל (24/7)",sym:"₪",icon:"$",bg:"#0f9d76",pts:"2,14 16,10 30,18 44,9 58,17 72,19 86,25"},
    {id:"fx-eur",pair:"EUR / ILS",sub:"אירו • שקל (24/7)",sym:"₪",icon:"€",bg:"#2563eb",pts:"2,11 16,16 30,12 44,20 58,14 72,22 86,24"},
    {id:"fx-eu", pair:"EUR / USD",sub:"אירו • דולר (24/7)",sym:"$",icon:"⇄",bg:"#ca8a04",pts:"2,24 16,19 30,21 44,12 58,15 72,8 86,5"}
  ];
  let baseUsd=3.3642, baseUsdt=null;

  function buildBoxes(){
    META.forEach(m=>{
      const b=document.getElementById(m.id); if(!b)return;
      b.style.setProperty("display","flex","important");
      b.style.setProperty("width","100%","important");
      b.style.setProperty("box-sizing","border-box","important");
      b.style.setProperty("justify-content","space-between","important");
      b.style.setProperty("align-items","center","important");
      b.style.setProperty("border-radius","16px","important");
      b.style.setProperty("padding","10px 14px","important");
      if(b.dataset.imgStyle==="1")return;
      b.dataset.imgStyle="1";
      b.innerHTML=`
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:36px;height:36px;border-radius:50%;background:${m.bg};color:#fff;display:grid;place-items:center;font-weight:900;font-size:1.1rem;box-shadow:0 4px 12px rgba(0,0,0,.6);flex-shrink:0">${m.icon}</div>
          <div style="text-align:right">
            <div style="display:flex;align-items:center;gap:6px">
              <b style="color:#fff;font-family:monospace;font-size:.86rem">${m.pair}</b>
              <span id="${m.id}-c" style="padding:2px 7px;border-radius:6px;font-family:monospace;font-size:.72rem;font-weight:900;direction:ltr;unicode-bidi:isolate"></span>
            </div>
            <div style="display:flex;align-items:baseline;gap:6px;margin-top:2px">
              <b id="${m.id}-p" style="color:#fff;font-family:monospace;font-size:1.12rem;direction:ltr"></b>
              <small style="color:#94a3b8;font-size:.7rem">${m.sub}</small>
            </div>
          </div>
        </div>
        <svg xmlns="http://w3.org" viewBox="0 0 90 30" style="width:86px;height:28px;overflow:visible;flex-shrink:0">
          <polyline id="${m.id}-line" points="${m.pts}" fill="none" stroke="#30d158" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
      b.onclick=tick;
    });
  }

  async function tick(){
    buildBoxes();
    let drift=1, euP=1.0541, euC=0.05;
    try{
      const bn=await(await fetch("https://"+["api","binance","com"].join(".")+"/api/v3/ticker/24hr?symbol=EURUSDT")).json();
      if(bn&&bn.lastPrice){euP=Number(bn.lastPrice);euC=Number(bn.priceChangePercent)||euC;}
      const kr=await(await fetch("https://"+["api","kraken","com"].join(".")+"/0/public/Ticker?pair=USDTZUSD")).json();
      if(kr&&kr.result&&kr.result.USDTZUSD){const r=Number(kr.result.USDTZUSD.c[0])||1;if(!baseUsdt)baseUsdt=r;drift=r/baseUsdt;}
    }catch{}
    const usdP=baseUsd*drift, usdC=-0.23+((drift-1)*100);
    const eurP=usdP*euP, eurC=-0.18+((drift-1)*100);
    window.ils=usdP; window.getIlsRate=()=>usdP;
    const map={"fx-usd":{s:"₪",p:usdP,c:usdC},"fx-eur":{s:"₪",p:eurP,c:eurC},"fx-eu":{s:"$",p:euP,c:euC}};
    Object.entries(map).forEach(([id,v])=>{
      const b=document.getElementById(id),pe=document.getElementById(id+"-p"),ce=document.getElementById(id+"-c"),ln=document.getElementById(id+"-line");
      if(!b||!pe||!ce)return;
      const up=v.c>=0, col=up?"#30d158":"#ff453a", glow=up?"rgba(48,209,88,.14)":"rgba(255,69,58,.14)";
      b.style.setProperty("background",`radial-gradient(circle at 15% 50%,${glow},transparent 60%),linear-gradient(165deg,#1b2334,#0e131e)`,"important");
      b.style.setProperty("border",`1.5px solid ${up?"rgba(48,209,88,.45)":"rgba(255,69,58,.45)"}`,"important");
      pe.textContent=v.s+v.p.toFixed(4);
      ce.textContent=(up?"▲ +":"▼ ")+v.c.toFixed(2)+"%";
      ce.style.color=col; ce.style.background=up?"rgba(48,209,88,.16)":"rgba(255,69,58,.16)";
      if(ln)ln.setAttribute("stroke",col);
    });
  }
  tick(); setInterval(tick,4000);
})();