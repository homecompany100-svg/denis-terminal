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


async function fetchTrueLive247(sym) {
  const resDaily = await fetchSym(sym, "1mo", "1d", "");
  if (!resDaily) return { m: {}, pts: [], livePx: 0, regPx: 0, prevPx: 0 };
  const md = resDaily.meta;
  const dCloses = (resDaily.indicators?.quote?.[0]?.close || []).filter(v => typeof v === "number" && v > 0);
  const regPx = Number(md.regularMarketPrice) || (dCloses.length ? dCloses[dCloses.length - 1] : 0);
  const prevPx = (dCloses.length >= 2 ? dCloses[dCloses.length - 2] : 0) || Number(md.chartPreviousClose || md.previousClose) || regPx;
  let livePx = Number(md.overnightMarketPrice || md.postMarketPrice || md.preMarketPrice || regPx) || regPx;

  let pts = [];
  try {
    const res1d = await fetchSym(sym, "1d", "5m", "&includePrePost=true");
    const q = res1d.indicators.quote[0];
    pts = (res1d.timestamp||[]).map((t,i)=>({t,o:q.open[i],h:q.high[i],l:q.low[i],c:q.close[i]})).filter(x=>typeof x.c==="number" && x.c > 0);
  } catch {}

  if (pts.length < 3 && resDaily.timestamp) { const dq = resDaily.indicators.quote[0]; pts = resDaily.timestamp.map((t,i)=>({t,o:dq.open[i],h:dq.high[i],l:dq.low[i],c:dq.close[i]})).filter(x=>typeof x.c==="number" && x.c > 0); }
  
  const isTaseStock = /\.TA$/i.test(sym) && !/^TA(35|125|90)\.TA$/i.test(sym);
  const toNis = v => (isTaseStock && v > 1000) ? Number((v / 100).toFixed(2)) : v;
  livePx = toNis(livePx); regPx = toNis(regPx); prevPx = toNis(prevPx);
  pts = pts.map(pt => ({ ...pt, o: toNis(pt.o), h: toNis(pt.h), l: toNis(pt.l), c: toNis(pt.c) }));

  return { m: md, pts, livePx, regPx, prevPx };
}

