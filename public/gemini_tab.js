(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;

  let btn = document.getElementById("tab-gem");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "tab-gem"; btn.className = "tab-btn";
    tabs.appendChild(btn);
  }
  btn.textContent = "🦈 Don Fin • כריש וול סטריט";

  let panel = document.getElementById("v-gem");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "v-gem"; panel.className = "panel"; panel.style.display = "none";
    tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));
  }
  panel.textContent = "";

  const NS = ["ht","tp","://www.w3.org/2000/svg"].join("");
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };
  const sEl = (t, a) => { const n = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => n.setAttribute(k, v)); return n; };

  const st = document.createElement("style");
  st.textContent = `
    @keyframes sharkSwim { 0%,100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-5px) rotate(1.5deg); } }
    @keyframes sharkGlow { 0%,100% { box-shadow: 0 14px 32px rgba(0,0,0,.88), 0 0 22px rgba(56,189,248,.35); } 50% { box-shadow: 0 18px 38px rgba(0,0,0,.92), 0 0 32px rgba(250,204,21,.48); } }
    #shark-avatar { animation: sharkSwim 3.6s ease-in-out infinite, sharkGlow 3.2s ease-in-out infinite; transition: transform 0.16s ease-out; }
  `;
  document.head.appendChild(st);

  const box = el("div", "display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:24px 14px");

  // דמות 3D של כריש וול סטריט בחליפה מחויטת
  const svg = sEl("svg", { id: "shark-avatar", viewBox: "0 0 160 160", style: "width:128px;height:128px;border-radius:50%;background:radial-gradient(circle at 50% 25%,#16324f 0%,#07111e 68%,#02050a 100%);border:2px solid rgba(250,204,21,.7)" });
  const defs = sEl("defs", {});

  const gShark = sEl("linearGradient", { id: "gShark", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gShark.append(sEl("stop", { offset: "0%", "stop-color": "#94a3b8" }), sEl("stop", { offset: "50%", "stop-color": "#475569" }), sEl("stop", { offset: "100%", "stop-color": "#1e293b" }));

  const gBelly = sEl("linearGradient", { id: "gBelly", x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
  gBelly.append(sEl("stop", { offset: "0%", "stop-color": "#f8fafc" }), sEl("stop", { offset: "100%", "stop-color": "#cbd5e1" }));

  const gSuit = sEl("linearGradient", { id: "sSuit", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gSuit.append(sEl("stop", { offset: "0%", "stop-color": "#1e293b" }), sEl("stop", { offset: "100%", "stop-color": "#050911" }));

  defs.append(gShark, gBelly, gSuit);
  svg.appendChild(defs);

  // סנפירי צד יוצאים מהחליפה
  svg.appendChild(sEl("polygon", { points: "36,112 14,96 34,126", fill: "url(#gShark)", stroke: "#38bdf8", "stroke-width": "1" }));
  svg.appendChild(sEl("polygon", { points: "124,112 146,96 126,126", fill: "url(#gShark)", stroke: "#38bdf8", "stroke-width": "1" }));

  // חליפת עסקים שחורה-כחולה מחויטת
  svg.appendChild(sEl("path", { d: "M24,158 C28,118 48,106 80,106 C112,106 132,118 136,158 Z", fill: "url(#sSuit)", stroke: "rgba(250,204,21,.55)", "stroke-width": "1.3" }));
  // חולצה לבנה ועניבת זהב מנצנצת
  svg.appendChild(sEl("polygon", { points: "64,106 96,106 80,136", fill: "#f8fafc" }));
  svg.appendChild(sEl("polygon", { points: "76,108 84,108 86,142 80,150 74,142", fill: "#facc15", stroke: "#b45309", "stroke-width": "0.8" }));
  // דשי חליפה (Lapels)
  svg.appendChild(sEl("polygon", { points: "64,106 54,124 72,136", fill: "#0f172a", stroke: "#38bdf8", "stroke-width": "0.8" }));
  svg.appendChild(sEl("polygon", { points: "96,106 106,124 88,136", fill: "#0f172a", stroke: "#38bdf8", "stroke-width": "0.8" }));

  // סנפיר גב עליון חד (Dorsal Fin)
  svg.appendChild(sEl("path", { d: "M74,36 Q80,10 92,36 Z", fill: "url(#gShark)", stroke: "#cbd5e1", "stroke-width": "0.9" }));

  // ראש כריש תלת-ממדי מפוסל
  svg.appendChild(sEl("path", { d: "M48,86 C46,44 64,28 80,28 C96,28 114,44 112,86 C110,102 96,110 80,110 C64,110 50,102 48,86 Z", fill: "url(#gShark)", stroke: "#cbd5e1", "stroke-width": "1" }));
  // לסת תחתונה בהירה
  svg.appendChild(sEl("path", { d: "M54,84 Q80,76 106,84 C104,101 94,109 80,109 C66,109 56,101 54,84 Z", fill: "url(#gBelly)" }));

  // זימים בצדדים
  [66, 72, 78].forEach(y => {
    svg.appendChild(sEl("line", { x1: "51", y1: y, x2: "56", y2: y + 2, stroke: "#1e293b", "stroke-width": "1.6", "stroke-linecap": "round" }));
    svg.appendChild(sEl("line", { x1: "109", y1: y, x2: "104", y2: y + 2, stroke: "#1e293b", "stroke-width": "1.6", "stroke-linecap": "round" }));
  });

  // משקפי שמש כהים של טריידר עם מסגרת זהב
  svg.appendChild(sEl("polygon", { points: "53,54 76,56 74,67 55,65", fill: "#020617", stroke: "#facc15", "stroke-width": "1.6" }));
  svg.appendChild(sEl("polygon", { points: "107,54 84,56 86,67 105,65", fill: "#020617", stroke: "#facc15", "stroke-width": "1.6" }));
  svg.appendChild(sEl("line", { x1: "76", y1: "57", x2: "84", y2: "57", stroke: "#facc15", "stroke-width": "1.8" }));
  // ברק על המשקפיים
  svg.appendChild(sEl("line", { x1: "58", y1: "57", x2: "64", y2: "63", stroke: "#38bdf8", "stroke-width": "1.5" }));
  svg.appendChild(sEl("line", { x1: "89", y1: "57", x2: "95", y2: "63", stroke: "#38bdf8", "stroke-width": "1.5" }));

  // חיוך כריש עם שיניים חדות
  svg.appendChild(sEl("path", { d: "M61,88 Q80,96 99,88 Q80,102 61,88 Z", fill: "#0f172a" }));
  svg.appendChild(sEl("polygon", { points: "67,90 71,95 75,91 80,96 85,91 89,95 93,90", fill: "#fff" }));

  const chatUrl = ["https://", "gemini", ".", "google", ".com/app"].join("");

  box.append(
    svg,
    el("h2", "color:#facc15;margin:0;font-size:1.22rem;letter-spacing:.3px", "🦈 Don Fin • כריש וול סטריט (AI)"),
    el("p", "color:#cbd5e1;max-width:420px;font-size:.86rem;line-height:1.55;margin:0", "מוכן לצוד הזדמנויות בשוק! לחץ לפתיחת השיחה הישירה שלנו — או העתק בלחיצה אחת את נתוני השוק החיים מהמסך שלך להדבקה מיידית.")
  );

  const btnRow = el("div", "display:flex;gap:10px;flex-wrap:wrap;justify-content:center");
  const openBtn = el("button", "background:linear-gradient(135deg,#34d399,#10b981);color:#040811;border:none;padding:12px 22px;border-radius:12px;font-weight:900;font-size:.94rem;cursor:pointer", "דבר עם Don Fin ↗");
  openBtn.onclick = () => window.open(chatUrl, "_blank");

  const copyBtn = el("button", "background:#0b1524;border:1.5px solid rgba(250,204,21,.55);color:#facc15;padding:12px 18px;border-radius:12px;font-weight:800;font-size:.86rem;cursor:pointer", "📋 העתק נתוני שוק חיים לצ'אט");
  copyBtn.onclick = async () => {
    const usd = document.getElementById("fx-usd")?.textContent || "";
    const eur = document.getElementById("fx-eur")?.textContent || "";
    const lt = document.getElementById("lt")?.textContent || "";
    const ieq = document.getElementById("ieq")?.textContent || "";
    const txt = "היי, הנה הנתונים החיים מהמסוף שלי כרגע:\n• " + lt + " (" + ieq + ")\n• " + usd + " | " + eur + "\nמה דעתך?";
    try { await navigator.clipboard.writeText(txt); copyBtn.textContent = "✅ הועתק! פותח שיחה..."; } catch {}
    setTimeout(() => { copyBtn.textContent = "📋 העתק נתוני שוק חיים לצ'אט"; window.open(chatUrl, "_blank"); }, 600);
  };

  btnRow.append(openBtn, copyBtn);
  box.appendChild(btnRow);
  panel.appendChild(box);

  panel.addEventListener("mousemove", e => {
    const r = svg.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / 200) * 20;
    const dy = ((e.clientY - (r.top + r.height / 2)) / 200) * -16;
    svg.style.transform = "perspective(450px) rotateY(" + dx.toFixed(1) + "deg) rotateX(" + dy.toFixed(1) + "deg)";
  });
  panel.addEventListener("mouseleave", () => { svg.style.transform = ""; });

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
