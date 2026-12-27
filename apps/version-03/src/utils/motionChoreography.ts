export type RevealVariant = "up" | "clip" | "left" | "right" | "scale" | "diagonal";

export const EDITORIAL_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface RevealMotionConfig {
  initial: Record<string, string | number>;
  whileInView: Record<string, string | number>;
  transition: {
    duration: number;
    delay: number;
    ease: readonly [number, number, number, number];
  };
}

export interface PointerTiltResult {
  rotateX: number;
  rotateY: number;
  pctX: number;
  pctY: number;
}

export interface MagneticPullResult {
  x: number;
  y: number;
}

/**
 * Generates varied, intentional reveal choreography across sections
 * so every block avoids uniform fade-up repetition while preserving
 * GPU compositor-only transforms and immediate accessibility.
 */
export function getRevealMotionConfig(
  variant: RevealVariant = "up",
  delay: number = 0,
  reducedMotion: boolean = false
): RevealMotionConfig {
  const safeDelay = Number.isFinite(delay) ? Math.max(0, Math.min(0.6, delay)) : 0;

  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      whileInView: { opacity: 1 },
      transition: { duration: 0, delay: 0, ease: EDITORIAL_EASE },
    };
  }

  switch (variant) {
    case "clip":
      return {
        initial: {
          opacity: 0.12,
          y: 18,
          clipPath: "inset(0 0 18% 0)",
        },
        whileInView: {
          opacity: 1,
          y: 0,
          clipPath: "inset(0 0 0% 0)",
        },
        transition: { duration: 0.5, delay: safeDelay, ease: EDITORIAL_EASE },
      };
    case "left":
      return {
        initial: { opacity: 0.12, x: -24 },
        whileInView: { opacity: 1, x: 0 },
        transition: { duration: 0.48, delay: safeDelay, ease: EDITORIAL_EASE },
      };
    case "right":
      return {
        initial: { opacity: 0.12, x: 24 },
        whileInView: { opacity: 1, x: 0 },
        transition: { duration: 0.48, delay: safeDelay, ease: EDITORIAL_EASE },
      };
    case "scale":
      return {
        initial: { opacity: 0.12, scale: 0.94, y: 16 },
        whileInView: { opacity: 1, scale: 1, y: 0 },
        transition: { duration: 0.48, delay: safeDelay, ease: EDITORIAL_EASE },
      };
    case "diagonal":
      return {
        initial: { opacity: 0.12, x: -16, y: 20, scale: 0.965 },
        whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
        transition: { duration: 0.5, delay: safeDelay, ease: EDITORIAL_EASE },
      };
    case "up":
    default:
      return {
        initial: { opacity: 0.12, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        transition: { duration: 0.48, delay: safeDelay, ease: EDITORIAL_EASE },
      };
  }
}

/**
 * Computes bounded 3D surface micro-tilt from pointer coordinates inside a card.
 * Keeps rotation subtle (±2.5deg max) so typography stays razor-sharp.
 */
export function computePointerTilt(
  offsetX: number,
  offsetY: number,
  width: number,
  height: number,
  maxDeg: number = 2.4,
  reducedMotion: boolean = false
): PointerTiltResult {
  if (
    reducedMotion ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return { rotateX: 0, rotateY: 0, pctX: 50, pctY: 50 };
  }

  const clampedX = Math.max(0, Math.min(width, offsetX));
  const clampedY = Math.max(0, Math.min(height, offsetY));
  const nx = clampedX / width - 0.5;
  const ny = clampedY / height - 0.5;
  const safeMax = Math.max(0, Math.min(6, Number.isFinite(maxDeg) ? maxDeg : 2.4));

  return {
    rotateX: Number((-ny * 2 * safeMax).toFixed(2)),
    rotateY: Number((nx * 2 * safeMax).toFixed(2)),
    pctX: Math.round((clampedX / width) * 100),
    pctY: Math.round((clampedY / height) * 100),
  };
}

/**
 * Computes bounded cursor-magnetic pull in CSS pixels for primary interactive triggers.
 */
export function computeMagneticPull(
  offsetX: number,
  offsetY: number,
  width: number,
  height: number,
  maxPx: number = 4.5,
  reducedMotion: boolean = false
): MagneticPullResult {
  if (
    reducedMotion ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return { x: 0, y: 0 };
  }

  const clampedX = Math.max(0, Math.min(width, offsetX));
  const clampedY = Math.max(0, Math.min(height, offsetY));
  const nx = (clampedX / width - 0.5) * 2;
  const ny = (clampedY / height - 0.5) * 2;
  const safeMax = Math.max(0, Math.min(10, Number.isFinite(maxPx) ? maxPx : 4.5));

  return {
    x: Number((nx * safeMax).toFixed(2)),
    y: Number((ny * safeMax).toFixed(2)),
  };
}

