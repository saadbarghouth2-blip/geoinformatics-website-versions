import test from "node:test";
import assert from "node:assert/strict";
import {
  ORBITAL_SCROLL_ACTS,
  REGIONAL_ORBITAL_CORRIDORS,
  SPATIAL_STACK_TIERS,
  computeOrbitalActProgress,
  computeOrbitalStageTransforms,
} from "./orbitalScrollChoreography";

test("REGIONAL_ORBITAL_CORRIDORS & SPATIAL_STACK_TIERS define complete multi-act spatial geometry", () => {
  assert.equal(REGIONAL_ORBITAL_CORRIDORS.length, 3);
  assert.equal(SPATIAL_STACK_TIERS.length, 3);
  assert.deepEqual(
    REGIONAL_ORBITAL_CORRIDORS.map((c) => c.id),
    ["egypt", "ksa", "oman"]
  );
  for (const node of REGIONAL_ORBITAL_CORRIDORS) {
    assert.ok(node.labelX < node.svgX, "labels align left toward center stack clear of right Earth");
    assert.ok(node.coords.includes("°"), "coordinates include degree marker");
  }
});

test("ORBITAL_SCROLL_ACTS & computeOrbitalActProgress report monotonic per-act telemetry", () => {
  assert.equal(ORBITAL_SCROLL_ACTS.length, 3);
  for (const act of ORBITAL_SCROLL_ACTS) {
    assert.ok(act.datumTag.length > 4);
    assert.ok(act.sensorSpec.length > 4);
    assert.ok(act.scrollTarget >= act.scrollStart && act.scrollTarget <= act.scrollEnd);
  }

  const atAct2 = computeOrbitalActProgress(0.34, ORBITAL_SCROLL_ACTS[1]);
  assert.equal(atAct2.status, "active");
  assert.equal(atAct2.fillPct, 50);

  const act1Done = computeOrbitalActProgress(0.34, ORBITAL_SCROLL_ACTS[0]);
  assert.equal(act1Done.status, "completed");
  assert.equal(act1Done.fillPct, 100);

  const act3Pending = computeOrbitalActProgress(0.34, ORBITAL_SCROLL_ACTS[2]);
  assert.equal(act3Pending.status, "upcoming");
  assert.equal(act3Pending.fillPct, 0);
});

test("computeOrbitalStageTransforms transitions from centered Earth milestones to right-horizon polar swath and unfolded stack", () => {
  const start = computeOrbitalStageTransforms(0, false);
  const act1 = computeOrbitalStageTransforms(0.1, false);
  const act2 = computeOrbitalStageTransforms(0.46, false);
  const act3 = computeOrbitalStageTransforms(0.76, false);

  // Act 1: Earth starts centered with visible azimuth milestones & hidden polar beam
  assert.equal(start.earthXVw, 0);
  assert.equal(act1.earthXVw, 0);
  assert.equal(act1.actIndex, 1);
  assert.ok(act1.milestoneOpacity > 0.85);
  assert.equal(start.polarTrackProgress, 0);
  assert.equal(start.stackSpreadProgress, 0);

  // Act 2: Earth docks smoothly rightward (+45vw) while polar swath & stack unfold
  assert.equal(act2.earthXVw, 45);
  assert.equal(act2.actIndex, 2);
  assert.ok(act2.polarTrackProgress > 0.6);
  assert.ok(act2.swathBeamOpacity > 0.4);
  assert.ok(act2.stackSpreadProgress > 0.15);

  // Act 3: Full 3-tier spatial stack expanded & all 3 regional corridors locked
  assert.equal(act3.polarTrackProgress, 1);
  assert.equal(act3.swathBeamOpacity, 1);
  assert.equal(act3.stackSpreadProgress, 1);
  assert.equal(act3.actIndex, 3);
  assert.deepEqual(act3.nodeRevealProgress, [1, 1, 1]);
  assert.equal(act3.activeCorridorIndex, 2);
  assert.ok(act3.earthSpinOffsetRad > start.earthSpinOffsetRad);
  assert.ok(act3.outerRingDeg > start.outerRingDeg);
  assert.ok(act3.innerRingDeg < start.innerRingDeg);
});

test("computeOrbitalStageTransforms clamps invalid inputs and collapses safely under reduced motion", () => {
  const clampedNeg = computeOrbitalStageTransforms(-0.5, false);
  const clampedOver = computeOrbitalStageTransforms(1.9, false);
  assert.equal(clampedNeg.earthXVw, 0);
  assert.deepEqual(clampedOver.nodeRevealProgress, [1, 1, 1]);

  const reduced = computeOrbitalStageTransforms(0.05, true);
  assert.equal(reduced.earthXVw, 45);
  assert.equal(reduced.polarTrackProgress, 1);
  assert.equal(reduced.stackSpreadProgress, 1);
  assert.deepEqual(reduced.nodeRevealProgress, [1, 1, 1]);
});

