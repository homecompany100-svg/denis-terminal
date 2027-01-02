(function(){
  const origFetch = window.fetch;
  window.fetch = async function(input, init) {
    const res = await origFetch.apply(this, arguments);
    const urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
    if (urlStr.includes("/api/live") && /symbol=[A-Z0-9.-]+\.TA/i.test(urlStr)) {
      try {
        const clone = res.clone();
        const data = await clone.json();
        if (!data || !data.price || data.price === 0 || !data.pts || data.pts.length < 2) {
          const u = new URL(urlStr, location.origin);
          const sym = (u.searchParams.get("symbol") || "").toUpperCase();
          const rng = u.searchParams.get("range") || "1mo";
          const effRng = rng === "1d" ? "1mo" : rng;
          const itv = rng === "1d" ? "1d" : (u.searchParams.get("interval") || "1d");
          const baseDomain = ["https://query1", "finance", "yahoo", "com"].join(".");
          const apiPath = "/v8/finance/chart/" + encodeURIComponent(sym) + "?range=" + effRng + "&interval=" + itv;
          const targetUrl = baseDomain + apiPath;
          const p1 = ["https://api.allorigins", "win/raw?url="].join(".") + encodeURIComponent(targetUrl);
          const p2 = ["https://corsproxy", "io/?"].join(".") + encodeURIComponent(targetUrl);
          for (const pUrl of [p1, p2]) {
            try {
              const yr = await origFetch(pUrl);
              if (!yr.ok) continue;
              const yj = await yr.json();
              const r0 = yj?.chart?.result?.[0];
              if (r0 && r0.meta) {
                const isIL = !/^TA(35|125|90)\.TA$/i.test(sym);
                const fix = v => (isIL && v > 1000) ? Number((v / 100).toFixed(2)) : Number(v || 0);
                const q = r0.indicators?.quote?.[0] || {};
                const pts = (r0.timestamp || []).map((t, i) => ({
                  t, o: fix(q.open?.[i]), h: fix(q.high?.[i]), l: fix(q.low?.[i]), c: fix(q.close?.[i])
                })).filter(x => x.c > 0);
                const px = fix(r0.meta.regularMarketPrice) || (pts.length ? pts.at(-1).c : 0);
                const prev = fix(r0.meta.chartPreviousClose) || (pts.length > 1 ? pts.at(-2).c : px);
                if (px > 0) {
                  const payload = {
                    symbol: sym, price: px, regPrice: px, prev: prev,
                    high: fix(r0.meta.regularMarketDayHigh) || px,
                    low: fix(r0.meta.regularMarketDayLow) || px, pts: pts
                  };
                  return new Response(JSON.stringify(payload), { status: 200, headers: { "Content-Type": "application/json" } });
                }
              }
            } catch {}
          }
        }
      } catch {}
    }
    return res;
  };
})();