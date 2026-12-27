export type MonographLayoutType =
  | "architecture-blueprint"
  | "field-dossier"
  | "comparative-benchmark"
  | "spatial-pipeline-handbook"
  | "research-monograph";

export interface MonographSpecItem {
  label: string;
  value: string;
}

export interface MonographSectionBlock {
  heading: string;
  keyMetric?: string;
  paragraphs: string[];
  bulletPoints?: string[];
  calloutTitle?: string;
  calloutBody?: string;
}

export interface MonographPipelineStep {
  stage: string;
  title: string;
  detail: string;
  outputSpec: string;
}

export interface MonographComparisonTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface MonographDiagnosticRow {
  symptom: string;
  rootCause: string;
  resolution: string;
}

export interface MonographCodeArtifact {
  title: string;
  language: string;
  content: string;
}

export interface BlogMonograph {
  layout: MonographLayoutType;
  monographCode: string;
  formatLabel: string;
  abstractLead: string;
  specs: MonographSpecItem[];
  verdictKpis?: MonographSpecItem[];
  pipelineSteps?: MonographPipelineStep[];
  sections: MonographSectionBlock[];
  comparisonTable: MonographComparisonTable;
  diagnostics?: MonographDiagnosticRow[];
  codeArtifact?: MonographCodeArtifact;
  pullQuote?: {
    quote: string;
    attribution: string;
  };
  takeaways: string[];
  standards: string[];
}

export interface BlogPost {
  id: string;
  category: string;
  readTime: string;
  author: string;
  role: string;
  avatar: string;
  image: string;
  title: string;
  excerpt: string;
  content: string;
  monograph: BlogMonograph;
}

export const LAYOUT_ARCHETYPE_META: Record<
  MonographLayoutType,
  { label: string; readerSubtitle: string; badgeText: string }
> = {
  "architecture-blueprint": {
    label: "System Blueprint",
    readerSubtitle: "Pipeline Architecture & SQL / Engine Specification",
    badgeText: "Blueprint",
  },
  "field-dossier": {
    label: "Field Survey Dossier",
    readerSubtitle: "Geodetic Instrument Protocol & Tolerance Ledger",
    badgeText: "Field Dossier",
  },
  "comparative-benchmark": {
    label: "Benchmark Study",
    readerSubtitle: "Experimental Trade-Off Analysis & Decision Matrix",
    badgeText: "Benchmark",
  },
  "spatial-pipeline-handbook": {
    label: "Interoperability Playbook",
    readerSubtitle: "Schema Translation, Diagnostics & Operations Guide",
    badgeText: "Playbook",
  },
  "research-monograph": {
    label: "Applied Research Paper",
    readerSubtitle: "Dataset Telemetry, Model Evaluation & Error Analysis",
    badgeText: "Research Paper",
  },
};

export function computeMonographWordCount(post: BlogPost): number {
  const parts: string[] = [
    post.title,
    post.excerpt,
    post.monograph.abstractLead,
    ...post.monograph.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bulletPoints ?? []),
      s.calloutTitle ?? "",
      s.calloutBody ?? "",
    ]),
    ...post.monograph.takeaways,
  ];
  return parts
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function computeMonographMetrics(posts: BlogPost[]) {
  const layoutDistribution: Record<MonographLayoutType, number> = {
    "architecture-blueprint": 0,
    "field-dossier": 0,
    "comparative-benchmark": 0,
    "spatial-pipeline-handbook": 0,
    "research-monograph": 0,
  };

  let totalWords = 0;
  let minWords = Number.POSITIVE_INFINITY;
  let adjacentDuplicates = 0;

  posts.forEach((post, idx) => {
    layoutDistribution[post.monograph.layout] += 1;
    const words = computeMonographWordCount(post);
    totalWords += words;
    if (words < minWords) minWords = words;
    if (idx > 0 && posts[idx - 1].monograph.layout === post.monograph.layout) {
      adjacentDuplicates += 1;
    }
  });

  return {
    count: posts.length,
    totalWords,
    avgWords: posts.length > 0 ? Math.round(totalWords / posts.length) : 0,
    minWords: posts.length > 0 ? minWords : 0,
    adjacentDuplicates,
    layoutDistribution,
  };
}

export function getAdjacentMonographs(posts: BlogPost[], activeId: string) {
  const index = posts.findIndex((p) => p.id === activeId);
  if (index === -1) {
    return { prev: null, next: null, index: -1, total: posts.length };
  }
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
    index,
    total: posts.length,
  };
}

export function formatMonographPlainText(post: BlogPost): string {
  const lines: string[] = [
    `${post.title} [${post.monograph.monographCode}]`,
    `${post.category} · ${post.readTime} · ${post.author} (${post.role})`,
    "",
    post.monograph.abstractLead,
    "",
    ...post.monograph.sections.flatMap((sec, idx) => [
      `${idx + 1}. ${sec.heading}`,
      ...sec.paragraphs,
      ...(sec.bulletPoints ?? []).map((b) => `- ${b}`),
      "",
    ]),
    "Key Takeaways:",
    ...post.monograph.takeaways.map((t) => `- ${t}`),
  ];
  return lines.join("\n").trim();
}
