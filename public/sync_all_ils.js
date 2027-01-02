(function () {
  function syncAll() {
    if (window.ils && typeof ils !== "undefined") {
      try { ils = window.ils; } catch {}
    }
    if (typeof window.renderWatchlist === "function") window.renderWatchlist();
    if (typeof window.ext === "function" && document.getElementById("view-ext")?.style.display === "block") {
      window.ext();
    }
  }
  setTimeout(syncAll, 1500);
  setInterval(syncAll, 12000);
})();
