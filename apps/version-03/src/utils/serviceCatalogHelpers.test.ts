import test from "node:test";
import assert from "node:assert/strict";
import { SERVICES } from "../data/companyData";
import {
  SERVICE_SUB_TRACKS,
  SERVICE_TECHNICAL_PROFILES,
  buildServiceComparisonMatrix,
  filterAndSearchServices,
  getServiceTechnicalProfile,
  groupServicesIntoSubTracks,
} from "./serviceCatalogHelpers";

test("SERVICE_TECHNICAL_PROFILES covers every service in SERVICES with non-empty specs", () => {
  assert.equal(Object.keys(SERVICE_TECHNICAL_PROFILES).length, SERVICES.length);

  for (const service of SERVICES) {
    const profile = getServiceTechnicalProfile(service.id);
    assert.equal(profile.serviceId, service.id);
    assert.ok(profile.leadKpiValue.length > 0);
    assert.ok(profile.leadKpiLabel.length > 0);
    assert.ok(profile.tolerance.length > 4);
    assert.ok(profile.deliveryCadence.length > 4);
    assert.ok(profile.deliverableFormats.length >= 2);
    assert.ok(profile.standards.length >= 2);
    assert.ok(profile.targetSectors.length >= 2);
  }
});

test("filterAndSearchServices filters by discipline category, sub-track, and search query", () => {
  const all = filterAndSearchServices(SERVICES, "All", "");
  assert.equal(all.length, SERVICES.length);

  const eoOnly = filterAndSearchServices(SERVICES, "Remote Sensing & EO", "");
  assert.equal(eoOnly.length, 6);
  assert.ok(eoOnly.every((s) => s.category === "Remote Sensing & EO"));

  const sarMatches = filterAndSearchServices(SERVICES, "All", "SAR");
  assert.ok(sarMatches.some((s) => s.id === "oil-spill-detection"));
  assert.ok(sarMatches.some((s) => s.id === "geo-ai"));

  const postgisMatches = filterAndSearchServices(
    SERVICES,
    "GIS & Engineering",
    "postgis",
    "sdi-platforms"
  );
  assert.ok(postgisMatches.some((s) => s.id === "enterprise-gis"));
  assert.ok(postgisMatches.every((s) => s.category === "GIS & Engineering"));

  const emptySearch = filterAndSearchServices(SERVICES, "All", "nonexistent-xyz-sensor");
  assert.equal(emptySearch.length, 0);
});

test("groupServicesIntoSubTracks partitions all 12 services cleanly into 3 architectural tracks", () => {
  const groups = groupServicesIntoSubTracks(SERVICES);
  assert.equal(groups.length, SERVICE_SUB_TRACKS.length);

  const totalGrouped = groups.reduce((acc, grp) => acc + grp.items.length, 0);
  assert.equal(totalGrouped, SERVICES.length);

  for (const grp of groups) {
    assert.ok(grp.items.length >= 3);
  }
});

test("buildServiceComparisonMatrix deduplicates, caps at 3 services, and emits full attribute rows", () => {
  const matrix = buildServiceComparisonMatrix(SERVICES, [
    "enterprise-gis",
    "drone-mapping",
    "geo-ai",
    "oil-spill-detection",
    "drone-mapping",
  ]);

  assert.equal(matrix.services.length, 3);
  assert.deepEqual(
    matrix.services.map((s) => s.id),
    ["enterprise-gis", "drone-mapping", "geo-ai"]
  );
  assert.equal(matrix.rows.length, 7);
  for (const row of matrix.rows) {
    assert.equal(row.values.length, 3);
    assert.ok(row.values.every((v) => v.length > 0));
  }

  const empty = buildServiceComparisonMatrix(SERVICES, ["unknown-id"]);
  assert.equal(empty.services.length, 0);
  assert.equal(empty.rows.length, 0);
});
