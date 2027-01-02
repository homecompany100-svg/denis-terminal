(function(){
  const TFS=[{lbl:"1D",r:"1d",i:"5m"},{lbl:"1W",r:"5d",i:"15m"},{lbl:"1M",r:"1mo",i:"1h"},{lbl:"3M",r:"3mo",i:"1d"},{lbl:"1Y",r:"1y",i:"1d"},{lbl:"5Y",r:"5y",i:"1wk"},{lbl:"MAX",r:"max",i:"1mo"}];
  const MODES=[{id:"candles",lbl:"🕯️ נרות"},{id:"area",lbl:"📈 קו"},{id:"bars",lbl:"📊 עמודות"},{id:"ha",lbl:"🔥 Heikin"}];
  const st={csvg:{r:"1d",i:"5m",m:"area",sma:true},"ic-svg":{r:"1d",i:"5m",m:"area",sma:true}};
  const bSt=(a,b)=>"background:"+(a?"#2c2c2e":"transparent")+";color:"+(a?"#fff":"#8e8e93")+";border:1px solid "+(a?b:"transparent")+";padding:4px 8px;border-radius:7px;font-family:monospace;font-weight:800;font-size:.73rem;cursor:pointer";
  function bar(svgId,barId){ const bEl=document.getElementById(barId); if(bEl && bEl.dataset.ready==="1") return;
    const svg=document.getElementById(svgId);
    if(!svg||document.getElementById(barId))return;
    const s=st[svgId],d=document.createElement("div");
    d.id=barId;
    d.style.cssText="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;background:#0d131f;padding:6px 10px;border-radius:12px;border:1px solid #1e293b";
    const g1=document.createElement("div");g1.style.cssText="display:flex;gap:3px;flex-wrap:wrap";
    TFS.forEach(t=>{const b=document.createElement("button");b.textContent=t.lbl;b.dataset.tf=t.r;b.style.cssText=bSt(t.r===s.r,"#30d158");b.onclick=()=>{s.r=t.r;s.i=t.i;g1.querySelectorAll("button").forEach(x=>x.style.cssText=bSt(x.dataset.tf===s.r,"#30d158"));window.renderProChart(window._curSym||"NVDA",svgId);};g1.appendChild(b);});
    const g2=document.createElement("div");g2.style.cssText="display:flex;gap:3px;flex-wrap:wrap";
    MODES.forEach(m=>{const b=document.createElement("button");b.textContent=m.lbl;b.dataset.md=m.id;b.style.cssText=bSt(m.id===s.m,"#facc15");b.onclick=()=>{s.m=m.id;g2.querySelectorAll("button").forEach(x=>x.style.cssText=bSt(x.dataset.md===s.m,"#facc15"));window.renderProChart(window._curSym||"NVDA",svgId);};g2.appendChild(b);});
    const sb=document.createElement("button");sb.textContent="〰️ SMA20";sb.style.cssText="background:rgba(56,189,248,.16);border:1px solid #38bdf8;color:#38bdf8;padding:4px 9px;border-radius:8px;font-size:.73rem;font-weight:800;cursor:pointer";
    sb.onclick=()=>{s.sma=!s.sma;sb.style.opacity=s.sma?"1":"0.4";window.renderProChart(window._curSym||"NVDA",svgId);};
    d.append(g1,g2,sb);svg.parentNode.insertBefore(d,svg);
  }
  window.renderProChart=async function(sym,svgId){
    const id=svgId||"csvg",svg=document.getElementById(id);if(!svg)return;
    const s=st[id]||st.csvg;
    try{
      const d=await(await fetch("/api/live?symbol="+sym+"&range="+s.r+"&interval="+s.i+"&t="+Date.now())).json();
      if(!d||!d.pts||d.pts.length<2)return;
      let pts=d.pts.slice(-85).map(p=>({o:p.o||p.c,h:p.h||p.c,l:p.l||p.c,c:p.c}));
      if(s.m==="ha"){const ha=[];pts.forEach((c,i)=>{const hc=(c.o+c.h+c.l+c.c)/4,ho=i===0?(c.o+c.c)/2:(ha[i-1].o+ha[i-1].c)/2;ha.push({o:ho,c:hc,h:Math.max(c.h,ho,hc),l:Math.min(c.l,ho,hc)});});pts=ha;}
      const p=Number(d.price)||pts.at(-1).c;
      const startPx = s.r === "1d" ? (d.prev || pts[0].o) : (pts[0].o || pts[0].c);
      const tfChg = startPx ? ((p / startPx - 1) * 100) : 0;
      const tfClr = tfChg >= 0 ? "#30d158" : "#ff453a";
      const tfLabel = s.r === "1d" ? "" : (" [" + s.r.toUpperCase() + "]");
      const signStr = (tfChg >= 0 ? "+" : "") + tfChg.toFixed(2) + "%";
      if (id === "ic-svg") {
        const icT = document.getElementById("ic-title");
        const icBox = document.getElementById("inline-stock-chart-box");
        if (icT) icT.innerHTML = sym + " $" + p.toFixed(2) + " <span style=\"color:" + tfClr + ";direction:ltr;unicode-bidi:isolate\">(" + signStr + ")" + tfLabel + "</span>";
        if (icBox) icBox.style.borderColor = tfClr;
      } else {
        const ltT = document.getElementById("lt");
        if (ltT) ltT.innerHTML = "מחיר חי: <span style=\"color:#ffffff\">" + sym + " $" + p.toFixed(2) + "</span> <span style=\"color:" + tfClr + ";direction:ltr;unicode-bidi:isolate\">(" + signStr + ")" + tfLabel + "</span>";
      }
const chg=tfChg,clr=tfClr;
      const all=pts.flatMap(x=>[x.h,x.l]),mn=Math.min(...all),mx=Math.max(...all)||mn+1,toY=v=>186-((v-mn)/(mx-mn))*160,w=635/pts.length;
      const gr=[0,0.5,1].map(r=>{const v=mx-r*(mx-mn),y=26+r*160;return "<line x1=65 y1="+y+" x2=705 y2="+y+" stroke=#131c2e /><text x=60 y="+(y+4)+" fill=#64748b font-size=10 font-family=monospace text-anchor=end>$"+v.toFixed(2)+"</text>";}).join("");
      let body="";
      if(s.m==="area"){
        const coords=pts.map((pt,i)=>(68+i*w+w/2).toFixed(1)+","+toY(pt.c).toFixed(1)).join(" ");
        const fX=(68+w/2).toFixed(1),lX=(68+(pts.length-1)*w+w/2).toFixed(1);
        body="<polygon points=\""+fX+",186 "+coords+" "+lX+",186\" fill=\""+clr+"\" fill-opacity=\"0.18\"/><polyline points=\""+coords+"\" fill=\"none\" stroke=\""+clr+"\" stroke-width=\"2.5\"/>";
      }else if(s.m==="bars"){
        body=pts.map((pt,i)=>{const x=68+i*w+w/2,col=pt.c>=pt.o?"#30d158":"#ff453a",tk=Math.max(2,w*0.35);return "<line x1="+x+" y1="+toY(pt.h)+" x2="+x+" y2="+toY(pt.l)+" stroke="+col+" stroke-width=1.6 /><line x1="+(x-tk)+" y1="+toY(pt.o)+" x2="+x+" y2="+toY(pt.o)+" stroke="+col+" stroke-width=1.6 /><line x1="+x+" y1="+toY(pt.c)+" x2="+(x+tk)+" y2="+toY(pt.c)+" stroke="+col+" stroke-width=1.6 />";}).join("");
      }else{
        body=pts.map((pt,i)=>{const x=68+i*w+w/2,col=pt.c>=pt.o?"#30d158":"#ff453a",yT=toY(Math.max(pt.o,pt.c)),yB=Math.max(yT+2.5,toY(Math.min(pt.o,pt.c)));return "<line x1="+x+" y1="+toY(pt.h)+" x2="+x+" y2="+toY(pt.l)+" stroke="+col+" /><rect x="+(x-w*0.35)+" y="+yT+" width="+Math.max(2,w*0.7)+" height="+(yB-yT)+" fill="+col+" />";}).join("");
      }
      let sma="";
      if(s.sma&&pts.length>=10){
        const sp=pts.map((pt,i)=>{const sl=pts.slice(Math.max(0,i-19),i+1);return (68+i*w+w/2).toFixed(1)+","+toY(sl.reduce((a,b)=>a+b.c,0)/sl.length).toFixed(1);}).join(" ");
        sma="<polyline points=\""+sp+"\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\"/>";
      }
      const ly=toY(pts.at(-1).c);
      const ll="<line x1=65 y1="+ly+" x2=705 y2="+ly+" stroke="+clr+" stroke-dasharray=4 /><rect x=4 y="+(ly-9)+" width=58 height=18 rx=4 fill="+clr+" /><text x=33 y="+(ly+4)+" fill=#040812 font-size=10.5 font-weight=900 font-family=monospace text-anchor=middle>$"+pts.at(-1).c.toFixed(2)+"</text>";
      const supY = toY(mn), resY = toY(mx);
      const srLines = "<line x1=65 y1="+resY+" x2=705 y2="+resY+" stroke=#ff453a stroke-dasharray=2,4 opacity=0.65 /><text x=700 y="+(resY-4)+" fill=#ff453a font-size=9.5 font-family=monospace text-anchor=end>התנגדות $"+mx.toFixed(2)+"</text>" +
                      "<line x1=65 y1="+supY+" x2=705 y2="+supY+" stroke=#30d158 stroke-dasharray=2,4 opacity=0.65 /><text x=700 y="+(supY-4)+" fill=#30d158 font-size=9.5 font-family=monospace text-anchor=end>תמיכה $"+mn.toFixed(2)+"</text>";
      const chGrp = "<g id=\""+id+"-ch\" style=\"display:none\"><line id=\""+id+"-cx\" y1=20 y2=190 stroke=#facc15 stroke-dasharray=3 /><line id=\""+id+"-cy\" x1=65 x2=705 stroke=#facc15 stroke-dasharray=3 /><rect x=72 y=6 width=230 height=22 rx=6 fill=#0f172a stroke=#facc15 /><text id=\""+id+"-ct\" x=187 y=21 fill=#ffffff font-size=10.5 font-family=monospace font-weight=900 text-anchor=middle></text></g>";
      if (s.m === "area" && typeof window.renderLeumiStyleSvg === "function") { window.renderLeumiStyleSvg(svg, pts, d.prev || pts[0].o, chg >= 0, false); } else { if(s.m==="area"&&window.renderLeumiStyleSvg){window.renderLeumiStyleSvg(svg,pts,d.prev||pts[0].o,chg>=0,false);}else{svg.innerHTML=gr+body+sma+ll;} }
      svg.onmousemove = svg.ontouchmove = function(ev) {
        const rc = svg.getBoundingClientRect();
        const cx0 = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const rx = ((cx0 - rc.left) / rc.width) * 720;
        const idx = Math.max(0, Math.min(pts.length - 1, Math.round((rx - 68 - w / 2) / w)));
        const pt = pts[idx]; if (!pt) return;
        const x = 68 + idx * w + w / 2, y = toY(pt.c);
        const g = document.getElementById(id + "-ch"); if (!g) return;
        g.style.display = "block";
        document.getElementById(id + "-cx").setAttribute("x1", x); document.getElementById(id + "-cx").setAttribute("x2", x);
        document.getElementById(id + "-cy").setAttribute("y1", y); document.getElementById(id + "-cy").setAttribute("y2", y);
        document.getElementById(id + "-ct").textContent = "C:$" + pt.c.toFixed(2) + " | H:$" + pt.h.toFixed(2) + " | L:$" + pt.l.toFixed(2);
      };
      svg.onmouseleave = svg.ontouchend = () => { const g = document.getElementById(id + "-ch"); if (g) g.style.display = "none"; };
    }catch(e){}
  };
  setInterval(()=>{bar("csvg","pro-chart-bar");const b1=document.getElementById("pro-chart-bar");if(b1)b1.dataset.ready="1";bar("ic-svg","inline-pro-bar");const b2=document.getElementById("inline-pro-bar");if(b2)b2.dataset.ready="1";},400);
  setInterval(()=>{
    if(typeof window.live==="function"&&!window.live._ok){const o=window.live;window.live=function(sym){const r=o.apply(this,arguments);setTimeout(()=>window.renderProChart(window._curSym||sym||"NVDA","csvg"),100);return r;};window.live._ok=true;}
    if(typeof window.openStockChart==="function"&&!window.openStockChart._ok){const o=window.openStockChart;window.openStockChart=async function(sym){await o.apply(this,arguments);bar("ic-svg","inline-pro-bar");window.renderProChart(sym,"ic-svg");};window.openStockChart._ok=true;}
  },400);
})();