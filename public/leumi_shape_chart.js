(function () {
  // פונקציה לבניית עקומה חלקה ומעוגלת (Smooth Cubic Bezier) כמו בלאומי טרייד
  function buildSmoothPath(points) {
    if (points.length < 2) return "";
    let d = `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
    }
    return d;
  }

  window.renderLeumiStyleSvg = function (svg, pts, prevClose, isUp, isMobile) {
    if (!svg || !pts || pts.length < 2) return;
    const W = isMobile ? 420 : 720;
    const H = isMobile ? 310 : 215;
    const padL = 12, padR = isMobile ? 58 : 66, padT = 22, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;

    const vals = pts.map(p => p.c);
    if (prevClose) vals.push(prevClose);
    const mn = Math.min(...vals), mx = Math.max(...vals) || mn + 1;
    const margin = (mx - mn) * 0.08 || 0.5;
    const minV = mn - margin, maxV = mx + margin;

    const toX = i => padL + (i / (pts.length - 1)) * plotW;
    const toY = v => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

    const clr = isUp ? "#00d084" : "#ff453a";
    const gid = "lmArea_" + svg.id;

    // רשת אופקית נקייה ומחירים בציר הימני (כמו בלאומי טרייד)
    const grid = [0, 0.33, 0.66, 1].map(r => {
      const val = maxV - r * (maxV - minV);
      const y = padT + r * plotH;
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.12)" stroke-width="1"/>
              <text x="${W - padR + 6}" y="${(y + 4).toFixed(1)}" fill="#94a3b8" font-size="${isMobile ? 11 : 10.5}" font-family="monospace">$${val.toFixed(2)}</text>`;
    }).join("");

    // קו ייחוס של שער הבסיס / סגירה קודמת (קו מקווקו אפור-תכלת)
    let refLine = "";
    if (prevClose && prevClose >= minV && prevClose <= maxV) {
      const ry = toY(prevClose);
      refLine = `<line x1="${padL}" y1="${ry.toFixed(1)}" x2="${W - padR}" y2="${ry.toFixed(1)}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,4"/>
                 <text x="${padL + 4}" y="${(ry - 5).toFixed(1)}" fill="#94a3b8" font-size="9.5" font-family="monospace">בסיס $${prevClose.toFixed(2)}</text>`;
    }

    const coords = pts.map((pt, i) => ({ x: toX(i), y: toY(pt.c), c: pt.c, h: pt.h || pt.c, l: pt.l || pt.c }));
    const curvePath = buildSmoothPath(coords);
    const areaPath = `${curvePath} L ${coords.at(-1).x.toFixed(1)},${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const last = coords.at(-1);
    const pulseDot = `
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="8" fill="${clr}" opacity="0.25"/>
      <circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="4" fill="${clr}" stroke="#ffffff" stroke-width="1.5"/>
      <rect x="${W - padR + 3}" y="${(last.y - 10).toFixed(1)}" width="${padR - 5}" height="20" rx="5" fill="${clr}"/>
      <text x="${W - padR / 2}" y="${(last.y + 4).toFixed(1)}" fill="#040812" font-size="${isMobile ? 11 : 10.5}" font-weight="900" font-family="monospace" text-anchor="middle">$${last.c.toFixed(1)}</text>
    `;

    const ch = `<g id="${svg.id}-ch" style="display:none"><line id="${svg.id}-cx" y1="${padT}" y2="${padT + plotH}" stroke="#facc15" stroke-width="1.4" stroke-dasharray="3,3"/><circle id="${svg.id}-dot" r="5" fill="#facc15" stroke="#040812" stroke-width="2"/></g>`;

    svg.innerHTML = `
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${clr}" stop-opacity="0.36"/>
          <stop offset="85%" stop-color="${clr}" stop-opacity="0.03"/>
          <stop offset="100%" stop-color="${clr}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${grid}
      ${refLine}
      <path d="${areaPath}" fill="url(#${gid})"/>
      <path d="${curvePath}" fill="none" stroke="${clr}" stroke-width="${isMobile ? 2.8 : 2.4}" stroke-linecap="round"/>
      ${pulseDot}
      ${ch}
    `;

    svg.ontouchmove = svg.onmousemove = function (ev) {
      const rc = svg.getBoundingClientRect();
      const cx0 = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const rx = ((cx0 - rc.left) / rc.width) * W;
      const idx = Math.max(0, Math.min(coords.length - 1, Math.round(((rx - padL) / plotW) * (coords.length - 1))));
      const pt = coords[idx];
      if (!pt) return;
      const g = document.getElementById(svg.id + "-ch");
      if (g) {
        g.style.display = "block";
        document.getElementById(svg.id + "-cx").setAttribute("x1", pt.x);
        document.getElementById(svg.id + "-cx").setAttribute("x2", pt.x);
        document.getElementById(svg.id + "-dot").setAttribute("cx", pt.x);
        document.getElementById(svg.id + "-dot").setAttribute("cy", pt.y);
      }
      const scrubEl = document.getElementById("lm-scrub");
      if (scrubEl) scrubEl.textContent = "$" + pt.c.toFixed(2);
    };
  };
})();
