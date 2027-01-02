(function () {
  if (document.getElementById("usa-global-wallpaper")) return;

  const ns = ["http://www.", "w3", ".org/2000/svg"].join("");
  const bg = document.createElement("div");
  bg.id = "usa-global-wallpaper";
  bg.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:-1;overflow:hidden;background:linear-gradient(145deg, #060e22 0%, #0a1736 48%, #160b14 100%)";

  bg.innerHTML = `
    <!-- פסי דגל אלכסוניים עדינים על כל הרקע -->
    <div style="position:absolute;inset:-25%;transform:rotate(-16deg);background:repeating-linear-gradient(180deg, rgba(220,38,38,0.12) 0px, rgba(220,38,38,0.12) 22px, rgba(248,250,252,0.04) 22px, rgba(248,250,252,0.04) 44px)"></div>

    <!-- קנטון כחול-נייווי עם שדה כוכבים עדין בצד ימין למעלה -->
    <div style="position:absolute;top:0;right:0;width:54%;height:48%;background:radial-gradient(circle at 80% 15%, rgba(29,78,216,0.45) 0%, rgba(11,25,58,0.88) 65%, transparent 100%);mask-image:linear-gradient(to left, black 60%, transparent 100%);-webkit-mask-image:linear-gradient(to left, black 60%, transparent 100%)">
      <svg xmlns="${ns}" viewBox="0 0 400 260" style="width:100%;height:100%;opacity:0.24">
        <g fill="#e0f2fe">
          <text x="40" y="38" font-size="16">★</text><text x="105" y="38" font-size="14">✦</text><text x="170" y="38" font-size="16">★</text><text x="235" y="38" font-size="14">✦</text><text x="300" y="38" font-size="16">★</text><text x="360" y="38" font-size="14">✦</text>
          <text x="72" y="78" font-size="14">✦</text><text x="138" y="78" font-size="16">★</text><text x="202" y="78" font-size="14">✦</text><text x="268" y="78" font-size="16">★</text><text x="332" y="78" font-size="14">✦</text>
          <text x="40" y="118" font-size="16">★</text><text x="105" y="118" font-size="14">✦</text><text x="170" y="118" font-size="16">★</text><text x="235" y="118" font-size="14">✦</text><text x="300" y="118" font-size="16">★</text><text x="360" y="118" font-size="14">✦</text>
          <text x="72" y="158" font-size="14">✦</text><text x="138" y="158" font-size="16">★</text><text x="202" y="158" font-size="14">✦</text><text x="268" y="158" font-size="16">★</text><text x="332" y="158" font-size="14">✦</text>
          <text x="40" y="198" font-size="16">★</text><text x="105" y="198" font-size="14">✦</text><text x="170" y="198" font-size="16">★</text><text x="235" y="198" font-size="14">✦</text><text x="300" y="198" font-size="16">★</text><text x="360" y="198" font-size="14">✦</text>
        </g>
      </svg>
    </div>
  `;

  document.body.style.background = "transparent";
  document.body.insertBefore(bg, document.body.firstChild);
})();
