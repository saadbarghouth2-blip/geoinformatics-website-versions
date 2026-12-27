import type { ServiceItem } from "../data/companyData";

export interface ServiceHoverPreview {
  kicker: string;
  title: string;
  description: string;
  workflowSummary: string;
  tagsLine: string;
  impact: string;
  anchorPosition: "top" | "middle" | "bottom";
}

/**
 * Resolves the vertical anchor for a floating hover-reveal card inside a list
 * so the first and last items stay within the section container bounds.
 */
export function resolveHoverCardAnchor(
  itemIndex: number,
  totalItems: number
): "top" | "middle" | "bottom" {
  if (totalItems <= 1 || itemIndex <= 0) return "top";
  if (itemIndex >= totalItems - 1) return "bottom";
  return "middle";
}

/**
 * Formats unboxed technical hover-reveal copy for a service card.
 */
export function buildServiceHoverPreview(
  service: ServiceItem,
  itemIndex: number,
  totalItems: number
): ServiceHoverPreview {
  const workflowSteps = service.process
    .map((step) => step.trim())
    .filter(Boolean)
    .slice(0, 3);

  const tags = service.tags
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    kicker: `${service.index} · ${service.subtitle}`,
    title: service.title,
    description: service.description,
    workflowSummary:
      workflowSteps.length > 0
        ? workflowSteps.join(" → ")
        : service.category,
    tagsLine: tags.join(" · "),
    impact: service.businessValue,
    anchorPosition: resolveHoverCardAnchor(itemIndex, totalItems),
  };
}
