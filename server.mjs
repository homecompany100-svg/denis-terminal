import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { align, rolling } from "./lib/math.mjs";

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), "public");
const PAIRS = [{symbol:"AMD",name:"AMD"},{symbol:"AVGO",name:"Broadcom"},{symbol:"TSM",name:"TSMC"},{symbol:"ASML",name:"ASML"},{symbol:"MSFT",name:"Microsoft"},{symbol:"META",name:"Meta"},{symbol:"GOOGL",name:"Alphabet"},{symbol:"QQQ",name:"Nasdaq 100"},{symbol:"SOXX",name:"SOXX"},{symbol:"SMH",name:"SMH"}];
const TYPES = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml"};
const Y = ["https://query1","finance","yahoo","com"].join(".");
let cache = { at: 0, data: null };

async function fetchSym(sym, range="2y", interval="1d", extra="") {
  const r = await fetch(Y + "/v8/finance/chart/" + sym + "?interval=" + interval + "&range=" + range + extra, {headers:{"user-agent":"Mozilla/5.0"}});
  return (await r.json()).chart.result[0];
}

createServer(async (req, res) => {
  const send = (c, b, t="application/json; charset=utf-8") => { res.writeHead(c, {"content-type":t,"cache-control":"no-store"}); res.end(b); };
  try {
    const u = new URL(req.url || "/", "http://127.0.0.1:4173");
    if (u.pathname === "/api/board") {
      if (!cache.data || Date.now() - cache.at > 600000) {
        const syms = ["NVDA", ...PAIRS.map(p=>p.symbol)];
        const entries = await Promise.all(syms.map(async s => {
          const res0 = await fetchSym(s);
          const pts = (res0.timestamp||[]).map((t,i)=>({d:new Date(t*1000).toISOString().slice(0,10),c:res0.indicators.quote[0].close[i]})).filter(x=>typeof x.c==="number");
          return [s, pts];
        }));
        cache = { at: Date.now(), data: Object.fromEntries(entries) };
      }
      const q = pts => ({price:pts.at(-1).c, changePct:(pts.at(-1).c/pts.at(-2).c-1)*100});
      const pairs = PAIRS.map(p => { const h = rolling(align(cache.data.NVDA, cache.data[p.symbol]), 60).slice(-90); const l = h.at(-1); return {...p, ...q(cache.data[p.symbol]), z:l.z, gapPct:l.gapPct, beta:l.beta, history:h}; });
      return send(200, JSON.stringify({nvda:q(cache.data.NVDA), pairs}));
    }
    if (u.pathname === "/api/fx") {
      const [uM, eM] = await Promise.all([fetchSym("ILS=X","5d","1d"), fetchSym("EURUSD=X","5d","1d")]);
      const usd = {price:uM.meta.regularMarketPrice, changePct:(uM.meta.regularMarketPrice/uM.meta.chartPreviousClose-1)*100};
      const eu = {price:eM.meta.regularMarketPrice, changePct:(eM.meta.regularMarketPrice/eM.meta.chartPreviousClose-1)*100};
      return send(200, JSON.stringify({usd, eur:{price:usd.price*eu.price, changePct:usd.changePct+eu.changePct}, eu}));
    }
    if (u.pathname === "/api/live") {
      const sym = (u.searchParams.get("symbol")||"NVDA").toUpperCase();
      const rng = u.searchParams.get("range") || "5d"; const itv = u.searchParams.get("interval") || "5m"; const res0 = await fetchSym(sym, rng, itv);
      const m = res0.meta, q = res0.indicators.quote[0];
      const pts = (res0.timestamp||[]).map((t,i)=>({t:t*1000,o:q.open[i],h:q.high[i],l:q.low[i],c:q.close[i],v:q.volume?.[i]||0})).filter(x=>typeof x.c==="number");
      const basePrev = m.regularMarketPreviousClose || m.chartPreviousClose || m.regularMarketPrice; const chgPct = basePrev ? ((m.regularMarketPrice - basePrev) / basePrev) * 100 : 0; const basePrev = m.regularMarketPreviousClose || m.chartPreviousClose || m.regularMarketPrice; const chgPct = basePrev ? ((m.regularMarketPrice - basePrev) / basePrev) * 100 : 0; return send(200, JSON.stringify({symbol:sym, price:m.regularMarketPrice, prev:basePrev, changePct:chgPct, high:m.regularMarketDayHigh, low:m.regularMarketDayLow, pts}));
    }
    if (u.pathname === "/api/extended") {
      const syms = ["NVDA", ...PAIRS.map(p=>p.symbol)];
      const ny = new Date(new Date().toLocaleString("en-US",{timeZone:"America/New_York"}));
      const mins = ny.getHours()*60+ny.getMinutes(), open = ny.getDay()>=1 && ny.getDay()<=5 && mins>=570 && mins<960;
      const data = await Promise.all(syms.map(async sym => {
        const m = (await fetchSym(sym,"1d","1m","&includePrePost=true")).meta;
        return {symbol:sym, state:open?"REGULAR":(m.marketState||"CLOSED"), price:m.regularMarketPrice||0, prev:m.chartPreviousClose||0, high:m.regularMarketDayHigh||0, low:m.regularMarketDayLow||0, vol:m.regularMarketVolume||0, pre:m.preMarketPrice||null, preChg:m.preMarketChangePercent||0, post:m.postMarketPrice||null, postChg:m.postMarketChangePercent||0};
      }));
      return send(200, JSON.stringify(data));
    }
    const rel = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
    const fp = normalize(join(PUBLIC, rel));
    if (!fp.startsWith(PUBLIC)) return send(404, "not found");
    send(200, await readFile(fp), TYPES[extname(fp)]||"application/octet-stream");
  } catch (e) { send(502, JSON.stringify({error:e.message})); }
}).listen(process.env.PORT || 4173, "0.0.0.0", () => console.log("SERVER_11_READY"));
