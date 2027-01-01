(function () {
  const tabs = document.querySelector(".tabs");
  if (!tabs || document.getElementById("tab-watch")) return;

  const KEY = "denis_custom_stocks_v1";
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  const setSaved = list => localStorage.setItem(KEY, JSON.stringify([...new Set(list)]));

  const btn = document.createElement("button");
  btn.id = "tab-watch";
  btn.className = "tab-btn";
  btn.textContent = "⭐ רשימת המעקב שלי";
  tabs.appendChild(btn);

  const panel = document.createElement("div");
  panel.id = "v-watch";
  panel.className = "panel";
  panel.style.display = "none";
  tabs.parentNode.insertBefore(panel, document.getElementById("view-arb"));

  const el = (t, s, x) => { const n = document.createElement(t); if (s) n.style.cssText = s; if (x !== undefined) n.textContent = x; return n; };

  const hdr = el("div", "display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px");
  const titleBox = el("div");
  titleBox.append(
    el("h2", "color:#ffffff;margin:0;font-size:1.1rem", "⭐ רשימת המעקב האישית שלי"),
    el("small", "color:#8e8e93", "כל המניות שהוספת דרך השור המוזהב למעלה")
  );
  const addMoreBtn = el("button", "background:linear-gradient(135deg,#30d158,#059669);color:#000;border:none;padding:8px 14px;border-radius:11px;font-weight:900;font-size:.82rem;cursor:pointer", "🐂 + הוסף מניה");
  addMoreBtn.onclick = () => {
    const bull = document.querySelector("header img[src*='good_bull']");
    if (bull && bull.parentElement) bull.parentElement.click();
  };
  hdr.append(titleBox, addMoreBtn);

  const grid = el("div", "display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px");
  panel.append(hdr, grid);

  window.renderWatchlist = async function () {
    const list = getSaved();
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;color:#8e8e93;background:#16181d;border-radius:16px;border:1px dashed #2c2c2e">
        עדיין לא הוספת מניות לרשימת המעקב.<br>לחץ על <b>השור למעלה</b> או על כפתור <b>+ הוסף מניה</b> כדי להוסיף!
      </div>`;
      return;
    }

    let usdIls = 3.38;
    try {
      const fx = document.getElementById("fx-usd");
      const m = fx && fx.textContent.match(/(\d+\.\d+)/);
      if (m) usdIls = parseFloat(m[1]);
    } catch {}

    // ניקוי הודעת "ריק" אם קיימת
    if (grid.firstChild && grid.firstChild.style && grid.firstChild.style.gridColumn) grid.textContent = "";

    // הסרת כרטיסיות שנמחקו
    Array.from(grid.children).forEach(c => {
      if (c.dataset.wsym && !list.includes(c.dataset.wsym)) c.remove();
    });

    for (const sym of list) {
      let card = grid.querySelector(`[data-wsym="${sym}"]`);
      if (!card) {
        card = el("div", "background:#16181d;border:1.5px solid #27272a;border-radius:16px;padding:13px;cursor:pointer;position:relative;display:flex;flex-direction:column;gap:8px;transition:all .2s");
        card.dataset.wsym = sym;
        card.onclick = () => {
          if (typeof sw === "function") sw("arb");
          if (typeof live === "function") live(sym);
          const chart = document.getElementById("csvg");
          if (chart) chart.scrollIntoView({ behavior: "smooth", block: "center" });
        };
        grid.appendChild(card);
      }

      try {
        const d = await (await fetch("/api/live?symbol=" + sym + "&t=" + Date.now())).json();
        const p = Number(d.price) || 0, c = d.prev ? ((p / d.prev - 1) * 100) : 0, up = c >= 0;
        const col = up ? "#30d158" : "#ff453a";
        card.style.borderColor = up ? "rgba(48,209,88,0.55)" : "rgba(255,69,58,0.55)";
        card.style.background = up ? "rgba(48,209,88,0.08)" : "rgba(255,69,58,0.08)";

        card.textContent = "";
        const del = el("span", "position:absolute;top:8px;left:10px;font-size:12px;color:#8e8e93;cursor:pointer;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.06)", "✕");
        del.title = "הסר מרשימת המעקב";
        del.onclick = e => {
          e.stopPropagation();
          setSaved(getSaved().filter(x => x !== sym));
          card.remove();
          if (!getSaved().length) window.renderWatchlist();
        };

        const top = el("div", "display:flex;align-items:center;gap:8px;padding-left:22px");
        const badge = el("div", "width:34px;height:34px;border-radius:10px;background:#090d16;border:1px solid rgba(255,255,255,.15);display:grid;place-items:center;font-family:monospace;font-weight:900;font-size:.75rem;color:#ffffff;flex-shrink:0", sym);
        const info = el("div");
        info.append(
          el("b", "font-family:monospace;font-size:1.05rem;color:#ffffff;display:block", sym),
          el("span", `font-family:monospace;font-size:.8rem;font-weight:900;direction:ltr;unicode-bidi:isolate;color:${col}`, (up ? "▲ +" : "▼ ") + c.toFixed(2) + "%")
        );
        top.append(badge, info);

        const pxRow = el("div", "display:flex;justify-content:space-between;align-items:baseline;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)");
        pxRow.append(
          el("b", "font-family:monospace;font-size:1.18rem;color:#ffffff;direction:ltr", "$" + p.toFixed(2)),
          el("span", "font-family:monospace;font-size:.84rem;color:#e2e8f0;direction:ltr", "₪" + (p * usdIls).toFixed(2))
        );

        card.append(del, top, pxRow);
      } catch {}
    }
  };

  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    ["view-arb", "view-ext", "v-sec", "v-ai", "v-gem", "v-mag7", "v-watch"].forEach(id => {
      const p = document.getElementById(id);
      if (p) p.style.display = "none";
    });
    panel.style.display = "block";
    window.renderWatchlist();
  });

  document.querySelectorAll(".tab-btn").forEach(b => {
    if (b.id !== "tab-watch") {
      b.addEventListener("click", () => { panel.style.display = "none"; });
    }
  });

  // פתיחת לשונית המעקב אוטומטית כשמוסיפים מניה דרך השור
  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (k, v) {
    origSetItem(k, v);
    if (k === KEY && typeof window.renderWatchlist === "function") {
      window.renderWatchlist();
    }
  };

  setInterval(() => { if (panel.style.display === "block") window.renderWatchlist(); }, 8000);
})();
