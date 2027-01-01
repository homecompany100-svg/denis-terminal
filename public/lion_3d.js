(function () {
  const aiPanel = document.getElementById("v-ai");
  if (!aiPanel || document.getElementById("lion-stage")) return;

  const NS = ["ht","tp","://www.w3.org/2000/svg"].join("");
  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };
  const sEl = (t, a) => { const n = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => n.setAttribute(k, v)); return n; };

  const st = document.createElement("style");
  st.textContent = `
    @keyframes lionFloat { 0%,100% { transform: translateY(0px) scale(1); } 50% { transform: translateY(-5px) scale(1.03); } }
    @keyframes lionPulse { 0%,100% { filter: drop-shadow(0 10px 18px rgba(250,204,21,0.35)); } 50% { filter: drop-shadow(0 14px 28px rgba(52,211,153,0.65)); } }
    #lion-avatar { animation: lionFloat 3.6s ease-in-out infinite, lionPulse 3s ease-in-out infinite; transition: transform 0.15s ease-out; transform-style: preserve-3d; }
  `;
  document.head.appendChild(st);

  const stage = el("div", "display:flex;align-items:center;gap:14px;background:radial-gradient(circle at 25% 50%,rgba(250,204,21,.16),rgba(5,10,20,.95));border:1.5px solid rgba(250,204,21,.45);border-radius:16px;padding:10px 14px;margin-bottom:10px;box-shadow:0 12px 28px rgba(0,0,0,.7),inset 0 1px 2px rgba(255,255,255,.2)");
  stage.id = "lion-stage";

  const svg = sEl("svg", { id: "lion-avatar", viewBox: "0 0 120 120", style: "width:74px;height:74px;flex-shrink:0" });
  const defs = sEl("defs", {});

  const gMane = sEl("linearGradient", { id: "gMane", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  gMane.append(sEl("stop", { offset: "0%", "stop-color": "#fde047" }), sEl("stop", { offset: "50%", "stop-color": "#d97706" }), sEl("stop", { offset: "100%", "stop-color": "#78350f" }));

  const gFace = sEl("linearGradient", { id: "gFace", x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
  gFace.append(sEl("stop", { offset: "0%", "stop-color": "#fef08a" }), sEl("stop", { offset: "100%", "stop-color": "#b45309" }));

  const gEye = sEl("radialGradient", { id: "gEye", cx: "50%", cy: "50%", r: "50%" });
  gEye.append(sEl("stop", { offset: "0%", "stop-color": "#6ee7b7" }), sEl("stop", { offset: "100%", "stop-color": "#059669" }));

  defs.append(gMane, gFace, gEye);
  svg.appendChild(defs);

  // שכבה 1: רעמת זהב תלת-ממדית (12 קוצים גיאומטריים)
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const ang = (i * Math.PI) / 12;
    const r = i % 2 === 0 ? 54 : 43;
    pts.push((60 + r * Math.cos(ang)).toFixed(1) + "," + (60 + r * Math.sin(ang)).toFixed(1));
  }
  svg.appendChild(sEl("polygon", { points: pts.join(" "), fill: "url(#gMane)", stroke: "#fef08a", "stroke-width": "1.2" }));

  // שכבה 2: רעמה פנימית להדגשת עומק 3D
  svg.appendChild(sEl("circle", { cx: "60", cy: "60", r: "39", fill: "#451a03", opacity: "0.7" }));

  // שכבה 3: אוזניים
  svg.appendChild(sEl("circle", { cx: "36", cy: "37", r: "9", fill: "url(#gFace)", stroke: "#78350f", "stroke-width": "1.5" }));
  svg.appendChild(sEl("circle", { cx: "84", cy: "37", r: "9", fill: "url(#gFace)", stroke: "#78350f", "stroke-width": "1.5" }));

  // שכבה 4: מבנה פנים תלת-ממדי מפוסל
  svg.appendChild(sEl("polygon", { points: "35,44 60,33 85,44 80,76 60,91 40,76", fill: "url(#gFace)", stroke: "#fef9c3", "stroke-width": "1" }));
  // גשר אף מובלט
  svg.appendChild(sEl("polygon", { points: "53,45 67,45 64,67 56,67", fill: "#fef9c3", opacity: "0.65" }));

  // שכבה 5: עיני אמרלד זוהרות
  svg.appendChild(sEl("polygon", { points: "42,52 52,50 50,56 43,55", fill: "url(#gEye)" }));
  svg.appendChild(sEl("polygon", { points: "78,52 68,50 70,56 77,55", fill: "url(#gEye)" }));

  // שכבה 6: אף ופה מלכותי
  svg.appendChild(sEl("polygon", { points: "54,67 66,67 60,74", fill: "#1e1b18" }));
  svg.appendChild(sEl("path", { d: "M48,79 Q60,86 72,79", fill: "none", stroke: "#451a03", "stroke-width": "2.4", "stroke-linecap": "round" }));

  const info = el("div", "display:flex;flex-direction:column;gap:3px");
  info.append(
    el("div", "font-weight:900;font-size:1rem;color:#facc15;letter-spacing:.3px", "🦁 אריה אלפא • סוכן AI תלת-ממדי"),
    el("div", "font-size:.78rem;color:#cbd5e1", "מנתח מגמות שוק, מניות ומדדים בזמן אמת • הזז את העכבר או גע בי")
  );

  stage.append(svg, info);
  const head = aiPanel.querySelector(".p-head");
  aiPanel.insertBefore(stage, head ? head.nextSibling : aiPanel.firstChild);

  // תגובת תלת-ממד אינטראקטיבית לתזוזת עכבר / מגע
  aiPanel.addEventListener("mousemove", e => {
    const r = stage.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 26;
    const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * -22;
    svg.style.transform = "perspective(400px) rotateY(" + dx.toFixed(1) + "deg) rotateX(" + dy.toFixed(1) + "deg) scale(1.06)";
  });
  aiPanel.addEventListener("mouseleave", () => { svg.style.transform = ""; });
})();
