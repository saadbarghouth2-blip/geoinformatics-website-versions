import test from "node:test";
import assert from "node:assert/strict";
import { computeDepthPlaneConfig, computeParallaxRange } from "./parallax.ts";

test("computeParallaxRange returns zero travel when reduced motion is enabled", () => {
  assert.deepEqual(computeParallaxRange(24, true), { from: 0, to: 0 });
  assert.deepEqual(computeParallaxRange(-18, true), { from: 0, to: 0 });
});

test("computeParallaxRange returns symmetric subtle offsets within bounds", () => {
  assert.deepEqual(computeParallaxRange(18, false), { from: 18, to: -18 });
  assert.deepEqual(computeParallaxRange(-14, false), { from: -14, to: 14 });
});

test("computeParallaxRange clamps excessive offsets to subtle maximum", () => {
  assert.deepEqual(computeParallaxRange(200, false), { from: 48, to: -48 });
  assert.deepEqual(computeParallaxRange(-150, false), { from: -48, to: 48 });
});

test("computeDepthPlaneConfig collapses all 4 planes cleanly when reduced motion is active", () => {
  const cfg = computeDepthPlaneConfig("topographic", 1.2, true);
  assert.deepEqual(cfg.gridY, { from: 0, to: 0 });
  assert.deepEqual(cfg.contourY, { from: 0, to: 0 });
  assert.deepEqual(cfg.contourX, { from: 0, to: 0 });
  assert.deepEqual(cfg.contourRotate, { from: 0, to: 0 });
  assert.deepEqual(cfg.datumY, { from: 0, to: 0 });
  assert.deepEqual(cfg.datumX, { from: 0, to: 0 });
  assert.deepEqual(cfg.washY, { from: 0, to: 0 });
  assert.deepEqual(cfg.scale, { from: 1, to: 1 });
  assert.deepEqual(cfg.washScale, { from: 1, to: 1 });
});

test("computeDepthPlaneConfig pairs counter-drifting grid, contour, and datum layers within subtle caps", () => {
  const topo = computeDepthPlaneConfig("topographic", 1, false);
  const meridian = computeDepthPlaneConfig("meridian", 1, false);
  const wash = computeDepthPlaneConfig("coordinate-wash", 1.5, false);
  const orbital = computeDepthPlaneConfig("orbital-grid", 1.4, false);

  assert.ok(topo.gridY.from > 0 && topo.contourY.from < 0, "grid and contour move in opposite vertical directions");
  assert.ok(meridian.washY.from <= 48 && wash.washY.from <= 48, "parallax stays within subtle 48px cap");
  assert.ok(orbital.datumY.from < 0 && orbital.datumX.from > 0, "orbital-grid datum cross-drifts cleanly");
  assert.ok(Math.abs(orbital.contourRotate.from) <= 2, "contour rotation stays within ±2deg");
  assert.ok(topo.scale.from >= 1 && topo.scale.to === 1, "scale stays at or above 1 to prevent edge gaps");
});
