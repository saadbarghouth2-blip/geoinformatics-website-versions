/**
 * Pure deterministic scroll mapping helpers for the Expanding Industries Showcase.
 * Allows smooth scroll-synchronized highlighting across the 6 sector blades while
 * letting user hover or click take immediate precedence.
 */
export function resolveIndustryScrollIndex(
  scrollProgress: number,
  totalSectors: number
): number {
  if (!Number.isFinite(totalSectors) || totalSectors <= 1) return 0;
  if (!Number.isFinite(scrollProgress)) return 0;

  // Use middle 12%..88% of section scroll band so first & last sectors breathe cleanly
  const normalized = Math.max(0, Math.min(0.9999, (scrollProgress - 0.12) / 0.76));
  const idx = Math.floor(normalized * totalSectors);
  return Math.max(0, Math.min(totalSectors - 1, idx));
}

export function computeSectorProgressPct(activeIndex: number, totalSectors: number): number {
  if (!Number.isFinite(totalSectors) || totalSectors <= 0) return 100;
  const clamped = Math.max(0, Math.min(totalSectors - 1, Math.floor(activeIndex)));
  return Math.round(((clamped + 1) / totalSectors) * 100);
}
