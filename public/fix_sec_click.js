(function(){
  const btn = document.getElementById("tab-sec");
  const panel = document.getElementById("v-sec");
  if (!btn || !panel) return;
  btn.onclick = function(e) {
    e.stopPropagation();
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    ["v-arb","v-ext","cards"].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = "none"; });
    panel.style.display = "block";
    if (typeof window._secOpen === "function") window._secOpen();
  };
  ["t-arb","t-ext"].forEach(id => {
    const t = document.getElementById(id);
    if (t) t.addEventListener("click", () => {
      btn.classList.remove("active");
      panel.style.display = "none";
      const cd = document.getElementById("cards"); if (cd) cd.style.display = "";
    });
  });
})();
