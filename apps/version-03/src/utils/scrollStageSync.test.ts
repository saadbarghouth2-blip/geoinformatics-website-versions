import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSplitWipeSweep,
  resolveEffectiveStageIndex,
  resolveSegmentedScrollStage,
  resolveTimelineScrollState,
} from "./scrollStageSync";

test("resolveSegmentedScrollStage distributes scroll progress monotonically across all tabs", () => {
  const first = resolveSegmentedScrollStage(0.05, 5);
  const third = resolveSegmentedScrollStage(0.5, 5);
  const last = resolveSegmentedScrollStage(0.98, 5);

  assert.equal(first.index, 0);
  assert.equal(third.index, 2);
  assert.equal(last.index, 4);
  assert.ok(last.localProgress > 0.85);
});

test("computeSplitWipeSweep sweeps smoothly across bounds", () => {
  assert.equal(computeSplitWipeSweep(0, 18, 82), 18);
  assert.equal(computeSplitWipeSweep(0.5, 18, 82), 50);
  assert.equal(computeSplitWipeSweep(1, 18, 82), 82);

  assert.equal(computeSplitWipeSweep(0, 82, 18), 82);
  assert.equal(computeSplitWipeSweep(0.5, 82, 18), 50);
  assert.equal(computeSplitWipeSweep(1, 82, 18), 18);
});

test("resolveTimelineScrollState steps cleanly Historical -> Split Swipe -> Epoch Blend -> Modern", () => {
  const hist = resolveTimelineScrollState(0.1, 1998, 2026);
  assert.equal(hist.mode, "historical");
  assert.equal(hist.year, 1998);

  const splitStart = resolveTimelineScrollState(0.28, 1998, 2026);
  const splitEnd = resolveTimelineScrollState(0.52, 1998, 2026);
  assert.equal(splitStart.mode, "split");
  assert.equal(splitEnd.mode, "split");
  assert.ok(splitEnd.splitPct > splitStart.splitPct);

  const blend = resolveTimelineScrollState(0.68, 1998, 2026);
  assert.equal(blend.mode, "timeline");
  assert.ok(blend.year > 1998 && blend.year < 2026);

  const modern = resolveTimelineScrollState(0.9, 1998, 2026);
  assert.equal(modern.mode, "modern");
  assert.equal(modern.year, 2026);
});

test("resolveEffectiveStageIndex respects manual user clicks and clamps bounds", () => {
  assert.equal(resolveEffectiveStageIndex(3, null, 5), 3);
  assert.equal(resolveEffectiveStageIndex(3, 1, 5), 1);
  assert.equal(resolveEffectiveStageIndex(3, 9, 5), 4);
});
