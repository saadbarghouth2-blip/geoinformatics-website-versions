import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_GLOBE_LAYERS,
  GLOBE_CAMERA_PRESETS,
  GLOBE_RADIUS,
  SATELLITE_MISSIONS,
  SPATIAL_INTEL_SITES,
  SURVEY_DISCIPLINES,
  cartesianToLatLon,
  computeGreatCircleArc,
  computeOrbitRingPoints,
  computeSatelliteState,
  computeSolarDirection,
  computeSolarPhaseAtCoord,
  computeUtmZoneLabel,
  countActiveSpatialLayers,
  createGlobeLayerPreset,
  formatCoordinatePair,
  formatSolarUtcLabel,
  interpolateSphericalOrbit,
  intersectRayGlobeSurface,
  latLonToCartesian,
} from "./orbitalGlobe";

test("latLonToCartesian places points strictly on globe surface radius and round-trips", () => {
  for (const site of SPATIAL_INTEL_SITES) {
    const p = latLonToCartesian(site.coords.lat, site.coords.lon, GLOBE_RADIUS);
    const radius = Math.hypot(p.x, p.y, p.z);
    assert.ok(Math.abs(radius - GLOBE_RADIUS) < 1e-6, `Expected radius ${GLOBE_RADIUS}, got ${radius}`);

    const roundTrip = cartesianToLatLon(p, 0);
    assert.ok(
      Math.abs(roundTrip.lat - site.coords.lat) < 0.05,
      `Expected lat ${site.coords.lat}, got ${roundTrip.lat}`
    );
    assert.ok(
      Math.abs(roundTrip.lon - site.coords.lon) < 0.05,
      `Expected lon ${site.coords.lon}, got ${roundTrip.lon}`
    );
  }
});

test("cartesianToLatLon compensates for Earth axial rotation", () => {
  const cairo = { lat: 30.04, lon: 31.21 };
  const p = latLonToCartesian(cairo.lat, cairo.lon, GLOBE_RADIUS);
  const rotY = 0.75;
  const rotated = {
    x: p.x * Math.cos(rotY) + p.z * Math.sin(rotY),
    y: p.y,
    z: -p.x * Math.sin(rotY) + p.z * Math.cos(rotY),
  };
  const decoded = cartesianToLatLon(rotated, rotY);
  assert.ok(Math.abs(decoded.lat - cairo.lat) < 0.05);
  assert.ok(Math.abs(decoded.lon - cairo.lon) < 0.05);
});

test("computeGreatCircleArc starts and ends on exact surface endpoints and arches outward at midpoint", () => {
  const from = SPATIAL_INTEL_SITES[0].coords;
  const to = SPATIAL_INTEL_SITES[5].coords;
  const arc = computeGreatCircleArc(from, to, GLOBE_RADIUS, 20, 1.5);

  assert.equal(arc.length, 21);
  const startR = Math.hypot(arc[0].x, arc[0].y, arc[0].z);
  const midR = Math.hypot(arc[10].x, arc[10].y, arc[10].z);
  const endR = Math.hypot(arc[20].x, arc[20].y, arc[20].z);

  assert.ok(Math.abs(startR - GLOBE_RADIUS) < 1e-5);
  assert.ok(Math.abs(endR - GLOBE_RADIUS) < 1e-5);
  assert.ok(midR > GLOBE_RADIUS + 0.1, `Expected midpoint to arch above globe, got ${midR}`);
});

test("computeSatelliteState maintains constant orbital radius, orthogonal velocity, and repeats cleanly after 1 period", () => {
  for (const mission of SATELLITE_MISSIONS) {
    const expectedRadius = GLOBE_RADIUS + mission.visualRadiusOffset;
    const s0 = computeSatelliteState(mission, 0, GLOBE_RADIUS, 0);
    const sQuarter = computeSatelliteState(mission, mission.periodSec * 0.25, GLOBE_RADIUS, 0);
    const sFull = computeSatelliteState(mission, mission.periodSec, GLOBE_RADIUS, 0);

    const r0 = Math.hypot(s0.position.x, s0.position.y, s0.position.z);
    const rQuarter = Math.hypot(sQuarter.position.x, sQuarter.position.y, sQuarter.position.z);
    assert.ok(Math.abs(r0 - expectedRadius) < 1e-5);
    assert.ok(Math.abs(rQuarter - expectedRadius) < 1e-5);

    const dot =
      s0.position.x * s0.forward.x +
      s0.position.y * s0.forward.y +
      s0.position.z * s0.forward.z;
    assert.ok(Math.abs(dot) < 1e-5, `Expected tangent orthogonal to radius, dot=${dot}`);

    const nadirR = Math.hypot(s0.nadirPoint.x, s0.nadirPoint.y, s0.nadirPoint.z);
    assert.ok(Math.abs(nadirR - GLOBE_RADIUS) < 1e-5);

    assert.ok(Math.abs(sFull.position.x - s0.position.x) < 1e-4);
    assert.ok(Math.abs(sFull.position.y - s0.position.y) < 1e-4);
    assert.ok(Math.abs(sFull.position.z - s0.position.z) < 1e-4);
  }
});

