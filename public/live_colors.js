(function () {
  function colorizeDeltas() {
    // 1. צביעת כל אחוזי השינוי (כרטיסיות, טבלאות, מדדים, מט"ח)
    document.querySelectorAll(".pct, .up, .dn, .ext-tbl td, .fx-box, #idx-bar span, .idx span").forEach(el => {
      if (el.children.length > 0 && el.tagName !== "TD") return;
      const txt = (el.textContent || "").trim();
      if (!txt.includes("%")) return;

      const isDown = txt.includes("-") || txt.includes("−") || txt.includes("▼");
      const isUp = txt.includes("+") || txt.includes("▲");
      if (!isDown && !isUp) return;

      const col = isDown ? "#ff453a" : "#30d158";
      el.style.setProperty("color", col, "important");
      el.style.setProperty("direction", "ltr", "important");
      el.style.setProperty("unicode-bidi", "isolate", "important");
      el.style.setProperty("font-weight", "800", "important");
    });

    // 2. צביעת מסגרת רקע עדינה לכרטיסיות המניות למעלה לפי עלייה/ירידה
    document.querySelectorAll("#cards .card").forEach(card => {
      const pctEl = card.querySelector(".pct");
      if (!pctEl) return;
      const txt = pctEl.textContent || "";
      const isDown = txt.includes("-") || txt.includes("−");
      if (!card.classList.contains("sel")) {
        card.style.setProperty(
          "border-color",
          isDown ? "rgba(255, 69, 58, 0.35)" : "rgba(48, 209, 88, 0.35)",
          "important"
        );
      }
    });
  }

  colorizeDeltas();
  setInterval(colorizeDeltas, 1000);
})();
