(function () {
  const starSvg = `<svg viewBox="0 0 24 24" width="22" height="22" style="filter:drop-shadow(0 2px 5px rgba(250,204,21,.6))"><defs><linearGradient id="gStar" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient></defs><polygon points="12,2 15,9 22,9.5 16.5,14.5 18.2,21.5 12,17.8 5.8,21.5 7.5,14.5 2,9.5 9,9" fill="url(#gStar)"/></svg>`;
  const chartSvg = `<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="12" width="4" height="9" rx="1.5" fill="#38bdf8"/><rect x="10" y="7" width="4" height="14" rx="1.5" fill="#30d158"/><rect x="17" y="3" width="4" height="18" rx="1.5" fill="#facc15"/></svg>`;
  const moonSvg = `<svg viewBox="0 0 24 24" width="21" height="21"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#fde047"/></svg>`;
  const crownSvg = `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 18h18l-1.5-10-5 4-2.5-6-2.5 6-5-4L3 18z" fill="#facc15"/></svg>`;

  setInterval(() => {
    const map = { "tab-watch": starSvg, "tab-arb": chartSvg, "tab-ext": moonSvg, "tab-mag7": crownSvg };
    Object.entries(map).forEach(([id, svg]) => {
      const b = document.getElementById(id);
      if (b && !b.querySelector("svg")) b.insertAdjacentHTML("beforeend", svg);
    });
  }, 500);
})();
