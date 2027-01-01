(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;

  const btn = document.createElement("button");
  btn.id = "tab-ai"; btn.className = "tab-btn";
  btn.textContent = "🤖 סוכן מניות AI";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-ai"; panel.className = "panel"; panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const head = el("div"); head.className = "p-head";
  head.append(el("h2", "", "🤖 סוכן מניות AI • ניתוח טכני ומגמה בזמן אמת"), el("span", "color:#facc15;font-weight:800", "AI QUANT ANALYST"));

  // סרגל חיפוש ובחירה מהירה
  const ctrl = el("div", "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px");
  const inp = el("input", "background:#070e18;border:1.5px solid rgba(250,204,21,.45);color:#fff;padding:8px 12px;border-radius:10px;font-family:monospace;font-size:.92rem;font-weight:800;width:130px;text-transform:uppercase");
  inp.placeholder = "סימול (NVDA)"; inp.value = "NVDA";
  const goBtn = el("button", "background:linear-gradient(135deg,#facc15,#eab308);color:#040811;border:none;padding:8px 16px;border-radius:10px;font-weight:900;cursor:pointer;font-size:.86rem", "נתח מניה ⚡");
  ctrl.append(inp, goBtn);

  ["NVDA", "AAPL", "TSLA", "MSFT", "AMZN", "META", "GOOGL", "AMD"].forEach(s => {
    const chip = el("button", "background:#0b1524;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:6px 10px;border-radius:8px;font-family:monospace;font-size:.78rem;font-weight:800;cursor:pointer", s);
    chip.onclick = () => { inp.value = s; analyze(s); };
    ctrl.appendChild(chip);
  });

  const outBox = el("div", "background:linear-gradient(160deg,#0a1525,#040811);border:1.5px solid rgba(52,211,153,.35);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px");
  panel.append(head, ctrl, outBox);

  function calcRSI(vals, p = 14) {
    if (vals.length <= p) return 50;
    let g = 0, l = 0;
    for (let i = 1; i <= p; i++) { const d = vals[i] - vals[i - 1]; if (d >= 0) g += d; else l -= d; }
    let ag = g / p, al = l / p;
    for (let i = p + 1; i < vals.length; i++) {
      const d = vals[i] - vals[i - 1];
      ag = (ag * (p - 1) + (d > 0 ? d : 0)) / p;
      al = (al * (p - 1) + (d < 0 ? -d : 0)) / p;
    }
    return al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  }

  async function analyze(rawSym) {
    const sym = (rawSym || inp.value || "NVDA").trim().toUpperCase();
    inp.value = sym;
    outBox.textContent = "";
    outBox.appendChild(el("div", "color:#facc15;font-weight:800", "⏳ סוכן ה-AI סורק נתוני מסחר חיים עבור " + sym + "..."));

    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const d = await (await fetch("/api/live?symbol=" + encodeURIComponent(sym) + "&range=1mo&interval=1h")).json();
      const px = Number(d.price || 0);
      const pts = (d.pts || []).filter(p => p && typeof p.c === "number" && p.c > 0);
      if (!px || pts.length < 5) {
        outBox.textContent = "";
        outBox.appendChild(el("div", "color:#fb7185;font-weight:800", "לא נמצאו נתונים עבור הסימול " + sym + ". ודא שהסימול תקין."));
        return;
      }

      const closes = pts.map(p => Number(p.c));
      const prev = Number(d.prev || closes[closes.length - 2] || px);
      const dayChg = ((px - prev) / prev) * 100;
      const monthChg = ((px - closes[0]) / closes[0]) * 100;
      const hi = Math.max(...closes), lo = Math.min(...closes);
      const rsi = calcRSI(closes);
      const sma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, closes.length);

      let regime = "מגמה מעורבת / דשדוש", regCol = "#facc15";
      if (px > sma20 && rsi > 52 && rsi < 72) { regime = "מומנטום חיובי (מגמת עלייה)"; regCol = "#34d399"; }
      else if (rsi >= 72) { regime = "קניית יתר (Overbought) • זהירות ממימוש"; regCol = "#fb7185"; }
      else if (rsi <= 30) { regime = "מכירת יתר (Oversold) • אזור תיקון פוטנציאלי"; regCol = "#38bdf8"; }
      else if (px < sma20 && rsi < 48) { regime = "לחץ מכירות (מתחת לממוצע 20)"; regCol = "#fb7185"; }

      outBox.textContent = "";

      // כותרת מניה
      const top = el("div", "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:8px");
      top.append(
        el("div", "font-size:1.1rem;font-weight:900;color:#fff;font-family:monospace", sym + " • $" + px.toFixed(2) + " (₪" + (px * rate).toFixed(2) + ")"),
        el("span", "background:rgba(250,204,21,.15);border:1px solid " + regCol + ";color:" + regCol + ";padding:4px 10px;border-radius:8px;font-size:.78rem;font-weight:900", regime)
      );

      // 4 מדדי עומק
      const kpis = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px");
      [
        ["שינוי יומי", (dayChg >= 0 ? "+" : "") + dayChg.toFixed(2) + "%", dayChg >= 0 ? "#34d399" : "#fb7185"],
        ["תשואה חודשית", (monthChg >= 0 ? "+" : "") + monthChg.toFixed(2) + "%", monthChg >= 0 ? "#34d399" : "#fb7185"],
        ["מדד RSI (14)", rsi.toFixed(1), rsi >= 70 ? "#fb7185" : rsi <= 30 ? "#34d399" : "#facc15"],
        ["ממוצע נע (20)", "$" + sma20.toFixed(2), px >= sma20 ? "#34d399" : "#fb7185"]
      ].forEach(([lbl, val, col]) => {
        const card = el("div", "background:#060d18;border:1px solid #1e293b;border-radius:10px;padding:8px;text-align:center");
        card.append(el("div", "font-size:.72rem;color:#94a3b8;margin-bottom:2px", lbl), el("b", "font-family:monospace;font-size:.95rem;color:" + col, val));
        kpis.appendChild(card);
      });

      // סיכום אנליטי בעברית
      const summary = el("div", "background:#050b14;border-right:3px solid #facc15;padding:10px 12px;border-radius:8px;font-size:.84rem;line-height:1.55;color:#e2e8f0");
      summary.textContent =
        "סיכום סוכן AI עבור " + sym + ": המניה נסחרת כעת בשער $" + px.toFixed(2) +
        (px >= sma20 ? " (מעל ממוצע 20 התקופות העומד על $" + sma20.toFixed(2) + ", מה שמעיד על תמיכה טכנית קצרת טווח)." : " (מתחת לממוצע 20 התקופות העומד על $" + sma20.toFixed(2) + ", מה שמצביע על חולשה יחסית).") +
        " רמת ההתנגדות החודשית נמדדת סביב $" + hi.toFixed(2) + " ורמת התמיכה סביב $" + lo.toFixed(2) +
        ". ערך ה-RSI עומד על " + rsi.toFixed(1) + ". הנתונים מיועדים לניתוח מידע בלבד ואינם מהווים ייעוץ השקעות.";

      outBox.append(top, kpis, summary);
    } catch {
      outBox.textContent = "";
      outBox.appendChild(el("div", "color:#fb7185", "שגיאה בטעינת הנתונים, נסה שוב."));
    }
  }

  goBtn.onclick = () => analyze();
  inp.onkeydown = e => { if (e.key === "Enter") analyze(); };

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active");
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext"), vs = document.getElementById("v-sec");
    if (b.id === "tab-ai") {
      if (va) va.style.display = "none"; if (ve) ve.style.display = "none"; if (vs) vs.style.display = "none";
      panel.style.display = "block";
      analyze(inp.value);
    } else {
      panel.style.display = "none";
    }
  }));
})();
