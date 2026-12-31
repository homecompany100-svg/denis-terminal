const WINDOWS = [40, 60, 90, 120];
const state = { lookback: 60, symbol: "AMD", board: null };

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const stage = document.querySelector("#stage");
const pairsEl = document.querySelector("#pairs");
const asofEl = document.querySelector("#asof");

function tone(z) {
  if (z >= 2) return "rich";
  if (z <= -2) return "cheap";
  return "flat";
}

function signed(value, digits) {
  const n = Number(value);
  const body = `${n > 0 ? "+" : ""}${n.toFixed(digits)}`;
  return body;
}

function fmtDay(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "short" }).format(
    new Date(year, month - 1, day),
  );
}

function verdict(pair) {
  if (pair.z >= 2) {
    return {
      tone: "rich",
      badge: "יקרה יחסית",
      title: `NVDA נראית יקרה מול ${pair.symbol}`,
      lead: `הסגירה האחרונה של NVDA גבוהה מהקשר של ${state.lookback} הימים מול ${pair.symbol}. בבדיקת זוגות זה הכיוון שבו NVDA מתומחרת מעל המניה השנייה, אם הפער יחזור לממוצע.`,
    };
  }
  if (pair.z <= -2) {
    return {
      tone: "cheap",
      badge: "זולה יחסית",
      title: `NVDA נראית זולה מול ${pair.symbol}`,
      lead: `הסגירה האחרונה של NVDA נמוכה מהקשר של ${state.lookback} הימים מול ${pair.symbol}. בבדיקת זוגות זה הכיוון שבו NVDA מתומחרת מתחת למניה השנייה, אם הפער יתכווץ.`,
    };
  }
  return {
    tone: "flat",
    badge: "בתוך הטווח",
    title: `NVDA בטווח הרגיל מול ${pair.symbol}`,
    lead: `אין סטייה חזקה בחלון של ${state.lookback} ימי מסחר. הפער בין NVDA ל־${pair.symbol} קרוב למה שהיה רגיל בחלון הזה.`,
  };
}

function chartFrame(w, h, pad) {
  return { w, h, pad, innerW: w - pad.l - pad.r, innerH: h - pad.t - pad.b };
}

function xy(frame, i, n, value, min, max) {
  const x = frame.pad.l + (n === 1 ? frame.innerW / 2 : (i / (n - 1)) * frame.innerW);
  const y = frame.pad.t + (1 - (value - min) / (max - min || 1)) * frame.innerH;
  return [x, y];
}

