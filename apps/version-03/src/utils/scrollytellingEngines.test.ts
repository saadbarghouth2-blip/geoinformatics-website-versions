import test from "node:test";
import assert from "node:assert/strict";
import {
  ABOUT_CALIPER_TIERS,
  ACT_SCROLL_PROGRESS,
  CAREER_RADAR_PROFILES,
  CONTACT_FLIGHT_ARCHETYPES,
  CORRIDOR_LIDAR_ACTS,
  FAQ_COMPLIANCE_PROFILES,
  INDUSTRY_STRATA_PRESETS,
  LOCATION_BASELINES,
  PLATFORM_TOPOLOGY_PRESETS,
  PROJECT_CHAINAGE_CORRIDORS,
  SERVICES_ACQUISITION_MODES,
  SPECTRAL_PRISM_SIGNATURES,
  SUBSURFACE_UTILITY_STRATA,
  TIMELINE_WAVEFORM_ERAS,
  buildCorridorProfileGeometry,
  computeCorridorStationTelemetry,
  computeMultiActTransforms,
  computeRadarPolygonPoints,
  sampleCatmullRomValue,
} from "./scrollytellingEngines";

test("computeMultiActTransforms advances cleanly across 3 acts and handles reducedMotion", () => {
  const s0 = computeMultiActTransforms(0, false);
  const s1 = computeMultiActTransforms(0.15, false);
  const s2 = computeMultiActTransforms(0.45, false);
  const s3 = computeMultiActTransforms(0.88, false);
  const sReduced = computeMultiActTransforms(0.05, true);

  assert.equal(s0.activeAct, 1);
  assert.equal(s1.activeAct, 1);
  assert.ok(s1.act1Progress > 0.3 && s1.act2Progress === 0);

  assert.equal(s2.activeAct, 2);
  assert.equal(s2.act1Progress, 1);
  assert.ok(s2.act2Progress > 0.4);

  assert.equal(s3.activeAct, 3);
  assert.equal(s3.act2Progress, 1);
  assert.ok(s3.act3Progress > 0.85);

  assert.equal(sReduced.activeAct, 3);
  assert.equal(sReduced.act1Progress, 1);
  assert.equal(sReduced.act2Progress, 1);
  assert.equal(sReduced.act3Progress, 1);
  assert.equal(ACT_SCROLL_PROGRESS.length, 3);
});

test("computeRadarPolygonPoints produces valid bounded SVG polygon vertices", () => {
  const pts = computeRadarPolygonPoints([1, 0.8, 0.6, 0.9, 0.7, 0.85], 160, 160, 100, 1);
  const pairs = pts.split(" ");
  assert.equal(pairs.length, 6);
  for (const pair of pairs) {
    const [x, y] = pair.split(",").map(Number);
    assert.ok(Number.isFinite(x) && Number.isFinite(y));
    assert.ok(x >= 50 && x <= 270 && y >= 50 && y <= 270);
  }
  // At 0 scaleFactor, baseline minimum radius stays crisp and non-collapsed
  const minPts = computeRadarPolygonPoints([1, 1, 1], 100, 100, 80, 0);
  assert.equal(minPts.split(" ").length, 3);
});

test("computeCorridorStationTelemetry interpolates station KP, ground elevation, and cut/fill mode smoothly", () => {
  const dabaa = PROJECT_CHAINAGE_CORRIDORS[0];
  const start = computeCorridorStationTelemetry(0, dabaa);
  const mid = computeCorridorStationTelemetry(0.5, dabaa);
  const end = computeCorridorStationTelemetry(1, dabaa);

  assert.equal(start.stationLabel, "KP 0+000");
  assert.equal(start.earthworkMode, "CUT");
  assert.ok(mid.stationKm === 170);
  assert.equal(end.stationLabel, "KP 340+000");
  assert.ok(end.groundElevM > dabaa.minElevM && end.groundElevM < dabaa.maxElevM);
  assert.ok(["CUT", "FILL", "GRADE"].includes(mid.earthworkMode));
});

test("sampleCatmullRomValue hits exact endpoints and produces smooth intermediate curves", () => {
  const pts = [64, 52, 34, 41, 26, 38, 56];
  assert.equal(sampleCatmullRomValue(pts, 0), 64);
  assert.equal(sampleCatmullRomValue(pts, 1), 56);
  const mid = sampleCatmullRomValue(pts, 0.5);
  assert.ok(Math.abs(mid - 41) < 0.001);
});

test("buildCorridorProfileGeometry returns smooth 65-station curves, closed masks, and valid grade crossings", () => {
  const dabaa = PROJECT_CHAINAGE_CORRIDORS[0];
  const geom = buildCorridorProfileGeometry(
    dabaa,
    { xStart: 64, xEnd: 718, yTop: 26, yBottom: 152, svgHeight: 198 },
    65
  );
  assert.equal(geom.dGroundLine.split("L").length, 65);
  assert.equal(geom.dDesignGradeLine.split("L").length, 65);
  assert.ok(geom.dCutFillZone.endsWith("Z"));
  assert.ok(geom.dAbovePglClip.endsWith("Z"));
  assert.ok(geom.dBelowPglClip.endsWith("Z"));
  assert.ok(geom.crossingPts.length >= 2, "corridor crosses PGL cut-to-fill multiple times");
  for (const cp of geom.crossingPts) {
    assert.ok(cp.x >= 64 && cp.x <= 718);
    assert.ok(cp.y >= 26 && cp.y <= 152);
  }
});

test("All non-globe scrollytelling route datasets are complete and distinct", () => {
  assert.equal(CORRIDOR_LIDAR_ACTS.length, 3);
  assert.equal(SUBSURFACE_UTILITY_STRATA.length, 4);
  assert.equal(SERVICES_ACQUISITION_MODES.length, 4);
  assert.equal(SPECTRAL_PRISM_SIGNATURES.length, 4);
  assert.equal(PLATFORM_TOPOLOGY_PRESETS.length, 3);
  assert.equal(INDUSTRY_STRATA_PRESETS.length, 4);
  assert.equal(PROJECT_CHAINAGE_CORRIDORS.length, 3);
  assert.equal(CAREER_RADAR_PROFILES.length, 4);
  assert.equal(ABOUT_CALIPER_TIERS.length, 4);
  assert.equal(LOCATION_BASELINES.length, 4);
  assert.equal(TIMELINE_WAVEFORM_ERAS.length, 3);
  assert.equal(FAQ_COMPLIANCE_PROFILES.length, 3);
  assert.equal(CONTACT_FLIGHT_ARCHETYPES.length, 3);

  for (const mode of CAREER_RADAR_PROFILES) {
    assert.equal(mode.scores.length, 6);
    assert.equal(mode.axesLabels.length, 6);
  }
  for (const arch of CONTACT_FLIGHT_ARCHETYPES) {
    assert.equal(arch.phases.length, 4);
  }
});
