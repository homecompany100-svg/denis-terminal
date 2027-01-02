(function(){
  const ICONS = {
    "tab-watch": {
      txt: "רשימת המעקב שלי",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(250,204,21,.55));flex-shrink:0"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="45%" stop-color="#facc15"/><stop offset="100%" stop-color="#a16207"/></linearGradient></defs><polygon points="16,2 20.2,10.8 30,12.2 22.8,19 24.6,28.8 16,24.1 7.4,28.8 9.2,19 2,12.2 11.8,10.8" fill="url(#g1)" stroke="#fef08a" stroke-width="0.8"/></svg>`
    },
    "tab-arb": {
      txt: "מסוף ארביטראז׳ <bdi dir=ltr>(Z-Score)</bdi>",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(56,189,248,.45));flex-shrink:0"><defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><rect x="4" y="17" width="5" height="11" rx="1.5" fill="#38bdf8"/><rect x="12" y="12" width="5" height="16" rx="1.5" fill="url(#g2)"/><rect x="20" y="6" width="5" height="22" rx="1.5" fill="#facc15"/><path d="M4 14 L14 8 L25 3" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>`
    },
    "tab-ext": {
      txt: "שווי מניות ומסחר מאוחר",
      svg: `<svg viewBox="0 0 32 32" width="25" height="25" style="filter:drop-shadow(0 3px 6px rgba(253,224,71,.45));flex-shrink:0"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient></defs><path d="M23 18.5A9.5 9.5 0 1 1 13.5 5a7.5 7.5 0 0 0 9.5 13.5z" fill="url(#g3)"/><circle cx="23" cy="8" r="1.6" fill="#fef9c3"/></svg>`
    },
    "tab-sec": {
      txt: "11 הסקטורים (הגדולות)",
      svg: `<svg viewBox="0 0 32 32" width="25" height="25" style="filter:drop-shadow(0 3px 6px rgba(45,212,191,.45));flex-shrink:0"><defs><radialGradient id="g4" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#67e8f9"/><stop offset="55%" stop-color="#0284c7"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><circle cx="16" cy="16" r="12" fill="url(#g4)" stroke="#7dd3fc" stroke-width="0.9"/><ellipse cx="16" cy="16" rx="5.5" ry="12" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1"/><line x1="4" y1="16" x2="28" y2="16" stroke="rgba(255,255,255,.4)" stroke-width="1"/></svg>`
    },
    "tab-gem": {
      txt: "Don Fin • כריש וול סטריט",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(56,189,248,.5));flex-shrink:0"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><path d="M6 23 C10 13, 16 7, 23 5 C20 12, 20 18, 25 23 Z" fill="url(#g5)" stroke="#bae6fd" stroke-width="0.8"/><path d="M3 25 Q16 21 29 25" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></svg>`
    },
    "tab-ai": {
      txt: "אריה אלפא AI",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(245,158,11,.55));flex-shrink:0"><defs><linearGradient id="g6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><polygon points="16,3 26,9 28,20 21,28 11,28 4,20 6,9" fill="url(#g6)" stroke="#fef3c7" stroke-width="0.9"/><polygon points="16,8 22,13 20,22 12,22 10,13" fill="#451a03"/><circle cx="13.5" cy="14.5" r="1.3" fill="#fde047"/><circle cx="18.5" cy="14.5" r="1.3" fill="#fde047"/></svg>`
    },
    "tab-mag7": {
      txt: "7 הגדולות",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(250,204,21,.55));flex-shrink:0"><defs><linearGradient id="g7" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs><path d="M4 23 L6 10 L12 16 L16 7 L20 16 L26 10 L28 23 Z" fill="url(#g7)" stroke="#fef9c3" stroke-width="0.8"/><rect x="5" y="24" width="22" height="3" rx="1.5" fill="#facc15"/></svg>`
    },
    "tab-div": {
      txt: "מניות דיבידנד (80)",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26" style="filter:drop-shadow(0 3px 6px rgba(48,209,88,.45));flex-shrink:0"><defs><linearGradient id="g8" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M11 9 L21 9 L19 12 C24 14 26 19 25 24 C24 27 20 28 16 28 C12 28 8 27 7 24 C6 19 8 14 13 12 Z" fill="url(#g8)"/><text x="16" y="23" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="900" font-family="monospace">$</text></svg>`
    }
  };

  function apply3DIcons() {
    Object.entries(ICONS).forEach(([id, item]) => {
      const btn = document.getElementById(id);
      if (!btn || btn.dataset.svg3d === "1") return;
      btn.dataset.svg3d = "1";
      btn.innerHTML = `<span style="flex:1;text-align:right;line-height:1.25">${item.txt}</span>${item.svg}`;
    });
  }

  apply3DIcons();
  setInterval(apply3DIcons, 400);
})();