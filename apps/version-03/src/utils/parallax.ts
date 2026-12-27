export interface ParallaxRange {
  from: number;
  to: number;
}

export type ParallaxBackdropVariant =
  | "topographic"
  | "meridian"
  | "coordinate-wash"
  | "orbital-grid";

export interface DepthPlaneConfig {
  gridY: ParallaxRange;
  contourY: ParallaxRange;
  contourX: ParallaxRange;
  contourRotate: ParallaxRange;
  datumY: ParallaxRange;
  datumX: ParallaxRange;
  washY: ParallaxRange;
  scale: { from: number; to: number };
  washScale: { from: number; to: number };
}

const MAX_SUBTLE_OFFSET = 48;
const MAX_ROTATE_DEG = 2;

/**
 * Computes bounded symmetric vertical or horizontal parallax travel (in px) around scroll midpoint.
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
 * Computes subtle bounded counter-rotation degrees for deep cartographic planes.
 */
function computeRotateRange(
  deg: number,
  reducedMotion: boolean = false
): ParallaxRange {
  if (reducedMotion || !Number.isFinite(deg) || deg === 0) {
    return { from: 0, to: 0 };
  }
  const clamped = Math.max(-MAX_ROTATE_DEG, Math.min(MAX_ROTATE_DEG, deg));
  return {
    from: Number(clamped.toFixed(2)),
    to: Number((-clamped).toFixed(2)),
  };
}

/**
 * Computes calibrated multi-plane parallax curves for section background layers.
 * Separates ambient radial wash (Plane 1), deep coordinate grid (Plane 2),
 * counter-drifting cartographic linework (Plane 3), and surveyor datum reticles (Plane 4)
 * so scroll motion produces crisp architectural depth without hurting foreground readability.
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
      contourRotate: { from: 0, to: 0 },
      datumY: { from: 0, to: 0 },
      datumX: { from: 0, to: 0 },
      washY: { from: 0, to: 0 },
      scale: { from: 1, to: 1 },
      washScale: { from: 1, to: 1 },
    };
  }

  switch (variant) {
    case "orbital-grid":
      return {
        gridY: computeParallaxRange(Math.round(38 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-30 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(-14 * safeIntensity), false),
        contourRotate: computeRotateRange(1.25 * safeIntensity, false),
        datumY: computeParallaxRange(Math.round(-20 * safeIntensity), false),
        datumX: computeParallaxRange(Math.round(14 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(44 * safeIntensity), false),
        scale: { from: 1.045, to: 1.0 },
        washScale: { from: 1.06, to: 1.01 },
      };
    case "meridian":
      return {
        gridY: computeParallaxRange(Math.round(36 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-24 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(10 * safeIntensity), false),
        contourRotate: computeRotateRange(-1.1 * safeIntensity, false),
        datumY: computeParallaxRange(Math.round(-18 * safeIntensity), false),
        datumX: computeParallaxRange(Math.round(-10 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(44 * safeIntensity), false),
        scale: { from: 1.03, to: 1.0 },
        washScale: { from: 1.05, to: 1.0 },
      };
    case "coordinate-wash":
      return {
        gridY: computeParallaxRange(Math.round(28 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-18 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(-8 * safeIntensity), false),
        contourRotate: computeRotateRange(0.75 * safeIntensity, false),
        datumY: computeParallaxRange(Math.round(16 * safeIntensity), false),
        datumX: computeParallaxRange(Math.round(12 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(34 * safeIntensity), false),
        scale: { from: 1.02, to: 1.0 },
        washScale: { from: 1.04, to: 1.0 },
      };
    case "topographic":
    default:
      return {
        gridY: computeParallaxRange(Math.round(32 * safeIntensity), false),
        contourY: computeParallaxRange(Math.round(-26 * safeIntensity), false),
        contourX: computeParallaxRange(Math.round(12 * safeIntensity), false),
        contourRotate: computeRotateRange(0.9 * safeIntensity, false),
        datumY: computeParallaxRange(Math.round(-22 * safeIntensity), false),
        datumX: computeParallaxRange(Math.round(-12 * safeIntensity), false),
        washY: computeParallaxRange(Math.round(40 * safeIntensity), false),
        scale: { from: 1.04, to: 1.0 },
        washScale: { from: 1.05, to: 1.0 },
      };
  }
}
