import { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
} from "motion/react";
import { ArrowRight, Database, RotateCcw, Sparkles } from "lucide-react";
import {
  ARCHITECTURE_FLOW_STAGES,
  computeDataMoatMetrics,
} from "../utils/satelliteInspector";
import { useScrollStageSync } from "../hooks/useScrollStageSync";
import {
  REVEAL_VIEWPORT,
  RevealBlock,
  ScrollSectionStage,
  SectionHeader,
  SectionParallaxBackdrop,
  SpringCountValue,
} from "./ScrollPrimitives";

export default function ArchitectureFlowSection({
  sectionIndex = "02B",
}: {
  sectionIndex?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [manualMoatYear, setManualMoatYear] = useState<number | null>(null);

  const {
    activeIndex: activeStepIdx,
    localProgress,
    overallProgress,
    isManualOverride,
    selectManual,
    resumeScrollSync,
  } = useScrollStageSync({
    targetRef: sectionRef,
    itemCount: ARCHITECTURE_FLOW_STAGES.length,
    offset: ["start start", "end end"],
  });

  const moatYear =
    manualMoatYear !== null
      ? manualMoatYear
      : isManualOverride || prefersReduced
      ? 5
      : Math.max(1, Math.min(7, 1 + Math.round(overallProgress * 6)));

  const handleSelectStage = (idx: number) => {
    selectManual(idx);
  };

  const handleResumeScroll = () => {
    resumeScrollSync();
    setManualMoatYear(null);
  };

  const selectedStage = ARCHITECTURE_FLOW_STAGES[activeStepIdx];
  const moatStats = computeDataMoatMetrics(moatYear);
  const recallRatio = Math.min(1, Math.max(0.5, moatStats.precisionPct / 100));

  return (
    <section
      ref={sectionRef}
      data-scroll-sync={isManualOverride || manualMoatYear !== null ? "manual" : "scroll"}
      data-active-stage={selectedStage.id}
      className="relative overflow-x-clip lg:min-h-[250vh] bg-white dark:bg-blue-900 border-t border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300"
    >
      <SectionParallaxBackdrop
        targetRef={sectionRef}
        variant="orbital-grid"
        testId="architecture-flow-parallax-backdrop"
      />
      <div className="lg:sticky lg:top-16 py-4 md:py-5">
        <ScrollSectionStage className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 md:space-y-5">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 md:gap-5">
          <SectionHeader
            index={sectionIndex}
            category="Satellite-First Architecture"
            title="How Raw Imagery Fuels"
            highlight="Enterprise Decision Intelligence"
            description="Scroll smoothly across all five tiers—or select any stage directly—to inspect how multi-sensor acquisitions compound inside sovereign spatial lakes."
          />
          <div className="flex items-center gap-3 text-xs font-mono shrink-0">
            {isManualOverride || manualMoatYear !== null ? (
              <button
                type="button"
                onClick={handleResumeScroll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-blue-500/50 bg-blue-500/10 text-blue-700 dark:text-cyan-300 hover:bg-blue-500/20 transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Resume Scroll Sync</span>
              </button>
            ) : (
              <span className="text-blue-600 dark:text-cyan-400 tabular-nums">
                Scroll Auto · Stage 0{activeStepIdx + 1} · {Math.round(localProgress * 100)}%
              </span>
            )}
          </div>
        </RevealBlock>

        {/* Connected 5-Stage Grid (2-col compact mobile / 5-col desktop) */}
        <div className="relative space-y-3">
          <div className="hidden lg:block h-[2px] w-full rounded-full bg-slate-100 dark:bg-blue-800 overflow-hidden">
            <motion.div
              aria-hidden="true"
              animate={{
                scaleX: (activeStepIdx + 1) / ARCHITECTURE_FLOW_STAGES.length,
              }}
              transition={{
                duration: prefersReduced ? 0 : 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="h-full w-full origin-left bg-blue-600 dark:bg-blue-400"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 items-stretch">
            {ARCHITECTURE_FLOW_STAGES.map((stage, idx) => {
              const isSelected = idx === activeStepIdx;
              const isDownstream = idx > activeStepIdx;
              return (
                <div
                  key={stage.id}
                  className={`relative flex flex-col ${
                    idx === ARCHITECTURE_FLOW_STAGES.length - 1 ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <motion.button
                    type="button"
                    onClick={() => handleSelectStage(idx)}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0.22, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                    viewport={REVEAL_VIEWPORT}
                    transition={{
                      duration: prefersReduced ? 0 : 0.42,
                      delay: prefersReduced ? 0 : idx * 0.055,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`relative overflow-hidden flex-1 text-left rounded-xl border p-3 sm:p-3.5 transition-colors flex flex-col justify-between gap-2 ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/15"
                        : isDownstream
                        ? "bg-blue-50/60 dark:bg-blue-800/80 text-slate-900 dark:text-white border-blue-300/80 dark:border-blue-500/40 shadow-sm hover:border-blue-500"
                        : "bg-white dark:bg-blue-800 text-slate-900 dark:text-white border-slate-200 dark:border-slate-800 hover:border-blue-500/60 shadow-sm"
                    }`}
                  >
                    {isSelected && !isManualOverride && (
                      <span
                        aria-hidden="true"
                        style={{ width: `${Math.round(localProgress * 100)}%` }}
                        className="absolute bottom-0 left-0 h-0.5 bg-cyan-300 transition-[width] duration-150"
                      />
                    )}
                    <div>
                      <div className="flex items-center justify-between gap-1.5 text-xs font-mono mb-1.5 sm:mb-2">
                        <span
                          className={
                            isSelected ? "text-blue-100 font-semibold" : "text-blue-600 dark:text-blue-400"
                          }
                        >
                          {stage.step}
                        </span>
                        <span
                          className={`text-xs ${
                            isSelected ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {stage.connectorVerb}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-[13px] sm:text-base leading-snug">
                        {stage.title}
                      </h3>
                      <p
                        className={`text-xs mt-0.5 sm:mt-1 line-clamp-2 sm:line-clamp-none leading-relaxed ${
                          isSelected ? "text-blue-100" : "text-slate-500 dark:text-slate-300"
                        }`}
                      >
                        {stage.subtitle}
                      </p>
                    </div>

                    <ul
                      className={`space-y-1 pt-2 sm:pt-3 border-t text-xs ${
                        isSelected
                          ? "border-blue-500/60 text-white"
                          : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {stage.items.map((item, iIdx) => (
                        <li
                          key={item.name}
                          className={`truncate font-medium ${iIdx >= 2 ? "hidden sm:block" : ""}`}
                        >
                          · {item.name}
                        </li>
                      ))}
                    </ul>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Synchronized Stage Breakdown + Interactive Multi-Year Data Moat Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          {/* Selected Stage Architecture Deep Dive */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-blue-800/70 p-4 md:p-5 flex flex-col justify-between gap-3 md:gap-4 shadow-sm">
              <motion.div
                key={selectedStage.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0.65, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Stage {selectedStage.step} · {selectedStage.connectorVerb} Downstream Layers
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white mt-1">
                    {selectedStage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {selectedStage.subtitle}
                  </p>
                </div>

                <div className="relative aspect-[16/9] lg:aspect-auto lg:h-[165px] xl:h-[185px] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-blue-800">
                  <img
                    src={selectedStage.image}
                    alt={selectedStage.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    style={{
                      transform: `scale(${(!prefersReduced && !isManualOverride ? 1 + localProgress * 0.04 : 1).toFixed(4)})`,
                    }}
                    className="w-full h-full object-cover transition-transform duration-150 will-change-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent pointer-events-none" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono text-white pointer-events-none">
                    <span className="truncate">{selectedStage.imageCaption}</span>
                    <span className="shrink-0 text-blue-300">Tier {selectedStage.step}</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {selectedStage.items.map((item) => (
                    <div key={item.name} className="py-2 sm:py-2.5 flex items-start justify-between gap-3">
                      <div className="font-display font-semibold text-xs sm:text-sm text-slate-950 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 text-right">
                        {item.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Step progression</span>
              <button
                type="button"
                onClick={() =>
                  handleSelectStage((activeStepIdx + 1) % ARCHITECTURE_FLOW_STAGES.length)
                }
                className="group inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Advance to Next Pipeline Tier</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Right 6 Cols: Interactive Compounding Spatial Data Moat (Y1 -> Y7+) */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-blue-800 p-4 md:p-7 flex flex-col justify-between gap-4 sm:gap-6 shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-blue-600 dark:text-blue-400">
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Compounding Context · Y1 → Y7+</span>
                </div>
                <span className="font-mono font-bold text-xs sm:text-sm text-slate-950 dark:text-white tabular-nums">
                  Year {moatStats.year} Baseline
                </span>
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-950 dark:text-white leading-snug">
                Multi-Epoch Historical Accuracy Simulator
              </h3>
              <p className="text-[13px] md:text-sm text-slate-600 dark:text-slate-300 leading-[1.68] max-w-[58ch]">
                Slide across operational years to model how accumulating satellite epochs, SCADA
                outage logs, and UAV surveys raise GeoAI precision while cutting false-positive field
                dispatches.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                <span>Y1 Onboarding</span>
                <span>Y4 Multi-Epoch</span>
                <span>Y7+ Moat</span>
              </div>
              <label htmlFor="moat-year-slider" className="sr-only">
                Operational horizon year from 1 to 7
              </label>
              <input
                id="moat-year-slider"
                type="range"
                min={1}
                max={7}
                step={1}
                value={moatYear}
                onChange={(e) => setManualMoatYear(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 pt-1">
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Indexed Corridors
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-slate-950 dark:text-white tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.corridorKm} suffix=" km" />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Satellite / Aerial Processed
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-blue-600 dark:text-blue-400 tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.satelliteSqKm} suffix=" km²" />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors space-y-1.5">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Model Detection Recall
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
                  <SpringCountValue value={moatStats.precisionPct} decimals={1} suffix="%" />
                </div>
                <div
                  aria-hidden="true"
                  className="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                >
                  <motion.div
                    animate={{ scaleX: recallRatio }}
                    transition={{
                      duration: prefersReduced ? 0 : 0.45,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full w-full origin-left rounded-full bg-emerald-500"
                  />
                </div>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-slate-50 dark:bg-blue-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  False Alert Reduction
                </div>
                <div className="font-mono font-bold text-base sm:text-xl text-slate-950 dark:text-white tabular-nums mt-0.5">
                  <SpringCountValue value={moatStats.falsePositiveDropPct} prefix="-" suffix="%" />
                </div>
              </div>
            </div>
          </div>
        </div>
        </ScrollSectionStage>
      </div>
    </section>
  );
}
