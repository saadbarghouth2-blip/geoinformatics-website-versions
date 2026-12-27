export interface ParallaxRange {
  from: number;
  to: number;
}

export type ParallaxBackdropVariant = "topographic" | "meridian" | "coordinate-wash";

export interface DepthPlaneConfig {
  gridY: ParallaxRange;
  contourY: ParallaxRange;
  contourX: ParallaxRange;
  washY: ParallaxRange;
  scale: { from: number; to: number };
}

const MAX_SUBTLE_OFFSET = 48;

/**
 * Computes bounded symmetric vertical parallax travel (in px) around scroll midpoint.
 * Honors reduced-motion preferences and caps travel for smooth, subtle depth.
 */
export function computeParallaxRange(
  distance: number,
  reducedMotion: boolean = false
): ParallaxRange {
  if (reducedMotion || !Number.isFinite(distance) || distance === 0) {
    return { from: 0, to: 0 };
  }
  const clamped = Math.max(-MAX_SUBTLE_OFFSET, Math.min(MAX_SUBTLE_OFFSET, distance));
  return {
    from: clamped,
    to: -clamped,
  };
}

/**
 * Computes calibrated multi-plane parallax curves for section background layers.
 * Separates deep coordinate grid, mid-ground cartographic contours, and ambient radial wash
 * so scroll motion produces subtle architectural depth without affecting foreground readability.
 */
export function computeDepthPlaneConfig(
  variant: ParallaxBackdropVariant,
  intensity: number = 1,
  reducedMotion: boolean = false
): DepthPlaneConfig {
  const safeIntensity = Number.isFinite(intensity)
    ? Math.max(0.25, Math.min(1.5, intensity))
    : 1;

  if (reducedMotion) {
    return {
      gridY: { from: 0, to: 0 },
      contourY: { from: 0, to: 0 },
      contourX: { from: 0, to: 0 },
      washY: { from: 0, to: 0 },
      scale: { from: 1, to: 1 },
    };
  }

  switch (variant) {
    case "meridian":
      return {
        gridY: computeParallaxRange(Math.round(36 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-24 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(10 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(44 * safeIntensity), false),
        scale: { from: 1.03, to: 1.0 },
      };
    case "coordinate-wash":
      return {
        gridY: computeParallaxRange(Math.round(28 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-18 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(-8 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(34 * safeIntensity), false),
        scale: { from: 1.02, to: 1.0 },
      };
    case "topographic":
    default:
      return {
        gridY: computeParallaxRange(Math.round(32 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-26 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(12 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(40 * safeIntensity), false),
        scale: { from: 1.04, to: 1.0 },
      };
  }
}
