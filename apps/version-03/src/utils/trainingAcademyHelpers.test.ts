import test from "node:test";
import assert from "node:assert/strict";
import { TRAINING_COURSES_2026 } from "../data/coursesData.ts";
import {
  computeCareerPathSummary,
  getCourseProgressionLinks,
} from "./trainingAcademyHelpers";

test("computeCareerPathSummary aggregates duration hours, days, and unique tools across ordered tracks", () => {
  const specialist = computeCareerPathSummary(TRAINING_COURSES_2026, "gis-specialist");
  assert.equal(specialist.courses.length, 3);
  assert.equal(specialist.totalDays, 13);
  assert.equal(specialist.totalHours, 60);
  assert.equal(specialist.capstoneCount, 3);
  assert.ok(specialist.topTools.includes("ArcGIS Pro"));

  const rsAnalyst = computeCareerPathSummary(TRAINING_COURSES_2026, "remote-sensing-analyst");
  assert.equal(rsAnalyst.courses.length, 4);
  assert.equal(rsAnalyst.totalDays, 19);
  assert.equal(rsAnalyst.totalHours, 70);
});

test("getCourseProgressionLinks resolves upstream prerequisites and downstream unlocked courses", () => {
  const coreLinks = getCourseProgressionLinks(TRAINING_COURSES_2026, "gis-core-techniques");
  assert.equal(coreLinks.prerequisites.length, 0);
  assert.ok(coreLinks.unlocks.some((c) => c.id === "spatial-analysis-qa-qc"));
  assert.ok(coreLinks.unlocks.some((c) => c.id === "applied-qgis-spatial-management"));
  assert.ok(coreLinks.unlocks.some((c) => c.id === "web-gis-arcgis-online"));

  const sarLinks = getCourseProgressionLinks(TRAINING_COURSES_2026, "sar-oil-spill-detection");
  assert.ok(sarLinks.prerequisites.some((c) => c.id === "remote-sensing-geospatial-integration"));
  assert.ok(sarLinks.prerequisites.some((c) => c.id === "advanced-digital-image-processing"));
});