/**
 * Resolves directional slide vector (+1 forward, -1 backward) for interactive steppers.
 */
export function computeStepTransitionDirection(prevIndex: number, nextIndex: number): 1 | -1 {
  return nextIndex >= prevIndex ? 1 : -1;
}

export interface ScrollChapter {
  id: string;
  index: string;
  label: string;
}

export const HOME_SCROLL_CHAPTERS: readonly ScrollChapter[] = [
  { id: "hero", index: "00", label: "Overview" },
  { id: "orbital-scan", index: "00B", label: "Orbital Scan" },
  { id: "about", index: "01", label: "About" },
  { id: "capabilities", index: "02", label: "Capabilities" },
  { id: "industries-showcase", index: "02B", label: "Industries" },
  { id: "networks-3d", index: "02C", label: "3D Networks" },
  { id: "orbital-globe", index: "03", label: "3D Globe" },
  { id: "methodology", index: "04", label: "Pipeline" },
  { id: "featured-projects", index: "05", label: "Projects" },
  { id: "features", index: "07", label: "Standards" },
  { id: "scope-configurator", index: "09", label: "Scoping" },
];

/**
 * Determines which home section chapter is currently active based on scroll position
 * and viewport anchor offset (36% from top edge).
 */
export function resolveActiveScrollChapter(
  scrollY: number,
  chapterTops: Record<string, number>,
  viewportHeight: number,
  chapters: readonly ScrollChapter[] = HOME_SCROLL_CHAPTERS
): string {
  if (chapters.length === 0) return "";
  if (!Number.isFinite(scrollY) || scrollY <= 32) {
    return chapters[0].id;
  }

  const safeHeight = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 900;
  const triggerLine = scrollY + safeHeight * 0.36;

  let activeId = chapters[0].id;
  for (const chapter of chapters) {
    const top = chapterTops[chapter.id];
    if (typeof top === "number" && Number.isFinite(top) && top <= triggerLine) {
      activeId = chapter.id;
    }
  }
  return activeId;
}

export interface ScrollScrubState {
  y: number;
  scale: number;
  opacity: number;
  hairlineScaleX: number;
}

/**
 * Computes bounded GPU-composited scroll-entry transforms from normalized [0..1] progress.
 * Keeps minimum opacity high (0.84) so fast scrolling never displays blank white voids.
 */
export function computeScrollScrubTransforms(
  progress: number,
  reducedMotion: boolean = false
): ScrollScrubState {
  if (reducedMotion) {
    return { y: 0, scale: 1, opacity: 1, hairlineScaleX: 1 };
  }
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 1;
  const eased = 1 - Math.pow(1 - p, 3);

  return {
    y: Number(((1 - eased) * 10).toFixed(2)),
    scale: Number((0.994 + eased * 0.006).toFixed(4)),
    opacity: Number((0.94 + eased * 0.06).toFixed(3)),
    hairlineScaleX: Number((0.18 + eased * 0.82).toFixed(3)),
  };
}

/**
 * Maps vertical scroll velocity (px/s) into a subtle bounded skew/drift angle.
 */
export function computeScrollVelocitySkew(
  velocityPxPerSec: number,
  maxDeg: number = 1.2,
  reducedMotion: boolean = false
): number {
  if (reducedMotion || !Number.isFinite(velocityPxPerSec)) {
    return 0;
  }
  const safeMax = Math.max(0, Math.min(3, Number.isFinite(maxDeg) ? maxDeg : 1.2));
  const normalized = Math.max(-1, Math.min(1, velocityPxPerSec / 1800));
  return Number((normalized * safeMax).toFixed(3));
}

export interface HeaderStaggerToken {
  text: string;
  isHighlight: boolean;
  delay: number;
  initialY: number;
  initialOpacity: number;
}

export interface HeaderStaggerPlan {
  eyebrowDelay: number;
  hairlineDuration: number;
  tokens: HeaderStaggerToken[];
  descriptionDelay: number;
  descriptionDuration: number;
  initialDescriptionY: number;
  initialDescriptionOpacity: number;
}

