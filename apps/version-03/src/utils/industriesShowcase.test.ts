import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSectorProgressPct,
  resolveIndustryScrollIndex,
} from "./industriesShowcase";

test("resolveIndustryScrollIndex maps scroll progress smoothly across 6 sectors", () => {
  assert.equal(resolveIndustryScrollIndex(0, 6), 0);
  assert.equal(resolveIndustryScrollIndex(0.12, 6), 0);
  assert.equal(resolveIndustryScrollIndex(0.5, 6), 3);
  assert.equal(resolveIndustryScrollIndex(0.88, 6), 5);
  assert.equal(resolveIndustryScrollIndex(1.2, 6), 5);
});

test("resolveIndustryScrollIndex handles edge bounds safely", () => {
  assert.equal(resolveIndustryScrollIndex(0.4, 1), 0);
  assert.equal(resolveIndustryScrollIndex(Number.NaN, 6), 0);
  assert.equal(computeSectorProgressPct(0, 6), 17);
  assert.equal(computeSectorProgressPct(5, 6), 100);
});
