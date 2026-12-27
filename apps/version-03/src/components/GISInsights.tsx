import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { SPATIAL_INSIGHTS } from "../data/companyData";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import {
  PageScrollRail,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
} from "./ScrollPrimitives";
import { InsightsTelemetryStage } from "./scrollytelling/OpticalSpectralScrollyStages";

export default function GISInsights({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageTrackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const {
    activeIndex,
    localProgress,
    overallProgress,
    isManualOverride,
    selectManual,
    resumeScrollSync,
  } = useScrollStageSync({
    targetRef: standalone ? stageTrackRef : sectionRef,
    itemCount: SPATIAL_INSIGHTS.length,
    offset: standalone ? ["start 80%", "end 30%"] : ["start start", "end end"],
  });

  const active = SPATIAL_INSIGHTS[activeIndex] || SPATIAL_INSIGHTS[0];

  return (
    <section
      ref={sectionRef}
      id="insights"
      data-scroll-sync={isManualOverride ? "manual" : "scroll"}
      data-active-insight={active.id}
      className={`scroll-mt-24 relative overflow-x-clip ${
        standalone ? "pt-20 md:pt-32 pb-14 md:pb-20" : "lg:min-h-[245vh]"
      } bg-slate-50 dark:bg-blue-800/40 border-y border-slate-200 dark:border-slate-800/80 transition-colors duration-300`}
    >
      {standalone && (
        <PageScrollRail
          chapters={[
            { id: "insights", index: "01", label: "Spatial Sectors" },
            { id: "insights-telemetry-cinema", index: "02", label: "Signal Scope" },
            { id: "insights-brief", index: "03", label: "Active Brief" },
          ]}
          ariaLabel="Spatial insights navigation"
        />
      )}
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="topographic"
        testId="gis-insights-parallax-backdrop"
      />
      {standalone ? (
        <>
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-10">
              <SectionHeader
                index="04"
                category="Applied Spatial Intelligence"
                title="GIS & Remote Sensing Across"
                highlight="Critical Industries"
                description="Moving beyond static cartography into real-time operational models across urban governance, climate monitoring, logistics, and precision agriculture."
              />
              <Link
                to="/industries"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Explore All Industry Blueprints</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </RevealBlock>
          </div>
          <InsightsTelemetryStage />
        </>
      ) : null}
      <div
        ref={stageTrackRef}
        className={standalone ? "" : "lg:sticky lg:top-16 py-2.5 md:py-3.5"}
      >
        <ScrollSectionStage className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${standalone ? "pt-12 md:pt-16" : ""}`}>
        {!standalone && (
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 mb-3 md:mb-4">
            <SectionHeader
              index="04"
              category="Applied Spatial Intelligence"
              title="GIS & Remote Sensing Across"
              highlight="Critical Industries"
              description="Moving beyond static cartography into real-time operational models across urban governance, climate monitoring, logistics, and precision agriculture."
            />
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isManualOverride ? (
                <button
                  type="button"
                  onClick={resumeScrollSync}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-blue-500/50 bg-blue-500/10 text-xs font-mono text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Resume Scroll Sync</span>
                </button>
              ) : (
                <span className="text-xs font-mono text-blue-600 dark:text-cyan-400 tabular-nums">
                  Scroll Auto · {Math.round(overallProgress * 100)}%
                </span>
              )}
              <Link
                to="/industries"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Explore All Industry Blueprints</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </RevealBlock>
        )}

        {/* Interactive Sector Tabs */}
        <div
          role="tablist"
          aria-label="Spatial intelligence industries"
          className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 mb-3.5 md:mb-5"
        >
          {SPATIAL_INSIGHTS.map((item, idx) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => selectManual(idx)}
                className={`relative overflow-hidden px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium truncate text-left sm:whitespace-nowrap sm:shrink-0 transition-colors duration-150 border ${
                  isSelected
                    ? "text-white border-blue-600"
                    : "bg-white dark:bg-blue-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/50"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="insights-sector-tab"
                    aria-hidden="true"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 430, damping: 34 }
                    }
                    className="absolute inset-0 rounded-[7px] bg-blue-600 shadow-sm"
                  />
                )}
                <span className="relative z-10 inline-flex items-center">
                  
                  <span className="truncate">{item.title}</span><ArrowRight className="w-3.5 h-3.5 ml-2 shrink-0" aria-hidden="true"/>
                </span>
                {isSelected && !isManualOverride && (
                  <span
                    aria-hidden="true"
                    style={{ width: `${Math.round(localProgress * 100)}%` }}
                    className="absolute bottom-0 left-0 z-10 h-0.5 bg-cyan-300 transition-[width] duration-150"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Industry Deep Brief */}
          <motion.div
            id="insights-brief"
            key={active.id}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0.72, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-24 rounded-xl bg-white dark:bg-blue-800 border border-slate-200 dark:border-slate-800 p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start shadow-sm"
          >
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                {active.index} · {active.tagline}
              </div>
              <h3 className="font-display font-bold text-xl md:text-3xl text-slate-950 dark:text-white tracking-tight leading-snug">
                {active.title}
              </h3>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[60ch]">
                {active.longDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
                >
                  <span>Request Technical Demo</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <span>View Related Case Studies</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 sm:space-y-6 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-8">
              <div>
                <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-200 mb-2 sm:mb-3">
                  Verified Outcomes
                </h4>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {active.stats.map((stat, sIdx) => (
                    <motion.div
                      key={stat}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.22,
                        delay: prefersReduced ? 0 : sIdx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="py-2 sm:py-2.5 text-xs sm:text-sm font-mono font-medium text-slate-900 dark:text-slate-100"
                    >
                      {stat}
                    </motion.div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-display text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-200 mb-2 sm:mb-3">
                  Technical Modules
                </h4>
                <ul className="space-y-1.5 sm:space-y-2.5">
                  {active.features.map((feat, fIdx) => (
                    <motion.li
                      key={feat}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: prefersReduced ? 0 : 0.22,
                        delay: prefersReduced ? 0 : 0.08 + fIdx * 0.03,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                      <span>{feat}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
