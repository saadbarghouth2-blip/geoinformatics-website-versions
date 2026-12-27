import type { TimelineOverlayMode } from "../data/remoteSensingTimelineData";

export interface SegmentedScrollStage {
  index: number;
  localProgress: number;
  total: number;
  overallProgress: number;
}

export interface TimelineScrollState {
  phaseIndex: 0 | 1 | 2 | 3;
  mode: TimelineOverlayMode;
  splitPct: number;
  year: number;
  phaseLabel: string;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Splits normalized scroll progress [0..1] across `count` sequential showcase stages,
 * returning the active zero-based index AND normalized [0..1] intra-stage progress.
 */
export function resolveSegmentedScrollStage(
  progress: number,
  count: number
): SegmentedScrollStage {
  const safeCount = Number.isFinite(count) && count >= 1 ? Math.floor(count) : 1;
  const p = clamp01(progress);

  if (safeCount === 1) {
    return {
      index: 0,
      localProgress: p,
      total: 1,
      overallProgress: p,
    };
  }

  const scaled = p * safeCount;
  const index = Math.min(safeCount - 1, Math.floor(scaled));
  const segStart = index / safeCount;
  const segSpan = 1 / safeCount;
  const localProgress =
    index === safeCount - 1 && p >= 0.999 ? 1 : clamp01((p - segStart) / segSpan);

  return {
    index,
    localProgress: Number(localProgress.toFixed(4)),
    total: safeCount,
    overallProgress: Number(p.toFixed(4)),
  };
}

/**
 * Smoothly sweeps a split comparison divider across [minPct..maxPct] during intra-stage scroll.
 */
export function computeSplitWipeSweep(
  localProgress: number,
  minPct: number = 18,
  maxPct: number = 82
): number {
  const eased = smoothstep(0.08, 0.92, clamp01(localProgress));
  return Math.round(minPct + (maxPct - minPct) * eased);
}

/**
 * Orchestrates RemoteSensingTimelineMap across 4 scroll-down phases:
 * 0 -> Historical archive baseline (minYear)
 * 1 -> Interactive Split Swipe (optical wipe sweeps across frame)
 * 2 -> Epoch Blend (multi-year temporal crossfade toward maxYear)
 * 3 -> Modern 2026 orthophoto & active polygon vectors
 */
export function resolveTimelineScrollState(
  progress: number,
  minYear: number,
  maxYear: number
): TimelineScrollState {
  const p = clamp01(progress);
  const safeMin = Number.isFinite(minYear) ? minYear : 1995;
  const safeMax = Number.isFinite(maxYear) && maxYear >= safeMin ? maxYear : 2026;

  if (p < 0.24) {
    return {
      phaseIndex: 0,
      mode: "historical",
      splitPct: 16,
      year: safeMin,
      phaseLabel: `Historical (${safeMin})`,
    };
  }

  if (p < 0.56) {
    const local = clamp01((p - 0.24) / 0.32);
    return {
      phaseIndex: 1,
      mode: "split",
      splitPct: computeSplitWipeSweep(local, 18, 84),
      year: safeMax,
      phaseLabel: "Split Swipe",
    };
  }

  if (p < 0.8) {
    const local = clamp01((p - 0.56) / 0.24);
    const blendYear = Math.round(safeMin + (safeMax - safeMin) * smoothstep(0, 1, local));
    return {
      phaseIndex: 2,
      mode: "timeline",
      splitPct: 52,
      year: blendYear,
      phaseLabel: "Epoch Blend",
    };
  }

  return {
    phaseIndex: 3,
    mode: "modern",
    splitPct: 86,
    year: safeMax,
    phaseLabel: `Modern (${safeMax})`,
  };
}

/**
 * Resolves effective index giving clean priority to explicit mouse/keyboard selection
 * whenever manual override is active.
 */
export function resolveEffectiveStageIndex(
  scrollIndex: number,
  manualIndex: number | null,
  totalCount: number
): number {
  const safeTotal = Math.max(1, totalCount);
  const target = manualIndex !== null ? manualIndex : scrollIndex;
  return Math.max(0, Math.min(safeTotal - 1, target));
}
