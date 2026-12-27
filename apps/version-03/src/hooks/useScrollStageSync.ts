import { RefObject, useCallback, useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  resolveEffectiveStageIndex,
  resolveSegmentedScrollStage,
} from "../utils/scrollStageSync";

interface UseScrollStageSyncOptions {
  targetRef: RefObject<HTMLElement | null>;
  itemCount: number;
  enabled?: boolean;
  offset?: NonNullable<Parameters<typeof useScroll>[0]>["offset"];
}

/**
 * Synchronizes a section's active item index & continuous intra-stage progress [0..1]
 * with smooth vertical scrolling while honoring explicit mouse/keyboard clicks cleanly.
 * Automatically clears manual lock only when scrolled completely past the section edges
 * or when `resumeScrollSync()` is triggered.
 */
export function useScrollStageSync({
  targetRef,
  itemCount,
  enabled = true,
  offset = ["start start", "end end"],
}: UseScrollStageSyncOptions) {
  const prefersReduced = Boolean(useReducedMotion());
  const [scrollIndex, setScrollIndex] = useState(0);
  const [localProgress, setLocalProgress] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [manualIndex, setManualIndex] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 28,
    mass: 0.36,
  });

  useEffect(() => {
    setScrollIndex((prev) => Math.min(prev, Math.max(0, itemCount - 1)));
    setManualIndex((prev) => (prev !== null ? Math.min(prev, Math.max(0, itemCount - 1)) : null));
  }, [itemCount]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (!enabled || prefersReduced) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const stage = resolveSegmentedScrollStage(clamped, itemCount);
    setScrollIndex((prev) => (prev === stage.index ? prev : stage.index));
    setLocalProgress(stage.localProgress);
    setOverallProgress(stage.overallProgress);

    // If user scrolls well outside either boundary, clear manual lock so returning replays scroll flow
    if (clamped <= 0.015 || clamped >= 0.985) {
      setManualIndex((prev) => (prev !== null ? null : prev));
    }
  });

  const selectManual = useCallback((index: number) => {
    setManualIndex(index);
  }, []);

  const resumeScrollSync = useCallback(() => {
    setManualIndex(null);
  }, []);

  const activeIndex = resolveEffectiveStageIndex(scrollIndex, manualIndex, itemCount);
  const isManualOverride = manualIndex !== null;

  return {
    activeIndex,
    scrollIndex,
    localProgress,
    overallProgress,
    isManualOverride,
    prefersReduced,
    selectManual,
    resumeScrollSync,
  };
}
