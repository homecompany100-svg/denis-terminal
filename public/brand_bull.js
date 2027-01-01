(function () {
  const header = document.querySelector("header");
  if (!header) return;
  const box = header.querySelector("div:first-child");
  if (!box || box.dataset.bullApplied) return;
  box.dataset.bullApplied = "1";

  const img = document.createElement("img");
  img.src = "/good_bull.png?v=good";
  img.alt = "דניס • הבית הפיננסי";
  img.style.cssText = "width:42px;height:42px;border-radius:11px;border:1.5px solid #facc15;box-shadow:0 4px 12px rgba(250,204,21,0.35);object-fit:cover;flex-shrink:0";

  const oldIcon = box.querySelector("img, svg");
  if (oldIcon) {
    oldIcon.replaceWith(img);
  } else {
    box.style.display = "inline-flex";
    box.style.alignItems = "center";
    box.style.gap = "10px";
    box.insertBefore(img, box.firstChild);
  }
})();
