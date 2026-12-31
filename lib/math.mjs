/** Pair-spread math for the NVDA desk. Prices are daily closes. */

export function align(target, hedge) {
  const hedgeByDay = new Map(hedge.map((point) => [point.d, point.c]));
  const rows = [];
  for (const point of target) {
    const hedgeClose = hedgeByDay.get(point.d);
    if (hedgeClose != null) rows.push({ d: point.d, y: point.c, x: hedgeClose });
  }
  return rows;
}

export function ols(xs, ys) {
  const n = xs.length;
  if (n < 3 || ys.length !== n) return null;
  let meanX = 0;
  let meanY = 0;
  for (let i = 0; i < n; i++) {
    meanX += xs[i];
    meanY += ys[i];
  }
  meanX /= n;
  meanY /= n;
  let varX = 0;
  let cov = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    varX += dx * dx;
    cov += dx * (ys[i] - meanY);
  }
  if (varX === 0) return null;
  const beta = cov / varX;
  const alpha = meanY - beta * meanX;
  return { alpha, beta };
}

function sampleStd(values) {
  const n = values.length;
  if (n < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / n;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1);
  return Math.sqrt(variance);
}

/**
 * Rolling log-price residual of NVDA (y) on the hedge (x).
 * z > 0 means NVDA's latest close sits above its fitted link to the hedge.
 */
export function rolling(rows, lookback) {
  if (!Number.isInteger(lookback) || lookback < 10) {
    throw new Error("lookback must be an integer of at least 10");
  }
  const history = [];
  for (let i = lookback - 1; i < rows.length; i++) {
    const window = rows.slice(i - lookback + 1, i + 1);
    const xs = window.map((row) => Math.log(row.x));
    const ys = window.map((row) => Math.log(row.y));
    const fit = ols(xs, ys);
    if (!fit) continue;
    const residual = ys.map((y, k) => y - fit.alpha - fit.beta * xs[k]);
    const mean = residual.reduce((sum, value) => sum + value, 0) / residual.length;
    const std = sampleStd(residual);
    const last = residual[residual.length - 1];
    const z = std === 0 ? 0 : (last - mean) / std;
    history.push({
      d: rows[i].d,
      z,
      gapPct: (Math.exp(last - mean) - 1) * 100,
      beta: fit.beta,
      nvda: rows[i].y,
      hedge: rows[i].x,
    });
  }
  return history;
}