test("orbital rings, global survey disciplines, datasets, and camera presets have valid unique identifiers", () => {
  const siteIds = new Set(SPATIAL_INTEL_SITES.map((s) => s.id));
  const missionIds = new Set(SATELLITE_MISSIONS.map((m) => m.id));
  const presetIds = new Set(GLOBE_CAMERA_PRESETS.map((p) => p.id));

  assert.equal(siteIds.size, SPATIAL_INTEL_SITES.length);
  assert.equal(missionIds.size, SATELLITE_MISSIONS.length);
  assert.equal(presetIds.size, GLOBE_CAMERA_PRESETS.length);
  assert.equal(SURVEY_DISCIPLINES.length, 5);

  for (const d of SURVEY_DISCIPLINES) {
    assert.ok(presetIds.has(d.presetId), `Unknown preset ${d.presetId}`);
    assert.ok(siteIds.has(d.siteId), `Unknown site ${d.siteId}`);
  }

  for (const mission of SATELLITE_MISSIONS) {
    const ring = computeOrbitRingPoints(mission, GLOBE_RADIUS, 64);
    assert.equal(ring.length, 64);
    for (const pt of ring) {
      const r = Math.hypot(pt.x, pt.y, pt.z);
      assert.ok(Math.abs(r - (GLOBE_RADIUS + mission.visualRadiusOffset)) < 1e-5);
    }
  }
});

test("computeSolarDirection returns unit sun vectors cycling 360 degrees across 24h UTC", () => {
  const sNoon = computeSolarDirection(12, 0);
  const sMidnight = computeSolarDirection(24, 0);
  const sZero = computeSolarDirection(0, 0);
  const sWrapNoon = computeSolarDirection(-12, 0);

  assert.ok(Math.abs(Math.hypot(sNoon.x, sNoon.y, sNoon.z) - 1) < 1e-6);
  assert.ok(sNoon.x * sMidnight.x + sNoon.y * sMidnight.y + sNoon.z * sMidnight.z < -0.99);
  assert.ok(Math.abs(sZero.x - sMidnight.x) < 1e-5);
  assert.ok(Math.abs(sWrapNoon.x - sNoon.x) < 1e-5);
  assert.equal(formatSolarUtcLabel(14.5), "14:30 UTC");
  assert.equal(formatSolarUtcLabel(25.25), "01:15 UTC");
});

test("interpolateSphericalOrbit maintains exterior orbital radius without cutting through globe interior", () => {
  const a = latLonToCartesian(20, 10, 34);
  const b = latLonToCartesian(20, 165, 34);
  const step = interpolateSphericalOrbit(a, b, 0.08, 4.6, 4.2);
  const r = Math.hypot(step.position.x, step.position.y, step.position.z);
  assert.ok(Math.abs(r - 34) < 0.25, `Expected camera to ride spherical shell R=34, got ${r}`);
  assert.equal(step.settled, false);
});

test("intersectRayGlobeSurface recovers exact coordinates on rotated globe and returns null on space miss", () => {
  const origin = latLonToCartesian(25.0, 45.0, 35);
  const len = Math.hypot(origin.x, origin.y, origin.z);
  const dirToCenter = { x: -origin.x / len, y: -origin.y / len, z: -origin.z / len };

  const hit = intersectRayGlobeSurface(origin, dirToCenter, GLOBE_RADIUS, 0);
  assert.ok(hit !== null);
  assert.ok(Math.abs(hit.coords.lat - 25.0) < 0.05);
  assert.ok(Math.abs(hit.coords.lon - 45.0) < 0.05);

  const rotatedHit = intersectRayGlobeSurface(origin, dirToCenter, GLOBE_RADIUS, Math.PI / 6);
  assert.ok(rotatedHit !== null);
  assert.ok(Math.abs(rotatedHit.coords.lat - 25.0) < 0.05);
  // +30 deg Y-rotation shifts world ray onto -30 deg local meridian (15 E)
  assert.ok(Math.abs(rotatedHit.coords.lon - 15.0) < 0.1);

  const miss = intersectRayGlobeSurface(origin, { x: 0, y: 1, z: 0 }, GLOBE_RADIUS, 0);
  assert.equal(miss, null);
});

test("coordinate formatters, UTM zone calculator, solar phase classifier, and layer presets produce accurate inspection telemetry", () => {
  assert.equal(formatCoordinatePair(30.04, 31.21, "dd"), "30.04° N, 31.21° E");
  assert.equal(formatCoordinatePair(-12.5, -77.0, "dd"), "12.50° S, 77.00° W");
  assert.equal(formatCoordinatePair(30.5, -105.25, "dms"), "30°30'00\"N, 105°15'00\"W");

  assert.equal(computeUtmZoneLabel(30.04, 31.21), "UTM 36N");
  assert.equal(computeUtmZoneLabel(24.71, 46.67), "UTM 38N");
  assert.equal(computeUtmZoneLabel(-33.86, 151.2), "UTM 56S");
  assert.equal(computeUtmZoneLabel(86.0, 15.0), "UPS North");

  const sunNoon = computeSolarDirection(12, 0);
  assert.equal(computeSolarPhaseAtCoord(0, 0, sunNoon, 0).phase, "Daylight");
  assert.equal(computeSolarPhaseAtCoord(0, 180, sunNoon, 0).phase, "Night");
  assert.equal(computeSolarPhaseAtCoord(0, 93, sunNoon, 0).phase, "Twilight");

  assert.deepEqual(countActiveSpatialLayers(DEFAULT_GLOBE_LAYERS), { active: 8, total: 8 });
  assert.deepEqual(countActiveSpatialLayers(createGlobeLayerPreset("datum-clean")), { active: 3, total: 8 });
  assert.deepEqual(countActiveSpatialLayers(createGlobeLayerPreset("eo-constellation")), { active: 4, total: 8 });
  assert.deepEqual(countActiveSpatialLayers(createGlobeLayerPreset("demographic")), { active: 4, total: 8 });
});

