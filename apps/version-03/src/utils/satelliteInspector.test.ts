import test from "node:test";
import assert from "node:assert/strict";
import {
  ARCHITECTURE_FLOW_STAGES,
  INSPECTOR_SCENARIOS,
  computeDataMoatMetrics,
  computeInspectorMetrics,
} from "./satelliteInspector.ts";

test("INSPECTOR_SCENARIOS provides 4 distinct scenarios with 3 spectral bands each", () => {
  assert.equal(INSPECTOR_SCENARIOS.length, 4);
  const images = new Set<string>();
  for (const sc of INSPECTOR_SCENARIOS) {
    assert.equal(sc.spectralModes.length, 3);
    assert.ok(sc.image.startsWith("https://") || sc.image.startsWith("/assets/"));
    images.add(sc.image);
    assert.ok(sc.vectorAnnotations.length >= 3);
  }
  assert.equal(images.size, 4);
});

test("computeInspectorMetrics reflects split slider, active layers, and spectral band", () => {
  const scenario = INSPECTOR_SCENARIOS[0];
  const fullAi = computeInspectorMetrics(
    scenario,
    10,
    new Set(["assets", "risk", "grid"]),
    "ai-mask"
  );
  const noAssets = computeInspectorMetrics(
    scenario,
    10,
    new Set(["risk"]),
    "optical"
  );

  assert.ok(fullAi.visibleFeatures > 0);
  assert.equal(noAssets.visibleFeatures, 0);
  assert.ok(fullAi.effectiveConfidence > noAssets.effectiveConfidence);
  assert.equal(fullAi.scanProgressLabel, "Full GeoAI Vector Overlay");
});

test("ARCHITECTURE_FLOW_STAGES models the 5-stage Satellite-First funnel with distinct stage photographs", () => {
  assert.equal(ARCHITECTURE_FLOW_STAGES.length, 5);
  assert.equal(ARCHITECTURE_FLOW_STAGES[0].connectorVerb, "FUELS");
  assert.equal(ARCHITECTURE_FLOW_STAGES[3].connectorVerb, "DELIVERS");
  const stageImages = new Set<string>();
  for (const stage of ARCHITECTURE_FLOW_STAGES) {
    assert.ok(stage.image.startsWith("https://") || stage.image.startsWith("/assets/"));
    assert.ok(stage.imageCaption.trim().length > 10);
    stageImages.add(stage.image);
  }
  assert.equal(stageImages.size, 5);
});

test("computeDataMoatMetrics compounds monotonically from Year 1 to Year 7", () => {
  const y1 = computeDataMoatMetrics(1);
  const y7 = computeDataMoatMetrics(7);
  assert.ok(y7.corridorKm > y1.corridorKm);
  assert.ok(y7.satelliteSqKm > y1.satelliteSqKm);
  assert.ok(y7.precisionPct > y1.precisionPct);
  assert.ok(y7.falsePositiveDropPct > y1.falsePositiveDropPct);
});