/**
 * Builds deterministic multi-stage reveal timing for section headers.
 * Splits display headline words into crisp compositor-animated tokens that preserve
 * natural inline spacing and never drop initial opacity to pure zero on fast scroll.
 */
export function buildHeaderStaggerPlan(
  title: string,
  highlight?: string,
  reducedMotion: boolean = false
): HeaderStaggerPlan {
  const baseWords = title.trim().split(/\s+/).filter(Boolean);
  const highlightWords = highlight ? highlight.trim().split(/\s+/).filter(Boolean) : [];

  const combined: { text: string; isHighlight: boolean }[] = [
    ...baseWords.map((text) => ({ text, isHighlight: false })),
    ...highlightWords.map((text) => ({ text, isHighlight: true })),
  ];

  if (reducedMotion) {
    return {
      eyebrowDelay: 0,
      hairlineDuration: 0,
      tokens: combined.map((item) => ({
        text: item.text,
        isHighlight: item.isHighlight,
        delay: 0,
        initialY: 0,
        initialOpacity: 1,
      })),
      descriptionDelay: 0,
      descriptionDuration: 0,
      initialDescriptionY: 0,
      initialDescriptionOpacity: 1,
    };
  }

  const tokens: HeaderStaggerToken[] = combined.map((item, idx) => ({
    text: item.text,
    isHighlight: item.isHighlight,
    delay: Number(Math.min(0.25, 0.045 + idx * 0.032).toFixed(3)),
    initialY: item.isHighlight ? 16 : 12,
    initialOpacity: 0.24,
  }));

  const descriptionDelay = Number(Math.min(0.29, 0.09 + combined.length * 0.024).toFixed(3));

  return {
    eyebrowDelay: 0,
    hairlineDuration: 0.48,
    tokens,
    descriptionDelay,
    descriptionDuration: 0.42,
    initialDescriptionY: 12,
    initialDescriptionOpacity: 0.28,
  };
}

export interface SmoothWheelCheckInput {
  deltaY: number;
  deltaMode: number;
  ctrlKey: boolean;
  metaKey: boolean;
  hasScrollableAncestor: boolean;
  reducedMotion: boolean;
}

/**
 * Determines whether a wheel event should enter damped smooth inertial scrolling.
 * Bypasses OS zoom gestures, nested overflow containers, reduced-motion mode, and tiny trackpad micro-ticks.
 */
export function shouldInterceptSmoothWheel({
  deltaY,
  deltaMode,
  ctrlKey,
  metaKey,
  hasScrollableAncestor,
  reducedMotion,
}: SmoothWheelCheckInput): boolean {
  if (reducedMotion || ctrlKey || metaKey || hasScrollableAncestor) {
    return false;
  }
  if (!Number.isFinite(deltaY) || deltaY === 0) {
    return false;
  }
  // Native trackpads on macOS fire ultra-smooth 1–10px pixel events; leave them native,
  // while discrete wheel detents / large scrolls enter calibrated inertia damping.
  if (deltaMode === 0 && Math.abs(deltaY) < 12) {
    return false;
  }
  return true;
}

export interface SmoothScrollStepResult {
  nextY: number;
  settled: boolean;
}

/**
 * Computes frame-rate-independent exponential inertia damping step for vertical scroll.
 */
export function computeSmoothScrollStep(
  currentY: number,
  targetY: number,
  maxScrollY: number,
  dtMs: number = 16.67,
  rate: number = 10.5
): SmoothScrollStepResult {
  const safeMax = Math.max(0, Number.isFinite(maxScrollY) ? maxScrollY : 0);
  const clampedTarget = Math.max(0, Math.min(safeMax, Number.isFinite(targetY) ? targetY : 0));
  const safeCurrent = Math.max(0, Math.min(safeMax, Number.isFinite(currentY) ? currentY : 0));
  const diff = clampedTarget - safeCurrent;

  if (Math.abs(diff) <= 0.6) {
    return { nextY: clampedTarget, settled: true };
  }

  const safeDt = Math.max(1, Math.min(64, Number.isFinite(dtMs) ? dtMs : 16.67));
  const alpha = 1 - Math.exp(-(rate * safeDt) / 1000);
  const nextY = Number((safeCurrent + diff * alpha).toFixed(2));

  if (Math.abs(clampedTarget - nextY) <= 0.5) {
    return { nextY: clampedTarget, settled: true };
  }

  return { nextY, settled: false };
}


