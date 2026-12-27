import test from "node:test";
import assert from "node:assert/strict";
import {
  METRIC_SCOPES,
  formatCounterDisplay,
  getAtAGlanceScope,
  interpolateMetricValue,
} from "./metricsCounter";

test("METRIC_SCOPES covers Combined, Earth Observation, and Spatial Engineering with requested metrics", () => {
  const all = getAtAGlanceScope("all");
  const titles = all.metrics.map((m) => m.title);

  assert.equal(METRIC_SCOPES.length, 3);
  assert.ok(titles.includes("Satellite Images Processed"));
  assert.ok(titles.includes("Territory Mapped"));
  assert.ok(titles.includes("Active Clients"));
  assert.equal(all.metrics.length, 4);
  assert.equal(all.regions.length, 3);
});

test("interpolateMetricValue clamps progress, eases monotonically, and reaches target at 1", () => {
  assert.equal(interpolateMetricValue(0, 14800, -0.2), 0);
  assert.equal(interpolateMetricValue(0, 14800, 0), 0);
  const mid = interpolateMetricValue(0, 14800, 0.5);
  assert.ok(mid > 7400 && mid < 14800, `Expected cubic ease-out midpoint > linear 7400, got ${mid}`);
  assert.equal(interpolateMetricValue(0, 14800, 1.5), 14800);
  assert.equal(interpolateMetricValue(10, 99.4, 1, 1), 99.4);
});

test("formatCounterDisplay formats grouped tabular integer and decimal metrics cleanly", () => {
  assert.equal(formatCounterDisplay(14800), "14,800");
  assert.equal(formatCounterDisplay(185000.4), "185,000");
  assert.equal(formatCounterDisplay(42), "42");
  assert.equal(formatCounterDisplay(99.44, 1), "99.4");
});
