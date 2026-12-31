const PAL = {
  NVDA:{bg:"linear-gradient(135deg,#a3e635,#76b900)",fg:"#04060b"},
  AMD:{bg:"linear-gradient(135deg,#fb7185,#e11d48)",fg:"#fff"},
  AVGO:{bg:"linear-gradient(135deg,#38bdf8,#0284c7)",fg:"#fff"},
  TSM:{bg:"linear-gradient(135deg,#fbbf24,#d97706)",fg:"#fff"},
  SOXX:{bg:"linear-gradient(135deg,#818cf8,#4f46e5)",fg:"#fff"},
  SMH:{bg:"linear-gradient(135deg,#c084fc,#9333ea)",fg:"#fff"}
};
let sec = 10;
function badge(sym, sz, cls) {
  const p = PAL[sym] || {bg:"#0284c7",fg:"#fff"};
  const d = document.createElement("div");
  d.className = "cube-3d " + (cls || "");
  d.style.cssText = `width:${sz}px;height:${sz}px;font-size:${sz>40?13:10}px;background:${p.bg};color:${p.fg}`;
  d.textContent = sym;
  return d;
}
async function buildDeck(peer, anchor) {
  const wb = document.querySelector(".windows button.active, .windows button[aria-pressed='true']");
  const lb = wb ? (wb.dataset.window || 60) : 60;
  const res = await fetch(`/api/board?lookback=${lb}`);
  const data = await res.json();
  const pair = (data.pairs || []).find(p => p.symbol === peer) || data.pairs[0];
  const ser = pair?.series || pair?.points || pair?.history || [];
  if (!ser.length) return;
  const zv = ser.map(x => typeof x.z === "number" ? x.z : (x.spread || 0));
  const cur = zv[zv.length - 1];
  const sig = cur <= -2 ? "איתות קניית NVDA" : (cur >= 2 ? "מתיחת יתר" : "המתנה לאיתות");
  const grid = document.createElement("div");
  grid.id = "quant-extra-grid";
  grid.className = "quant-extra";
  grid.innerHTML = `<div class="q-box"><span>סטטוס אסטרטגיה</span><strong style="color:${Math.abs(cur)>=2?'#f43f5e':'#76b900'}">${sig}</strong></div><div class="q-box"><span>שיא סטייה (${lb} יום)</span><strong>+${Math.max(...zv).toFixed(2)}σ</strong></div><div class="q-box"><span>שפל סטייה (${lb} יום)</span><strong>${Math.min(...zv).toFixed(2)}σ</strong></div><div class="q-box"><span>ממוצע פער</span><strong>${(zv.reduce((a,b)=>a+b,0)/zv.length).toFixed(2)}σ</strong></div>`;
  anchor.after(grid);
  const box = document.createElement("div");
  box.className = "panel";
  box.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:12px"><strong>גרף פער ארביטראז׳ חי (NVDA מול ${peer})</strong><span id="hud-xy" style="font-family:monospace;font-size:12px;color:#76b900">הזז עכבר על הגרף</span></div><canvas id="pro-cv" style="width:100%;height:240px;display:block;background:#060912;border-radius:12px"></canvas>`;
  grid.after(box);
  const cv = document.getElementById("pro-cv");
  cv.width = cv.offsetWidth * 2; cv.height = 480;
  const ctx = cv.getContext("2d"); ctx.scale(2, 2);
  const W = cv.offsetWidth, H = 240, min = Math.min(...zv, -2.2), max = Math.max(...zv, 2.2), rng = (max - min) || 1;
  const toY = v => H - 20 - ((v - min) / rng) * (H - 40);
  const zY = toY(0), step = W / zv.length;
  ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.moveTo(0, zY); ctx.lineTo(W, zY); ctx.stroke();
  zv.forEach((v, i) => {
    const y = toY(v);
    ctx.fillStyle = Math.abs(v) >= 2 ? "#f43f5e" : (v >= 0 ? "#76b900" : "#38bdf8");
    ctx.fillRect(i * step + 2, Math.min(y, zY), Math.max(3, step - 4), Math.max(2, Math.abs(y - zY)));
  });
  cv.onmousemove = e => {
    const idx = Math.min(zv.length - 1, Math.max(0, Math.floor((e.clientX - cv.getBoundingClientRect().left) / step)));
    document.getElementById("hud-xy").textContent = `${ser[idx].date || ""} | סטייה: ${zv[idx].toFixed(2)}σ`;
  };
}
function run() {
  document.querySelectorAll(".pair").forEach(b => {
    const s = b.querySelector(".sym");
    if (!s || s.dataset.ok) return;
    s.prepend(badge((s.textContent.match(/[A-Z]{2,5}/) || ["SOXX"])[0], 34));
    s.dataset.ok = "1";
  });
  let peer = "SOXX";
  document.querySelectorAll(".quote").forEach((c, i) => {
    const sym = i === 0 ? "NVDA" : ((c.querySelector(".sym")?.textContent.match(/[A-Z]{2,5}/) || ["SOXX"])[0]);
    if (i === 1) peer = sym;
    if (!c.dataset.ok) { c.appendChild(badge(sym, 50, "quote-badge-pos")); c.dataset.ok = "1"; }
  });
  const m = document.querySelector(".metrics");
  if (m && !document.getElementById("quant-extra-grid")) buildDeck(peer, m);
}
new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
setTimeout(run, 100);
setInterval(() => {
  sec--;
  const st = document.getElementById("live-status");
  if (st) st.textContent = `LIVE • ${sec}s`;
  if (sec <= 0) { sec = 10; document.querySelector(".windows button.active, .windows button[aria-pressed='true']")?.click(); }
}, 1000);
let alertArmed = false;
function beep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  osc.frequency.value = 880;
  osc.connect(ctx.destination);
  osc.start();
  setTimeout(() => osc.stop(), 180);
}
async function addProTools(peer, afterEl) {
  if (document.getElementById("pro-tools-row")) return;
  const res = await fetch("/api/board?lookback=60");
  const data = await res.json();
  const pair = (data.pairs || []).find(p => p.symbol === peer) || data.pairs[0];
  const ser = pair?.series || pair?.points || [];
  const hedgeRatio = Number(pair?.hedgeRatio || pair?.beta || 1);
  const nvdaPx = Number(data.nvda?.price || ser[ser.length - 1]?.nvda || 136);
  const peerPx = Number(pair?.price || ser[ser.length - 1]?.hedge || 100);
  const curZ = Number(pair?.z || 0);

  if (alertArmed && Math.abs(curZ) >= 2.0) beep();

  const row = document.createElement("div");
  row.id = "pro-tools-row";
  row.className = "pro-tools";
  row.innerHTML = `
    <div class="panel">
      <strong style="font-size:15px">מחשבון גידור ופוזיציה (Hedge Sizing)</strong>
      <div class="calc-row">
        <span style="font-size:12px;color:#94a3b8">הון להקצאה ($):</span>
        <input id="cap-inp" class="calc-inp" type="number" value="10000" step="500">
      </div>
      <div class="calc-res">
        <div class="calc-box"><span>כמות מניות NVDA</span><strong id="sh-nvda">0</strong></div>
        <div class="calc-box"><span>כמות מניות ${peer} (גידור)</span><strong id="sh-peer" style="color:#38bdf8">0</strong></div>
      </div>
    </div>
    <div class="panel">
      <strong style="font-size:15px">רדאר התראות אוטומטי (±2.0σ)</strong>
      <p style="font-size:12px;color:#94a3b8;margin-top:8px">הפעל התראה קולית ברגע שהפער מול ${peer} נכנס לאזור כניסה קיצוני.</p>
      <button id="arm-btn" class="alert-btn ${alertArmed ? 'on' : ''}">${alertArmed ? '🔔 התראה פעילה (מנטר בזמן אמת)' : '🔕 הפעל התראה קולית'}</button>
    </div>
  `;
  afterEl.after(row);

  const calc = () => {
    const cap = Number(document.getElementById("cap-inp").value) || 0;
    document.getElementById("sh-nvda").textContent = `${(cap / nvdaPx).toFixed(1)} מניות`;
    document.getElementById("sh-peer").textContent = `${((cap * hedgeRatio) / peerPx).toFixed(1)} מניות`;
  };
  document.getElementById("cap-inp").oninput = calc;
  calc();

  document.getElementById("arm-btn").onclick = function() {
    alertArmed = !alertArmed;
    this.classList.toggle("on", alertArmed);
    this.textContent = alertArmed ? "🔔 התראה פעילה (מנטר בזמן אמת)" : "🔕 הפעל התראה קולית";
    if (alertArmed) beep();
  };

  if (ser.length) {
    const last5 = ser.slice(-5).reverse();
    const tblBox = document.createElement("div");
    tblBox.className = "panel";
    tblBox.innerHTML = `<strong style="font-size:15px">יומן סגירות אחרונות (5 ימי מסחר)</strong>
      <table class="tape-tbl"><thead><tr><th>תאריך</th><th>NVDA</th><th>${peer}</th><th>סטיית תקן (Z)</th></tr></thead>
      <tbody>${last5.map(r => `<tr><td>${r.date || '-'}</td><td>$${Number(r.nvda || nvdaPx).toFixed(2)}</td><td>$${Number(r.hedge || peerPx).toFixed(2)}</td><td style="color:${Math.abs(r.z)>=2?'#f43f5e':'#76b900'}">${Number(r.z || 0).toFixed(2)}σ</td></tr>`).join("")}</tbody></table>`;
    row.after(tblBox);
  }
}
new MutationObserver(() => {
  const g = document.getElementById("quant-extra-grid");
  const activeSym = document.querySelector(".pair.active .sym")?.textContent.match(/[A-Z]{2,5}/)?.[0] || "SOXX";
  if (g && !document.getElementById("pro-tools-row")) addProTools(activeSym, g);
}).observe(document.body, { childList: true, subtree: true });
function open3DChartModal(peer) {
  if (document.getElementById("modal-3d")) return;
  const ov = document.createElement("div");
  ov.id = "modal-3d";
  ov.className = "modal-3d-overlay";
  ov.innerHTML = `
    <div class="modal-3d-card">
      <div class="modal-3d-top">
        <div style="display:flex;align-items:center;gap:12px;">
          <span class="pulse"></span>
          <strong style="font-size:20px;">מצב עומק 3D • גרף מסחר חי (NVDA מול ${peer})</strong>
        </div>
        <button id="close-modal-3d" class="close-3d">✕ יציאה ממסך מלא</button>
      </div>
      <div style="position:relative;height:460px;background:#050811;border-radius:18px;border:1px solid rgba(255,255,255,0.1);padding:16px;">
        <canvas id="modal-cv" style="width:100%;height:100%;display:block;"></canvas>
        <div id="modal-hud" style="position:absolute;top:16px;right:20px;font-family:monospace;font-size:13px;background:rgba(4,6,11,0.9);border:1px solid #76b900;padding:8px 14px;border-radius:10px;color:#fff;">הזז עכבר לניתוח נקודתי בזמן אמת</div>
      </div>
    </div>
  `;
  document.body.appendChild(ov);
  document.getElementById("close-modal-3d").onclick = () => ov.remove();
  ov.onclick = e => { if (e.target === ov) ov.remove(); };

  fetch("/api/board?lookback=120").then(r => r.json()).then(data => {
    const pair = (data.pairs || []).find(p => p.symbol === peer) || data.pairs[0];
    const ser = pair?.series || pair?.points || [];
    const cv = document.getElementById("modal-cv");
    if (!cv || !ser.length) return;
    cv.width = cv.offsetWidth * 2; cv.height = cv.offsetHeight * 2;
    const ctx = cv.getContext("2d"); ctx.scale(2, 2);
    const W = cv.offsetWidth, H = cv.offsetHeight;
    const zv = ser.map(x => typeof x.z === "number" ? x.z : (x.spread || 0));
    const min = Math.min(...zv, -2.5), max = Math.max(...zv, 2.5), rng = (max - min) || 1;
    const toY = v => H - 30 - ((v - min) / rng) * (H - 60);
    const zY = toY(0), step = W / zv.length;

    [-2, -1, 0, 1, 2].forEach(lvl => {
      const y = toY(lvl);
      ctx.beginPath(); ctx.setLineDash(lvl === 0 ? [] : [6, 6]);
      ctx.strokeStyle = Math.abs(lvl) === 2 ? "rgba(244,63,94,0.55)" : "rgba(255,255,255,0.12)";
      ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      ctx.fillStyle = "#94a3b8"; ctx.font = "12px monospace";
      ctx.fillText(`${lvl > 0 ? "+" : ""}${lvl}.0σ`, 10, y - 5);
    });
    ctx.setLineDash([]);

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "rgba(118,185,0,0.45)"); grad.addColorStop(0.5, "rgba(56,189,248,0.1)"); grad.addColorStop(1, "rgba(244,63,94,0.4)");
    ctx.beginPath();
    zv.forEach((v, i) => { const x = i * step + step / 2, y = toY(v); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.strokeStyle = "#76b900"; ctx.lineWidth = 3; ctx.stroke();

    zv.forEach((v, i) => {
      const x = i * step + 2, y = toY(v);
      ctx.fillStyle = Math.abs(v) >= 2 ? "rgba(244,63,94,0.8)" : (v >= 0 ? "rgba(118,185,0,0.45)" : "rgba(56,189,248,0.45)");
      ctx.fillRect(x, Math.min(y, zY), Math.max(2, step - 4), Math.max(2, Math.abs(y - zY)));
    });

    cv.onmousemove = e => {
      const idx = Math.min(zv.length - 1, Math.max(0, Math.floor((e.clientX - cv.getBoundingClientRect().left) / step)));
      const pt = ser[idx];
      document.getElementById("modal-hud").innerHTML = `📅 <strong>${pt.date || ""}</strong> | NVDA: <strong>$${Number(pt.nvda || 0).toFixed(2)}</strong> | ${peer}: <strong>$${Number(pt.hedge || 0).toFixed(2)}</strong> | סטייה: <strong style="color:#76b900">${zv[idx].toFixed(2)}σ</strong>`;
    };
  });
}

new MutationObserver(() => {
  document.querySelectorAll(".quote, .q-box, .metric").forEach(el => {
    if (el.dataset.tilt) return;
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-2px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    el.dataset.tilt = "1";
  });

  document.querySelectorAll(".panel").forEach(p => {
    if (p.dataset.zoom || p.id === "pro-tools-row") return;
    const head = p.querySelector(".legend, div");
    if (head) {
      const btn = document.createElement("button");
      btn.className = "zoom-btn";
      btn.textContent = "⛶ כניסה לגרף 3D";
      btn.onclick = () => {
        const activeSym = document.querySelector(".pair.active .sym")?.textContent.match(/[A-Z]{2,5}/)?.[0] || "SOXX";
        open3DChartModal(activeSym);
      };
      head.appendChild(btn);
      p.dataset.zoom = "1";
    }
  });
}).observe(document.body, { childList: true, subtree: true });
setInterval(() => {
  const topRight = document.querySelector(".top-right");
  if (topRight && !document.getElementById("hero-3d-btn")) {
    const btn = document.createElement("button");
    btn.id = "hero-3d-btn";
    btn.className = "zoom-btn";
    btn.style.cssText = "background:#76b900;color:#04060b;font-weight:800;padding:8px 16px;box-shadow:0 0 18px rgba(118,185,0,0.5);";
    btn.textContent = "🚀 פתח גרף חי 3D";
    btn.onclick = () => {
      const activeSym = document.querySelector(".pair.active .sym")?.textContent.match(/[A-Z]{2,5}/)?.[0] || "SOXX";
      open3DChartModal(activeSym);
    };
    topRight.prepend(btn);
  }
}, 500);
function drawBrandCanvas(sym, size) {
  const cv = document.createElement("canvas");
  const dpr = 2;
  cv.width = size * dpr;
  cv.height = size * dpr;
  cv.style.width = size + "px";
  cv.style.height = size + "px";
  const c = cv.getContext("2d");
  c.scale(dpr, dpr);
  const s = size;

  if (sym === "NVDA") {
    c.fillStyle = "#04060b";
    c.beginPath();
    c.moveTo(s * 0.14, s * 0.5);
    c.quadraticCurveTo(s * 0.5, s * 0.16, s * 0.86, s * 0.5);
    c.quadraticCurveTo(s * 0.5, s * 0.84, s * 0.14, s * 0.5);
    c.fill();
    c.strokeStyle = "#9ef01a";
    c.lineWidth = s * 0.08;
    c.beginPath();
    c.arc(s * 0.52, s * 0.5, s * 0.19, -0.4, Math.PI * 1.45);
    c.stroke();
    c.fillStyle = "#9ef01a";
    c.beginPath();
    c.arc(s * 0.52, s * 0.5, s * 0.07, 0, Math.PI * 2);
    c.fill();
  } else if (sym === "AMD") {
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(s * 0.24, s * 0.24);
    c.lineTo(s * 0.76, s * 0.24);
    c.lineTo(s * 0.76, s * 0.76);
    c.lineTo(s * 0.58, s * 0.58);
    c.lineTo(s * 0.58, s * 0.42);
    c.lineTo(s * 0.42, s * 0.42);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.24, s * 0.52);
    c.lineTo(s * 0.42, s * 0.42);
    c.lineTo(s * 0.42, s * 0.58);
    c.lineTo(s * 0.58, s * 0.58);
    c.lineTo(s * 0.46, s * 0.76);
    c.lineTo(s * 0.24, s * 0.76);
    c.closePath();
    c.fill();
  } else if (sym === "AVGO") {
    c.strokeStyle = "#ffffff";
    c.lineWidth = s * 0.085;
    c.beginPath();
    c.arc(s * 0.5, s * 0.5, s * 0.34, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(s * 0.22, s * 0.55);
    c.bezierCurveTo(s * 0.36, s * 0.25, s * 0.48, s * 0.25, s * 0.5, s * 0.5);
    c.bezierCurveTo(s * 0.52, s * 0.75, s * 0.64, s * 0.75, s * 0.78, s * 0.45);
    c.stroke();
  } else if (sym === "TSM") {
    c.strokeStyle = "#ffffff";
    c.lineWidth = s * 0.075;
    c.beginPath();
    c.arc(s * 0.5, s * 0.5, s * 0.35, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#ffffff";
    for (let x = 0.32; x <= 0.68; x += 0.12) {
      for (let y = 0.34; y <= 0.66; y += 0.16) {
        c.fillRect(s * x - 1.5, s * y - 1.5, 3, 3);
      }
    }
  } else if (sym === "SOXX") {
    c.fillStyle = "#ffffff";
    c.font = `800 ${Math.round(s * 0.23)}px -apple-system, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("iShares", s * 0.5, s * 0.52);
  } else if (sym === "SMH") {
    c.strokeStyle = "#ffffff";
    c.lineWidth = s * 0.09;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(s * 0.24, s * 0.3);
    c.lineTo(s * 0.5, s * 0.72);
    c.lineTo(s * 0.76, s * 0.3);
    c.stroke();
  } else {
    c.fillStyle = "#ffffff";
    c.font = `800 ${Math.round(s * 0.26)}px monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(sym, s * 0.5, s * 0.52);
  }
  return cv;
}

function applyTrueLogos() {
  const topIcon = document.querySelector(".brand-icon");
  if (topIcon && !topIcon.dataset.logo) {
    topIcon.textContent = "";
    topIcon.appendChild(drawBrandCanvas("NVDA", 36));
    topIcon.dataset.logo = "1";
  }

  document.querySelectorAll(".pair").forEach(btn => {
    const symEl = btn.querySelector(".sym");
    const cube = symEl?.querySelector(".cube-3d");
    if (!cube || cube.dataset.logo) return;
    const sym = (symEl.textContent.match(/[A-Z]{2,5}/) || ["SOXX"])[0];
    if (sym === "AMD") cube.style.background = "linear-gradient(135deg,#1e293b,#090d16)";
    if (sym === "AVGO") cube.style.background = "linear-gradient(135deg,#dc2626,#7f1d1d)";
    cube.textContent = "";
    cube.appendChild(drawBrandCanvas(sym, 30));
    cube.dataset.logo = "1";
  });

  document.querySelectorAll(".quote").forEach((card, idx) => {
    const cube = card.querySelector(".quote-badge-pos");
    if (!cube || cube.dataset.logo) return;
    const raw = card.querySelector(".sym")?.textContent || "";
    const sym = idx === 0 ? "NVDA" : ((raw.match(/[A-Z]{2,5}/) || ["SOXX"])[0]);
    if (sym === "AMD") cube.style.background = "linear-gradient(135deg,#1e293b,#090d16)";
    if (sym === "AVGO") cube.style.background = "linear-gradient(135deg,#dc2626,#7f1d1d)";
    cube.textContent = "";
    cube.appendChild(drawBrandCanvas(sym, 44));
    cube.dataset.logo = "1";
  });
}

new MutationObserver(applyTrueLogos).observe(document.body, { childList: true, subtree: true });
setTimeout(applyTrueLogos, 150);
function showOfficialLogos() {
  const real = ["NVDA", "AMD", "AVGO", "TSM"];
  const setImg = (el, sym, sz) => {
    if (!el || el.dataset.svgOk) return;
    if (real.includes(sym)) {
      el.innerHTML = `<img src="/logos/${sym}.svg" style="width:${sz}px;height:${sz}px;filter:${sym==='NVDA'?'brightness(0)':'brightness(0) invert(1)'};object-fit:contain;">`;
      if (sym === "AMD") el.style.background = "linear-gradient(135deg,#1e293b,#090d16)";
      if (sym === "AVGO") el.style.background = "linear-gradient(135deg,#dc2626,#7f      if (sym === "AVGO") el.style.background = "linear-gradient(135deg,#dc2626,#7f      if (sym === "AVGO") el.style.background = "linear-gradient(135deg,#dc2626,#7f      m = (b.querySelector(".sym")?.textContent.match(/[A-Z]{2,5}/) || [""])[0];
    setImg(b.querySelector(".cube-3d"), sym, 22);
  });
  document.querySelectorAll(".quote").forEach((c, i) => {
    const sym = i === 0 ? "NVDA" : ((c.querySelector(".sym")?.textContent.match(/[A-Z]{2,5}/) || [""])[0]);
    setImg(c.querySelector(".quote-badge-pos"), sym, 32);
  });
}
new MutationObserver(showOfficialLogos).observe(document.body, { childList: true, subtree: true });
setTimeout(showOfficialLogos, 150);
function showOfficialLogos() {
  const real = ["NVDA", "AMD", "AVGO", "TSM"];
  const setImg = (el, sym, sz) => {
    if (!el || el.dataset.svgOk) return;
    if (real.includes(sym)) {
      el.innerHTML = `<img src="/logos/${sym}.svg" style="width:${sz}px;height:${sz}px;filter:${sym==='NVDA'?'brightness(0)':'brightness(0) invert(1)'};object-fit:contain;">`;
      if (sym === "AMD") el.style.background = "linear-gradient(135deg,#1e293b,#090d16)";
      if (sym === "AVGO") el.style.background = "linear-gradient(135deg,#dc2626,#7f1d1d)";
    }
    el.dataset.svgOk = "1";
  };
  setImg(document.querySelector(".brand-icon"), "NVDA", 30);
  document.querySelectorAll(".pair").forEach(b => {
    const sym = (b.querySelector(".sym")?.textContent.match(/[A-Z]{2,5}/) || [""])[0];
    setImg(b.querySelector(".cube-3d"), sym, 22);
  });
  document.querySelectorAll(".quote").forEach((c, i) => {
    const sym = i === 0 ? "NVDA" : ((c.querySelector(".sym")?.textContent.match(/[A-Z]{2,5}/) || [""])[0]);
    setImg(c.querySelector(".quote-badge-pos"), sym, 32);
  });
}
new MutationObserver(showOfficialLogos).observe(document.body, { childList: true, subtree: true });
setTimeout(showOfficialLogos, 150);
