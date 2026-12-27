import test from "node:test";
import assert from "node:assert/strict";
import {
  TIMELINE_MAP_SCENARIOS,
  clampMapViewport,
  computeOverlayRenderState,
  formatCursorCoordinates,
  interpolateTimelineEpoch,
} from "../data/remoteSensingTimelineData";

test("timeline scenarios include historical and modern imagery pairs with multiple checkpoints", () => {
  assert.ok(TIMELINE_MAP_SCENARIOS.length >= 4);
  for (const s of TIMELINE_MAP_SCENARIOS) {
    assert.ok(s.historicalLayer.image.startsWith("https://") || s.historicalLayer.image.startsWith("/assets/"));
    assert.ok(s.modernLayer.image.startsWith("https://") || s.modernLayer.image.startsWith("/assets/"));
    assert.notEqual(s.historicalLayer.image, s.modernLayer.image);
    assert.ok(s.historicalLayer.year < s.modernLayer.year);
    assert.ok(s.epochs.length >= 5);
    assert.ok(s.aoiPins.length >= 2);
  }
});

test("interpolateTimelineEpoch clamps bounds and computes transitional blend weights", () => {
  const scenario = TIMELINE_MAP_SCENARIOS[0];
  const minEpoch = interpolateTimelineEpoch(scenario, 1980);
  assert.equal(minEpoch.year, scenario.epochs[0].year);
  assert.equal(minEpoch.blendWeight, 0);
  assert.equal(minEpoch.eraTag, "Historical Baseline");

  const maxEpoch = interpolateTimelineEpoch(scenario, 2099);
  assert.equal(maxEpoch.year, scenario.epochs[scenario.epochs.length - 1].year);
  assert.equal(maxEpoch.blendWeight, 1);
  assert.equal(maxEpoch.eraTag, "Modern Satellite");

  const midEpoch = interpolateTimelineEpoch(scenario, 2015);
  assert.equal(midEpoch.eraTag, "Mid-Epoch Transition");
  assert.ok(midEpoch.blendWeight > 0.4 && midEpoch.blendWeight < 0.7);
});

test("computeOverlayRenderState accurately toggles historical, modern, split, and timeline blend modes", () => {
  const scenario = TIMELINE_MAP_SCENARIOS[1];
  const midEpoch = interpolateTimelineEpoch(scenario, 2016);

  const hist = computeOverlayRenderState("historical", scenario, midEpoch, 50);
  assert.equal(hist.modernOpacity, 0);
  assert.equal(hist.historicalOpacity, 1);
  assert.equal(hist.showSplitDivider, false);
  assert.equal(hist.effectiveYear, scenario.historicalLayer.year);

  const mod = computeOverlayRenderState("modern", scenario, midEpoch, 50);
  assert.equal(mod.modernOpacity, 1);
  assert.equal(mod.historicalOpacity, 0);
  assert.equal(mod.effectiveYear, scenario.modernLayer.year);

  const split = computeOverlayRenderState("split", scenario, midEpoch, 42);
  assert.equal(split.showSplitDivider, true);
  assert.equal(split.splitPercent, 42);
  assert.equal(split.modernOpacity, 1);

  const blend = computeOverlayRenderState("timeline", scenario, midEpoch, 42);
  assert.equal(blend.showSplitDivider, false);
  assert.equal(blend.modernOpacity, midEpoch.blendWeight);
});

test("clampMapViewport restricts zoom range and keeps pan within image bounds", () => {
  const base = clampMapViewport(0.5, 400, -400);
  assert.equal(base.zoom, 1);
  assert.equal(base.panX, 0);
  assert.equal(base.panY, 0);

  const zoomed = clampMapViewport(2.0, 999, -999);
  assert.equal(zoomed.zoom, 2);
  assert.equal(zoomed.panX, 190);
  assert.equal(zoomed.panY, -190);
});

test("formatCursorCoordinates maps center cursor (0.5, 0.5) to exact scenario coordinates", () => {
  const scenario = TIMELINE_MAP_SCENARIOS[0];
  const center = formatCursorCoordinates(scenario, 0.5, 0.5);
  assert.equal(
    center,
    `${scenario.centerLat.toFixed(4)}° N, ${scenario.centerLon.toFixed(4)}° E`
  );
});
