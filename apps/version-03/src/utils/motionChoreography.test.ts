import test from "node:test";
import assert from "node:assert/strict";
import {
  HOME_SCROLL_CHAPTERS,
  buildHeaderStaggerPlan,
  computeMagneticPull,
  computePointerTilt,
  computeScrollScrubTransforms,
  computeScrollVelocitySkew,
  computeSmoothScrollStep,
  computeStepTransitionDirection,
  getRevealMotionConfig,
  resolveActiveScrollChapter,
  shouldInterceptSmoothWheel,
} from "./motionChoreography";

test("getRevealMotionConfig provides distinct non-uniform choreography per variant", () => {
  const clip = getRevealMotionConfig("clip", 0.1, false);
  const left = getRevealMotionConfig("left", 0.05, false);
  const diagonal = getRevealMotionConfig("diagonal", 0.2, false);

  assert.equal(clip.initial.opacity, 0.12);
  assert.equal(clip.initial.y, 18);
  assert.equal(clip.initial.clipPath, "inset(0 0 18% 0)");
  assert.equal(clip.whileInView.opacity, 1);
  assert.equal(left.initial.x, -24);
  assert.equal(diagonal.initial.x, -16);
  assert.equal(diagonal.initial.y, 20);
  assert.equal(clip.transition.delay, 0.1);
});

test("getRevealMotionConfig neutralizes transforms when reduced motion is enabled", () => {
  const reduced = getRevealMotionConfig("diagonal", 0.3, true);
  assert.deepEqual(reduced.initial, { opacity: 1 });
  assert.deepEqual(reduced.whileInView, { opacity: 1 });
  assert.equal(reduced.transition.duration, 0);
  assert.equal(reduced.transition.delay, 0);
});

test("computePointerTilt returns bounded 3D micro-tilt angles centered at midpoint", () => {
  const center = computePointerTilt(100, 50, 200, 100, 2.5, false);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.pctX, 50);
  assert.equal(center.pctY, 50);

  const topRight = computePointerTilt(200, 0, 200, 100, 2.5, false);
  assert.equal(topRight.rotateX, 2.5);
  assert.equal(topRight.rotateY, 2.5);

  const reduced = computePointerTilt(200, 0, 200, 100, 2.5, true);
  assert.equal(reduced.rotateX, 0);
  assert.equal(reduced.rotateY, 0);
});

test("computeMagneticPull clamps offsets within bounded button displacement", () => {
  const edge = computeMagneticPull(240, -10, 120, 40, 4, false);
  assert.equal(edge.x, 4);
  assert.equal(edge.y, -4);

  const zero = computeMagneticPull(60, 20, 120, 40, 4, true);
  assert.equal(zero.x, 0);
  assert.equal(zero.y, 0);
});

test("computeStepTransitionDirection distinguishes forward vs backward stage clicks", () => {
  assert.equal(computeStepTransitionDirection(0, 3), 1);
  assert.equal(computeStepTransitionDirection(2, 2), 1);
  assert.equal(computeStepTransitionDirection(4, 1), -1);
});

test("resolveActiveScrollChapter selects active chapter accurately across scroll offsets", () => {
  const tops: Record<string, number> = {
    hero: 0,
    about: 920,
    capabilities: 2200,
    "industries-showcase": 2650,
    "networks-3d": 3000,
    "orbital-globe": 3950,
    methodology: 4850,
    "featured-projects": 5800,
    features: 6800,
    "scope-configurator": 7800,
  };

  assert.equal(resolveActiveScrollChapter(0, tops, 900, HOME_SCROLL_CHAPTERS), "hero");
  assert.equal(resolveActiveScrollChapter(700, tops, 900, HOME_SCROLL_CHAPTERS), "about");
  assert.equal(resolveActiveScrollChapter(2400, tops, 900, HOME_SCROLL_CHAPTERS), "industries-showcase");
  assert.equal(resolveActiveScrollChapter(2800, tops, 900, HOME_SCROLL_CHAPTERS), "networks-3d");
  assert.equal(resolveActiveScrollChapter(3700, tops, 900, HOME_SCROLL_CHAPTERS), "orbital-globe");
  assert.equal(resolveActiveScrollChapter(7600, tops, 900, HOME_SCROLL_CHAPTERS), "scope-configurator");
});

