(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;

  let btn = document.getElementById("tab-ai");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "tab-ai"; btn.className = "tab-btn";
    btn.textContent = "🦁 אריה אלפא AI";
    tabs.appendChild(btn);
  }

  let panel = document.getElementById("v-ai");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "v-ai"; panel.className = "panel"; panel.style.display = "none";
    tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));
  }
  panel.textContent = "";

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const head = el("div"); head.className = "p-head";
  head.append(el("h2", "", "🦁 אריה אלפא AI • שאל אותי כל שאלה על השוק"), el("span", "color:#facc15;font-weight:800", "LIVE AI CHAT"));

  // חלון הודעות הצ'אט
  const chatLog = el("div", "background:#040811;border:1.5px solid rgba(250,204,21,.35);border-radius:14px;padding:12px;height:310px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;margin-bottom:10px");

  // כפתורי שאלות מהירות
  const quickBar = el("div", "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px");
  [
    "מה המצב של NVDA?",
    "מי הכי חזקה היום?",
    "השווה NVDA מול AMD",
    "מה שער הדולר והאירו?",
    "איזו מניה במכירת יתר?"
  ].forEach(q => {
    const b = el("button", "background:#0b1524;border:1px solid rgba(255,255,255,.15);color:#cbd5e1;padding:5px 10px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer", q);
    b.onclick = () => { inp.value = q; askAI(); };
    quickBar.appendChild(b);
  });

  // שורת הקלדה חופשית
  const inputRow = el("div", "display:flex;gap:8px");
  const inp = el("input", "flex:1;background:#070e18;border:1.5px solid rgba(52,211,153,.45);color:#fff;padding:10px 12px;border-radius:10px;font-size:.9rem");
  inp.placeholder = "כתוב לי כאן... למשל: מה דעתך על טסלה או תבדוק לי AAPL";
  const sendBtn = el("button", "background:linear-gradient(135deg,#34d399,#10b981);color:#040811;border:none;padding:10px 18px;border-radius:10px;font-weight:900;cursor:pointer;font-size:.88rem", "שלח ➤");
  inputRow.append(inp, sendBtn);

  panel.append(head, chatLog, quickBar, inputRow);

  function addMsg(text, isUser) {
    const row = el("div", "display:flex;justify-content:" + (isUser ? "flex-start" : "flex-end"));
    const bubble = el("div", "max-width:86%;padding:10px 13px;border-radius:12px;font-size:.85rem;line-height:1.55;white-space:pre-line;" + (
      isUser
        ? "background:#16263d;color:#fff;border:1px solid rgba(250,204,21,.4)"
        : "background:#091522;color:#e2e8f0;border:1px solid rgba(52,211,153,.4);border-right:3px solid #34d399"
    ), text);
    row.appendChild(bubble);
    chatLog.appendChild(row);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
  }

  addMsg("היי דניס! 👋 אני סוכן המניות החי שלך.\nתוכל לכתוב לי כל שאלה בעברית — לבדוק מניה ספציפית (כמו NVDA, טסלה, אפל), להשוות בין מניות, או לבדוק מי מובילה היום בשוק.", false);

  const HEB_MAP = {
    "אנבידיה": "NVDA", "נווידיה": "NVDA", "אפל": "AAPL", "טסלה": "TSLA",
    "מיקרוסופט": "MSFT", "אמזון": "AMZN", "מטא": "META", "פייסבוק": "META",
    "גוגל": "GOOGL", "אלפאבית": "GOOGL", "נטפליקס": "NFLX", "אינטל": "INTC",
    "ברודקום": "AVGO", "פלנטיר": "PLTR", "קוינבייס": "COIN", "נאסדק": "QQQ", "סאנד פי": "SPY"
  };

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

  async function fetchStockData(sym) {
    const d = await (await fetch("/api/live?symbol=" + encodeURIComponent(sym) + "&range=1mo&interval=1h")).json();
    const px = Number(d.price || 0);
    const pts = (d.pts || []).filter(p => p && typeof p.c === "number" && p.c > 0);
    if (!px || pts.length < 3) return null;
    const closes = pts.map(p => Number(p.c));
    const prev = Number(d.prev || closes[closes.length - 2] || px);
    const dayChg = ((px - prev) / prev) * 100;
    const monthChg = ((px - closes[0]) / closes[0]) * 100;
    const sma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, closes.length);
    const rsi = calcRSI(closes);
    return { sym, px, dayChg, monthChg, sma20, rsi, hi: Math.max(...closes), lo: Math.min(...closes) };
  }

  async function askAI() {
    const q = inp.value.trim();
    if (!q) return;
    inp.value = "";
    addMsg(q, true);
    const botBubble = addMsg("⏳ בודק נתונים חיים בשוק...", false);

    try {
      const rate = typeof ils !== "undefined" && ils > 0 ? ils : 3.65;
      const found = new Set();
      Object.entries(HEB_MAP).forEach(([heb, sym]) => { if (q.includes(heb)) found.add(sym); });
      const engMatches = q.toUpperCase().match(/\b[A-Z]{2,5}\b/g) || [];
      engMatches.forEach(w => { if (!["AI", "RSI", "USD", "EUR", "ILS", "VS"].includes(w)) found.add(w); });

      if (q.includes("דולר") || q.includes("אירו") || q.includes("שקל") || q.includes("מטבע")) {
        const fx = await (await fetch("/api/fx")).json();
        botBubble.textContent =
          "💱 שערי מט\"ח חיים כרגע:\n" +
          "• דולר / שקל (USD/ILS): ₪" + Number(fx.usd.price).toFixed(4) + " (" + (fx.usd.changePct >= 0 ? "+" : "") + Number(fx.usd.changePct).toFixed(2) + "%)\n" +
          "• אירו / שקל (EUR/ILS): ₪" + Number(fx.eur.price).toFixed(4) + "\n" +
          "• אירו / דולר (EUR/USD): $" + Number(fx.eu.price).toFixed(4);
        return;
      }

      if (q.includes("הכי חזקה") || q.includes("מובילה") || q.includes("מכירת יתר") || q.includes("סרוק")) {
        const list = ["NVDA", "AAPL", "MSFT", "TSLA", "AMZN", "META", "GOOGL", "AMD"];
        const res = (await Promise.all(list.map(fetchStockData))).filter(Boolean);
        res.sort((a, b) => b.dayChg - a.dayChg);
        const top = res[0], lowRsi = [...res].sort((a, b) => a.rsi - b.rsi)[0];
        botBubble.textContent =
          "📊 סריקת השוק החיה מתוך המניות המובילות:\n" +
          "• המניה החזקה ביותר היום: " + top.sym + " עם " + (top.dayChg >= 0 ? "+" : "") + top.dayChg.toFixed(2) + "% (שער $" + top.px.toFixed(2) + " | ₪" + (top.px * rate).toFixed(2) + ").\n" +
          "• המניה עם ה-RSI הנמוך ביותר (הכי קרובה למכירת יתר): " + lowRsi.sym + " עם RSI " + lowRsi.rsi.toFixed(1) + " (שער $" + lowRsi.px.toFixed(2) + ").\n" +
          "• דירוג יומי מלא: " + res.map(r => r.sym + " (" + (r.dayChg >= 0 ? "+" : "") + r.dayChg.toFixed(1) + "%)").join(" • ");
        return;
      }

      const syms = found.size ? Array.from(found).slice(0, 3) : ["NVDA"];
      const datas = (await Promise.all(syms.map(fetchStockData))).filter(Boolean);
      if (!datas.length) {
        botBubble.textContent = "לא הצלחתי למצוא סימול מניה מוכר בשאלה. נסה לכתוב שם חברה (כמו אנבידיה, טסלה, אפל) או סימול באנגלית (כמו NVDA).";
        return;
      }

      botBubble.textContent = datas.map(d => {
        const trend = d.px >= d.sma20 ? "מגמה חיובית (מעל ממוצע 20)" : "לחץ שלילי (מתחת לממוצע 20)";
        const rsiNote = d.rsi >= 70 ? "קניית יתר — זהירות ממימוש" : d.rsi <= 30 ? "מכירת יתר — פוטנציאל לתיקון" : "אזור מאוזן";
        return "📌 " + d.sym + " — $" + d.px.toFixed(2) + " (₪" + (d.px * rate).toFixed(2) + ")\n" +
               "• שינוי יומי: " + (d.dayChg >= 0 ? "+" : "") + d.dayChg.toFixed(2) + "% | חודשי: " + (d.monthChg >= 0 ? "+" : "") + d.monthChg.toFixed(2) + "%\n" +
               "• מצב טכני: " + trend + " ($" + d.sma20.toFixed(2) + ")\n" +
               "• מדד RSI(14): " + d.rsi.toFixed(1) + " (" + rsiNote + ")\n" +
               "• טווח חודשי: תמיכה $" + d.lo.toFixed(2) + " | התנגדות $" + d.hi.toFixed(2);
      }).join("\n\n") + "\n\n(המידע מבוסס על נתוני מסחר חיים ואינו מהווה ייעוץ השקעות).";
    } catch {
      botBubble.textContent = "אירעה שגיאה במשיכת הנתונים החיים, נסה לשאול שוב.";
    }
  }

  sendBtn.onclick = askAI;
  inp.onkeydown = e => { if (e.key === "Enter") askAI(); };

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      if (b.id === "t-arb") document.getElementById("view-arb").style.display = "flex";
      if (b.id === "t-ext") document.getElementById("view-ext").style.display = "block";
      if (b.id === "tab-sec") { document.getElementById("v-sec").style.display = "block"; if (typeof openSec === "function") openSec(cur); }
      if (b.id === "tab-ai") document.getElementById("v-ai").style.display = "block";
      if (b.id === "tab-gem") document.getElementById("v-gem").style.display = "block";
    }));
})();
