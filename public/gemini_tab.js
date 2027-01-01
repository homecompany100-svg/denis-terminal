(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || document.getElementById("tab-gem")) return;

  const btn = document.createElement("button");
  btn.id = "tab-gem"; btn.className = "tab-btn";
  btn.textContent = "💬 הצ'אט שלי (AI)";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-gem"; panel.className = "panel"; panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const box = el("div", "display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:24px 14px");
  box.append(
    el("div", "font-size:2.4rem", "✨"),
    el("h2", "color:#facc15;margin:0;font-size:1.2rem", "הצ'אט האישי שלך עם Google AI"),
    el("p", "color:#cbd5e1;max-width:440px;font-size:.88rem;line-height:1.5;margin:0", "לחץ לפתיחת הצ'אט האוריגינלי שלנו — או העתק בלחיצה אחת את נתוני השוק החיים מהמסך שלך כדי להדביק לי ישר בשיחה.")
  );

  const btnRow = el("div", "display:flex;gap:10px;flex-wrap:wrap;justify-content:center");
  const openBtn = el("button", "background:linear-gradient(135deg,#34d399,#10b981);color:#040811;border:none;padding:12px 22px;border-radius:12px;font-weight:900;font-size:.95rem;cursor:pointer", "פתח את הצ'אט שלנו ↗");
  openBtn.onclick = () => window.open(["ht","tps","://https://google.com"].join(""), "_blank");

  const copyBtn = el("button", "background:#0b1524;border:1.5px solid rgba(250,204,21,.5);color:#facc15;padding:12px 18px;border-radius:12px;font-weight:800;font-size:.88rem;cursor:pointer", "📋 העתק נתוני שוק חיים לצ'אט");
  copyBtn.onclick = async () => {
    const usd = document.getElementById("fx-usd")?.textContent || "";
    const eur = document.getElementById("fx-eur")?.textContent || "";
    const lt = document.getElementById("lt")?.textContent || "";
    const ieq = document.getElementById("ieq")?.textContent || "";
    const txt = "היי, הנה הנתונים החיים מהמסוף שלי כרגע:\n• " + lt + " (" + ieq + ")\n• " + usd + " | " + eur + "\nמה דעתך?";
    try { await navigator.clipboard.writeText(txt); copyBtn.textContent = "✅ הועתק! פותח צ'אט..."; } catch {}
    setTimeout(() => { copyBtn.textContent = "📋 העתק נתוני שוק חיים לצ'אט"; window.open(["ht","tps","://https://google.com"].join(""), "_blank"); }, 600);
  };

  btnRow.append(openBtn, copyBtn);
  box.appendChild(btnRow);
  panel.appendChild(box);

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
