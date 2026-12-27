import assert from "node:assert/strict";
import test from "node:test";
import { PARTNERS, PROJECTS } from "../data/companyData";
import {
  GALLERY_BAND_MODES,
  INDUSTRY_CHAPTER_SPECS,
  MENA_GEODETIC_HUBS,
  PLATFORM_STACK_TIERS,
  SERVICE_LIFECYCLE_GATES,
  buildDeliveryPipelineSpec,
  computeGeodesicBaselineKm,
  computePartnerPortfolioSummary,
  getIndustryChapterSpec,
  summarizeFilteredPortfolio,
} from "./deepPageHelpers";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";

test("computeGeodesicBaselineKm returns realistic MENA distances between Giza, Riyadh, and Muscat", () => {
  const giza = MENA_GEODETIC_HUBS.find((h) => h.officeId === 1)!;
  const nac = MENA_GEODETIC_HUBS.find((h) => h.officeId === 2)!;
  const riyadh = MENA_GEODETIC_HUBS.find((h) => h.officeId === 3)!;
  const muscat = MENA_GEODETIC_HUBS.find((h) => h.officeId === 4)!;

  assert.equal(computeGeodesicBaselineKm(giza, giza), 0);
  const gizaToNac = computeGeodesicBaselineKm(giza, nac);
  assert.ok(gizaToNac > 35 && gizaToNac < 65, `Expected ~50km, got ${gizaToNac}`);

  const gizaToRiyadh = computeGeodesicBaselineKm(giza, riyadh);
  assert.ok(gizaToRiyadh > 1500 && gizaToRiyadh < 1750, `Expected ~1610km, got ${gizaToRiyadh}`);

  const gizaToMuscat = computeGeodesicBaselineKm(giza, muscat);
  assert.ok(gizaToMuscat > 2600 && gizaToMuscat < 2900, `Expected ~2730km, got ${gizaToMuscat}`);
});

test("buildDeliveryPipelineSpec generates 4 valid pipeline stages and deliverable formats", () => {
  const spec = buildDeliveryPipelineSpec("uav-lidar", "postgis-ogc");
  assert.equal(spec.stages.length, 4);
  assert.ok(spec.rmseTolerance.includes("1.5 cm"));
  assert.ok(spec.formats.includes("MVT Vector Tiles"));
  assert.equal(spec.recommendedService, "Precision Drone Mapping & LiDAR");

  const sarSpec = buildDeliveryPipelineSpec("sentinel-sar", "pytorch-geoai");
  assert.ok(sarSpec.stages[0].detail.includes("VV/VH"));
  assert.ok(sarSpec.formats.includes("GeoParquet"));
});

test("summarizeFilteredPortfolio accurately tallies Egypt, KSA, and Oman projects", () => {
  const summary = summarizeFilteredPortfolio(PROJECTS);
  assert.equal(summary.total, PROJECTS.length);
  const sumJur =
    summary.byJurisdiction.Egypt + summary.byJurisdiction.KSA + summary.byJurisdiction.Oman;
  assert.equal(sumJur, PROJECTS.length);
  assert.ok(summary.byJurisdiction.Egypt > 0);
  assert.ok(summary.byJurisdiction.KSA > 0);
  assert.ok(summary.byJurisdiction.Oman > 0);
});

test("GALLERY_BAND_MODES includes True RGB and 3 analytical visual contrast presets", () => {
  assert.equal(GALLERY_BAND_MODES.length, 4);
  assert.equal(GALLERY_BAND_MODES[0].id, "natural");
  assert.ok(GALLERY_BAND_MODES.every((m) => m.filterCss.length > 0 && m.note.length > 0));
});

test("computePartnerPortfolioSummary aggregates total joint programs and earliest alliance year", () => {
  const full = computePartnerPortfolioSummary(PARTNERS);
  assert.equal(full.count, PARTNERS.length);
  assert.ok(full.totalPrograms >= 30);
  assert.ok(full.earliestYear <= 2015);
  assert.ok(full.locations.length >= 2);
});

test("INDUSTRY_CHAPTER_SPECS provides distinct layout modes and interactive layers for every industry vertical", () => {
  assert.equal(INDUSTRY_CHAPTER_SPECS.length, INDUSTRY_SOLUTIONS.length);
  const layoutModes = new Set(INDUSTRY_CHAPTER_SPECS.map((s) => s.layoutMode));
  assert.equal(layoutModes.size, INDUSTRY_SOLUTIONS.length);
  for (const sol of INDUSTRY_SOLUTIONS) {
    const spec = getIndustryChapterSpec(sol.id);
    assert.equal(spec.sectorId, sol.id);
    assert.equal(spec.layers.length, 3);
    assert.equal(spec.kpis.length, 3);
  }
});

test("SERVICE_LIFECYCLE_GATES and PLATFORM_STACK_TIERS define complete multi-stage architectures", () => {
  assert.equal(SERVICE_LIFECYCLE_GATES.length, 4);
  assert.equal(PLATFORM_STACK_TIERS.length, 3);
  assert.ok(SERVICE_LIFECYCLE_GATES.every((g) => g.deliverable.length > 0));
  assert.ok(PLATFORM_STACK_TIERS.every((t) => t.components.length === 3));
});
