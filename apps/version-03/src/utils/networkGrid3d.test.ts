import test from "node:test";
import assert from "node:assert/strict";
import {
  GRID_EXTENT,
  NETWORK_NODES,
  NETWORK_SCROLL_ACTS,
  NETWORK_SEGMENTS,
  computeNetworkActStepProgress,
  computeNetworkLayerReveal,
  computeNetworkScrollCameraPose,
  computeStrataExplodeOffsets,
  computeTerrainHeightAt,
  resolveNetworkScrollAct,
  samplePolylinePoint,
  traceSubnetworkIsolation,
} from "./networkGrid3d";
import {
  GNSS_MONUMENT_SITES,
  URBAN_BUILDINGS,
  URBAN_ROAD_HALF,
  URBAN_SIDEWALK_HALF,
  URBAN_TREES,
  URBAN_VEHICLES,
  buildGeologicalSkirtGeometry,
} from "./networkGrid3dBuilders";

test("utility layers reveal in order and reduced motion shows the complete stack", () => {
  assert.ok(computeNetworkLayerReveal(0.24, "power-grid") > 0.99);
  assert.equal(computeNetworkLayerReveal(0.24, "water-grid"), 0);
  assert.ok(computeNetworkLayerReveal(0.33, "water-grid") > 0.99);
  assert.equal(computeNetworkLayerReveal(0.33, "fiber-scada"), 0);
  assert.equal(computeNetworkLayerReveal(0, "fiber-scada", true), 1);
});

test("computeTerrainHeightAt stays bounded and smooth for parcel grounding", () => {
  const samples = [
    computeTerrainHeightAt(0, 0),
    computeTerrainHeightAt(-5, -5),
    computeTerrainHeightAt(5, 5),
    computeTerrainHeightAt(NaN, Infinity),
  ];

  for (const h of samples) {
    assert.ok(Number.isFinite(h), "terrain height must remain finite");
    assert.ok(h >= -0.3 && h <= 1.6, "terrain height stays within physical corridor scale");
  }
});

test("computeStrataExplodeOffsets separates all 4 strata monotonically during scroll", () => {
  const assembled = computeStrataExplodeOffsets(0.02, "all", false);
  const midExploded = computeStrataExplodeOffsets(0.45, "all", false);
  const fullExploded = computeStrataExplodeOffsets(0.85, "all", false);

  assert.equal(assembled.explosionFactor, 0);
  assert.ok(fullExploded.explosionFactor >= midExploded.explosionFactor);
  assert.ok(midExploded.explosionFactor > assembled.explosionFactor);
  assert.ok(
    fullExploded["surface-grid"] > fullExploded["power-grid"] &&
      fullExploded["power-grid"] > fullExploded["water-grid"] &&
      fullExploded["water-grid"] > fullExploded["fiber-scada"],
    "strata maintain strict top-to-bottom vertical elevation ordering"
  );

  const reduced = computeStrataExplodeOffsets(0.05, "all", true);
  assert.ok(reduced.explosionFactor > 0.7, "reduced motion renders legible separated static stack");
});

test("the first networks have a clear cutaway view when their labels appear", () => {
  const progress = 0.28;
  const offsets = computeStrataExplodeOffsets(progress, "all", false);
  const camera = computeNetworkScrollCameraPose(progress, "scroll-auto", false);
  assert.ok(computeNetworkLayerReveal(progress, "power-grid") > 0.99);
  assert.ok(computeNetworkLayerReveal(progress, "water-grid") > 0);
  assert.ok(offsets["surface-grid"] - offsets["power-grid"] > 2.5);
  assert.ok(camera.position.y < 3);
});

test("resolveNetworkScrollAct transitions sequentially across 3 scrollytelling acts", () => {
  assert.equal(resolveNetworkScrollAct(0.05).id, "act-1-datum");
  assert.equal(resolveNetworkScrollAct(0.42).id, "act-2-strata");
  assert.equal(resolveNetworkScrollAct(0.85).id, "act-3-isolation");

  for (const act of NETWORK_SCROLL_ACTS) {
    assert.ok(act.datumTag.length > 0 && act.sensorSpec.length > 0 && act.targetStratumNote.length > 0);
  }
  const midAct1 = computeNetworkActStepProgress(0.45, NETWORK_SCROLL_ACTS[0]);
  const midAct2 = computeNetworkActStepProgress(0.45, NETWORK_SCROLL_ACTS[1]);
  const midAct3 = computeNetworkActStepProgress(0.45, NETWORK_SCROLL_ACTS[2]);
  assert.equal(midAct1.status, "completed");
  assert.equal(midAct1.fillPct, 100);
  assert.equal(midAct2.status, "active");
  assert.ok(midAct2.fillPct > 20 && midAct2.fillPct < 80);
  assert.equal(midAct3.status, "upcoming");
  assert.equal(midAct3.fillPct, 0);
});

