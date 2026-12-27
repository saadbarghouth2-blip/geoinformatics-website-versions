import test from "node:test";
import assert from "node:assert/strict";
import {
  buildHeatmapImageBuffer,
  computeSpatialClusters,
  evaluateDemographicHeatAtCoord,
  haversineDistanceKm,
  sampleHeatColorRgba,
  SPATIAL_DEMOGRAPHIC_NODES,
} from "./globeOverlays";

test("haversineDistanceKm computes zero at identical points and accurate Cairo-Riyadh geodesic", () => {
  const cairo = { lat: 30.04, lon: 31.21 };
  const riyadh = { lat: 24.71, lon: 46.67 };
  assert.equal(haversineDistanceKm(cairo, cairo), 0);

  const dist = haversineDistanceKm(cairo, riyadh);
  assert.ok(dist > 1550 && dist < 1700, `Expected ~1620 km, got ${dist}`);
});

test("computeSpatialClusters merges hubs monotonically as radius expands and aggregates totals", () => {
  const local = computeSpatialClusters(SPATIAL_DEMOGRAPHIC_NODES, 650, "population");
  const regional = computeSpatialClusters(SPATIAL_DEMOGRAPHIC_NODES, 1400, "population");
  const continental = computeSpatialClusters(SPATIAL_DEMOGRAPHIC_NODES, 2600, "population");

  assert.ok(local.length > regional.length, "Expected finer resolution to yield more clusters");
  assert.ok(regional.length > continental.length, "Expected regional resolution to yield more clusters than continental");

  // Total member count across all clusters must preserve all input hubs
  const sumMembers = (clusters: typeof regional) =>
    clusters.reduce((acc, c) => acc + c.memberCount, 0);
  assert.equal(sumMembers(local), SPATIAL_DEMOGRAPHIC_NODES.length);
  assert.equal(sumMembers(regional), SPATIAL_DEMOGRAPHIC_NODES.length);
  assert.equal(sumMembers(continental), SPATIAL_DEMOGRAPHIC_NODES.length);

  // At 650 km, Cairo + Alexandria (~180 km apart) must merge into a single cluster
  const cairoLocal = local.find((c) => c.memberIds.includes("cairo-giza"));
  assert.ok(cairoLocal);
  assert.ok(cairoLocal.memberIds.includes("alexandria-delta"));
  assert.ok(cairoLocal.totalPopulationM > 25);
});

test("evaluateDemographicHeatAtCoord produces higher heat over mega-hubs than remote mid-ocean", () => {
  const tokyoHeat = evaluateDemographicHeatAtCoord(
    { lat: 35.68, lon: 139.69 },
    SPATIAL_DEMOGRAPHIC_NODES,
    "population"
  );
  const pacificHeat = evaluateDemographicHeatAtCoord(
    { lat: -35.0, lon: -135.0 },
    SPATIAL_DEMOGRAPHIC_NODES,
    "population"
  );

  assert.ok(tokyoHeat.intensity > 0.75, `Expected high heat in Tokyo, got ${tokyoHeat.intensity}`);
  assert.equal(pacificHeat.intensity, 0);
  assert.equal(tokyoHeat.nearestHubName, "Greater Tokyo Kanto");
});

test("sampleHeatColorRgba and buildHeatmapImageBuffer produce valid transparent/colored pixels", () => {
  assert.deepEqual(sampleHeatColorRgba(0, "thermal"), [0, 0, 0, 0]);
  const peakThermal = sampleHeatColorRgba(0.95, "thermal");
  const peakViridis = sampleHeatColorRgba(0.95, "viridis");
  assert.ok(peakThermal[3] > 180);
  assert.ok(peakViridis[3] > 180);
  assert.notDeepEqual(peakThermal, peakViridis);

  const buf = buildHeatmapImageBuffer(
    64,
    32,
    SPATIAL_DEMOGRAPHIC_NODES,
    "density",
    "thermal"
  );
  assert.equal(buf.length, 64 * 32 * 4);
  let nonZeroAlpha = 0;
  for (let i = 3; i < buf.length; i += 4) {
    if (buf[i] > 0) nonZeroAlpha++;
  }
  assert.ok(nonZeroAlpha > 20 && nonZeroAlpha < 64 * 32);
});
