(function () {
  function enableTouchScrub(svgId) {
    const svg = document.getElementById(svgId);
    if (!svg || svg.dataset.touchReady === "1") return;
    svg.dataset.touchReady = "1";
    svg.style.touchAction = "none";

    function handleMove(ev) {
      if (ev.cancelable) ev.preventDefault();
      const touch = ev.touches ? ev.touches[0] : ev;
      if (!touch) return;
      const rc = svg.getBoundingClientRect();
      const relX = Math.max(0, Math.min(1, (touch.clientX - rc.left) / rc.width));

      const vb = (svg.getAttribute("viewBox") || "0 0 420 310").split(" ").map(Number);
      const W = vb[2] || 420, H = vb[3] || 310;
      const x = relX * W;

      let cursor = svg.querySelector(".touch-scrub-line");
      if (!cursor) {
        cursor = document.createElementNS("http://w3.org", "g");
        cursor.setAttribute("class", "touch-scrub-line");
        cursor.innerHTML = `<line x1="0" y1="15" x2="0" y2="${H - 20}" stroke="#facc15" stroke-width="1.8" stroke-dasharray="3,3"/><circle cx="0" cy="${H / 2}" r="5" fill="#facc15" stroke="#040812" stroke-width="2"/>`;
        svg.appendChild(cursor);
      }
      cursor.style.display = "block";
      const line = cursor.querySelector("line");
      const dot = cursor.querySelector("circle");
      if (line) { line.setAttribute("x1", x); line.setAttribute("x2", x); }
      if (dot) { dot.setAttribute("cx", x); }
    }

    svg.addEventListener("touchstart", handleMove, { passive: false });
    svg.addEventListener("touchmove", handleMove, { passive: false });
    svg.addEventListener("touchend", () => {
      const cursor = svg.querySelector(".touch-scrub-line");
      if (cursor) cursor.style.display = "none";
    });
  }

  setInterval(() => {
    ["lm-svg", "ic-svg", "csvg"].forEach(enableTouchScrub);
  }, 500);
})();