test("computeScrollScrubTransforms clamps bounds and disables motion when reducedMotion is active", () => {
  const start = computeScrollScrubTransforms(0, false);
  assert.equal(start.y, 10);
  assert.equal(start.opacity, 0.94);
  assert.equal(start.scale, 0.994);

  const end = computeScrollScrubTransforms(1, false);
  assert.equal(end.y, 0);
  assert.equal(end.opacity, 1);
  assert.equal(end.scale, 1);
  assert.equal(end.hairlineScaleX, 1);

  const reduced = computeScrollScrubTransforms(0.2, true);
  assert.deepEqual(reduced, { y: 0, scale: 1, opacity: 1, hairlineScaleX: 1 });
});

test("computeScrollVelocitySkew clamps scroll velocity cleanly", () => {
  assert.equal(computeScrollVelocitySkew(3600, 1.2, false), 1.2);
  assert.equal(computeScrollVelocitySkew(-3600, 1.2, false), -1.2);
  assert.equal(computeScrollVelocitySkew(900, 1.2, false), 0.6);
  assert.equal(computeScrollVelocitySkew(1800, 1.2, true), 0);
});

test("buildHeaderStaggerPlan creates bounded progressive word delays and preserves highlight flags", () => {
  const plan = buildHeaderStaggerPlan("Spatial Systems &", "Remote Sensing Intelligence", false);
  assert.equal(plan.tokens.length, 6);
  assert.equal(plan.tokens[0].text, "Spatial");
  assert.equal(plan.tokens[0].isHighlight, false);
  assert.equal(plan.tokens[3].text, "Remote");
  assert.equal(plan.tokens[3].isHighlight, true);
  assert.ok(plan.tokens[1].delay > plan.tokens[0].delay, "successive tokens increase stagger delay");
  assert.ok(plan.tokens.every((t) => t.delay <= 0.26 && t.initialOpacity >= 0.2), "delays stay crisp and non-zero initial opacity prevents blank headings");
  assert.ok(plan.descriptionDelay <= 0.3, "description stagger delay stays capped");

  const reduced = buildHeaderStaggerPlan("Spatial Systems", "Highlight", true);
  assert.equal(reduced.hairlineDuration, 0);
  assert.equal(reduced.descriptionDelay, 0);
  assert.ok(reduced.tokens.every((t) => t.delay === 0 && t.initialY === 0 && t.initialOpacity === 1));
});

test("shouldInterceptSmoothWheel respects nested scroll containers, reduced motion, and trackpad micro-ticks", () => {
  assert.equal(
    shouldInterceptSmoothWheel({
      deltaY: 100,
      deltaMode: 0,
      ctrlKey: false,
      metaKey: false,
      hasScrollableAncestor: false,
      reducedMotion: false,
    }),
    true
  );

  assert.equal(
    shouldInterceptSmoothWheel({
      deltaY: 100,
      deltaMode: 0,
      ctrlKey: false,
      metaKey: false,
      hasScrollableAncestor: true,
      reducedMotion: false,
    }),
    false
  );

  assert.equal(
    shouldInterceptSmoothWheel({
      deltaY: 5,
      deltaMode: 0,
      ctrlKey: false,
      metaKey: false,
      hasScrollableAncestor: false,
      reducedMotion: false,
    }),
    false
  );

  assert.equal(
    shouldInterceptSmoothWheel({
      deltaY: 100,
      deltaMode: 0,
      ctrlKey: false,
      metaKey: false,
      hasScrollableAncestor: false,
      reducedMotion: true,
    }),
    false
  );
});

test("computeSmoothScrollStep damps toward target and clamps within document scroll bounds", () => {
  const step = computeSmoothScrollStep(0, 500, 2000, 16.67, 10.5);
  assert.ok(step.nextY > 60 && step.nextY < 140, "advances smoothly per frame");
  assert.equal(step.settled, false);

  const clamped = computeSmoothScrollStep(1950, 2800, 2000, 16.67, 10.5);
  assert.ok(clamped.nextY <= 2000, "clamps target within maxScrollY");

  const done = computeSmoothScrollStep(1999.7, 2000, 2000, 16.67, 10.5);
  assert.equal(done.nextY, 2000);
  assert.equal(done.settled, true);
});

