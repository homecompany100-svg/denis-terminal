import assert from "node:assert/strict";
import test from "node:test";
import { ols, rolling } from "../lib/math.mjs";

test("a matched pair has beta 1 and a flat residual", () => {
  const rows = [];
  for (let i = 0; i < 80; i++) {
    const price = 100 + i;
    rows.push({ d: String(i), y: price, x: price });
  }
  const last = rolling(rows, 40).at(-1);
  assert.ok(Math.abs(last.beta - 1) < 1e-9);
  assert.ok(Math.abs(last.z) < 1e-9);
  assert.ok(Math.abs(last.gapPct) < 1e-6);
});

test("an NVDA spike versus a calm hedge is a positive z", () => {
  const rows = [];
  for (let i = 0; i < 90; i++) {
    const hedge = 50 + i * 0.35;
    let nvda = 100 + i * 0.7;
    if (i === 89) nvda *= 1.18;
    rows.push({ d: String(i), y: nvda, x: hedge });
  }
  const last = rolling(rows, 40).at(-1);
  assert.ok(last.z > 2, `expected z > 2, got ${last.z}`);
  assert.ok(last.gapPct > 0);
});

test("ols recovers a known line", () => {
  const xs = [1, 2, 3, 4, 5];
  const ys = xs.map((x) => 2 + 3 * x);
  const fit = ols(xs, ys);
  assert.ok(Math.abs(fit.alpha - 2) < 1e-9);
  assert.ok(Math.abs(fit.beta - 3) < 1e-9);
});
