(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || document.getElementById("tab-mag7")) return;

  const MAG7 = [
    { sym: "AAPL", name: "Apple", cap: "$3.45T", col: "#a1a1aa" },
    { sym: "MSFT", name: "Microsoft", cap: "$3.18T", col: "#38bdf8" },
    { sym: "NVDA", name: "NVIDIA", cap: "$3.32T", col: "#30d158" },
    { sym: "AMZN", name: "Amazon", cap: "$2.25T", col: "#f59e0b" },
    { sym: "GOOGL", name: "Alphabet", cap: "$2.12T", col: "#60a5fa" },
    { sym: "META", name: "Meta", cap: "$1.78T", col: "#818cf8" },
    { sym: "TSLA", name: "Tesla", cap: "$1.15T", col: "#fb7185" }
  ];

  const btn = document.createElement("button");
  btn.id = "tab-mag7";
  btn.className = "tab-btn";
  btn.textContent = "👑 7 הגדולות";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-mag7", "v-watch";
  panel.className = "panel";
  panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const hdr = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px");
  hdr.append(
    el("h2", "color:#facc15;margin:0;font-size:1.1rem", "👑 7 הגדולות (Magnificent 7)"),
    el("span", "color:#34d399;font-size:.8rem;font-weight:700", "לחץ על מניה לצפייה בגרף החי")
  );

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px");
  panel.append(hdr, grid);

  async function renderMag7() {
    let usdIls = 3.38;
    try {
      const fx = document.getElementById("fx-usd");
      const m = fx && fx.textContent.match(/(\d+\.\d+)/);
      if (m) usdIls = parseFloat(m[1]);
    } catch {}

    for (const s of MAG7) {
      let card = grid.querySelector(`[data-m7="${s.sym}"]`);
      if (!card) {
        card = el("div", "background:#16181d;border:1.5px solid #27272a;border-radius:16px;padding:12px;cursor:pointer;transition:all .2s;display:flex;flex-direction:column;gap:6px");
        card.dataset.m7 = s.sym;
        card.onclick = () => {
          if (typeof sw === "function") sw("arb");
          if (typeof live === "function") live(s.sym);
          const chart = document.getElementById("csvg");
          if (chart) chart.scrollIntoView({ behavior: "smooth", block: "center" });
        };
        grid.appendChild(card);
      }

      try {
        const d = await (await fetch("/api/live?symbol=" + s.sym)).json();
        const p = d.price || 0, c = d.prev ? ((p / d.prev - 1) * 100) : 0, up = c >= 0;
        const col = up ? "#30d158" : "#ff453a";
        card.style.borderColor = up ? "rgba(48,209,88,0.55)" : "rgba(255,69,58,0.55)";
        card.style.background = up ? "rgba(48,209,88,0.08)" : "rgba(255,69,58,0.08)";

        card.textContent = "";
        const logoImg = document.createElement("img");
   logoImg.src = "/logos/" + s.sym + ".svg?v=2";
   logoImg.style.cssText = "width:36px;height:36px;border-radius:10px;background:#090d16;padding:5px;object-fit:contain;border:1px solid rgba(255,255,255,.12);flex-shrink:0";
   const symWrap = el("div", "display:flex;align-items:center;gap:8px");
   symWrap.append(logoImg, el("b", "font-family:monospace;font-size:1.05rem;color:#fff", s.sym));
   const top = el("div", "display:flex;justify-content:space-between;align-items:center");
        top.append(
          symWrap,
          el("span", `font-family:monospace;font-size:.82rem;font-weight:900;direction:ltr;unicode-bidi:isolate;color:${col}`, (up ? "▲ +" : "▼ ") + c.toFixed(2) + "%")
        );

        const sub = el("div", "display:flex;justify-content:space-between;font-size:.75rem;color:#94a3b8");
        sub.append(el("span", "", s.name), el("span", "color:#facc15;font-weight:700", s.cap));

        const pxRow = el("div", "display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,255,255,.08)");
        pxRow.append(
          el("b", "font-family:monospace;font-size:1.15rem;color:#fff;direction:ltr", "$" + p.toFixed(2)),
          el("span", "font-family:monospace;font-size:.8rem;color:#cbd5e1;direction:ltr", "₪" + (p * usdIls).toFixed(2))
        );

        card.append(top, sub, pxRow);
      } catch {}
    }
  }

  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem", "v-mag7"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    panel.style.display = "block";
    renderMag7();
  });

  // סנכרון סגירת v-mag7 כשלוחצים על כל לשונית אחרת
  document.querySelectorAll(".tab-btn").forEach(b => {
    if (b.id !== "tab-mag7") {
      b.addEventListener("click", () => { panel.style.display = "none"; });
    }
  });

  renderMag7();
  setInterval(() => { if (panel.style.display === "block") renderMag7(); }, 10000);
})();
