(function () {
  function getTaseStatus(ilNow) {
    const day = ilNow.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
    const mins = ilNow.getHours() * 60 + ilNow.getMinutes();

    if (day === 6) return { open: false, text: "🔴 סגור (שבת)" };
    if (day === 5) {
      if (mins >= 540 && mins < 600) return { open: false, text: "🌅 טרום-פתיחה (נפתח 10:00)" };
      if (mins >= 600 && mins < 830) return { open: true, text: "🟢 מסחר פתוח (עד 13:50)" };
      if (mins >= 830 && mins < 840) return { open: true, text: "🔔 שלב נעילה (13:50–14:00)" };
      return { open: false, text: "🔴 סגור (נפתח א׳ 10:00)" };
    }
    // ימים א'-ה'
    if (mins >= 540 && mins < 600) return { open: false, text: "🌅 טרום-פתיחה (נפתח 10:00)" };
    if (mins >= 600 && mins < 1035) return { open: true, text: "🟢 מסחר פתוח (10:00–17:15)" };
    if (mins >= 1035 && mins < 1045) return { open: true, text: "🔔 שלב נעילה (17:15–17:25)" };
    return { open: false, text: "🔴 סגור (שעות: 10:00–17:25)" };
  }

  function getNyStatus(nyNow) {
    const day = nyNow.getDay();
    const mins = nyNow.getHours() * 60 + nyNow.getMinutes();
    if (day === 0 || day === 6) return { open: false, text: "🔴 סגור (סופ״ש)" };
    if (mins >= 240 && mins < 570) return { open: false, text: "🌅 טרום-מסחר (04:00–09:30)" };
    if (mins >= 570 && mins < 960) return { open: true, text: "🟢 מסחר פתוח (09:30–16:00)" };
    if (mins >= 960 && mins < 1200) return { open: false, text: "🌙 מסחר מאוחר (16:00–20:00)" };
    return { open: false, text: "🔴 סגור (נפתח 09:30 NY)" };
  }

  function tickClocks() {
    let box = document.getElementById("world-clock-bar");
    if (!box) {
      const hdr = document.getElementById("exact-header") || document.querySelector("header");
      if (!hdr) return;
      box = document.createElement("div");
      box.id = "world-clock-bar";
      hdr.parentNode.insertBefore(box, hdr.nextSibling);
    }

    const now = new Date();
    const ilNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jerusalem" }));
    const nyNow = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));

    const daysHe = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "יום שבת"];
    const ilDateStr = `${daysHe[ilNow.getDay()]}, ${String(ilNow.getDate()).padStart(2, "0")}/${String(ilNow.getMonth() + 1).padStart(2, "0")}/${ilNow.getFullYear()}`;
    const ilTimeStr = ilNow.toTimeString().slice(0, 8);
    const nyTimeStr = nyNow.toTimeString().slice(0, 8);

    const isIL = document.body.classList.contains("il-market-active");
    const sparkSlot = document.getElementById("ws-bar-spark-slot");

    if (isIL) {
      const tase = getTaseStatus(ilNow);
      const col = tase.open ? "#30d158" : "#fb7185";
      box.innerHTML = `
        <span style="color:#38bdf8">✦</span>
        <span>🇮🇱 <span style="color:#f8fafc;font-weight:900">${ilDateStr}</span> • <b style="font-family:monospace;color:#30d158;font-size:1rem;direction:ltr;background:rgba(48,209,88,0.14);padding:2px 7px;border-radius:7px">${ilTimeStr}</b></span>
        <span style="color:#475569">|</span>
        <span>🏛️ בורסת ת״א: <b style="color:${col};font-weight:900">${tase.text}</b></span>
      `;
    } else {
      const ny = getNyStatus(nyNow);
      const col = ny.open ? "#30d158" : "#fb7185";
      box.innerHTML = `
        <span style="color:#facc15">✦</span>
        <span>🇮🇱 <span style="color:#f8fafc;font-weight:900">${ilDateStr}</span> • <b style="font-family:monospace;color:#30d158;font-size:1rem;direction:ltr;background:rgba(48,209,88,0.14);padding:2px 7px;border-radius:7px">${ilTimeStr}</b></span>
        <span style="color:#475569">|</span>
        <span>🇺🇸 Wall St: <b style="font-family:monospace;color:#38bdf8;direction:ltr">${nyTimeStr}</b> (<b style="color:${col}">${ny.text}</b>)</span>
      `;
    }

    if (sparkSlot) box.appendChild(sparkSlot);
  }

  tickClocks();
  setInterval(tickClocks, 1000);
})();
