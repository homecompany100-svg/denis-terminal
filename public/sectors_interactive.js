(function () {
  const SEC_LIST = [
    { k: ["טכנולוגי", "XLK"], sym: "XLK" },
    { k: ["פיננס", "XLF"], sym: "XLF" },
    { k: ["בריאות", "XLV"], sym: "XLV" },
    { k: ["אנרגי", "XLE"], sym: "XLE" },
    { k: ["צריכה מחזורית", "מחזורית", "XLY"], sym: "XLY" },
    { k: ["צריכה בסיסית", "בסיסית", "XLP"], sym: "XLP" },
    { k: ["תעשיי", "XLI"], sym: "XLI" },
    { k: ["חומרי", "XLB"], sym: "XLB" },
    { k: ["תשתיות", "XLU"], sym: "XLU" },
    { k: ["נדל", "XLRE"], sym: "XLRE" },
    { k: ["תקשורת", "XLC"], sym: "XLC" }
  ];
  const rates = {};

  async function fetchSectors() {
    for (const s of SEC_LIST) {
      try {
        const d = await (await fetch("/api/live?symbol=" + s.sym)).json();
        if (d && d.price && d.prev) {
          rates[s.sym] = ((d.price / d.prev) - 1) * 100;
        }
      } catch {}
    }
    paint();
  }

  function paint() {
    const panel = document.getElementById("v-sec");
    if (!panel) return;
    const grid = panel.querySelector("div[style*='grid']");
    if (!grid) return;

    Array.from(grid.children).forEach(tile => {
      const txt = tile.textContent || "";
      const found = SEC_LIST.find(s => s.k.some(w => txt.includes(w)));
      if (!found) return;

      const val = rates[found.sym];
      if (val === undefined) return;

      const isUp = val >= 0;
      const col = isUp ? "#30d158" : "#ff453a";
      const bg = isUp ? "rgba(48, 209, 88, 0.25)" : "rgba(255, 69, 58, 0.28)";
      const border = isUp ? "#30d158" : "#ff453a";

      tile.style.setProperty("background", bg, "important");
      tile.style.setProperty("border", "1.5px solid " + border, "important");
      tile.style.setProperty("color", "#ffffff", "important");
      tile.style.setProperty("border-radius", "10px", "important");

      let tag = tile.querySelector(".sec-live-tag");
      if (!tag) {
        tag = document.createElement("div");
        tag.className = "sec-live-tag";
        tag.style.cssText = "font-size:0.74rem;font-weight:900;margin-top:3px;direction:ltr;unicode-bidi:isolate";
        tile.appendChild(tag);
      }
      tag.textContent = (isUp ? "▲ +" : "▼ ") + val.toFixed(2) + "%";
      tag.style.color = col;
    });
  }

  fetchSectors();
  setInterval(fetchSectors, 15000);
  setInterval(paint, 1000);
})();