test("computeNetworkScrollCameraPose descends from high oblique datum to low subsurface profile", () => {
  const high = computeNetworkScrollCameraPose(0.05, "scroll-auto", false);
  const low = computeNetworkScrollCameraPose(0.95, "scroll-auto", false);

  assert.ok(high.position.y > low.position.y, "scroll descends from overhead datum toward strata profile");

  const preset = computeNetworkScrollCameraPose(0.1, "plan-top", false);
  assert.ok(preset.position.y > 18, "plan-top camera preset looks straight down from zenith");
});

test("traceSubnetworkIsolation partitions active and downstream isolated conduits accurately", () => {
  const nominal = traceSubnetworkIsolation(null, NETWORK_NODES, NETWORK_SEGMENTS);
  assert.equal(nominal.isolatedSegmentIds.length, 0);
  assert.equal(nominal.activeFlowPct, 100);

  const waterFault = traceSubnetworkIsolation("wtr-valve-core", NETWORK_NODES, NETWORK_SEGMENTS);
  assert.ok(waterFault.isolatedNodeIds.includes("wtr-valve-core"));
  assert.ok(waterFault.isolatedNodeIds.includes("wtr-dmz-east"));
  assert.ok(waterFault.isolatedNodeIds.includes("wtr-dmz-south"));
  assert.ok(waterFault.isolatedSegmentIds.includes("seg-wtr-intake-core"));
  assert.ok(waterFault.isolatedSegmentIds.includes("seg-wtr-core-east"));
  assert.ok(waterFault.isolatedSegmentIds.includes("seg-wtr-core-south"));
  assert.ok(waterFault.activeSegmentIds.includes("seg-pwr-north-west"), "power ring stays unaffected");
  assert.ok(waterFault.activeFlowPct < 100);

  const powerTrip = traceSubnetworkIsolation("pwr-sw-west", NETWORK_NODES, NETWORK_SEGMENTS);
  assert.ok(powerTrip.isolatedSegmentIds.includes("seg-pwr-west-south"));
  assert.ok(
    powerTrip.activeNodeIds.includes("pwr-hub-south"),
    "redundant east feeder tie keeps commercial transformer pad energized"
  );
});

test("samplePolylinePoint interpolates cleanly across 3D waypoints", () => {
  const pts = [
    { x: 0, y: 0, z: 0 },
    { x: 10, y: 4, z: 0 },
    { x: 10, y: 4, z: 8 },
  ];
  const midFirst = samplePolylinePoint(pts, 0.25);
  assert.equal(midFirst.x, 5);
  assert.equal(midFirst.y, 2);
  assert.equal(midFirst.z, 0);

  const end = samplePolylinePoint(pts, 1.5);
  assert.deepEqual(end, { x: 10, y: 4, z: 8 });
});

test("urban district buildings, trees, vehicles, and GNSS stations stay clear of collisions", () => {
  const halfExtent = GRID_EXTENT / 2;

  for (const b of URBAN_BUILDINGS) {
    assert.ok(Math.abs(b.x) - b.w / 2 > URBAN_SIDEWALK_HALF, "building stays clear of avenue");
    assert.ok(Math.abs(b.z) - b.d / 2 > URBAN_SIDEWALK_HALF, "building stays clear of avenue");
    assert.ok(Math.abs(b.x) + b.w / 2 < halfExtent - 0.35, "building stays inside tile bounds");
    assert.ok(Math.abs(b.z) + b.d / 2 < halfExtent - 0.35, "building stays inside tile bounds");
  }

  for (const t of URBAN_TREES) {
    assert.ok(Math.abs(t.x) > URBAN_SIDEWALK_HALF + 0.15, "tree stays outside roadway");
    assert.ok(Math.abs(t.z) > URBAN_SIDEWALK_HALF + 0.15, "tree stays outside roadway");
  }

  for (const v of URBAN_VEHICLES) {
    const onXRoad = Math.abs(v.z) < URBAN_ROAD_HALF - 0.15;
    const onZRoad = Math.abs(v.x) < URBAN_ROAD_HALF - 0.15;
    assert.ok(onXRoad || onZRoad, "vehicle sits strictly inside paved roadway lane");
  }

  assert.equal(GNSS_MONUMENT_SITES.length, 4);
  const skirt = buildGeologicalSkirtGeometry(GRID_EXTENT, 12, -0.32);
  assert.ok(skirt.attributes.position.count > 40);
  skirt.dispose();
});