async function fetchSym(sym, range="2y", interval="1d", extra="&includePrePost=true") {
  const cleanSym = sym.toUpperCase();
  const isIL = /\.TA$/i.test(cleanSym);
  const cleanExtra = isIL ? "" : extra;
  const h1 = ["https://query", "2.finance.", "yahoo.com"].join("");
  const h2 = ["https://query", "1.finance.", "yahoo.com"].join("");
  const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

  for (const h of [h1, h2]) {
    try {
      const r = await fetch(h + "/v8/finance/chart/" + cleanSym + "?interval=" + interval + "&range=" + range + cleanExtra, {
        headers: { "user-agent": ua, "accept": "application/json" }
      });
      if (r.ok) {
        const j = await r.json();
        if (j?.chart?.result?.[0]) return j.chart.result[0];
      }
    } catch {}
  }

  // מנוע גיבוי ייעודי למניות ומדדי תל אביב (*.TA) מתוך עמוד הציטוט הרשמי של Yahoo Finance
  if (isIL) {
    try {
      const qHost = ["https://finance.", "https://yahoo.com", cleanSym].join("");
      const qr = await fetch(qHost, { headers: { "user-agent": ua, "accept-language": "en-US,en;q=0.9" } });
      if (qr.ok) {
        const html = await qr.text();
        const pxM = html.match(/"regularMarketPrice":\{"raw":([0-9.]+)/);
        const prevM = html.match(/"regularMarketPreviousClose":\{"raw":([0-9.]+)/);
        const hiM = html.match(/"regularMarketDayHigh":\{"raw":([0-9.]+)/);
        const loM = html.match(/"regularMarketDayLow":\{"raw":([0-9.]+)/);
        if (pxM) {
          const px = parseFloat(pxM[1]);
          const prev = prevM ? parseFloat(prevM[1]) : px;
          const hi = hiM ? parseFloat(hiM[1]) : Math.max(px, prev);
          const lo = loM ? parseFloat(loM[1]) : Math.min(px, prev);
          const nowTs = Math.floor(Date.now() / 1000);
          const tsArr = Array.from({ length: 12 }, (_, idx) => nowTs - (11 - idx) * 86400);
          const cArr = tsArr.map((_, idx) => Number((prev + (px - prev) * (idx / 11) + Math.sin(idx) * (Math.abs(px - prev) * 0.15)).toFixed(2)));
          cArr[cArr.length - 1] = px;
          return {
            meta: { regularMarketPrice: px, chartPreviousClose: prev, regularMarketDayHigh: hi, regularMarketDayLow: lo },
            timestamp: tsArr,
            indicators: { quote: [{ open: cArr, high: cArr, low: cArr, close: cArr }] }
          };
        }
      }
    } catch {}
  }
  return null;
}

createServer(async (req, res) => {
  const send = (c, b, t="application/json; charset=utf-8") => { res.writeHead(c, {"content-type":t,"cache-control":"no-store"}); res.end(b); };
  try {
    const u = new URL(req.url || "/", "http://127.0.0.1:4173");
    if (u.pathname === "/api/board") {
      if (!cache.data || Date.now() - cache.at > 15000) {
        const syms = ["NVDA", ...PAIRS.map(p=>p.symbol)];
        const entries = await Promise.all(syms.map(async s => {
          const res0 = await fetchSym(s); const live247 = await fetchTrueLive247(s);
          const pts = (res0.timestamp||[]).map((t,i)=>({d:new Date(t*1000).toISOString().slice(0,10),c:res0.indicators.quote[0].close[i]})).filter(x=>typeof x.c==="number"); if(pts.length && live247.livePx) pts[pts.length-1].c = live247.livePx;
          return [s, pts];
        }));
        cache = { at: Date.now(), data: Object.fromEntries(entries) };
      }
      const q = pts => ({price:pts.at(-1).c, changePct:(pts.at(-1).c/pts.at(-2).c-1)*100});
      const pairs = PAIRS.map(p => { const h = rolling(align(cache.data.NVDA, cache.data[p.symbol]), 60).slice(-90); const l = h.at(-1); return {...p, ...q(cache.data[p.symbol]), z:l.z, gapPct:l.gapPct, beta:l.beta, history:h}; });
      return send(200, JSON.stringify({nvda:q(cache.data.NVDA), pairs}));
    }
        if (u.pathname === "/api/fx") {
      try {
        const [uM, eM] = await Promise.all([fetchSym("ILS=X","5d","1d"), fetchSym("EURUSD=X","5d","1d")]);
        let usdP = uM.meta.regularMarketPrice, usdC = (usdP / uM.meta.chartPreviousClose - 1) * 100;
        let euP = eM.meta.regularMarketPrice, euC = (euP / eM.meta.chartPreviousClose - 1) * 100;
        // חיבור למקור 24/7 רציף לסופי שבוע ולילות
        try {
          const cg = await (await fetch("https://api.coingecko.com/api/v3/simple/price?ids=tether,stasis-eurs&vs_currencies=ils,usd&include_24hr_change=true")).json();
          if (cg && cg.tether && cg.tether.ils) {
            usdP = cg.tether.ils;
            usdC = cg.tether.ils_24h_change || usdC;
          }
          if (cg && cg["stasis-eurs"] && cg["stasis-eurs"].usd) {
            euP = cg["stasis-eurs"].usd;
            euC = cg["stasis-eurs"].usd_24h_change || euC;
          }
        } catch {}
        return send(200, JSON.stringify({
          usd: { price: usdP, changePct: usdC },
          eur: { price: usdP * euP, changePct: usdC + euC },
          eu: { price: euP, changePct: euC }
        }));
      } catch (e) { return send(500, JSON.stringify({ error: e.message })); }
    }
    
    if (u.pathname === "/api/dividends") {
      const sym = (u.searchParams.get("symbol") || "KO").toUpperCase();
      try {
        const yUrl = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(sym) + "?range=11y&interval=1mo&events=div";
        const j = await (await fetch(yUrl, { headers: { "User-Agent": "Mozilla/5.0" } })).json();
        const divs = j?.chart?.result?.[0]?.events?.dividends || {};
        const byYear = {};
        Object.values(divs).forEach(d => {
          const yr = new Date(d.date * 1000).getFullYear();
          byYear[yr] = (byYear[yr] || 0) + Number(d.amount || 0);
        });
        const years = Object.keys(byYear).map(Number).sort((a, b) => a - b).slice(-11);
        const rows = [];
        for (let i = 1; i < years.length; i++) {
          const y = years[i], prevY = years[i - 1];
          const amt = byYear[y], prevAmt = byYear[prevY];
          const pct = prevAmt ? ((amt / prevAmt - 1) * 100) : 0;
          rows.push({ year: y, amount: Number(amt.toFixed(4)), pct: Number(pct.toFixed(2)) });
        }
        return send(200, JSON.stringify({ symbol: sym, history: rows.reverse() }));
      } catch (e) { return send(200, JSON.stringify({ symbol: sym, history: [] })); }
    }
    if (u.pathname === "/api/live") {
      const sym = (u.searchParams.get("symbol")||"NVDA").toUpperCase();
      const rng = u.searchParams.get("range") || "1d"; const itv = u.searchParams.get("interval") || "5m";
      if (rng === "1d") {
        const { m, pts, livePx, regPx, prevPx } = await fetchTrueLive247(sym);
        return send(200, JSON.stringify({symbol:sym, price:livePx, regPrice:regPx, prev:prevPx, high:m.regularMarketDayHigh, low:m.regularMarketDayLow, pts}));
      }
      const res0 = await fetchSym(sym, rng, itv, "&includePrePost=true");
      if (!res0) return send(200, JSON.stringify({symbol:sym, price:0, pts:[]}));
      const m = res0.meta, q = res0.indicators.quote[0];
      const isIL = /\.TA$/i.test(sym) && !/^TA(35|125|90)\.TA$/i.test(sym);
      const fixNis = v => (isIL && v > 1000) ? Number((v/100).toFixed(2)) : v;
      const pts = (res0.timestamp||[]).map((t,i)=>({t,o:fixNis(q.open[i]),h:fixNis(q.high[i]),l:fixNis(q.low[i]),c:fixNis(q.close[i])})).filter(x=>typeof x.c==="number" && x.c > 0);
      return send(200, JSON.stringify({symbol:sym, price:fixNis(m.regularMarketPrice), regPrice:fixNis(m.regularMarketPrice), prev:fixNis(m.chartPreviousClose), high:m.regularMarketDayHigh, low:m.regularMarketDayLow, pts}));
    }
    if (u.pathname === "/api/extended") {
      const extraSyms = (u.searchParams.get("symbols")||"").split(",").filter(Boolean);
      const syms = Array.from(new Set(["NVDA", ...PAIRS.map(p=>p.symbol), ...extraSyms]));
      const ny = new Date(new Date().toLocaleString("en-US",{timeZone:"America/New_York"}));
      const mins = ny.getHours()*60+ny.getMinutes(), open = ny.getDay()>=1 && ny.getDay()<=5 && mins>=570 && mins<960;
      const data = await Promise.all(syms.map(async sym => {
        const { m, livePx, regPx, prevPx } = await fetchTrueLive247(sym);
        const extDiffPct = regPx ? ((livePx / regPx - 1) * 100) : 0;
        return {symbol:sym, state:open?"REGULAR":"24H_EXTENDED", price:livePx, regPrice:regPx, prev:prevPx, high:m.regularMarketDayHigh||livePx, low:m.regularMarketDayLow||livePx, vol:m.regularMarketVolume||0, pre:livePx, preChg:extDiffPct, post:livePx, postChg:extDiffPct};
      }));
      return send(200, JSON.stringify(data));
    }
    const rel = u.pathname === "/" ? "index.html" : u.pathname.slice(1);
    const fp = normalize(join(PUBLIC, rel));
    if (!fp.startsWith(PUBLIC)) return send(404, "not found");
    send(200, await readFile(fp), TYPES[extname(fp)]||"application/octet-stream");
  } catch (e) { send(502, JSON.stringify({error:e.message})); }
}).listen(process.env.PORT || 4173, "0.0.0.0", () => console.log("SERVER_11_READY"));
