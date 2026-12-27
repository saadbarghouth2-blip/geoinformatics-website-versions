import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { ProjectItem } from "../data/companyData";
import { GEO_PLATFORMS, IndustryBlueprint } from "../data/solutionsData";
import type { IndustryChapterSpec } from "../utils/deepPageHelpers";
import {
  InteractiveSpotlightCard,
  RevealBlock,
  ScrollParallaxImage,
  ScrollSectionStage,
} from "./ScrollPrimitives";

function resolvePlatformRoute(label: string): string {
  const lower = label.toLowerCase();
  const match = GEO_PLATFORMS.find(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      lower.includes(p.name.split(" ")[0].toLowerCase())
  );
  return match ? `/platforms?focus=${match.id}` : "/platforms";
}

function SectorRelatedProjects({
  projects,
  sectorName,
  darkBand = false,
}: {
  projects: ProjectItem[];
  sectorName: string;
  darkBand?: boolean;
}) {
  if (projects.length === 0) return null;
  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h4
          className={`font-display font-bold text-base sm:text-lg ${
            darkBand ? "text-white" : "text-slate-950 dark:text-white"
          }`}
        >
          Delivered {sectorName} Programs
        </h4>
        <Link
          to="/projects"
          className={`text-xs font-medium hover:underline whitespace-nowrap ${
            darkBand ? "text-cyan-300" : "text-blue-600 dark:text-blue-400"
          }`}
        >
          View All Case Studies
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        {projects.map((project, idx) => (
          <Link
            key={project.id}
            to={`/projects?project=${project.id}`}
            className="block h-full"
          >
            <InteractiveSpotlightCard
              as="article"
              delay={idx * 0.05}
              variant="up"
              className={`h-full rounded-xl border overflow-hidden flex flex-col ${
                darkBand
                  ? "border-slate-800 bg-blue-800/90 text-white"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
              }`}
            >
              <div className="relative aspect-[16/9] bg-blue-800 overflow-hidden">
                <ScrollParallaxImage
                  src={project.image}
                  alt={project.title}
                  panPx={8}
                  className="absolute inset-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-200">
                  <span className="truncate">{project.entity}</span>
                  <span className="shrink-0 text-cyan-300">{project.coords}</span>
                </div>
              </div>
              <div className="p-3.5 sm:p-4 space-y-1.5 flex-1">
                <div
                  className={`font-display font-semibold text-sm sm:text-[15px] leading-snug line-clamp-2 ${
                    darkBand
                      ? "text-white group-hover:text-cyan-300"
                      : "text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400"
                  } transition-colors`}
                >
                  {project.title}
                </div>
                <p
                  className={`text-xs leading-relaxed line-clamp-2 ${
                    darkBand ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {project.description}
                </p>
              </div>
            </InteractiveSpotlightCard>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SectorInteractiveWorkbench({
  spec,
  darkBand = false,
}: {
  spec: IndustryChapterSpec;
  darkBand?: boolean;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeLayerId, setActiveLayerId] = useState<string>(spec.layers[0].id);
  const activeLayer =
    spec.layers.find((l) => l.id === activeLayerId) || spec.layers[0];

  return (
    <div
      className={`rounded-xl border p-4 sm:p-6 space-y-4 ${
        darkBand
          ? "border-slate-800 bg-blue-800/80 text-white"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
      }`}
    >
      <div className="flex flex-col gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <div
            className={`text-[11px] font-mono ${
              darkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
            }`}
          >
            {spec.interactiveHeading}
          </div>
          <div
            className={`text-[11px] font-mono ${
              darkBand ? "text-slate-400" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {spec.regionalScope}
          </div>
        </div>

        <div
          role="tablist"
          aria-label={`${spec.sectorId} technical layers`}
          className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border self-start ${
            darkBand
              ? "bg-blue-900 border-slate-800"
              : "bg-slate-100 dark:bg-blue-900 border-slate-200 dark:border-slate-800"
          }`}
        >
          {spec.layers.map((layer) => {
            const isSelected = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLayerId(layer.id)}
                className={`relative px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? "text-white"
                    : darkBand
                    ? "text-slate-300 hover:text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`sector-layer-tab-${spec.sectorId}`}
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-blue-600"
                  />
                )}
                <span className="relative z-10">{layer.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeLayer.id}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
        >
          <div className="md:col-span-7 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className={darkBand ? "text-cyan-300" : "text-blue-600 dark:text-blue-400"}>
                {activeLayer.specCode}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className={darkBand ? "text-slate-300" : "text-slate-600 dark:text-slate-300"}>
                {activeLayer.protocol}
              </span>
            </div>
            <p
              className={`text-xs sm:text-sm leading-[1.68] ${
                darkBand ? "text-slate-200" : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {activeLayer.detail}
            </p>
          </div>

          <div
            className={`md:col-span-5 p-3.5 rounded-lg border space-y-2.5 ${
              darkBand
                ? "bg-blue-900 border-slate-800"
                : "bg-slate-50 dark:bg-blue-900 border-slate-200 dark:border-slate-800"
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span
                className={`text-[11px] font-mono ${
                  darkBand ? "text-slate-400" : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {activeLayer.metricLabel}
              </span>
              <span
                className={`font-mono font-bold text-sm tabular-nums ${
                  darkBand ? "text-cyan-300" : "text-blue-600 dark:text-blue-400"
                }`}
              >
                {activeLayer.metricValue}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>Operational Readiness</span>
                <span className="tabular-nums">{activeLayer.readinessPct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <motion.div
                  key={`${activeLayer.id}-bar`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: activeLayer.readinessPct / 100 }}
                  transition={{ duration: prefersReduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full origin-left bg-gradient-to-r from-blue-600 to-cyan-400"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function IndustrySectorChapter({
  sector,
  spec,
  relatedProjects,
  onSelectForEstimator,
}: {
  sector: IndustryBlueprint;
  spec: IndustryChapterSpec;
  relatedProjects: ProjectItem[];
  onSelectForEstimator: (sectorId: string) => void;
}) {
  const isDarkBand =
    spec.layoutMode === "orbital-telemetry" || spec.layoutMode === "command-stepper";

  const chapterHeader = (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
      <div className="space-y-2 max-w-3xl">
        <div
          className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono ${
            isDarkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
          }`}
        >
          <span>{spec.eyebrow}</span>
          <span aria-hidden="true">·</span>
          <span className={isDarkBand ? "text-slate-400" : "text-slate-500 dark:text-slate-400"}>
            {sector.deploymentCadence}
          </span>
        </div>
        <h2
          className={`font-display font-bold text-2xl sm:text-3xl md:text-4xl tracking-tight [text-wrap:balance] ${
            isDarkBand ? "text-white" : "text-slate-950 dark:text-white"
          }`}
        >
          {sector.name}:{" "}
          <span className={isDarkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"}>
            {spec.headlineEmphasis}
          </span>
        </h2>
        <p
          className={`text-sm sm:text-base leading-[1.68] max-w-[66ch] ${
            isDarkBand ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
          }`}
        >
          {sector.summary}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => onSelectForEstimator(sector.id)}
          className={`px-4 py-2 rounded-lg border text-xs font-medium whitespace-nowrap transition-colors ${
            isDarkBand
              ? "border-slate-700 bg-blue-800 text-slate-200 hover:border-cyan-400"
              : "border-slate-300 dark:border-slate-700 bg-white dark:bg-blue-800 text-slate-800 dark:text-slate-200 hover:border-blue-500"
          }`}
        >
          Estimate {sector.name} Rollout
        </button>
        <Link
          to={`/contact?scope=${encodeURIComponent(
            `Industry consultation for ${sector.name}: ${sector.tagline}`
          )}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium whitespace-nowrap transition-colors"
        >
          <span>Scope Consultation</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );

  const kpiStrip = (
    <div
      className={`grid grid-cols-3 rounded-xl border divide-x overflow-hidden ${
        isDarkBand
          ? "border-slate-800 bg-blue-800/80 divide-slate-800"
          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 divide-slate-200 dark:divide-slate-800"
      }`}
    >
      {spec.kpis.map((kpi) => (
        <div key={kpi.label} className="p-3.5 sm:p-4">
          <div
            className={`text-[11px] font-mono ${
              isDarkBand ? "text-slate-400" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {kpi.label}
          </div>
          <div className="mt-1 flex items-baseline gap-1 font-mono tabular-nums">
            <span
              className={`text-lg sm:text-2xl font-bold ${
                isDarkBand ? "text-cyan-300" : "text-blue-600 dark:text-blue-400"
              }`}
            >
              {kpi.value}
            </span>
            <span className="text-xs text-slate-400">{kpi.unit}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const challengesSolutionsBlock = (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      <div
        className={`rounded-xl border p-4 sm:p-6 space-y-3 ${
          isDarkBand
            ? "border-slate-800 bg-blue-800/75"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
        }`}
      >
        <div
          className={`flex items-center gap-2 font-display text-xs font-semibold ${
            isDarkBand ? "text-slate-200" : "text-slate-700 dark:text-slate-200"
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
          <span>Operational Challenges</span>
        </div>
        <ul className="space-y-2.5">
          {sector.challenges.map((ch) => (
            <li
              key={ch}
              className={`text-xs sm:text-sm leading-[1.65] flex items-start gap-2.5 ${
                isDarkBand ? "text-slate-300" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <span className="font-mono text-xs text-slate-400 mt-0.5">·</span>
              <span>{ch}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`rounded-xl border p-4 sm:p-6 space-y-3 ${
          isDarkBand
            ? "border-slate-800 bg-blue-800/75"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
        }`}
      >
        <div
          className={`flex items-center gap-2 font-display text-xs font-semibold ${
            isDarkBand ? "text-slate-200" : "text-slate-700 dark:text-slate-200"
          }`}
        >
          <Layers
            className={`w-4 h-4 shrink-0 ${
              isDarkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
            }`}
            aria-hidden="true"
          />
          <span>Engineered Solutions</span>
        </div>
        <ul className="space-y-2.5">
          {sector.solutions.map((sol) => (
            <li
              key={sol}
              className={`text-xs sm:text-sm leading-[1.65] flex items-start gap-2.5 ${
                isDarkBand ? "text-slate-200" : "text-slate-700 dark:text-slate-200"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  isDarkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
                }`}
                aria-hidden="true"
              />
              <span>{sol}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`rounded-xl border p-4 sm:p-6 space-y-3 flex flex-col justify-between ${
          isDarkBand
            ? "border-slate-800 bg-blue-800/75"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800"
        }`}
      >
        <div className="space-y-3">
          <div
            className={`font-display text-xs font-semibold ${
              isDarkBand ? "text-slate-200" : "text-slate-700 dark:text-slate-200"
            }`}
          >
            Verified Impact &amp; Standards
          </div>
          <div
            className={`divide-y border-y ${
              isDarkBand
                ? "divide-slate-800 border-slate-800"
                : "divide-slate-200 dark:divide-slate-800 border-slate-200 dark:border-slate-800"
            }`}
          >
            {sector.outcomes.map((out) => (
              <div
                key={out}
                className={`py-2.5 text-xs sm:text-sm font-medium ${
                  isDarkBand ? "text-slate-100" : "text-slate-900 dark:text-slate-100"
                }`}
              >
                {out}
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 space-y-2">
          <div
            className={`flex items-center gap-1.5 text-[11px] font-mono ${
              isDarkBand ? "text-slate-400" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <ShieldCheck
              className={`w-3.5 h-3.5 ${
                isDarkBand ? "text-cyan-400" : "text-blue-600 dark:text-blue-400"
              }`}
              aria-hidden="true"
            />
            <span>{sector.complianceStandards}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sector.platformsUsed.map((plat) => (
              <Link
                key={plat}
                to={resolvePlatformRoute(plat)}
                className={`text-xs font-medium hover:underline ${
                  isDarkBand ? "text-cyan-300" : "text-blue-600 dark:text-blue-400"
                }`}
              >
                {plat} →
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Distinct layout compositions per industry vertical
  return (
    <article
      id={`sector-${sector.id}`}
      data-testid={`industry-chapter-${sector.id}`}
      className={`scroll-mt-24 py-12 sm:py-16 md:py-20 border-t ${
        isDarkBand
          ? "bg-blue-900 text-white border-slate-800/80"
          : "bg-slate-50 dark:bg-blue-900 border-slate-200/80 dark:border-slate-800/80"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollSectionStage hairline depth={spec.layoutMode !== "sticky-network"}>
          <div className="space-y-8 sm:space-y-10">
            {chapterHeader}

            {/* Layout 01 & 04: Dark Telemetry Split with Left Parallax Plate + Right KPIs & Interactive Workbench */}
            {(spec.layoutMode === "orbital-telemetry" ||
              spec.layoutMode === "command-stepper") && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[380px] rounded-xl border border-slate-800 bg-blue-800 overflow-hidden">
                  <ScrollParallaxImage
                    src={sector.image}
                    alt={sector.name}
                    panPx={8}
                    className="absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 space-y-1">
                    <div className="text-[11px] font-mono text-cyan-300">
                      Sector {sector.index} · {sector.complianceStandards}
                    </div>
                    <div className="font-display font-bold text-lg text-white">
                      {sector.tagline}
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                  {kpiStrip}
                  <SectorInteractiveWorkbench spec={spec} darkBand />
                </div>
              </div>
            )}

            {/* Layout 02: Sticky Left Briefing + Scrolling Right Architecture & Imagery */}
            {spec.layoutMode === "sticky-network" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
                  <div className="relative aspect-[16/10] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-blue-800">
                    <ScrollParallaxImage
                      src={sector.image}
                      alt={sector.name}
                      panPx={8}
                      className="absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="text-[11px] font-mono text-blue-300">
                        {sector.index} · {sector.complianceStandards}
                      </div>
                      <div className="font-display font-bold text-base mt-0.5">
                        {sector.tagline}
                      </div>
                    </div>
                  </div>
                  {kpiStrip}
                </div>
                <div className="lg:col-span-7 space-y-5">
                  <SectorInteractiveWorkbench spec={spec} />
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span>Subsurface &amp; SCADA Synchronization</span>
                      <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {sector.deploymentCadence}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {sector.platformsUsed.map((plat) => (
                        <Link
                          key={plat}
                          to={resolvePlatformRoute(plat)}
                          className="p-3 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors"
                        >
                          <div className="text-xs font-semibold text-slate-950 dark:text-white">
                            {plat}
                          </div>
                          <div className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5">
                            Inspect Module →
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Layout 03: Spectral EO Calibration Panorama + Right Image Frame */}
            {spec.layoutMode === "spectral-calibration" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-5">
                  <SectorInteractiveWorkbench spec={spec} />
                  {kpiStrip}
                </div>
                <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[380px] rounded-xl border border-slate-200 dark:border-slate-800 bg-blue-800 overflow-hidden">
                  <ScrollParallaxImage
                    src={sector.image}
                    alt={sector.name}
                    panPx={8}
                    className="absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <div className="text-[11px] font-mono text-emerald-300">
                      Sentinel-2 L2A · Thermal ET · Kriging
                    </div>
                    <div className="font-display font-bold text-lg mt-0.5">
                      {sector.tagline}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Layout 05 & 06: Wide Panoramic Banner + Below Interactive Workbench */}
            {(spec.layoutMode === "nsdi-governance" ||
              spec.layoutMode === "corridor-panoramic") && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-8 relative min-h-[240px] sm:min-h-[300px] rounded-xl border border-slate-200 dark:border-slate-800 bg-blue-800 overflow-hidden">
                    <ScrollParallaxImage
                      src={sector.image}
                      alt={sector.name}
                      panPx={8}
                      className="absolute inset-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 text-white">
                      <div>
                        <div className="text-[11px] font-mono text-blue-300">
                          {sector.index} · {sector.complianceStandards}
                        </div>
                        <div className="font-display font-bold text-lg sm:text-xl mt-0.5">
                          {sector.tagline}
                        </div>
                      </div>
                      <span className="text-xs font-mono text-slate-300 shrink-0">
                        {spec.regionalScope}
                      </span>
                    </div>
                  </div>
                  <div className="lg:col-span-4 flex flex-col justify-between gap-3">
                    {spec.kpis.map((kpi) => (
                      <div
                        key={kpi.label}
                        className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {kpi.label}
                        </div>
                        <div className="font-mono font-bold text-xl text-blue-600 dark:text-blue-400 tabular-nums">
                          {kpi.value}{" "}
                          <span className="text-xs font-normal text-slate-400">{kpi.unit}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <SectorInteractiveWorkbench spec={spec} />
              </div>
            )}

            <RevealBlock>{challengesSolutionsBlock}</RevealBlock>

            <SectorRelatedProjects
              projects={relatedProjects}
              sectorName={sector.name}
              darkBand={isDarkBand}
            />
          </div>
        </ScrollSectionStage>
      </div>
    </article>
  );
}