function pathOf(frame, values, min, max) {
  return values
    .map((value, i) => {
      const [x, y] = xy(frame, i, values.length, value, min, max);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function ticks(min, max, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(min + ((max - min) * i) / (count - 1));
  return out;
}

function priceChart(slice, symbol) {
  const nvda = slice.map((point) => (point.nvda / slice[0].nvda) * 100);
  const hedge = slice.map((point) => (point.hedge / slice[0].hedge) * 100);
  const all = [...nvda, ...hedge];
  let min = Math.min(...all);
  let max = Math.max(...all);
  const padY = (max - min) * 0.12 || 1;
  min -= padY;
  max += padY;
  const frame = chartFrame(760, 280, { l: 44, r: 12, t: 16, b: 28 });
  const grid = ticks(min, max, 4)
    .map((value) => {
      const y = xy(frame, 0, 2, value, min, max)[1];
      return `<line x1="${frame.pad.l}" x2="${frame.w - frame.pad.r}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(244,247,251,0.08)" />
        <text x="4" y="${(y + 4).toFixed(1)}">${value.toFixed(0)}</text>`;
    })
    .join("");
  const labels = [0, Math.floor((slice.length - 1) / 2), slice.length - 1]
    .map((i) => {
      const x = xy(frame, i, slice.length, 0, 0, 1)[0];
      return `<text x="${x.toFixed(1)}" y="${frame.h - 8}" text-anchor="middle">${fmtDay(slice[i].d)}</text>`;
    })
    .join("");
  return `<svg class="chart" viewBox="0 0 ${frame.w} ${frame.h}" role="img" aria-label="מחיר מנורמל של NVDA מול ${symbol}">
    ${grid}
    <path d="${pathOf(frame, hedge, min, max)}" fill="none" stroke="#9ebfff" stroke-width="2" />
    <path d="${pathOf(frame, nvda, min, max)}" fill="none" stroke="#f4f7fb" stroke-width="2.2" />
    ${labels}
  </svg>`;
}

function zChart(slice) {
  const values = slice.map((point) => point.z);
  let min = Math.min(-3, ...values);
  let max = Math.max(3, ...values);
  const padY = (max - min) * 0.08;
  min -= padY;
  max += padY;
  const frame = chartFrame(760, 200, { l: 44, r: 12, t: 12, b: 28 });
  const bandTop = xy(frame, 0, 2, 2, min, max)[1];
  const bandBot = xy(frame, 0, 2, -2, min, max)[1];
  const zero = xy(frame, 0, 2, 0, min, max)[1];
  const grid = ticks(min, max, 5)
    .map((value) => {
      const y = xy(frame, 0, 2, value, min, max)[1];
      return `<text x="4" y="${(y + 4).toFixed(1)}">${value.toFixed(1)}</text>`;
    })
    .join("");
  const labels = [0, Math.floor((slice.length - 1) / 2), slice.length - 1]
    .map((i) => {
      const x = xy(frame, i, slice.length, 0, 0, 1)[0];
      return `<text x="${x.toFixed(1)}" y="${frame.h - 8}" text-anchor="middle">${fmtDay(slice[i].d)}</text>`;
    })
    .join("");
  const coords = values.map((value, i) => xy(frame, i, values.length, value, min, max));
  const line = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const last = coords.at(-1);
  return `<svg class="chart" viewBox="0 0 ${frame.w} ${frame.h}" role="img" aria-label="ציון תקן של הפער">
    <rect x="${frame.pad.l}" y="${Math.min(bandTop, bandBot).toFixed(1)}" width="${frame.innerW}" height="${Math.abs(bandBot - bandTop).toFixed(1)}" fill="rgba(244,247,251,0.03)" />
    <line x1="${frame.pad.l}" x2="${frame.w - frame.pad.r}" y1="${zero.toFixed(1)}" y2="${zero.toFixed(1)}" stroke="rgba(244,247,251,0.16)" />
    <line x1="${frame.pad.l}" x2="${frame.w - frame.pad.r}" y1="${bandTop.toFixed(1)}" y2="${bandTop.toFixed(1)}" stroke="rgba(255,109,109,0.7)" stroke-dasharray="4 4" />
    <line x1="${frame.pad.l}" x2="${frame.w - frame.pad.r}" y1="${bandBot.toFixed(1)}" y2="${bandBot.toFixed(1)}" stroke="rgba(61,220,151,0.7)" stroke-dasharray="4 4" />
    ${grid}
    <path d="${line}" fill="none" stroke="#f4f7fb" stroke-width="2" />
    <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.5" fill="#f4f7fb" />
    ${labels}
  </svg>`;
}

function renderPairs() {
  pairsEl.innerHTML = state.board.pairs
    .map((pair) => {
      const active = pair.symbol === state.symbol ? " active" : "";
      return `<button class="pair${active}" data-symbol="${pair.symbol}" aria-current="${active ? "true" : "false"}">
        <span class="who"><b class="num">${pair.symbol}</b><small>${pair.name}</small></span>
        <span class="z num ${tone(pair.z)}">${signed(pair.z, 2)}</span>
      </button>`;
    })
    .join("");
}

function renderStage() {
  const pair = state.board.pairs.find((item) => item.symbol === state.symbol) || state.board.pairs[0];
  state.symbol = pair.symbol;
  const view = verdict(pair);
  const slice = pair.history;
  const nvdaChg = state.board.nvda.changePct;
  const hedgeChg = pair.changePct;
  stage.innerHTML = `
    <div class="toolbar">
      <span class="badge ${view.tone}"><i class="dot"></i>${view.badge}</span>
      <div class="windows" role="tablist" aria-label="אורך החלון">
        ${WINDOWS.map(
          (days) =>
            `<button type="button" data-window="${days}" aria-pressed="${days === state.lookback}">${days} יום</button>`,
        ).join("")}
      </div>
    </div>
    <h1 class="verdict">${view.title}</h1>
    <p class="lead">${view.lead}</p>
    <section class="quotes">
      <article class="quote">
        <div class="sym">NVDA</div>
        <div class="px num">${money.format(state.board.nvda.price)}</div>
        <div class="chg num ${nvdaChg >= 0 ? "up" : "down"}">${signed(nvdaChg, 2)}% מהסגירה הקודמת</div>
      </article>
      <article class="quote">
        <div class="sym">${pair.symbol} · ${pair.name}</div>
        <div class="px num">${money.format(pair.price)}</div>
        <div class="chg num ${hedgeChg >= 0 ? "up" : "down"}">${signed(hedgeChg, 2)}% מהסגירה הקודמת</div>
      </article>
    </section>
    <section class="metrics">
      <div class="metric"><span>ציון תקן</span><strong class="num ${tone(pair.z)}">${signed(pair.z, 2)}</strong></div>
      <div class="metric"><span>פער מול הקו</span><strong class="num">${signed(pair.gapPct, 1)}%</strong></div>
      <div class="metric"><span>יחס גידור</span><strong class="num">${pair.beta.toFixed(2)}</strong></div>
      <div class="metric"><span>חלון</span><strong class="num">${state.lookback}</strong></div>
    </section>
    <section class="panel">
      <header>
        <h3>מחיר מנורמל, 100 ביום הראשון</h3>
        <div class="legend"><span><i class="swatch nvda"></i>NVDA</span><span><i class="swatch hedge"></i>${pair.symbol}</span></div>
      </header>
      <div class="plot" dir="ltr">${priceChart(slice, pair.symbol)}</div>
    </section>
    <section class="panel">
      <header>
        <h3>ציון התקן של הפער</h3>
        <p>הקווים המקווקווים הם 2 ו־2−. מעליהם NVDA יקרה יחסית, ומתחתיהם זולה יחסית.</p>
      </header>
      <div class="plot" dir="ltr">${zChart(slice)}</div>
    </section>
    <p class="note">מקור: Yahoo Finance, סגירה יומית, כשנתיים לאחור. יחס הגידור אומר שבחלון הזה NVDA זזה בממוצע ${pair.beta.toFixed(2)}% על כל 1% של ${pair.symbol}. זו בדיקת פער, לא ארביטראז' בטוח ולא ייעוץ השקעות.</p>
  `;
  const [year, month, day] = state.board.asOf.split("-").map(Number);
  const when = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(year, month - 1, day),
  );
  asofEl.innerHTML = `סגירה אחרונה<br><b>${when}</b>`;
}

function render() {
  renderPairs();
  renderStage();
}

async function load() {
  stage.innerHTML = `<p class="loading">מושך שנתיים של סגירות יומיות…</p>`;
  try {
    const response = await fetch(`/api/board?lookback=${state.lookback}`);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "השרת לא החזיר נתונים");
    state.board = body;
    render();
  } catch (error) {
    stage.innerHTML = `<div class="error"><p>${error instanceof Error ? error.message : "שגיאה"}</p><button type="button" id="retry">נסיון נוסף</button></div>`;
    document.querySelector("#retry").addEventListener("click", () => load());
  }
}

pairsEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-symbol]");
  if (!button || !state.board) return;
  state.symbol = button.dataset.symbol;
  render();
});

stage.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-window]");
  if (!button) return;
  const next = Number(button.dataset.window);
  if (next === state.lookback) return;
  state.lookback = next;
  load();
});

document.addEventListener("keydown", (event) => {
  if (!state.board) return;
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  const symbols = state.board.pairs.map((pair) => pair.symbol);
  const index = symbols.indexOf(state.symbol);
  const step = event.key === "ArrowDown" ? 1 : -1;
  state.symbol = symbols[(index + step + symbols.length) % symbols.length];
  render();
  event.preventDefault();
});

load();
