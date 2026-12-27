import test from "node:test";
import assert from "node:assert/strict";
import { BLOG_POSTS } from "../data/blogData";
import { INDUSTRY_SOLUTIONS } from "../data/solutionsData";
import { TIMELINE_ERAS } from "./pageInteractiveHelpers";
import {
  PLATFORM_API_SAMPLES,
  QA_VERIFICATION_GATES,
  SENSOR_PRECISION_PROFILES,
  TIMELINE_EVOLUTION_CURVE,
  buildIndustryBenchmarkMatrix,
  computeBlogReadingStats,
} from "./platformPageHelpers";

test("SENSOR_PRECISION_PROFILES spans millimeter TLS to 10m SAR in sorted precision order", () => {
  assert.equal(SENSOR_PRECISION_PROFILES.length, 6);
  for (let i = 1; i < SENSOR_PRECISION_PROFILES.length; i++) {
    assert.ok(
      SENSOR_PRECISION_PROFILES[i].horizontalRmseCm >
        SENSOR_PRECISION_PROFILES[i - 1].horizontalRmseCm
    );
  }
  assert.equal(QA_VERIFICATION_GATES.length, 5);
});

test("PLATFORM_API_SAMPLES all provide parseable JSON payload previews", () => {
  assert.equal(PLATFORM_API_SAMPLES.length, 4);
  for (const sample of PLATFORM_API_SAMPLES) {
    const parsed = JSON.parse(sample.payloadJson);
    assert.equal(typeof parsed, "object");
    assert.ok(sample.endpoint.length > 0);
  }
});

test("TIMELINE_EVOLUTION_CURVE progresses monotonically across 4 historical eras", () => {
  assert.equal(TIMELINE_EVOLUTION_CURVE.length, 4);
  const eraIds = new Set(TIMELINE_ERAS.map((e) => e.id));
  for (let i = 0; i < TIMELINE_EVOLUTION_CURVE.length; i++) {
    assert.ok(eraIds.has(TIMELINE_EVOLUTION_CURVE[i].eraId));
    if (i > 0) {
      assert.ok(
        TIMELINE_EVOLUTION_CURVE[i].capabilityScore >
          TIMELINE_EVOLUTION_CURVE[i - 1].capabilityScore
      );
      assert.ok(TIMELINE_EVOLUTION_CURVE[i].svgX > TIMELINE_EVOLUTION_CURVE[i - 1].svgX);
    }
  }
});

test("buildIndustryBenchmarkMatrix covers every sector cleanly", () => {
  const rows = buildIndustryBenchmarkMatrix(INDUSTRY_SOLUTIONS);
  assert.equal(rows.length, INDUSTRY_SOLUTIONS.length);
  assert.ok(rows.every((r) => r.name && r.targetDatum && r.impactMetric));
});

test("computeBlogReadingStats computes total reading time and category diversity", () => {
  const stats = computeBlogReadingStats(BLOG_POSTS);
  assert.equal(stats.count, BLOG_POSTS.length);
  assert.ok(stats.totalMinutes >= BLOG_POSTS.length * 4);
  assert.ok(stats.categoriesCount >= 3);
});
