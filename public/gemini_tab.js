(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs) return;

  let btn = document.getElementById("tab-gem");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "tab-gem"; btn.className = "tab-btn";
    btn.textContent = "✨ Muse • העוזר האישי";
    tabs.appendChild(btn);
  } else {
    btn.textContent = "✨ Muse • העוזר האישי";
  }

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
    @keyframes museBreathe { 0%,100% { transform: translateY(0px) scale(1); } 50% { transform: translateY(-4px) scale(1.02); } }
    @keyframes museRing { 0%,100% { box-shadow: 0 14px 32px rgba(0,0,0,.85), 0 0 24px rgba(56,189,248,.35); } 50% { box-shadow: 0 18px 38px rgba(0,0,0,.9), 0 0 34px rgba(250,204,21,.45); } }
    #muse-avatar { animation: museBreathe 4.2s ease-in-out infinite, museRing 3.6s ease-in-out infinite; transition: transform 0.16s ease-out; }
  `;
  document.head.appendChild(st);

  const box = el("div", "display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:24px 14px");

  // דיוקן Muse תלת-ממדי אלגנטי עם תאורת סטודיו רכה
  const svg = sEl("svg", { id: "muse-avatar", viewBox: "0 0 160 160", style: "width:124px;height:124px;border-radius:50%;background:radial-gradient(circle at 50% 25%,#1e3a5f 0%,#091322 65%,#030710 100%);border:2px solid rgba(250,204,21,.65)" });
  const defs = sEl("defs", {});

  const gSkin = sEl("linearGradient", { id: "mSkin", x1: "20%", y1: "0%", x2: "80%", y2: "100%" });
  gSkin.append(sEl("stop", { offset: "0%", "stop-color": "#ffedd5" }), sEl("stop", { offset: "55%", "stop-color": "#f3c69f" }), sEl("stop", { offset: "100%", "stop-color": "#c28558" }));

  const gHair = sEl("linearGradient", { id: "mHair", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gHair.append(sEl("stop", { offset: "0%", "stop-color": "#334155" }), sEl("stop", { offset: "100%", "stop-color": "#090d16" }));

  const gTop = sEl("linearGradient", { id: "mTop", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gTop.append(sEl("stop", { offset: "0%", "stop-color": "#1e293b" }), sEl("stop", { offset: "100%", "stop-color": "#060b14" }));

  const gRim = sEl("radialGradient", { id: "mRim", cx: "50%", cy: "35%", r: "55%" });
  gRim.append(sEl("stop", { offset: "60%", "stop-color": "rgba(56,189,248,0)" }), sEl("stop", { offset: "100%", "stop-color": "rgba(56,189,248,0.28)" }));

  defs.append(gSkin, gHair, gTop, gRim);
  svg.appendChild(defs);

  // הילת תאורת סטודיו
  svg.appendChild(sEl("circle", { cx: "80", cy: "80", r: "76", fill: "url(#mRim)" }));

  // שיער אחורי רך (סגנון Muse)
  svg.appendChild(sEl("path", { d: "M42,74 C38,34 122,34 118,74 C121,106 112,126 102,134 L58,134 C48,126 39,106 42,74 Z", fill: "url(#mHair)" }));

  // כתפיים וצווארון מינימליסטי מודרני
  svg.appendChild(sEl("path", { d: "M28,156 C33,120 52,110 80,110 C108,110 127,120 132,156 Z", fill: "url(#mTop)", stroke: "rgba(250,204,21,.45)", "stroke-width": "1.2" }));
  svg.appendChild(sEl("path", { d: "M64,110 Q80,126 96,110", fill: "none", stroke: "#38bdf8", "stroke-width": "1.6" }));

  // צוואר והצללה רכה מתחת לסנטר
  svg.appendChild(sEl("path", { d: "M70,92 L90,92 L92,114 Q80,121 68,114 Z", fill: "url(#mSkin)" }));
  svg.appendChild(sEl("ellipse", { cx: "80", cy: "96", rx: "11", ry: "4", fill: "rgba(120,53,15,0.28)" }));

  // מבנה פנים אובלי טבעי ומרוכך
  svg.appendChild(sEl("path", { d: "M54,56 C54,36 106,36 106,56 C106,82 95,98 80,98 C65,98 54,82 54,56 Z", fill: "url(#mSkin)" }));

  // תסרוקת קדמית אלגנטית
  svg.appendChild(sEl("path", { d: "M52,60 C52,32 108,32 108,60 C104,44 92,40 80,44 C68,40 56,44 52,60 Z", fill: "url(#mHair)" }));

  // גבות טבעיות
  svg.appendChild(sEl("path", { d: "M61,57 Q67,54 73,57", fill: "none", stroke: "#334155", "stroke-width": "1.8", "stroke-linecap": "round" }));
  svg.appendChild(sEl("path", { d: "M87,57 Q93,54 99,57", fill: "none", stroke: "#334155", "stroke-width": "1.8", "stroke-linecap": "round" }));

  // עיניים חיות עם ניצוץ אור
  svg.appendChild(sEl("ellipse", { cx: "67", cy: "63", rx: "4.2", ry: "2.8", fill: "#fff" }));
  svg.appendChild(sEl("circle", { cx: "67", cy: "63", r: "2.2", fill: "#0f172a" }));
  svg.appendChild(sEl("circle", { cx: "67.8", cy: "62.2", r: "0.8", fill: "#38bdf8" }));

  svg.appendChild(sEl("ellipse", { cx: "93", cy: "63", rx: "4.2", ry: "2.8", fill: "#fff" }));
  svg.appendChild(sEl("circle", { cx: "93", cy: "63", r: "2.2", fill: "#0f172a" }));
  svg.appendChild(sEl("circle", { cx: "93.8", cy: "62.2", r: "0.8", fill: "#38bdf8" }));

  // אף עדין וחיוך חם
  svg.appendChild(sEl("path", { d: "M80,64 L78,74 Q80,76 82,74", fill: "none", stroke: "rgba(146,64,14,0.45)", "stroke-width": "1.5", "stroke-linecap": "round" }));
  svg.appendChild(sEl("path", { d: "M71,83 Q80,89 89,83", fill: "none", stroke: "#9a3412", "stroke-width": "2.1", "stroke-linecap": "round" }));

  const chatUrl = ["https://", "gemini", ".", "google", ".com/app"].join("");

  box.append(
    svg,
    el("h2", "color:#facc15;margin:0;font-size:1.2rem;letter-spacing:.3px", "Muse • העוזר האישי שלך (Google AI)"),
    el("p", "color:#cbd5e1;max-width:420px;font-size:.86rem;line-height:1.55;margin:0", "לחץ לפתיחת השיחה הישירה שלנו — או העתק בלחיצה אחת את נתוני השוק החיים מהמסך שלך להדבקה מיידית בצ'אט.")
  );

  const btnRow = el("div", "display:flex;gap:10px;flex-wrap:wrap;justify-content:center");
  const openBtn = el("button", "background:linear-gradient(135deg,#34d399,#10b981);color:#040811;border:none;padding:12px 22px;border-radius:12px;font-weight:900;font-size:.94rem;cursor:pointer", "פתח שיחה עם Muse ↗");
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
    const dx = ((e.clientX - (r.left + r.width / 2)) / 200) * 18;
    const dy = ((e.clientY - (r.top + r.height / 2)) / 200) * -15;
    svg.style.transform = "perspective(450px) rotateY(" + dx.toFixed(1) + "deg) rotateX(" + dy.toFixed(1) + "deg)";
  });
  panel.addEventListener("mouseleave", () => { svg.style.transform = ""; });

  document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active")); b.classList.add("active");
    const va = document.getElementById("view-arb"), ve = document.getElementById("view-ext");
    if (b.id === "tab-gem") {
      if (va) va.style.display = "none"; if (ve) ve.style.display = "none";
      panel.style.display = "block";
    } else {
      panel.style.display = "none";
    }
  }));
})();
