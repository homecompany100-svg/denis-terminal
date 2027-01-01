(function () {
  if (typeof window.live !== "function" || window.live._locked) return;
  let chosen = "NVDA";
  const origLive = window.live;

  window.live = function (sym) {
    if (sym && sym !== "NVDA") chosen = sym;
    // אם הרענון האוטומטי מנסה להחזיר ל-NVDA כשבחרת מניה אחרת, נשאיר את הבחירה שלך
    const target = (sym === "NVDA" && chosen !== "NVDA") ? chosen : (sym || chosen);
    const srt = document.getElementById("srt");
    if (srt) srt.textContent = "רמות תמיכה והתנגדות (Support & Resistance): " + target;
    return origLive.call(this, target);
  };
  window.live._locked = true;

  // כשלוחצים ידנית על כרטיסיית NVDA למעלה, נשחרר את הנעילה ונחזור ל-NVDA
  const origPick = window.pick;
  if (typeof origPick === "function") {
    window.pick = function (sym) {
      chosen = sym;
      return origPick.call(this, sym);
    };
  }
})();
